# clicks every distinct button on every screen (and inside the windows they open) and records what happened
import sys,json,time,hashlib;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));from env import *;from hx import *
STUB="""window.print=()=>{window.__pr=(window.__pr||0)+1};window.__wo=0;window.open=function(){window.__wo++;const d={write(){},writeln(){},close(){},open(){},body:{},title:''};return{document:d,close(){},focus(){},print(){},location:{},addEventListener(){},onload:null}};
window.__ext=0;['wa.me','whatsapp'].forEach(()=>{});"""
SKIP=['خروج','تسجيل الخروج','Logout','استبدال','مسح كل','حذف كل']
CAND="""()=>{const D=document.querySelector('#dlg');const inDlg=D&&D.open;const root=inDlg?D:document;
 const els=[...root.querySelectorAll(inDlg?'button,a.btn,[data-a],[data-e],summary':'#main button,#main a.btn,#main [data-a],#main [data-e],#main summary,header button,.top button')].filter(e=>e.offsetParent!==null&&!e.disabled&&!e.closest('[hidden]'));
 return els.map((e,i)=>({i,lab:(e.getAttribute('aria-label')||e.title||e.textContent||'').trim().replace(/\\s+/g,' ').slice(0,40),a:e.dataset.a||e.dataset.e||'',tag:e.tagName}))}"""
STATE="""()=>{const D=document.querySelector('#dlg');return{h:location.hash,dlg:!!(D&&D.open),dlgT:D&&D.open?(D.querySelector('h2,h3,.hd b,header')||{}).textContent?.trim().slice(0,40):'',main:document.querySelector('#main')?.innerHTML.length+'/'+(document.querySelector('#main')?.innerHTML||'').slice(-300),dl:(window.__dl||[]).length,pr:window.__pr||0,wo:window.__wo||0,toast:[...document.querySelectorAll('.toast,#toast')].map(t=>t.textContent).join('|').slice(0,80)}}"""
CLICK="""i=>{const D=document.querySelector('#dlg');const inDlg=D&&D.open;const root=inDlg?D:document;
 const els=[...root.querySelectorAll(inDlg?'button,a.btn,[data-a],[data-e],summary':'#main button,#main a.btn,#main [data-a],#main [data-e],#main summary,header button,.top button')].filter(e=>e.offsetParent!==null&&!e.disabled&&!e.closest('[hidden]'));
 const e=els[i];if(!e)return 'gone';if(e.tagName==='A'&&/^https?:/.test(e.getAttribute('href')||'')&&!e.dataset.a){window.__ext=(window.__ext||0)+1;return 'external'}e.click();return 'ok'}"""
def eff(a,b):
    c=[]
    if a['h']!=b['h']:c.append('انتقل لـ '+b['h'])
    if b['dlg'] and (not a['dlg'] or a['dlgT']!=b['dlgT']):c.append('فتح نافذة «'+(b['dlgT'] or '')+'»')
    if a['dlg'] and not b['dlg']:c.append('قفل النافذة')
    if b['dl']>a['dl']:c.append('نزّل ملف')
    if b['pr']>a['pr']:c.append('طباعة')
    if b['wo']>a['wo']:c.append('فتح صفحة')
    if a['main']!=b['main']:c.append('الشاشة اتغيرت')
    if b['toast'] and b['toast']!=a['toast']:c.append('رسالة: '+b['toast'][:50])
    return c
R=[]
with P() as p:
    b=p.chromium.launch();er=[];g=page(b,er);g.add_init_script(STUB);g.evaluate(STUB)
    g.on('filechooser',lambda fc:R.append(('file','اختيار ملف')))
    cons=[];g.on('console',lambda m:cons.append(m.text[:200]) if m.type=='error' else None)
    views=g.evaluate("()=>__e('VIEWS').map(v=>v[0])")
    def go(v):
        g.evaluate("v=>{const D=document.querySelector('#dlg');if(D&&D.open)D.close();location.hash=v;__e('FORCE=true');__e('render')()}",v);g.wait_for_timeout(350)
    seen=set()
    for v in views:
        go(v);cands=g.evaluate(CAND)
        for c in cands:
            sig=(v,c['a'] or c['lab'])
            if sig in seen or any(s in c['lab'] for s in SKIP):continue
            seen.add(sig)
            go(v);cs=g.evaluate(CAND);m=[x for x in cs if (x['a'] or x['lab'])==(c['a'] or c['lab'])]
            if not m:continue
            e0=len(er);s0=g.evaluate(STATE);r=g.evaluate(CLICK,m[0]['i']);g.wait_for_timeout(450);s1=g.evaluate(STATE)
            errs=er[e0:];E=eff(s0,s1)
            rec={'v':v,'lab':c['lab'],'a':c['a'],'res':r,'eff':E,'err':errs}
            # one level into a window it opened
            if s1['dlg'] and not s0['dlg']:
                inner=g.evaluate(CAND);sub=[]
                for d in inner:
                    if any(s in d['lab'] for s in SKIP+['إغلاق','Close','×','✕']):continue
                    k=(v,c['a'] or c['lab'],d['a'] or d['lab'])
                    if k in seen:continue
                    seen.add(k)
                    go(v);cs=g.evaluate(CAND);mm=[x for x in cs if (x['a'] or x['lab'])==(c['a'] or c['lab'])]
                    if not mm:continue
                    g.evaluate(CLICK,mm[0]['i']);g.wait_for_timeout(400);ins=g.evaluate(CAND);dd=[x for x in ins if (x['a'] or x['lab'])==(d['a'] or d['lab'])]
                    if not dd:continue
                    e1=len(er);t0=g.evaluate(STATE);rr=g.evaluate(CLICK,dd[0]['i']);g.wait_for_timeout(450);t1=g.evaluate(STATE)
                    sub.append({'lab':d['lab'],'a':d['a'],'res':rr,'eff':eff(t0,t1),'err':er[e1:]})
                rec['sub']=sub
            R.append(rec);print(json.dumps(rec,ensure_ascii=False)[:300],flush=True)
    json.dump({'R':R,'cons':cons[:50]},open(TMP+'/crawl.json','w'),ensure_ascii=False)
    b.close()
print('DONE',len(R))
