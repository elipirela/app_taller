-- Run after schema.sql and seed.sql in a disposable database.
BEGIN;

DO $$
DECLARE
  test_client uuid;
  test_vehicle uuid;
  test_service uuid;
  rejected_constraint text;
  original_id uuid;
BEGIN
  INSERT INTO clients (name, phone) VALUES ('Slot fixture', 'slot-fixture') RETURNING id INTO test_client;
  INSERT INTO vehicles (client_id, plate, brand, model, year)
    VALUES (test_client, 'SLOTTEST', 'Test', 'Fixture', 2020) RETURNING id INTO test_vehicle;
  SELECT id INTO STRICT test_service FROM service_catalog WHERE active ORDER BY id LIMIT 1;

  INSERT INTO appointments (client_id, vehicle_id, service_id, tracking_id, appointment_date, appointment_time)
    VALUES (test_client, test_vehicle, test_service, 'SLOT-FIRST', '2099-01-05', '08:30') RETURNING id INTO original_id;

  BEGIN
    INSERT INTO appointments (client_id, vehicle_id, service_id, tracking_id, appointment_date, appointment_time)
      VALUES (test_client, test_vehicle, test_service, 'SLOT-SECOND', '2099-01-05', '08:30:00');
    RAISE EXCEPTION 'Duplicate reception slot was accepted';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS rejected_constraint = CONSTRAINT_NAME;
    IF rejected_constraint IS DISTINCT FROM 'appointments_active_slot_unique' THEN RAISE; END IF;
  END;

  IF EXISTS (SELECT 1 FROM appointments WHERE tracking_id = 'SLOT-SECOND') THEN
    RAISE EXCEPTION 'A rejected slot created an appointment';
  END IF;

  UPDATE appointments SET status = 'CANCELADO' WHERE id = original_id;
  INSERT INTO appointments (client_id, vehicle_id, service_id, tracking_id, appointment_date, appointment_time)
    VALUES (test_client, test_vehicle, test_service, 'SLOT-SECOND', '2099-01-05', '08:30');
END;
$$;

ROLLBACK;
