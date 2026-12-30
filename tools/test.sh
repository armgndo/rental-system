#!/bin/sh
# runs the checks. QUICK: core + database. Default adds the browser checks. FULL=1 also clicks every button.
# first time only: sh tests/browser/local/setup.sh
set -e
cd "$(dirname "$0")/.."
echo "== build";            python3 tools/make.py all
echo "== RentalCore";       node tests/core/core.test.js | tail -1
echo "== database";         (cd db && [ -d node_modules ] || npm i >/dev/null; node test.js | tail -1)
[ -n "$QUICK" ] && exit 0
B=tests/browser; L=$B/local
echo "== server rules + every number";  sh $L/reset.sh >/dev/null; python3 $B/rules_and_numbers.py | tail -1
echo "== insurance tabs";               sh $L/reset.sh >/dev/null; python3 $B/insurance.py | tail -1
echo "== end to end (103 steps)";       sh $L/reset.sh >/dev/null; python3 $B/e2e.py | grep -c "✅" ; python3 -c "print('see', __import__('tempfile').gettempdir()+'/e2e.json')"
if [ -n "$FULL" ]; then echo "== every button"; sh $L/reset.sh >/dev/null; python3 $B/click_everything.py | tail -1; fi
