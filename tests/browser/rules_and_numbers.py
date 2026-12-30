# Phase 3 checks on a local copy of Supabase: move the test backup in, compare every number, then the server rules
import sys,json,time,subprocess
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));from env import *;from hx import *
R=[];ok=lambda n,c,i='':(R.append((n,bool(c),str(i)[:200])),print(('✅' if c else '❌'),n,'—',str(i)[:200]))
X=json.load(open(DATA))

J2="()=>{const K=v=>Array.isArray(v)?'['+v.map(K).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).filter(k=>k!=='_v').sort().map(k=>JSON.stringify(k)+':'+K(v[k])).join(',')+'}':JSON.stringify(v);const D=__e('D');return K({arrears:__e('arrearsData')(),billed:Object.fromEntries(D.contracts.map(k=>[k.id,__e('billedRanges')(k.id)])),linePaid:Object.fromEntries(D.invoices.map(i=>[i.id,__e('linePaid')(i)])),invPaid:Object.fromEntries(D.invoices.map(i=>[i.id,__e('invPaid')(i)])),calc:Object.fromEntries(D.contracts.map(k=>[k.id,__e('calc')(k)]))})}"
def norm(o):
    if isinstance(o,dict):return {k:norm(v) for k,v in sorted(o.items())}
    if isinstance(o,list):
        if o and all(isinstance(x,list) and x and isinstance(x[0],str) for x in o):return sorted(norm(x) for x in o)
        return [norm(x) for x in o]
    return o
with P() as p:
    b=p.chromium.launch();er=[]
    # 1) reference numbers: the same program with the same data, stored in the browser (old way)
    ref=b.new_page();ref.goto('about:blank')
    ref.route('**/ref.html',lambda r:r.fulfill(body=(lambda s:(lambda i:s[:i]+'window.__e=s=>eval(s);'+s[i:])(s.rindex('applyLang();init();')))(open(FULL,encoding='utf-8').read()),content_type='text/html; charset=utf-8'))
    ref.goto('http://localhost:8787/ref.html');ref.wait_for_timeout(2500)
    ref.evaluate("x=>{const D=__e('D');for(const c of __e('COLS'))D[c]=x[c]||[];__e('S').branches=x.settings.branches;Object.assign(__e('S'),x.settings);__e('render')()}",X);ref.wait_for_timeout(1500)
    gold=norm(ref.evaluate("()=>__e("+json.dumps('('+J+')()')+")"))
    gold['x_arrears']=ref.evaluate(J2)
    TXT="async v=>{location.hash=v;__e('FORCE=true');await __e('render')();await new Promise(r=>setTimeout(r,300));return document.querySelector('#main').innerText.replace(/\\s+/g,' ')}"
    reft={v:ref.evaluate(TXT,v) for v in ['dashboard','contracts','customers','arrears','invoices','payments','expenses','reports','accounts','dep','perf']};ref.close()
    # 2) first sign-up becomes the admin
    c=newctx(b);g=c.new_page();g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('http://localhost:8787/')
    g.wait_for_selector('#lg_n',timeout=30000);ok('أول دخول: شاشة إنشاء حساب المدير',True)
    login(g,'boss','test-pass-1');g.wait_for_function("()=>__e('AUTH')==='in'",timeout=30000);ok('حساب المدير اتعمل ودخل',True)
    # 3) move the test backup in
    t=time.time();n=g.evaluate("async x=>{const o={...x};delete o.replaceAll;await __e('putSettings')(x.settings);try{return await __e('bulk')(o)}catch(e){return 'ERR '+(e.raw||e.message)+' '+e.code}}",X);print(n)
    ok('نقل النسخة الاحتياطية التجريبية',n>3000,f'{n} سجل في {time.time()-t:.1f} ث')
    g.reload();loaded(g,131)
    cnt=g.evaluate("()=>Object.fromEntries(__e('COLS').map(c=>[c,__e('D')[c].length]))")
    exp={k:len(v) for k,v in X.items() if isinstance(v,list)}
    ok('كل السجلات رجعت بعد فتح الصفحة من جديد',all(cnt.get(k)==v for k,v in exp.items()),{k:(cnt.get(k),v) for k,v in exp.items() if cnt.get(k)!=v} or 'كله متطابق')
    same=g.evaluate("x=>{const K=v=>Array.isArray(v)?'['+v.map(K).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).filter(k=>k!=='_v').sort().map(k=>JSON.stringify(k)+':'+K(v[k])).join(',')+'}':JSON.stringify(v);const D=__e('D');let bad=[];for(const c of Object.keys(x)){if(!Array.isArray(x[c]))continue;const m=new Map(D[c].map(o=>[o.id,o]));for(const o of x[c]){const y={...m.get(o.id)};delete y._v;if(K(o)!==K(y))bad.push(c+':'+o.id)}}return bad}",X)
    ok('كل خانة في كل سجل رجعت زي ما هي بالظبط',not same,same[:5])
    open(TMP+'/x_new.json','w').write(g.evaluate(J2));open(TMP+'/x_gold.json','w').write(gold['x_arrears'])
    new=norm(g.evaluate("()=>__e("+json.dumps('('+J+')()')+")"));new['x_arrears']=g.evaluate(J2)
    diff=[k for k in gold if gold[k]!=new.get(k)]
    ok('كل الأرقام (العقود، القيود، الميزان، الميزانية، الإهلاك، الفواتير، المتأخرات، المدفوع لكل بند، الفترات المفوترة) متطابقة',not diff,diff or 'متطابقة')
    TXT2=TXT.replace("location.hash=v;","location.hash=v;await new Promise(r=>setTimeout(r,50));__e('TBLMAX=1e9');");newt={v:g.evaluate(TXT2,v) for v in ['dashboard','contracts','customers','arrears','invoices','payments','expenses','reports','accounts','dep','perf']}
    dv=[v for v in reft if reft[v]!=newt[v]]
    for v in dv[:2]:
        a,b2=reft[v],newt[v];i=next((i for i in range(min(len(a),len(b2))) if a[i]!=b2[i]),min(len(a),len(b2)));print('TXTDIFF',v,'|',a[max(0,i-80):i+80],'|',b2[max(0,i-80):i+80])
    ok('(مع عرض كل الصفوف) نص كل شاشة (الرئيسية، العقود، العملاء، المتأخرات، الفواتير، السندات، المصروفات، التقارير، الحسابات، الإهلاك، الأداء) زي القديم بالحرف',not dv,dv or 'متطابق')
    g.evaluate("()=>__e('TBLMAX=300')")
    g.evaluate("async()=>{location.hash='invoices';__e('FORCE=true');await __e('render')()}");g.wait_for_timeout(500)
    n0=g.evaluate("()=>document.querySelectorAll('#main table tbody tr').length");g.click('.more4 button');g.wait_for_timeout(800)
    n1=g.evaluate("()=>document.querySelectorAll('#main table tbody tr').length")
    ok('زرار «عرض كمان» في الفواتير بيعرض باقي الصفوف',n1>n0,f'{n0} ← {n1}')
    # 4) the server rules, through the program itself
    def tryput(col,o):return g.evaluate("async([c,o])=>{try{await __e('put')(c,o);return 'OK'}catch(e){return e.ar||e.message}}",[col,o])
    cars=g.evaluate("()=>__e('D').cars.filter(c=>!['مباعة','سكراب'].includes(c.status)).slice(0,2)")
    r=tryput('cars',{**cars[1],'plate':cars[0]['plate']});ok('لوحة متكررة: السيرفر رفض',r!='OK',r)
    r=tryput('cars',{**cars[1],'chassis':cars[0]['chassis']});ok('شاسيه متكرر: السيرفر رفض',r!='OK' or not cars[0].get('chassis'),r)
    k=g.evaluate("()=>__e('D').contracts.find(k=>!k.closed)");free=g.evaluate("id=>__e('D').cars.find(c=>c.id!==id&&!__e('D').contracts.some(k=>!k.closed&&k.carId===c.id)&&!['مباعة','سكراب'].includes(c.status))",k['carId'])
    r=tryput('contracts',{'id':'kx1','no':99999,'customerId':k['customerId'],'carId':k['carId'],'start':'2026-12-28T10:00'});ok('عقد تاني مفتوح على نفس السيارة: السيرفر رفض',r!='OK',r)
    print('free',free and free['id'],flush=True)
    stale=g.evaluate("id=>({...__e('byId')('cars',id)})",free['id']);print('stale ok',stale.get('_v'),flush=True)
    raw=lambda col,o:g.evaluate("async([c,o])=>{const T=new Promise(r=>setTimeout(()=>r('TIMEOUT'),15000));const w=(async()=>{const{error}=await __e('sb').rpc('put_doc',{col:c,d:o});return error?__e('arErr')(error).ar:'OK'})();return await Promise.race([w,T])}",[col,o])
    r1=raw('cars',{**stale,'color':'أحمر'});r2=raw('cars',{**stale,'color':'أزرق'})
    ok('موظفين عدّلوا نفس السيارة: الأول اتحفظ والتاني اترفض',r1=='OK' and r2!='OK',f'{r1} / {r2}')
    r=g.evaluate("async id=>{try{await __e('del')('customers',id);return 'OK'}catch(e){return e.ar||e.message}}",k['customerId']);ok('حذف عميل عليه عقود: السيرفر رفض',r!='OK',r)
    acc=g.evaluate("()=>__e('D').accounts.filter(a=>__e('D').accounts.some(x=>x.parent===a.id))[0].id")
    r=tryput('entries',{'id':'ex1','no':9999,'date':'2026-12-28','desc':'اختبار','lines':[{'a':acc,'dr':10,'cr':0},{'a':acc,'dr':0,'cr':10}]});ok('قيد على حساب رئيسي: السيرفر رفض',r!='OK',r)
    leaf=g.evaluate("()=>__e('D').accounts.filter(a=>!__e('D').accounts.some(x=>x.parent===a.id)).slice(0,2).map(a=>a.id)")
    r=tryput('entries',{'id':'ex2','no':9998,'date':'2026-12-28','desc':'اختبار','lines':[{'a':leaf[0],'dr':10,'cr':0},{'a':leaf[1],'dr':0,'cr':9}]});ok('قيد غير متوازن: السيرفر رفض',r!='OK',r)
    r=tryput('entries',{'id':'ex3','no':9997,'date':'2026-12-28','desc':'اختبار','lines':[{'a':leaf[0],'dr':10,'cr':0},{'a':leaf[1],'dr':0,'cr':10}]});ok('قيد متوازن على حسابات فرعية: اتحفظ',r=='OK',r)
    g.evaluate("async()=>{await __e('putSettings')({lockTo:'2025-12-31'})}");g.wait_for_timeout(500)
    r=tryput('expenses',{'id':'xp25','date':'2025-06-01','category':'أخرى','amount':5});ok('مصروف في سنة 2025 المقفولة: السيرفر رفض',r!='OK',r)
    old=g.evaluate("()=>__e('D').invoices.find(i=>i.date<='2025-12-31')");r=tryput('invoices',{**old,'billTo':'تعديل'});ok('تعديل فاتورة في السنة المقفولة: السيرفر رفض',r!='OK',r)
    r=raw('expenses',{'id':'xp25b','date':'2025-06-01','category':'أخرى','amount':5});ok('نفس المصروف مبعوت للسيرفر مباشرة (من غير البرنامج): السيرفر رفض',r!='OK',r)
    r=raw('invoices',{**old,'billTo':'تعديل'});ok('نفس الفاتورة مبعوتة للسيرفر مباشرة: السيرفر رفض',r!='OK',r)
    r=tryput('expenses',{'id':'xp26','date':'2026-12-28','category':'أخرى','amount':5});ok('مصروف 2026: اتحفظ',r=='OK',r)
    # 5) a branch employee sees only his branch
    brs=g.evaluate("()=>__e('S').branches||[]")
    if len(brs)<2:
        g.evaluate("async()=>{const b=[...(__e('S').branches||[{id:'main',name:'الرئيسي'}])];b.push({id:'jh',name:'الجهراء'});await __e('putSettings')({branches:b})}");brs=g.evaluate("()=>__e('S').branches")
    b2=brs[1]['id'];cid=cars[0]['id']
    g.evaluate("async([id,b])=>{await __e('put')('cars',{...__e('byId')('cars',id),branch:b})}",[cid,b2])
    uid=g.evaluate("""async b=>{const tmp=supabase.createClient(__e('SB_URL'),__e('SB_KEY'),{auth:{persistSession:false,autoRefreshToken:false,storageKey:'x'}});const r=await tmp.auth.signUp({email:__e('EMAIL')('jahra'),password:'test-pass-2'});
      const{error}=await __e('sb').from('members').insert({user_id:r.data.user.id,username:'jahra',name:'موظف الجهراء',role:'user',perms:{views:['dashboard','cars','contracts'],edit:true,del:false,branch:b}});return error?error.message:r.data.user.id}""",b2)
    ok('إضافة موظف لفرع تاني',len(uid)==36,uid)
    c2=newctx(b);g2=c2.new_page();g2.on('pageerror',lambda e:er.append(str(e)[:300]));g2.goto('http://localhost:8787/');login(g2,'jahra','test-pass-2')
    g2.wait_for_function("()=>__e('AUTH')==='in'",timeout=30000);g2.wait_for_function("()=>__e('SLOADED')&&__e('D').cars.length>0",timeout=60000);g2.wait_for_timeout(1500)
    sc=g2.evaluate("()=>__e('D').cars.map(c=>c.id)");ok('موظف الفرع شايف عربيات فرعه بس (من السيرفر)',sc==[cid],f'{len(sc)} سيارة')
    r=g2.evaluate("async id=>{try{await __e('put')('cars',{...(await __e('sb').rpc('get_docs',{col:'cars'})).data[0]?.doc,id,status:'صيانة'});return 'OK'}catch(e){return e.ar||e.message}}",cars[1]['id'])
    ok('موظف الفرع ميقدرش يعدّل عربية فرع تاني',r!='OK',r)
    r=g2.evaluate("async()=>{try{await __e('putSettings')({lockTo:'2026-12-31'});return 'OK'}catch(e){return e.ar||e.message}}");ok('موظف ميقدرش يغيّر قفل السنة',r!='OK',r)
    # 6) audit log
    a=g.evaluate("async()=>{const{data,error}=await __e('sb').from('audit_log').select('tbl,action,user_id').order('id',{ascending:false}).limit(5);return error?error.message:data}")
    ok('سجل التدقيق بيسجل مين عدّل',isinstance(a,list) and len(a)>0 and a[0]['user_id'],a[:2] if isinstance(a,list) else a)
    r=g.evaluate("async()=>{const{error,count}=await __e('sb').from('audit_log').delete({count:'exact'}).gt('id',0);return error?'رفض':count}");ok('محدش يقدر يمسح سجل التدقيق',r=='رفض' or r==0,r)
    # 7) full restore (replace everything)
    r=g.evaluate("async x=>{try{await __e('bulk')({...x,replaceAll:true});return 'OK'}catch(e){return e.ar||e.message}}",X);ok('استبدال كامل والسنة مقفولة: اترفض لحد ما القفل يتفتح',r!='OK',r)
    g.evaluate("async()=>{await __e('putSettings')({lockTo:''})}");g.wait_for_timeout(500)
    r=g.evaluate("async x=>{try{const o={...x};await __e('bulk')({...o,replaceAll:true});return 'OK'}catch(e){return e.ar||e.message}}",X)
    g.reload();loaded(g,131)
    cnt=g.evaluate("()=>Object.fromEntries(__e('COLS').map(c=>[c,__e('D')[c].length]))")
    ok('استبدال كامل بالنسخة الاحتياطية: البيانات بقت زي النسخة بالظبط',r=='OK' and all(cnt.get(k)==v for k,v in exp.items()),r if r!='OK' else {k:(cnt.get(k),v) for k,v in exp.items() if cnt.get(k)!=v} or 'متطابق')
    new2x=g.evaluate(J2);new2=norm(g.evaluate("()=>__e("+json.dumps('('+J+')()')+")"));new2['x_arrears']=new2x;d2=[k for k in gold if gold[k]!=new2.get(k)]
    ok('الأرقام بعد الاستبدال الكامل متطابقة',not d2,d2 or 'متطابقة')
    print('page errors:',er[:5]);b.close()
print(f"\n{sum(1 for r in R if r[1])} passed, {sum(1 for r in R if not r[1])} failed")
json.dump(R,open(TMP+'/p3t.json','w'),ensure_ascii=False)
