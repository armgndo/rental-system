#!/bin/sh
# one-time: tools for the local copy of Supabase (PostgreSQL, PostgREST) and the browser
set -e
cd "$(dirname "$0")"
[ -f package.json ] || npm init -y >/dev/null
npm i embedded-postgres@17.2.0-beta.15 pg >/dev/null
[ -x postgrest ] || { curl -sSL -o pgrst.tar.xz https://github.com/PostgREST/postgrest/releases/download/v12.2.3/postgrest-v12.2.3-linux-static-x64.tar.xz && tar xf pgrst.tar.xz && rm pgrst.tar.xz; }
pip install playwright >/dev/null 2>&1 || true
python3 -m playwright install chromium >/dev/null 2>&1 || true
# PostgreSQL refuses to run as root: a plain user owns the database folder
id pgu >/dev/null 2>&1 || useradd -m pgu 2>/dev/null || true
DB=${PGDATA:-/tmp/rental-pg}
if [ ! -f "$DB/PG_VERSION" ]; then mkdir -p "$DB"; chown pgu "$DB" 2>/dev/null || true; echo pw > /tmp/rental-pw; chmod 644 /tmp/rental-pw
  su pgu -c "node_modules/@embedded-postgres/linux-x64/native/bin/initdb -D $DB -U postgres --pwfile=/tmp/rental-pw -A md5 -E UTF8 --locale=C.UTF-8" >/dev/null; fi
echo ready
