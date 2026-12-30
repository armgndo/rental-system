# builds the single-page program from app/base.html + app/ext/*.js + app/core/core.js
# flags (environment): CORE LOCK NEWF NEWF2 INS2 ; output: OUT (default out/app.html)
import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP=os.path.join(ROOT,'app');VENDOR=os.path.join(ROOT,'vendor')
OUT=os.environ.get('OUT') or os.path.join(ROOT,'out','app.html')
os.makedirs(os.path.dirname(OUT),exist_ok=True)
import re,json
def page():
    # the page is assembled from the files listed in app/page.list (the program's code is in app/src/)
    L=[l.strip() for l in open(os.path.join(APP,'page.list'),encoding='utf-8') if l.strip() and not l.startswith('#')]
    return ''.join(open(os.path.join(ROOT,p),encoding='utf-8').read() for p in L)
s=page()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:80],s.count(a)); s=s.replace(a,b)
def blank(i,c):
    global s
    s,n=re.subn(r'(<script[^>]*id="%s"[^>]*>)(.*?)(</script>)'%i,lambda m:m.group(1)+c+m.group(3),s,flags=re.S);assert n==1,i
blank('fleetSeed','{"cars":[],"invs":[]}');blank('paidSeed','[]')
s,n=re.subn(r'<script[^>]*id="pendXlsx"[^>]*>.*?</script>\n?','',s,flags=re.S);assert n==1
s,n=re.subn(r'<title>.*?</title>\s*<meta name="claude:search" content="[^"]*">','<title>لوحة تأجير السيارات</title>\n<meta name="claude:search" content="An Arabic, right-to-left office system for a car rental company in deep petrol and lime. The day opens on late payers, returns and court dates; cars show as studio pictures. Staff open daily, monthly and lease-to-own contracts, mark body damage on an outline, send invoices, record receipts and fines, print contracts and statements, and import any list from Excel. Also: fleet management, car hire back office, rental ERP.">',s,flags=re.S);assert n==1
r('#1f2f57"><meta name="apple','#06363b"><meta name="apple')
s=s.replace('family=Manrope:wght@500;700;800&display=swap','family=Manrope:wght@500;700;800&family=Readex+Pro:wght@400;500;600;700&display=swap',1)
r(",'invoices','journal'];",",'invoices','journal','moves','cases','notes','accounts','entries','budgets','brand','imports','tpls','kdocs','carpics','repls','cardocs'];")
r("return VIEWS.some(v=>v[0]===h)?h:'dashboard'};\nfunction draw","return h==='newk'||VIEWS.some(v=>v[0]===h)?h:'dashboard'};\nfunction draw")
r("if(v==='invoice'&&!FORCE&&document.getElementById('invEd'))return;","if(v==='invoice'&&!FORCE&&document.getElementById('invEd'))return;if(v==='newk'&&!FORCE&&document.getElementById('nkF'))return;")
r("(v==='invoice'&&k==='invoices')?'on'","(v==='invoice'&&k==='invoices')||(v==='newk'&&k==='contracts')?'on'")
r("const canView=k=>{","const canView=k=>{if(k==='newk')k='contracts';if(k==='bill')k='invoices';")
r("&&(c.status||'متاحة')==='متاحة')).map","&&(c.status||'متاحة')==='متاحة'&&!away(c.id))).map")
i=s.index("()=>{contractForm();$('#f_carId').value=id;");j=s.index("dispatchEvent(new Event('input'))}",i)+len("dispatchEvent(new Event('input'))}");s=s[:i]+"()=>goNK(id)"+s[j:]
r('<td><span class="num">${esc(car?.plate)}</span><br><span class="muted small">${esc(carName(car))}</span></td><td class="num">${fmtDT(k.start)}','<td>${thumb(car)}<span class="num">${esc(car?.plate)}</span><br><span class="muted small">${esc(carName(car))}</span></td><td class="num">${fmtDT(k.start)}')
s,n=re.subn(r'<button class="btn" data-a="fleetSeed">[^<]*</button><button class="btn" data-a="paidSeed">[^<]*</button>','',s);assert n==1
# the owner's private scan of one-off fixes is no longer needed in the page source
s,n=re.subn(r"const GARAGE=\[\[.*?\]\];","const GARAGE=[];",s,count=1,flags=re.S);assert n==1
r('<main id="main"><p class="muted">جارٍ التحميل…</p></main>','<div><main id="main"><p class="muted">جارٍ التحميل…</p></main><details class="cred" style="padding-inline:clamp(16px,2.4vw,34px)"><summary>صور السيارات توضيحية، حقوق المجسمات</summary><span dir="ltr">SUV: sample_vehicle_launch, Autoware Foundation, Apache 2.0. Sedan and pickup: gazebo_models, © 2012 Nathan Koenig and contributors, CC BY 3.0. Wheels: Car Concept, © 2024 Darmstadt Graphics Group GmbH, CC BY 4.0. Repainted, modified and rendered.</span></details></div>')
r("const LOGO=document","let LOGO=document")
r("let db=null,mode='local'","let LOADED=false;const GOT=new Set();let db=null,mode='local'")
r("if(!s.metadata.fromCache&&++got>=COLS.length){clearTimeout(timer)}","if(!s.metadata.fromCache&&(GOT.add(c),GOT.size)>=COLS.length){clearTimeout(timer);LOADED=true}")
r("if(k==='settings'||k==='users')return isAdmin()","if(k==='settings'||k==='users'||k==='look'||k==='import')return isAdmin()")
r("const SHEETCSS=()=>document","const SHEETCSS=()=>docVars()+document")
r("<style>body{font-family:\"IBM Plex Sans Arabic\",Tahoma,sans-serif;margin:20px}","<style>${document.getElementById('lookCss')?.textContent||''}body{font-family:\"IBM Plex Sans Arabic\",Tahoma,sans-serif;margin:20px}")
def css(a,b):
    global s
    i=s.index(a);j=s.index(b,i);t=s[i:j]
    for h in('#1f2f57','#1f2d5c'):
        t=re.sub(r'(?<![-\w])color:'+h,'color:var(--dcx,'+h+')',t);t=t.replace(h+'}',h+'}');t=re.sub(r'(?<!,)'+h,'var(--dc,'+h+')',t)
    t=t.replace('color:#fff','color:var(--dct,#fff)').replace('#c9d3ee','var(--dc3,#c9d3ee)').replace('#e9edf6','var(--dc1,#e9edf6)').replace('#c5cbd9','var(--dc2,#c5cbd9)').replace('background:#ffd84a','color:var(--dcat,#111);background:var(--dca,#ffd84a)')
    s=s[:i]+t+s[j:]
css('const KCSS=`','</style>`');css('const STCSS=`','</style>`');css('<style id="sheetCss">','</style>')
s=s.replace('.doc .hd{display:flex;justify-content:space-between;border-bottom:3px solid #00a86b','.doc .hd{display:flex;justify-content:space-between;border-bottom:3px solid var(--dc,#00a86b)').replace('border-bottom:3px solid #00a86b','border-bottom:3px solid var(--dc,#00a86b)')
r("margin=cls?0:22,PH=Math.floor(ph/k)-margin*2;","margin=cls?0:22,BG=docBg(box,wide),mT=BG?Math.max(margin,BG.mt):margin,mB=BG?Math.max(margin,BG.mb):margin,PH=Math.floor(ph/k)-mT-mB;if(BG)box.classList.add('hasbg');")
r("await html2canvas(box,{scale:2,backgroundColor:'#fff',windowWidth:W})","await html2canvas(box,{scale:2,backgroundColor:BG?null:'#fff',windowWidth:W})")
r("g.drawImage(cv,0,-a*sc);","if(BG){c.height=Math.round(ph/k*sc);g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(BG.img,0,0,c.width,c.height);const H2=Math.ceil((b-a)*sc);g.drawImage(cv,0,a*sc,c.width,H2,0,mT*sc,c.width,H2);pdf.addImage(c.toDataURL('image/jpeg',.92),'JPEG',0,0,pw,ph);if(pages.length>1){pdf.setFontSize(8);pdf.text((i+1)+' / '+pages.length,pw/2,ph-8,{align:'center'})}return}g.drawImage(cv,0,-a*sc);")
r("${A('payK',k.id,'قبض')}${A('printK'","${k.lease?A('openKst',k.id,'كشف')+(k.closed?'':A('setDrv',k.id,'المستخدم')):''}${A('payK',k.id,'قبض')}${A('printK'")
r("${A('cust',c.id,'كشف حساب')}${A('mergeCust'","${A('cust',c.id,'كشف حساب')}${A('waCust',c.id,'واتساب')}${A('mergeCust'")
r("${A('printP',p.id,'طباعة')}${A('editpayments'","${A('printP',p.id,'طباعة')}${A('waPay',p.id,'واتساب')}${A('editpayments'",s.count("${A('printP',p.id,'طباعة')}${A('editpayments'"))
r("const lineAmt=l=>l.mode==='m'?num(l.qty)*num(l.rate):ddays(l.start,l.end)*num(l.rate);","""/* a rental month is always 30 days: a whole calendar month counts 30 whatever its length, and the last part of a month runs to day 30, so two parts always add up to 30 */
const mdays=(a,b)=>{a=String(a||'').slice(0,10);b=String(b||'').slice(0,10);if(!a||!b||b<=a)return 0;let n=0;for(let i=0;a<b&&i<600;i++){const ms=a.slice(0,7)+'-01',nx=addMonths(ms,1),e=b<nx?b:nx;const D=+a.slice(8);n+=e===nx?Math.max(0,31-D):Math.min(30,+e.slice(8)-D);a=e}return n};
/* from any start date: each full month is 30 days, then the days left over */
const mspan=(st,d)=>{const s=String(st).slice(0,10);let n=0;while(n<600&&ddays(s,addMonths(s,n+1))<=d)n++;return n*30+Math.min(30,d-ddays(s,addMonths(s,n)))};
const lineDays=l=>l.m30?mdays(l.start,l.end):ddays(l.start,l.end);
const lineAmt=l=>l.mode==='m'?num(l.qty)*num(l.rate):lineDays(l)*num(l.rate);""")
r("' MONTHS'):ddays(l.start,l.end)+' DAYS'","' MONTHS'):lineDays(l)+' DAYS'")
r("num(l.qty):ddays(l.start,l.end),x3","num(l.qty):lineDays(l),x3",2)
r('class="dd" value="${ddays(l.start,l.end)}"','class="dd" value="${lineDays(l)}"')
r("if(dd)dd.value=ddays(l.start,l.end)","if(dd)dd.value=lineDays(l)")
r("d=ddays(from,today());return{k,from","d=mdays(from,today());return{k,from")
r("toast('يومي: '+ddays(w[0],w[1])","toast('يومي: '+mdays(w[0],w[1])")
r("const rent=num(k.rate)*days/(UNIT[k.plan]||1);","const rent=k.plan==='شهري'?num(k.rate)*mspan(k.start,days)/30:num(k.rate)*days/(UNIT[k.plan]||1);")
r("const dRate=(kk,c,mr)=>","const dRate=(kk,c,mr)=>kk&&kk.plan==='شهري'&&num(kk.rate)?num(kk.rate)/30:")
r("l.rate=+(m/30).toFixed(3)}","l.rate=m/30;l.m30=1}")
r("const ret=kk.closed&&kk.returnAt?isoD(kk.returnAt):'';","const ret=retB(kk);")
r("const st=String(k.start).slice(0,10),ret=k.closed&&k.returnAt?String(k.returnAt).slice(0,10):'';","const st=String(k.start).slice(0,10),ret=retB(k);",2)
r("function useWindow(kk,from,toEx){","/* first day that is not charged: the day after «charged until», otherwise the return day */\nfunction retB(k){return k.closed?(k.billTo?dayAfter(k.billTo):k.returnAt?isoD(k.returnAt):''):''}\nfunction useWindow(kk,from,toEx){")
r("['closeNotes','ملاحظات الاستلام',{t:'area'}]];","...(k.lease?[['billTo','يتحاسب حتى (فارغ = لحد يوم الإرجاع)',{t:'date'}]]:[]),['closeNotes','ملاحظات الاستلام',{t:'area'}]];")
r("const o={...k,closed:false};delete o.returnAt;await put","const o={...k,closed:false};delete o.returnAt;delete o.billTo;delete o.endWhy;await put")
r("['payType','طريقة الدفع',{o:['شيك','لينك','استقطاع','نقدي','تحويل بنكي']}]","['payType','طريقة الدفع',{o:OPT.method}]")
r('top(\'عقود التأجير\',`<button class="btn p"','top(\'عقود التأجير\',`<button class="btn" data-a="closeCars">رجوع أو بيع سيارات</button><button class="btn p"')
# arrears per car and customer: a car that moved to another customer keeps each one's debt apart
r("const key=l.carId||('u|'+(i.customerId||'')+'|'+l.plate);","const key=l.carId?l.carId+'|'+(i.customerId||''):'u|'+(i.customerId||'')+'|'+l.plate;")
r("const key=l.carId||('u|'+(iv.customerId||'')+'|'+l.plate);","const key=l.carId?l.carId+'|'+(iv.customerId||''):'u|'+(iv.customerId||'')+'|'+l.plate;")
# credits net off the same customer's arrears
r("const tot=all.reduce((a,o)=>a+(o.bal>0?o.bal:0),0),","const tot=[...all.reduce((m,o)=>m.set(o.customerId,(m.get(o.customerId)||0)+o.bal),new Map()).values()].reduce((a,v)=>a+Math.max(0,v),0),")
r("(f==='all'||o.bal>0.0005)&&","(f==='all'||Math.abs(o.bal)>0.005)&&")
# pay day unknown in the sheet: the receipt goes on the invoice's due day (month end), never the 1st
r("date:g.ym+'-'+pad(Math.min(g.day||1,last)),invoiceId:iid","date:g.ym+'-'+pad(g.day?Math.min(g.day,last):last),invoiceId:iid")
# full month names everywhere; dates follow the interface language
r("const MN=['ينا','فبر','مار','أبر','ماي','يون','يول','أغس','سبت','أكت','نوف','ديس'];","const MN=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];")
s=s.replace("toLocaleDateString('ar-KW-u-nu-latn'","toLocaleDateString(LANG==='en'?'en-GB':'ar-KW-u-nu-latn'").replace("toLocaleString('ar-KW-u-nu-latn'","toLocaleString(LANG==='en'?'en-GB':'ar-KW-u-nu-latn'")
# repbar extra: columns, email, WhatsApp, import into this list
r('<button class="btn s" data-a="repXls">Excel</button></span>`;','<button class="btn s" data-a="repXls">Excel</button><button class="btn s" data-a="repCols" title="إخفاء أو إظهار بيانات">☰ الأعمدة${(Q.hc&&Q.hc[curView()]||[]).length?" ("+Q.hc[curView()].length+" مخفي)":""}</button><button class="btn s" data-a="repMail">✉ إيميل</button><button class="btn s" data-a="repWa">واتساب</button>${typeof IMV13!=="undefined"&&IMV13[curView()]&&canWrite?\'<button class="btn s" data-a="repImp">⬆ استيراد</button>\':""}</span>`;')
# lease-to-own fields in the contract form
r("['payType','طريقة الدفع',{o:OPT.method}]);","['payType','طريقة الدفع',{o:OPT.method}],['deposit','تأمين مسترد',{t:'money'}],['carPrice','قيمة السيارة (للتملك)',{t:'money'}],['downPay','الدفعة الأولى (للتملك)',{t:'money'}],['lastPay','الدفعة الأخيرة لنقل الملكية',{t:'money'}]);")
# the features, in this order, go in just before the program starts (a flag means: only when that flag is set)
FEATURES=[('01-new-look-screens',''),('02-look-logo-colours',''),('03-monthly-installments',''),('04-excel-import-any-list',''),('05-whatsapp',''),
 ('06-thirty-day-month',''),('07-invoice-print-options',''),('08-contracts-by-company',''),('09-final-receipts',''),('10-returned-cars',''),
 ('11-year-lock','LOCK'),('12-english-text',''),('13-list-columns-send',''),('14-legal',''),('15-contract-templates',''),('16-advances-apart',''),
 ('17-contract-redesign',''),('18-printable-requests',''),('19-letterhead-documents',''),('20-send-documents',''),('21-edit-documents',''),
 ('23-court-cases',''),('24-replacement-car',''),('25-depreciation',''),('26-contract-customer-fields',''),('27-contract-employee',''),('28-branches',''),
 ('29-maintenance-report',''),('30-off-rent',''),('31-lux-look',''),('32-car-documents',''),('33-tables-english',''),('34-confirm-yes-no',''),('35-branch-transfer',''),
 ('36-insurance','NEWF'),('37-performance','NEWF'),('38-case-print','NEWF'),('39-csv-export','NEWF+NEWF2'),('41-insurance-tabs','NEWF+INS2'),
 ('22-row-actions','')]
on=lambda f:all(os.environ.get(x) for x in f.split('+')) if f else True
feat=''.join(open(os.path.join(APP,'features',n+'.js')).read() for n,f in FEATURES if on(f))
k=s.rindex("applyLang();init();");s=s[:k]+feat+"\ndocument.body.insertAdjacentHTML('beforeend',`<style id=\"skin\">"+open(os.path.join(APP,'skin2.css')).read()+"</style>`);\n"+s[k:]
assert s.count('const pic=(c,cls=')==1;s=s.replace('const pic=(c,cls=','let pic=(c,cls=')
assert s.count('const plan2=(m,live)=>')==1;s=s.replace('const plan2=(m,live)=>','let plan2=(m,live)=>')
_o="NK.marks.push({x:Math.round((e.clientX-r.left)/r.width*300),y:Math.round((e.clientY-r.top)/r.height*130)})";assert s.count(_o)==1;s=s.replace(_o,"NK.marks.push({x:Math.round((e.clientX-r.left)/r.width*460),y:Math.round((e.clientY-r.top)/r.height*340),v:2})")

# depreciation: car fields, excel styles (3 date, 4 bold total, 5 input number, 6 input date, 7 input int) and recalc on open
r("['regExp','انتهاء الدفتر',{t:'date'}],","['regExp','انتهاء الدفتر',{t:'date'}],['buyPrice','سعر الشراء',{t:'money'}],['buyDate','تاريخ الشراء',{t:'date'}],['life','العمر الإنتاجي (سنين)',{t:'number'}],['salvage','القيمة المتبقية',{t:'money'}],['soldDate','تاريخ البيع',{t:'date'}],")
r('<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.000"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font></fonts>','<numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0.000"/><numFmt numFmtId="165" formatCode="yyyy-mm-dd"/></numFmts><fonts count="4"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><sz val="11"/><color rgb="FF0000FF"/><name val="Arial"/></font></fonts>')
r('<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>','<xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="2" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="164" fontId="3" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="165" fontId="3" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>')
s=s.replace('<cellXfs count="3">','<cellXfs count="8">')
r("+'</sheets></workbook>'],","+'</sheets><calcPr calcId=\"191029\" fullCalcOnLoad=\"1\"/></workbook>'],")

s=s.replace('od=money(num(S.overDaily)||num(c.daily)||6)','od=money(num(k.overDaily)||num(S.overDaily)||num(c.daily)||6)')
s=s.replace('x;opacity:.05}\n.kc .num{direction:ltr;unicode-bidi:isolate}\n','x;opacity:.05}\n.kc .num{direction:ltr;unicode-bidi:isolate}\n.kc,.kc .kv span,.kc .kv em,.kc .kv b,.kc .dec,.kc .dec .en,.kc .cl .e,.kc .cl b,.kc .no b,.kc .no small,.kc .sg .sv,.kc .ft .sv,.kc .sg .bh,.kc .ft .bh,.kc .ren td{color:#000}\n.kc .bx{border-color:#000}.kc .meta td,.kc .ren td{border-color:#000}.kc .kv{border-bottom:1px dotted #000}.kc .sg .bh,.kc .ft .bh{border-bottom-color:#000}\n.kc .meta tr:first-child td{background:#fff;color:#000}\n',1)
s=s.replace("(users().find(u=>u.username===k.by)||{}).name","empName(k.by)")
s=s.replace("${c.driver?'<br><span class=\"muted small\">المستخدم: '","${c.driver&&!['معرض','مباعة','سكراب'].includes(c.status)?'<br><span class=\"muted small\">المستخدم: '")
# excel export: cells can carry their own export text (data-x); unpaid months as one clean LTR line
s=s.replace("function domSheets(){const m=repClone();m.querySelectorAll('br')","function domSheets(){const m=repClone();m.querySelectorAll('[data-x]').forEach(e=>{e.textContent=e.dataset.x});m.querySelectorAll('br')",1)
s=s.replace("<td><span class=\"num\">${o.months.length}</span>${o.months.length?","<td data-x=\"${o.months.length?'('+o.months.length+') '+o.months.map(m=>mName(m)).join(' - '):'0'}\"><span class=\"num\">${o.months.length}</span>${o.months.length?",1)
# word change: قسط -> إيجار in everything shown (import-column patterns, the GL financing entry and template keys stay)
_keep=['القسط الثابت','قسط ثابت','قسط|monthly|ايجار/','|قسط/,','|قسط|ايجار|','|قسط|monthly|','سداد قسط تمويل',"'القسط_الشهري'"]
for _i,_k in enumerate(_keep):s=s.replace(_k,'\x00K%d\x00'%_i)
for _a,_b in [('سداد قسطين متتاليين','سداد إيجار شهرين متتاليين'),('قسطين','إيجار شهرين'),('عدد الأقساط','عدد الأشهر'),('أقساط شهر','إيجار شهر'),('بأقساطها','بإيجاراتها'),('بقسطها','بإيجارها'),('والأقساط','والإيجارات'),('بالأقساط','بالإيجارات'),('الأقساط','الإيجارات'),('أقساط','إيجارات'),('اقساط','ايجارات'),('والقسط','والإيجار'),('بقسط','بإيجار'),('القسط','الإيجار'),('قسط','إيجار'),
  ('Installments for','Rent for'),('Installment for','Rent for'),('installments','rent payments'),('Installments','Rent'),('installment','rent'),('Installment','Rent')]:s=s.replace(_a,_b)
for _i,_k in enumerate(_keep):s=s.replace('\x00K%d\x00'%_i,_k)
s=s.replace("'المدة_بالشهور','القسط_الشهري'","'المدة_بالشهور','الإيجار_الشهري'");s=s.replace("'القسط_الشهري':money(k.rate)","'القسط_الشهري':money(k.rate),'الإيجار_الشهري':money(k.rate)")

# ---- RentalCore: calculations live in one module with no screens (core/core.js), the app calls it ----
if __import__('os').environ.get('CORE'):
    _core=open(os.path.join(APP,'core','core.js')).read()
    def _cr(a,b):
        global s
        assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
    _cr("const lineDays=l=>l.m30?mdays(l.start,l.end):ddays(l.start,l.end);","const lineDays=l=>RentalCore.lineDays(l);")
    _cr("const lineAmt=l=>l.mode==='m'?num(l.qty)*num(l.rate):lineDays(l)*num(l.rate);","const lineAmt=l=>RentalCore.lineAmt(l);")
    _cr("const invTot=i=>(i.lines||[]).reduce((a,l)=>a+lineAmt(l),0);","const invTot=i=>RentalCore.invTot(i);")
    _cr("const invPaid=i=>D.payments.filter(p=>p.invoiceId&&p.invoiceId===i.id).reduce((a,p)=>a+num(p.amount),0);","const invPaid=i=>RentalCore.invPaid(i,D.payments);")
    _cr("function netAt(to,ys){const m={},re=amap('re');ys=ys||to.slice(0,4)+'-01-01';for(const e of GL()){if(e.d>to)break;for(const[a,d,c]of e.l){const t=acc(a)?.type,k=PL(t)&&e.d<ys?re:a;m[k]=(m[k]||0)+d-c}}return m}",
        "let LGX=null,LGG=null;const LG=()=>{const g=GL();if(LGG!==g||!LGX){LGG=g;LGX=RentalCore.ledger(g,D.accounts,amap('re'))}return LGX};\nfunction netAt(to,ys){return LG().netAt(to,ys)}")
    _cr("function moves(from,to){const m={};for(const e of GL()){if(e.d<from)continue;if(e.d>to)break;for(const[a,d,c]of e.l){const x=m[a]||(m[a]=[0,0]);x[0]+=d;x[1]+=c}}return m}","function moves(from,to){return LG().moves(from,to)}")
    _i=s.index('function depOf(c,asOf){');_j=s.index('r.book=r3d(cost-r.acc);return r}',_i)+len('r.book=r3d(cost-r.acc);return r}')
    s=s[:_i]+"function depOf(c,asOf){const k=ownKof(c),r=RentalCore.depOf(c,asOf||today(),{lifeYears:DEPL(),ownStart:k?.start,ownNo:k?.no});r.c=c;return r}"+s[_j:]
    _cr("D.cars.forEach(c=>{const r=depOf(c,t);if(!r.n)return;const b=mIx(r.bd);for(let i=1;i<=r.n;i++){const m=ixM(b+i-1);by[m]=(by[m]||0)+r3d(r.mon*i)-r3d(r.mon*(i-1))}});",
        "RentalCore.depSchedule(D.cars.map(c=>depOf(c,t))).forEach(x=>{by[x.month]=x.amount});")
    _cr("const insDays=d=>d?Math.round((toDate(d10(d))-toDate(today()))/864e5):null;","const insDays=d=>RentalCore.insDays(d,today());")
    _i=s.index('function calc(k){if(k.lease)return calcLease(k);');_j=s.index('return {days,rent,kmUsed,extraKm,extraKmCost,fines,total,paid,bal:total-paid,late}}',_i)+len('return {days,rent,kmUsed,extraKm,extraKmCost,fines,total,paid,bal:total-paid,late}}')
    s=s[:_i]+"function calc(k){return RentalCore.contractCalc(k,{now:new Date(),grace:S.grace,extraKmDefault:S.extraKm,fines:D.fines,payments:D.payments,lease:k.lease?(LI().k[k.id]||{inv:0,share:0}):null})}"+s[_j:]
    _i=s.index('function autoGL(){const out=[],push=');_j=s.index('  return out}\nfunction GL()',_i)+len('  return out}')
    s=s[:_i]+"function autoGL(){return RentalCore.autoEntries(D,{map:amap,calc,custName:id=>byId('customers',id)?.name||'',payName:p=>payWho(p).name,plate:id=>byId('cars',id)?.plate,jCust})}"+s[_j:]
    _cr("const isLk=(col,o)=>{const l=lockTo(),d=lkd(col,o);return !!(l&&d&&d<=l)};","const isLk=(col,o)=>RentalCore.isLocked(col,o,lockTo());")
    _i=s.index("const normP=p=>");_j=s.index(";",s.index("replace(/-/g,'/')",_i))+1;s=s[:_i]+"const normP=p=>RentalCore.normPlate(p);"+s[_j:]
    _i=s.index('<script');s=s[:_i]+'<script>/* RentalCore '+'*/\n'+_core.replace('</script','<\\/script')+'\n</script>\n'+s[_i:]
_mm=open(os.path.join(VENDOR,'mammoth.browser.min.js')).read().replace('</script','<\\/script')
_i=s.rindex('</body>');s=s[:_i]+'<script type="text/plain" id="lib_mammoth">'+_mm+'</script>'+s[_i:]
open(OUT,'w').write(s);print(len(s))
