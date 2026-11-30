#!/usr/bin/env bash
# Runs schema, seed and SQL tests against a throwaway PostgreSQL 15 container.
set -euo pipefail
cd "$(dirname "$0")/.."

NAME="app_taller_pgtest_$$"
cleanup() { docker rm -f "$NAME" >/dev/null 2>&1 || true; }
trap cleanup EXIT

docker run -d --rm --name "$NAME" -e POSTGRES_PASSWORD=test postgres:15 >/dev/null
until docker exec "$NAME" pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done
sleep 2 # the entrypoint restarts the server once after init

psql_run() { docker exec -i "$NAME" psql -U postgres -v ON_ERROR_STOP=1 -q "$@"; }

psql_run -c "create role anon nologin; create role authenticated nologin; create role service_role nologin;"
for f in schema.sql seed.sql tests/private-table-policies.sql tests/reception-slots.sql tests/booking-authority.sql; do
  echo "==> $f"
  psql_run < "$f" > /dev/null
done
echo "SQL tests passed"
