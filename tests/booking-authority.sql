-- Run after schema.sql and seed.sql on a disposable PostgreSQL database.
BEGIN;
DO $$
DECLARE
  item service_catalog%ROWTYPE;
  receipt jsonb;
  day date := current_date + (8 - extract(isodow from current_date)::int);
BEGIN
  SELECT * INTO STRICT item FROM service_catalog WHERE active ORDER BY name LIMIT 1;
  receipt := book_reception(item.id, 'ATOMIC-SUCCESS', 'SEAT', 'León', 2020, 'ATOMIC1', 'Fixture', '600001101', NULL, NULL, day, '08:30');
  IF NOT EXISTS (
    SELECT 1 FROM appointments WHERE id = (receipt->>'id')::uuid AND tracking_id = 'ATOMIC-SUCCESS'
      AND estimated_price_min = item.price_min AND estimated_price_max = item.price_max
  ) THEN RAISE EXCEPTION 'Expected persisted catalog prices'; END IF;
  BEGIN
    PERFORM book_reception(item.id, 'ATOMIC-CONFLICT', 'SEAT', 'León', 2020, 'ATOMIC2', 'Rejected', '600001102', NULL, NULL, day, '08:30');
    RAISE EXCEPTION 'Expected slot conflict';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  BEGIN
    PERFORM book_reception(item.id, 'ATOMIC-CLOSED', 'SEAT', 'León', 2020, 'ATOMIC3', 'Rejected', '600001103', NULL, NULL, day+6, '08:30');
    RAISE EXCEPTION 'Expected closed day rejection';
  EXCEPTION WHEN invalid_parameter_value THEN NULL;
  END;
  IF EXISTS (SELECT 1 FROM clients WHERE phone IN ('600001102','600001103'))
    OR EXISTS (SELECT 1 FROM vehicles WHERE plate IN ('ATOMIC2','ATOMIC3'))
    OR EXISTS (SELECT 1 FROM appointments WHERE tracking_id IN ('ATOMIC-CONFLICT','ATOMIC-CLOSED'))
  THEN RAISE EXCEPTION 'Rejected booking left data behind'; END IF;
  IF has_function_privilege('anon','book_reception(uuid,text,text,text,integer,text,text,text,text,text,date,time)','EXECUTE')
    OR has_function_privilege('authenticated','book_reception(uuid,text,text,text,integer,text,text,text,text,text,date,time)','EXECUTE')
  THEN RAISE EXCEPTION 'Booking function accessible outside server role'; END IF;
END $$;
ROLLBACK;
