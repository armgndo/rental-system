
/* ---------- ext37: company performance analysis (above «اليوم») ---------- */
ICON.perf='M4 20V10M10 20V4M16 20v-7M22 20H2';
VIEWS.unshift(['perf','تحليل الأداء']);NOREP.add('perf');
const P37={rev:'#2f5bb7',exp:'#c8932a',good:'#0aac23',warn:'#fbb315',ser:'#f18a59',crit:'#dc3c3d',grid:'#dde5f6',ink:'#5b6b8c'};
document.head.insertAdjacentHTML('beforeend',`<style>
.pf-hero{background:linear-gradient(180deg,var(--lx3,#1f3a7a),var(--lx1,#0b1630));border:1px solid #e2b04a55;border-radius:18px;padding:16px;box-shadow:0 10px 30px #00000030}
.pf-hero .kpi{background:#ffffff0d;border:1px solid #ffffff22;border-top:3px solid var(--gd,#e2b04a);box-shadow:none}
.pf-hero .kpi .muted{color:#c9d3ea!important}.pf-hero .kpi .v{color:#fff!important}.pf-hero .kpi .s{color:var(--gd2,#f6d37a)}
.pf-card h3{border-inline-start:4px solid var(--gd,#e2b04a);padding-inline-start:8px;color:var(--lx2,#13244d)}
.pf-sig{display:flex;gap:8px;align-items:flex-start;padding:9px 11px;background:var(--nvs,#eef2fa);border-radius:10px;margin-bottom:6px;border-inline-start:4px solid}
.pf-rec{counter-reset:r;list-style:none;margin:0;padding:0}.pf-rec li{counter-increment:r;display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-bottom:1px dashed var(--brs,#c9d3ea)}.pf-rec li:last-child{border:0}
.pf-rec li:before{content:counter(r);flex:0 0 24px;height:24px;border-radius:50%;background:linear-gradient(180deg,var(--gd2,#f6d37a),var(--gd,#e2b04a));color:var(--onac,#3a2a05);font-weight:700;display:grid;place-items:center;font-size:12px}
.pf-sel{background:#fff}
</style>`);
const k37=v=>{const a=Math.abs(v);return (v<0?'-':'')+(a>=1e6?(a/1e6).toFixed(2)+'M':a>=1e3?(a/1e3).toFixed(a>=1e4?0:1)+'K':a.toFixed(0))};
const pct37=v=>isFinite(v)?(v*100).toFixed(1)+'%':'—';
function perfData(){const y=+(Q.py||today().slice(0,4)),cy=+today().slice(0,4),lastM=y<cy?12:+today().slice(5,7),months=[...Array(lastM)].map((_,i)=>y+'-'+String(i+1).padStart(2,'0'));
  const hasGL=D.accounts&&D.accounts.length&&typeof moves==='function';
  const grp=a=>{const x=acc(a);if(!x)return '';let p=x;while(p&&p.parent&&acc(p.parent)&&acc(p.parent).parent)p=acc(p.parent);return p.code||''};
  const M_=months.map(m=>{let rev=0,exp=0,dep=0,int=0,adm=0,ops=0,var_=0,fixOps=0;
    if(hasGL){const mv=moves(m+'-01',m+'-31');for(const[a,[d,c]]of Object.entries(mv)){const x=acc(a);if(!x)continue;const v=d-c;if(x.type==='rev')rev-=v;if(x.type==='exp'){exp+=v;const cd=String(x.code);if(cd==='5107')dep+=v;else if(cd==='5205')int+=v;if(cd.startsWith('52')&&cd!=='5205')adm+=v;if(cd.startsWith('51')&&cd!=='5107'){ops+=v;if(['5105','5106'].includes(cd))fixOps+=v;else var_+=v}}}}
    else{rev=D.invoices.filter(i=>String(i.date).startsWith(m)).reduce((s,i)=>s+invTot(i),0);const ex=D.expenses.filter(e=>String(e.date).startsWith(m));exp=ex.reduce((s,e)=>s+num(e.amount),0);adm=ex.filter(e=>['رواتب','إيجار','أخرى'].includes(e.category)).reduce((s,e)=>s+num(e.amount),0);var_=exp-adm}
    return{m,rev,exp,net:rev-exp,dep,int,adm,ops,var:var_,fix:adm+dep+int+fixOps}});
  const T=k=>M_.reduce((s,x)=>s+x[k],0),n=M_.length||1;
  const fleet=D.cars.filter(c=>!['مباعة','سكراب'].includes(c.status)),rented=fleet.filter(c=>activeK(c.id)).length,idle=fleet.filter(c=>carState(c)[0]==='ok').length;
  const inv=D.invoices.filter(i=>String(i.date).slice(0,4)==String(y)),invT=inv.reduce((s,i)=>s+invTot(i),0),paidT=inv.reduce((s,i)=>s+Math.min(invTot(i),invPaid(i)),0);
  const open=D.invoices.map(i=>({i,b:invTot(i)-invPaid(i)})).filter(x=>x.b>0.005),arr=open.reduce((s,x)=>s+x.b,0);
  const age=[0,0,0,0];open.forEach(({i,b})=>{const d=(toDate(today())-toDate(d10(i.date)))/864e5;age[d<=30?0:d<=60?1:d<=90?2:3]+=b});
  const byC={};inv.forEach(i=>{byC[i.customerId]=(byC[i.customerId]||0)+invTot(i)});const top=Object.entries(byC).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([id,v])=>({n:byId('customers',id)?.name||'—',v}));
  const rev=T('rev'),exp=T('exp'),fix=T('fix')/n,varM=T('var')/n,revM=rev/n,avgRented=Math.max(1,rented),rentPerCar=revM/avgRented,varPerCar=varM/avgRented,contrib=rentPerCar-varPerCar;
  const beCars=contrib>0?fix/contrib:Infinity,beRev=revM>0&&varM<revM?fix/(1-varM/revM):Infinity;
  const h=Math.floor(M_.length/2),g=(a,b,k)=>M_.slice(a,b).reduce((s,x)=>s+x[k],0)/Math.max(1,b-a),l3=M_.length>=6?[g(M_.length-3,M_.length,'rev'),g(M_.length-6,M_.length-3,'rev'),g(M_.length-3,M_.length,'exp'),g(M_.length-6,M_.length-3,'exp')]:null;
  const ins=fleet.filter(c=>c.insExp&&insDays(c.insExp)<0).length,insSoon=fleet.filter(c=>c.insExp&&insDays(c.insExp)>=0&&insDays(c.insExp)<=30).length;
  return{y,months,M:M_,rev,exp,net:rev-exp,margin:rev?((rev-exp)/rev):0,fleet:fleet.length,rented,idle,util:fleet.length?rented/fleet.length:0,invT,paidT,coll:invT?paidT/invT:0,arr,age,top,topShare:invT&&top[0]?top[0].v/invT:0,
    fix,varM,revM,rentPerCar,varPerCar,contrib,beCars,beRev,l3,ins,insSoon,dep:T('dep'),int:T('int'),adm:T('adm'),ops:T('ops'),hasGL}}
/* ---- charts (inline SVG, one axis, recessive grid, tooltips via <title>) ---- */
function svgBars(M_,W=720,H=260){const pad={l:44,r:10,t:12,b:28},iw=W-pad.l-pad.r,ih=H-pad.t-pad.b,mx=Math.max(1,...M_.flatMap(x=>[x.rev,x.exp])),sx=iw/M_.length,bw=Math.max(4,Math.min(16,(sx-8)/2));
  const yv=v=>pad.t+ih-v/mx*ih,ticks=[0,.25,.5,.75,1].map(t=>t*mx);
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="الإيرادات والمصروفات شهريًا" style="direction:ltr">${ticks.map(t=>`<line x1="${pad.l}" x2="${W-pad.r}" y1="${yv(t)}" y2="${yv(t)}" stroke="${P37.grid}"/><text x="${pad.l-6}" y="${yv(t)+4}" text-anchor="end" font-size="10" fill="${P37.ink}">${k37(t)}</text>`).join('')}
  ${M_.map((x,i)=>{const cx=pad.l+sx*i+sx/2;return `<g><title>${x.m}\nالإيرادات ${money(x.rev)}\nالمصروفات ${money(x.exp)}\nالصافي ${money(x.net)}</title><rect x="${cx-bw-1}" y="${yv(x.rev)}" width="${bw}" height="${Math.max(0,ih-(yv(x.rev)-pad.t))}" rx="3" fill="${P37.rev}"/><rect x="${cx+1}" y="${yv(x.exp)}" width="${bw}" height="${Math.max(0,ih-(yv(x.exp)-pad.t))}" rx="3" fill="${P37.exp}"/><rect x="${cx-sx/2}" y="${pad.t}" width="${sx}" height="${ih}" fill="transparent"/><text x="${cx}" y="${H-10}" text-anchor="middle" font-size="10" fill="${P37.ink}">${x.m.slice(5)}${x.m===today().slice(0,7)?'*':''}</text></g>`}).join('')}</svg>`}
function svgHBars(items,color,W=360){const mx=Math.max(1,...items.map(x=>x[1])),rh=26,H=items.length*rh+6;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" style="direction:ltr">${items.map(([l,v],i)=>{const w=(W-150)*Math.max(0,v)/mx;return `<g><title>${l}: ${money(v)}</title><text x="${W-4}" y="${i*rh+17}" text-anchor="start" style="direction:rtl;unicode-bidi:embed" font-size="11" fill="#222">${esc(l)}</text><rect x="${W-112-w}" y="${i*rh+6}" width="${w}" height="14" rx="3" fill="${color}"/><text x="${W-116-w}" y="${i*rh+17}" text-anchor="end" font-size="10" fill="${P37.ink}">${k37(v)}</text></g>`}).join('')}</svg>`}
function svgBE(d,W=720,H=260){const N=Math.max(d.fleet,Math.ceil(isFinite(d.beCars)?d.beCars*1.2:d.fleet)),pad={l:50,r:14,t:14,b:34},iw=W-pad.l-pad.r,ih=H-pad.t-pad.b;
  const revAt=n=>n*d.rentPerCar,costAt=n=>d.fix+n*d.varPerCar,mx=Math.max(revAt(N),costAt(N),1),X=n=>pad.l+n/N*iw,Y=v=>pad.t+ih-v/mx*ih;
  const be=isFinite(d.beCars)&&d.beCars<=N;
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="نقطة التعادل" style="direction:ltr">${[0,.5,1].map(t=>`<line x1="${pad.l}" x2="${W-pad.r}" y1="${Y(t*mx)}" y2="${Y(t*mx)}" stroke="${P37.grid}"/><text x="${pad.l-6}" y="${Y(t*mx)+4}" text-anchor="end" font-size="10" fill="${P37.ink}">${k37(t*mx)}</text>`).join('')}
   <line x1="${X(0)}" y1="${Y(revAt(0))}" x2="${X(N)}" y2="${Y(revAt(N))}" stroke="${P37.rev}" stroke-width="2"/><line x1="${X(0)}" y1="${Y(costAt(0))}" x2="${X(N)}" y2="${Y(costAt(N))}" stroke="${P37.exp}" stroke-width="2"/>
   <text x="${X(N)-4}" y="${Y(revAt(N))-6}" text-anchor="end" font-size="11" fill="#222">الإيراد الشهري</text><text x="${X(N)-4}" y="${Y(costAt(N))+14}" text-anchor="end" font-size="11" fill="#222">التكلفة الشهرية</text>
   ${be?`<g><title>نقطة التعادل: ${d.beCars.toFixed(1)} سيارة مؤجرة · ${money(revAt(d.beCars))} في الشهر</title><line x1="${X(d.beCars)}" x2="${X(d.beCars)}" y1="${pad.t}" y2="${pad.t+ih}" stroke="var(--lx2,#13244d)" stroke-dasharray="4 3"/><circle cx="${X(d.beCars)}" cy="${Y(revAt(d.beCars))}" r="6" fill="var(--gd,#e2b04a)" stroke="var(--lx2,#13244d)" stroke-width="2"/><text x="${X(d.beCars)+6}" y="${pad.t+12}" font-size="11" fill="#222">التعادل ${d.beCars.toFixed(0)} سيارة</text></g>`:''}
   <g><title>الحالي: ${d.rented} سيارة مؤجرة</title><line x1="${X(d.rented)}" x2="${X(d.rented)}" y1="${pad.t}" y2="${pad.t+ih}" stroke="var(--lx2,#13244d)" stroke-width="2"/><text x="${X(d.rented)-6}" y="${pad.t+ih-8}" text-anchor="end" font-size="11" fill="#222">الحالي ${d.rented}</text></g>
   <text x="${pad.l+iw/2}" y="${H-6}" text-anchor="middle" font-size="11" fill="${P37.ink}">عدد السيارات المؤجرة</text>${[0,Math.round(N/2),N].map(n=>`<text x="${X(n)}" y="${pad.t+ih+14}" text-anchor="middle" font-size="10" fill="${P37.ink}">${n}</text>`).join('')}</svg>`}
/* ---- signals: risk / break-even / strength / good performance / recommendations ---- */
function perfSignals(d){const R=[],S=[],G=[],REC=[];const noExp=d.exp<=0.005;
  if(noExp){R.push(['warn','المصروفات مش متسجلة','مفيش ولا مصروف متسجل في '+d.y+'، فالربح ونقطة التعادل مش حقيقيين.']);REC.push('سجّل المصروفات الشهرية (رواتب، إيجار، صيانة، تأمين، أقساط تمويل) من «المصروفات»، وأسعار وتواريخ شراء السيارات من «مجمع الإهلاك»، عشان التحليل يبقى دقيق.')}
  if(!noExp&&d.net<0)R.push(['crit','الشركة بتخسر','صافي '+money(d.net)+' د.ك ('+pct37(d.margin)+' من الإيراد).']);
  if(d.rev&&d.arr/d.rev>.25)R.push(['ser','المتأخرات عالية',money(d.arr)+' د.ك = '+pct37(d.arr/d.rev)+' من إيراد السنة.']);
  if(d.arr&&d.age[3]/d.arr>.3)R.push(['ser','متأخرات قديمة',pct37(d.age[3]/d.arr)+' من المتأخرات عدّى عليها أكتر من 90 يوم.']);
  if(d.topShare>.25)R.push(['warn','تركّز في عميل واحد','«'+d.top[0].n+'» = '+pct37(d.topShare)+' من فواتير السنة.']);
  if(d.util<.7)R.push(['warn','سيارات واقفة',(d.fleet-d.rented)+' سيارة من '+d.fleet+' مش مؤجرة (تشغيل '+pct37(d.util)+').']);
  if(d.l3&&d.l3[3]>0&&d.l3[1]>0&&(d.l3[2]/d.l3[3])>(d.l3[0]/d.l3[1])+.05)R.push(['warn','المصروفات بتزيد أسرع من الإيراد','آخر 3 شهور: الإيراد '+pct37(d.l3[0]/d.l3[1]-1)+' والمصروفات '+pct37(d.l3[2]/d.l3[3]-1)+'.']);
  if(d.ins)R.push(['crit','تأمين منتهي',d.ins+' سيارة تأمينها منتهي.']);if(d.insSoon)R.push(['warn','تأمين قرب ينتهي',d.insSoon+' سيارة خلال 30 يوم.']);
  if(!noExp&&d.rented&&isFinite(d.beCars)&&d.rented<d.beCars)R.push(['crit','تحت نقطة التعادل','محتاج '+Math.ceil(d.beCars)+' سيارة مؤجرة، والمؤجر دلوقتي '+d.rented+'.']);
  if(d.util>=.85)S.push(['good','تشغيل الأسطول عالي',pct37(d.util)+' من السيارات مؤجرة.']);
  if(d.coll>=.9)S.push(['good','تحصيل قوي',pct37(d.coll)+' من فواتير السنة اتحصّلت.']);
  if(!noExp&&d.margin>=.15)S.push(['good','هامش ربح جيد',pct37(d.margin)+'.']);
  if(!noExp&&isFinite(d.beCars)&&d.beCars>0&&d.rented>=d.beCars)G.push(['good','فوق نقطة التعادل','بـ '+Math.floor(d.rented-d.beCars)+' سيارة؛ كل سيارة زيادة بتضيف حوالي '+money(d.contrib)+' د.ك في الشهر.']);
  if(d.l3&&d.l3[0]>d.l3[1])G.push(['good','الإيراد بيزيد','متوسط آخر 3 شهور أعلى بـ '+pct37(d.l3[0]/d.l3[1]-1)+' من الـ3 اللي قبلهم.']);
  if(d.coll>=.75&&d.coll<.9)G.push(['good','تحصيل مقبول',pct37(d.coll)+'.']);
  if(d.arr&&d.age[3]>0)REC.push('ابدأ بتحصيل المتأخرات اللي فوق 90 يوم ('+money(d.age[3])+' د.ك): كشف حساب + تذكير واتساب، ولو مفيش استجابة «تحويل للقانونية».');
  if(d.util<.85&&d.fleet)REC.push('شغّل السيارات الواقفة ('+(d.fleet-d.rented)+'): عروض يومي/أسبوعي، أو بيع الأقدم لتقليل الإهلاك والفوائد.');
  if(d.topShare>.25)REC.push('قلّل الاعتماد على عميل واحد: وزّع الأسطول على عملاء شركات أكتر.');
  if(d.int>0&&d.rev&&d.int/d.rev>.08)REC.push('فوائد التمويل '+pct37(d.int/d.rev)+' من الإيراد: راجع إعادة جدولة أو سداد مبكر للتمويل الأغلى.');
  if(d.ops&&d.rev&&d.ops/d.rev>.2)REC.push('مصروفات تشغيل السيارات '+pct37(d.ops/d.rev)+' من الإيراد: راجع عقود الكراجات وقطع الغيار.');
  if(d.ins||d.insSoon)REC.push('جدّد التأمين من شاشة «التأمين» قبل ما يخلص.');
  if(!noExp&&isFinite(d.beCars)&&d.rented<d.beCars)REC.push('للوصول للتعادل: زوّد المؤجر '+Math.ceil(d.beCars-d.rented)+' سيارة، أو ارفع متوسط الإيجار، أو خفّض المصروفات الثابتة ('+money(d.fix)+' د.ك في الشهر).');
  if(!noExp&&d.dep<=0&&d.fleet)REC.push('مفيش إهلاك محسوب: ادخل أسعار شراء السيارات من «مجمع الإهلاك» عشان التكلفة الحقيقية تظهر.');
  if(!REC.length)REC.push('الأداء مستقر: حافظ على التحصيل الشهري وراجع الأسعار مع كل تجديد.');
  return{R,S,G,REC}}
R.perf=function(){if(mode==='cloud'&&!LOADED)return '<p class="muted" style="padding:40px 0">جارٍ تحميل البيانات…</p>';
  const d=perfData(),sg=perfSignals(d),ys=[...new Set([+today().slice(0,4),...D.invoices.map(i=>+String(i.date).slice(0,4))])].filter(y=>y>2000).sort((a,b)=>b-a);
  const kp=(a,b,s)=>`<div class="kpi" style="min-width:0"><span class="muted small">${a}</span><span class="v" style="font-size:clamp(18px,1.7vw,24px);white-space:nowrap">${b}</span>${s?`<span class="small s">${s}</span>`:''}</div>`;
  const ic={crit:'⛔',ser:'⚠️',warn:'⚠️',good:'✅'},col={crit:P37.crit,ser:P37.ser,warn:P37.warn,good:P37.good};
  const lst=(t,L,e)=>`<section class="card pf-card"><h3 style="margin:0 0 8px">${t}</h3>${L.length?L.map(([k,a,b])=>`<div class="pf-sig" style="border-inline-start-color:${col[k]}"><span aria-hidden="true">${ic[k]}</span><div><b>${a}</b><div class="small">${b}</div></div></div>`).join(''):`<p class="muted small">${e}</p>`}</section>`;
  const exItems=[['الرواتب والإدارية',d.adm],['الإهلاك',d.dep],['تشغيل السيارات',d.ops],['فوائد التمويل',d.int]].filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]);
  return `<div class="top"><h1>تحليل الأداء</h1><div class="bar"><select id="py">${ys.map(y=>`<option${y===d.y?' selected':''}>${y}</option>`).join('')}</select><span class="muted small">${d.hasGL?'من الحسابات (القيود والفواتير والمصروفات والإهلاك)':'من الفواتير والمصروفات'} · ${d.months.length} شهر</span></div></div>
  <section class="pf-hero"><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:10px">${kp('الإيرادات',M(d.rev))}${kp('المصروفات',M(d.exp))}${kp('صافي الربح',d.net<0?`<span style="color:#ff8a80">(${M(-d.net)})</span>`:M(d.net),'هامش '+pct37(d.margin))}${kp('تشغيل الأسطول',pct37(d.util),d.rented+' مؤجرة من '+d.fleet)}${kp('نسبة التحصيل',pct37(d.coll),'من فواتير '+d.y)}${kp('المتأخرات',M(d.arr))}${kp('نقطة التعادل',d.fix>0&&isFinite(d.beCars)?Math.ceil(d.beCars)+' سيارة':'—',d.fix>0&&isFinite(d.beRev)?M(d.beRev)+' في الشهر':'محتاج مصروفات متسجلة')}${kp('متوسط إيراد السيارة',M(d.rentPerCar),'في الشهر')}</div></section>
  <section class="card pf-card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;align-items:center"><h3 style="margin:0">الإيرادات والمصروفات شهريًا</h3><span class="small" style="display:flex;gap:14px"><span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${P37.rev}"></i> الإيرادات</span><span><i style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${P37.exp}"></i> المصروفات</span></span></div>${svgBars(d.M)}
   ${d.M.some(x=>x.m===today().slice(0,7))?'<p class="muted small" style="margin:2px 0 6px">* الشهر الحالي لحد النهارده.</p>':''}<details><summary class="small">عرض كجدول</summary>${t29(['الشهر','الإيرادات','المصروفات','الصافي'],d.M.map(x=>[x.m,M(x.rev),M(x.exp),M(x.net)]))}</details></section>
  <section class="card pf-card" style="margin-top:12px"><h3 style="margin:0 0 4px">نقطة التعادل</h3><p class="muted small" style="margin:0 0 6px">المصروفات الثابتة ${money(d.fix)} د.ك في الشهر (إدارية + إهلاك + فوائد + تأمين وترخيص) · إيراد السيارة المؤجرة ${money(d.rentPerCar)} · تكلفتها المتغيرة ${money(d.varPerCar)} · كل سيارة مؤجرة بتغطي ${money(d.contrib)} من الثابت.</p>${d.fix>0?svgBE(d):`<div style="padding:28px 12px;text-align:center;background:var(--nvs,#eef2fa);border-radius:12px"><b>مفيش مصروفات ثابتة متسجلة في ${d.y}</b><p class="muted small" style="margin:6px 0 0">نقطة التعادل محتاجة المصروفات (رواتب، إيجار، فوائد، تأمين) والإهلاك. سجّلهم من «المصروفات» و«مجمع الإهلاك» والرسم هيظهر لوحده.</p></div>`}</section>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;margin-top:12px">
   <section class="card pf-card"><h3 style="margin:0 0 8px">توزيع المصروفات</h3>${exItems.length?svgHBars(exItems,P37.exp):'<p class="muted small">مفيش مصروفات.</p>'}</section>
   <section class="card pf-card"><h3 style="margin:0 0 8px">أعمار المتأخرات</h3>${svgHBars([['حتى 30 يوم',d.age[0]],['31 – 60 يوم',d.age[1]],['61 – 90 يوم',d.age[2]],['أكتر من 90 يوم',d.age[3]]],P37.rev)}</section>
   <section class="card pf-card"><h3 style="margin:0 0 8px">أكبر 5 عملاء (فواتير ${d.y})</h3>${d.top.length?svgHBars(d.top.map(x=>[x.n.slice(0,22),x.v]),P37.rev):'<p class="muted small">مفيش فواتير.</p>'}</section></div>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;margin-top:12px">${lst('نقاط الخطر',sg.R,'مفيش نقاط خطر واضحة.')}${lst('نقاط القوة',sg.S,'—')}${lst('الأداء الجيد',sg.G,'—')}</div>
  <section class="card pf-card" style="margin-top:12px"><h3 style="margin:0 0 8px">التوصيات</h3><ol class="pf-rec">${sg.REC.map(x=>`<li><span>${esc(x)}</span></li>`).join('')}</ol><p class="muted small" style="margin-top:8px">التحليل محسوب تلقائيًا من بيانات البرنامج، وهو استرشادي ومش بديل عن مراجعة محاسب.</p></section>`};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='py'){Q.py=e.target.value;render()}});
const _allow37=allow;allow=function(a){return _allow37(a)};
Object.assign(EN,{"تحليل الأداء":"Performance","نقطة التعادل":"Break-even","نقاط الخطر":"Risk points","نقاط القوة":"Strengths","الأداء الجيد":"Good performance","التوصيات":"Recommendations","توزيع المصروفات":"Expense breakdown","أعمار المتأخرات":"Arrears ageing","تشغيل الأسطول":"Fleet utilization","نسبة التحصيل":"Collection rate","متوسط إيراد السيارة":"Revenue per car","الإيرادات والمصروفات شهريًا":"Monthly revenue and expenses","عرض كجدول":"Show as table"});
