#!/usr/bin/env python3
"""Builds the program. Everything lands in out/.

  python3 tools/make.py artifact     out/app.html          work copy that runs inside Claude (browser storage)
  python3 tools/make.py live         out/live-site.zip     current work site on Netlify (Supabase, one «docs» table)
  python3 tools/make.py test         out/test-site.zip     test site on Netlify (Supabase relational tables + speed fixes)
  python3 tools/make.py all          all three, plus out/app-full.html and out/test-tables.html used by the browser tests

The work copy and the work site are built without the test-only parts (RentalCore wiring, year lock, new insurance tabs)
until those are approved for work use.
"""
import os, sys, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'out')
T = os.path.join(ROOT, 'tools')
WORK_FLAGS = ['NEWF', 'NEWF2']                               # what the work copy has today
TEST_FLAGS = ['CORE', 'LOCK', 'NEWF', 'NEWF2', 'INS2']       # everything, for the test site


def run(args, env=None):
    r = subprocess.run([sys.executable] + args, cwd=ROOT, env=env, capture_output=True, text=True)
    if r.returncode:
        sys.exit(r.stdout + r.stderr)


def app(flags, out):
    env = {k: v for k, v in os.environ.items() if k not in ('CORE', 'LOCK', 'NEWF', 'NEWF2', 'INS2')}
    env.update({f: '1' for f in flags}); env['OUT'] = out
    run([os.path.join(T, 'build_app.py')], env)
    syntax(out)
    return out


def syntax(path):
    """the last inline script (the program) must parse"""
    js = "const s=require('fs').readFileSync(process.argv[1],'utf8');const m=[...s.matchAll(/<script>([\\s\\S]*?)<\\/script>/g)].pop()[1];try{new Function(m)}catch(e){console.log(e.message);process.exit(1)}"
    r = subprocess.run(['node', '-e', js, path], capture_output=True, text=True)
    if r.returncode:
        sys.exit('syntax error in ' + path + ': ' + r.stdout)


def main(target):
    os.makedirs(OUT, exist_ok=True)
    done = []
    if target in ('artifact', 'all'):
        done.append(app(WORK_FLAGS, os.path.join(OUT, 'app.html')))
    if target in ('live', 'all'):
        a = app(WORK_FLAGS, os.path.join(OUT, 'app-work.html'))
        run([os.path.join(T, 'cloud_docs.py'), a, os.path.join(OUT, 'live.html')])
        run([os.path.join(T, 'site_zip.py'), os.path.join(OUT, 'live.html'), os.path.join(OUT, 'live-site.zip')])
        done.append(os.path.join(OUT, 'live-site.zip'))
    if target in ('test', 'all'):
        a = app(TEST_FLAGS, os.path.join(OUT, 'app-full.html'))
        run([os.path.join(T, 'cloud_tables.py'), a, os.path.join(OUT, 'test-tables.html')])
        run([os.path.join(T, 'site_zip.py'), os.path.join(OUT, 'test-tables.html'), os.path.join(OUT, 'test-site.zip')])
        done.append(os.path.join(OUT, 'test-site.zip'))
    if not done:
        sys.exit(__doc__)
    for d in done:
        print('built', os.path.relpath(d, ROOT), os.path.getsize(d), 'bytes')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else '')
