#!/bin/sh
# fresh test database: Supabase stand-ins + db/01_schema.sql + db/02_app.sql, then restart REST and auth
cd "$(dirname "$0")"; ROOT=../../..; L=${TMPDIR:-/tmp}
sh start.sh
pkill -f "postgrest pgrst.conf"; sleep 0.5
node q.js "select pg_terminate_backend(pid) from pg_stat_activity where datname='t3' and pid<>pg_backend_pid()" >/dev/null
node q.js "drop database if exists t3" >/dev/null && node q.js "create database t3" >/dev/null
node q.js "do \$\$ begin if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin noinherit; create role authenticated nologin noinherit; create role service_role nologin noinherit bypassrls; create role authenticator login password 'pw' noinherit; grant anon, authenticated, service_role to authenticator; end if; end \$\$" >/dev/null
DB=t3 node q.js -f supa_local_db.sql >/dev/null; DB=t3 node q.js -f $ROOT/db/01_schema.sql; DB=t3 node q.js -f $ROOT/db/02_app.sql
(./postgrest pgrst.conf > $L/rental-pgrst.log 2>&1 &) ; sleep 1.5
pkill -f "node server.js"; (node server.js > $L/rental-srv.log 2>&1 &); sleep 1
