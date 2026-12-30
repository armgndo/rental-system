import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from env import *
import json
from playwright.sync_api import sync_playwright as P
SRC=open(PAGE,encoding='utf-8').read()
i=SRC.rindex('applyLang();init();');SRC=SRC[:i]+'window.__e=s=>eval(s);'+SRC[i:]
INIT="""window.SB_URL_TEST='http://localhost:8787';window.__autoYes=true;window.__noFmt39=true;
(()=>{const B=new Map(),cu=URL.createObjectURL.bind(URL);URL.createObjectURL=o=>{const u=cu(o);B.set(u,o);return u};
const ck=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download){const b=B.get(this.href);window.__dl=window.__dl||[];const rec=[this.download,b?b.size:0,''];window.__dl.push(rec);if(b&&b.text)b.slice(0,400).text().then(t=>rec[2]=t.slice(0,120));return}return ck.call(this)}})();"""
CTX={}
def newctx(b):
    c=b.new_context(viewport={'width':1440,'height':1000});c.add_init_script(INIT)
    c.route('**/localhost:8787/',lambda r:r.fulfill(body=SRC,content_type='text/html; charset=utf-8'))
    return c
def login(g,u,p):
    g.wait_for_selector('#lg_go',timeout=30000)
    if g.query_selector('#lg_n'):g.fill('#lg_n','المدير')
    g.fill('#lg_u',u);g.fill('#lg_p',p);g.click('#lg_go')
def loaded(g,n=100,t=120000):
    g.wait_for_function(f"()=>{{try{{return __e('D').cars.length>={n}&&__e('SLOADED')}}catch(e){{return false}}}}",timeout=t);g.wait_for_timeout(1500)
def page(b,er,w=1440,h=1000):
    # same signature as the old helper: a signed-in admin page with the test data loaded
    if 'c' not in CTX:CTX['c']=newctx(b)
    g=CTX['c'].new_page();g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('http://localhost:8787/');loaded(g);return g
def page(b,er,w=1440,h=1000):
    # a signed-in admin page; on an empty database it creates the admin and moves the test backup in first
    if 'c' not in CTX:CTX['c']=newctx(b)
    g=CTX['c'].new_page();g.on('pageerror',lambda e:er.append(str(e)[:300]))
    g.goto('http://localhost:8787/');g.wait_for_function("()=>{try{return ['login','setup','in'].includes(__e('AUTH'))}catch(e){return false}}",timeout=30000)
    a=g.evaluate("()=>__e('AUTH')")
    if a=='setup':
        login(g,'boss','test-pass-1');g.wait_for_function("()=>__e('AUTH')==='in'",timeout=30000)
        X=json.load(open(DATA))
        g.evaluate("async x=>{const o={...x};delete o.replaceAll;await __e('putSettings')(x.settings);return await __e('bulk')(o)}",X);g.reload()
    elif a=='login':
        login(g,'boss','test-pass-1')
    loaded(g,131);return g
