# how the current version behaves with the bigger data: opening time, memory, each screen's render time
import sys,time,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));from env import *;from hx import *
with P() as p:
    b=p.chromium.launch(args=['--enable-precise-memory-info']);c=newctx(b);g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.goto('http://localhost:8787/');login(g,'boss','test-pass-1')
    t=time.time();g.wait_for_function("()=>{try{return __e('SLOADED')&&__e('D').invoices.length>20000}catch(e){return false}}",timeout=600000);t1=time.time()-t
    g.wait_for_timeout(3000)
    mem=g.evaluate("()=>Math.round(performance.memory.usedJSHeapSize/1048576)")
    n=g.evaluate("()=>Object.values(__e('D')).reduce((a,x)=>a+(Array.isArray(x)?x.length:0),0)")
    print(f'records {n}, open+load {t1:.1f}s, heap {mem} MB',flush=True)
    views=g.evaluate("()=>__e('VIEWS').map(v=>v[0])")
    R={}
    for v in [x for x in views if x!='perf']+['perf']:
        ms=g.evaluate("async v=>{const t=performance.now();location.hash=v;__e('FORCE=true');await __e('render')();await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));return Math.round(performance.now()-t)}",v);R[v]=ms;print(f'  {v:12s} {ms:6d} ms',flush=True)
    for v,ms in sorted(R.items(),key=lambda x:-x[1]):print(f'  {v:12s} {ms:6d} ms')
    for fn in ["GL()","autoGL()"]:
        ms=g.evaluate("f=>{const t=performance.now();__e(f);return Math.round(performance.now()-t)}",fn);print(f'  {fn:12s} {ms:6d} ms')
    print('errors',er[:3]);b.close()
