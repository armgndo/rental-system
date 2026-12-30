// local stand-in for Supabase: REST via PostgREST, a tiny auth service, and the app page
const http = require('http'), crypto = require('crypto'), fs = require('fs'), { Client } = require('pg');
const SECRET = 'local-test-secret-local-test-secret-123456', PAGE = process.env.PAGE || require('path').join(__dirname,'..','..','..','out','test-tables.html');
let db; const conn = () => { db = new Client({ host: '/tmp', port: 54329, user: 'postgres', password: 'pw', database: 't3' }); db.on('error', () => setTimeout(conn, 500)); db.connect().catch(() => setTimeout(conn, 500)); }; conn();
const b64 = x => Buffer.from(typeof x === 'string' ? x : JSON.stringify(x)).toString('base64url');
const jwt = u => { const h = b64({ alg: 'HS256', typ: 'JWT' }), p = b64({ sub: u.id, email: u.email, role: 'authenticated', aud: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 });
  return h + '.' + p + '.' + crypto.createHmac('sha256', SECRET).update(h + '.' + p).digest('base64url'); };
const verify = t => { try { const [h, p, s] = t.split('.'); if (crypto.createHmac('sha256', SECRET).update(h + '.' + p).digest('base64url') !== s) return null; return JSON.parse(Buffer.from(p, 'base64url')); } catch (e) { return null; } };
const user = u => ({ id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() });
const session = u => ({ access_token: jwt(u), token_type: 'bearer', expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, refresh_token: 'r.' + u.id, user: user(u) });
const body = req => new Promise(r => { let s = ''; req.on('data', c => s += c); req.on('end', () => { try { r(JSON.parse(s || '{}')) } catch (e) { r({}) } }) });
const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'access-control-expose-headers': '*' };
const send = (res, code, o) => { res.writeHead(code, { 'content-type': 'application/json', ...cors }); res.end(JSON.stringify(o)); };
http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x');
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  if (u.pathname === '/' || u.pathname === '/index.html') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(PAGE)); }
  if (u.pathname.startsWith('/rest/v1/')) {
    if (process.env.LOGPUT && u.pathname.endsWith('/rpc/put_doc')) { let b = ''; req.on('data', c => { b += c; }); req.on('end', () => { try { const j = JSON.parse(b); fs.appendFileSync(require('os').tmpdir()+'/puts.log', j.col + ':' + j.d.id + ' v' + j.d._v + '\n'); } catch (e) {} }); }
    const h = { ...req.headers, host: '127.0.0.1:3000' }; if (!verify(String(h.authorization || '').slice(7))) delete h.authorization;
    const p = http.request({ host: '127.0.0.1', port: 3000, path: req.url.slice(8), method: req.method, headers: h }, r => { res.writeHead(r.statusCode, { ...r.headers, ...cors }); r.pipe(res); });
    p.on('error', e => send(res, 502, { message: e.message })); return req.pipe(p);
  }
  if (u.pathname.startsWith('/auth/v1/')) {
    const path = u.pathname.slice(9), B = req.method === 'POST' ? await body(req) : {};
    try {
      if (path === 'signup') { const r = await db.query(`insert into auth.users (email, encrypted_password) values (lower($1), extensions.crypt($2, extensions.gen_salt('bf'))) returning id, email`, [B.email, B.password]).catch(e => null);
        if (!r) return send(res, 422, { code: 422, error_code: 'user_already_exists', msg: 'User already registered', message: 'User already registered' }); return send(res, 200, session(r.rows[0])); }
      if (path === 'token') { const g = u.searchParams.get('grant_type');
        if (g === 'password') { const r = await db.query(`select id, email from auth.users where email = lower($1) and encrypted_password = extensions.crypt($2, encrypted_password)`, [B.email, B.password]);
          if (!r.rows.length) return send(res, 400, { error: 'invalid_grant', error_description: 'Invalid login credentials', error_code: 'invalid_credentials', msg: 'Invalid login credentials' }); return send(res, 200, session(r.rows[0])); }
        if (g === 'refresh_token') { const id = String(B.refresh_token || '').slice(2); const r = await db.query(`select id, email from auth.users where id::text = $1`, [id]); if (!r.rows.length) return send(res, 400, { error: 'invalid_grant' }); return send(res, 200, session(r.rows[0])); } }
      if (path === 'user') { const c = verify(String(req.headers.authorization || '').slice(7)); if (!c) return send(res, 401, { msg: 'no' }); return send(res, 200, user({ id: c.sub, email: c.email })); }
      if (path === 'logout') { res.writeHead(204, cors); return res.end(); }
    } catch (e) { return send(res, 500, { msg: e.message }); }
    return send(res, 404, { msg: 'not here' });
  }
  send(res, 404, { msg: 'not found' });
}).listen(8787, () => console.log('local supabase on 8787'));
