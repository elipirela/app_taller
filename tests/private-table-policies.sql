-- Run after schema.sql in a disposable Supabase-compatible PostgreSQL database.
-- Fail the psql invocation on any error: psql -v ON_ERROR_STOP=1 -f this-file.sql
BEGIN;

DO $$
DECLARE
  private_table text;
BEGIN
  FOREACH private_table IN ARRAY ARRAY['clients', 'vehicles', 'appointments', 'work_orders', 'staff_users']
  LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_class AS c JOIN pg_namespace AS n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public' AND c.relname = private_table AND c.relrowsecurity
    ) THEN
      RAISE EXCEPTION 'RLS is not enabled on %', private_table;
    END IF;

    IF EXISTS (
      SELECT 1 FROM pg_policies
      WHERE schemaname = 'public' AND tablename = private_table
        AND roles && ARRAY['public', 'anon', 'authenticated']::name[]
    ) THEN
      RAISE EXCEPTION 'Unexpected client-facing RLS policy on %', private_table;
    END IF;
  END LOOP;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'service_catalog' AND cmd = 'SELECT'
      AND roles && ARRAY['public', 'anon']::name[]
  ) THEN
    RAISE EXCEPTION 'Expected public catalog read policy';
  END IF;
END;
$$;

-- Exercise real non-privileged reads and writes, not just policy metadata.
INSERT INTO clients (name, phone) VALUES ('RLS fixture', 'rls-fixture');
INSERT INTO staff_users (login, password_hash, role) VALUES ('admin', 'fixture-hash', 'ADMIN');

-- Constraints (as the owner role): unknown roles and case-variant duplicate logins are rejected.
DO $$
BEGIN
  BEGIN
    INSERT INTO staff_users (login, password_hash, role) VALUES ('other', 'x', 'OWNER');
    RAISE EXCEPTION 'Unknown staff role was accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO staff_users (login, password_hash, role) VALUES ('Admin', 'x', 'MECHANIC');
    RAISE EXCEPTION 'Case-variant duplicate login was accepted';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
END;
$$;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON clients, vehicles, appointments, work_orders, staff_users TO anon, authenticated;
GRANT SELECT ON service_catalog TO anon, authenticated;

SET LOCAL ROLE anon;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM clients WHERE phone = 'rls-fixture') THEN
    RAISE EXCEPTION 'Anonymous client data read succeeded';
  END IF;
  BEGIN
    INSERT INTO clients (name, phone) VALUES ('Rejected', 'rls-rejected');
    RAISE EXCEPTION 'Anonymous client data write succeeded';
  EXCEPTION WHEN insufficient_privilege THEN
    NULL;
  END;
  IF NOT EXISTS (SELECT 1 FROM service_catalog WHERE active) THEN
    RAISE EXCEPTION 'Anonymous catalog read returned no active services';
  END IF;
  IF EXISTS (SELECT 1 FROM staff_users) THEN
    RAISE EXCEPTION 'Anonymous staff_users read succeeded';
  END IF;
  BEGIN
    INSERT INTO staff_users (login, password_hash, role) VALUES ('intruder', 'x', 'ADMIN');
    RAISE EXCEPTION 'Anonymous staff_users write succeeded';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
END;
$$;

SET LOCAL ROLE authenticated;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM clients WHERE phone = 'rls-fixture') THEN
    RAISE EXCEPTION 'Authenticated client data read succeeded';
  END IF;
  UPDATE clients SET name = 'Rejected' WHERE phone = 'rls-fixture';
  IF FOUND THEN
    RAISE EXCEPTION 'Authenticated client data update succeeded';
  END IF;
  IF EXISTS (SELECT 1 FROM staff_users) THEN
    RAISE EXCEPTION 'Authenticated staff_users read succeeded';
  END IF;
  UPDATE staff_users SET role = 'ADMIN';
  IF FOUND THEN
    RAISE EXCEPTION 'Authenticated staff_users update succeeded';
  END IF;
  DELETE FROM staff_users;
  IF FOUND THEN
    RAISE EXCEPTION 'Authenticated staff_users delete succeeded';
  END IF;
END;
$$;
RESET ROLE;
ROLLBACK;
