# where the time goes on one screen (CPU profile, top functions by own time and by total)
import sys,time,json,collections;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));from env import *;from hx import *
V=sys.argv[1] if len(sys.argv)>1 else 'reports'
with P() as p:
    b=p.chromium.launch();c=newctx(b);g=c.new_page()
    g.goto('http://localhost:8787/');login(g,'boss','test-pass-1')
    g.wait_for_function("()=>{try{return __e('SLOADED')&&__e('D').invoices.length>20000}catch(e){return false}}",timeout=600000);g.wait_for_timeout(2000)
    cdp=c.new_cdp_session(g);cdp.send('Profiler.enable');cdp.send('Profiler.setSamplingInterval',{'interval':2000});cdp.send('Profiler.start')
    t=time.time();g.evaluate("async v=>{location.hash=v;__e('FORCE=true');await __e('render')();await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)))}",V);print(V,f'{time.time()-t:.1f}s')
    prof=cdp.send('Profiler.stop')['profile'];nodes={n['id']:n for n in prof['nodes']}
    self_=collections.Counter();par={}
    for n in prof['nodes']:
        for ch in n.get('children',[]):par[ch]=n['id']
    dt=prof['timeDeltas'];cnt=collections.Counter(prof['samples'])
    tot=collections.Counter()
    for nid,k in cnt.items():
        f=nodes[nid]['callFrame'];self_[f"{f['functionName'] or '(anon)'}:{f['lineNumber']}"]+=k
        seen=set();x=nid
        while x in nodes:
            f=nodes[x]['callFrame'];key=f"{f['functionName'] or '(anon)'}:{f['lineNumber']}"
            if key not in seen:tot[key]+=k;seen.add(key)
            x=par.get(x)
    S=sum(cnt.values())
    print('SELF');[print(f'  {k:40s} {v*100/S:5.1f}%') for k,v in self_.most_common(12)]
    print('TOTAL');[print(f'  {k:40s} {v*100/S:5.1f}%') for k,v in tot.most_common(25)]
    b.close()
