#!/bin/sh
# start the local copy of Supabase (database, REST, auth) if it is not running
cd "$(dirname "$0")"; B=$PWD/node_modules/@embedded-postgres/linux-x64/native/bin; DB=${PGDATA:-/tmp/rental-pg}; L=${TMPDIR:-/tmp}
su pgu -c "$B/pg_ctl -D $DB status" >/dev/null 2>&1 || { su pgu -c "$B/pg_ctl -D $DB -o '-p 54329 -k /tmp' -l $L/rental-pg.log start" >/dev/null; sleep 3; }
pgrep -f "postgrest pgrst.conf" >/dev/null || { (./postgrest pgrst.conf > $L/rental-pgrst.log 2>&1 &); sleep 1.5; }
pgrep -f "node server.js" >/dev/null || { (node server.js > $L/rental-srv.log 2>&1 &); sleep 1; }
