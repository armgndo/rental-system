
/* ===== contract redesign (all three types share the new look; daily gets a new layout, same data) ===== */
const KCSS17=`<style>
.kc .pg{padding:30px 32px 24px;gap:10px}
.kc .hd{background:#fff!important;color:var(--dc,#1f2f57);border-radius:0;padding:0 0 12px;border-bottom:3px solid var(--dc,#1f2f57);box-shadow:0 5px 0 -3px #c9a24a;align-items:center;gap:14px}
.kc .hd img{order:-1;width:92px;height:92px;border-radius:0;background:none;padding:0}
.kc .hd .tt b{color:var(--dc,#1f2f57);font-size:25px}.kc .hd .tt span{color:#8a94ad;font-size:12.5px;letter-spacing:.12em}
.kc .hd .co{color:#56617d;font-size:11px;text-align:end;max-width:190px;line-height:1.5}
.kc .no{order:9;background:var(--dc,#1f2f57);color:#fff;border-radius:12px;min-width:92px;padding:6px 10px}.kc .no small{color:#c9d3ee;font-size:9.5px;line-height:1.3}.kc .no b{color:#fff;font-size:24px}
.kc .hd.sm{padding:0 0 8px}.kc .hd.sm img{width:52px;height:52px}.kc .hd.sm .tt b{font-size:19px}.kc .hd.sm .no b{font-size:19px}
.kc .meta{border-radius:10px;overflow:hidden;border-collapse:separate;border-spacing:0;border:1px solid #d5dae6}
.kc .meta td{border:0;border-inline-start:1px solid #e3e7f0;padding:4px}.kc .meta td:first-child{border-inline-start:0}
.kc .meta tr:first-child td{background:#f3f5fa!important;color:#56617d;font-size:10.5px}.kc .meta tr:last-child td{font-weight:700;color:var(--dc,#1f2f57);font-size:12.5px;border-top:1px solid #e3e7f0}
.kc .bx{border:1px solid #d5dae6;border-radius:12px;background:#fff}
.kc .bh{background:#fff!important;color:var(--dc,#1f2f57)!important;border-bottom:1px solid #e3e7f0;padding:8px 12px;font-size:13px;position:relative;align-items:center}
.kc .bh span{box-shadow:inset 0 -4px 0 #f1e2b8;padding:0 2px}
.kc .bh i{color:#8a94ad!important;font-size:10px}
.kc .kv{grid-template-columns:1fr auto;grid-template-areas:"a e" "v v";gap:0 6px;padding:7px 12px;min-height:0;border-bottom:1px solid #f0f2f7}.kc .kv b{direction:rtl}.kc .kv b .num{display:inline;font:700 12.5px Manrope,"IBM Plex Sans Arabic",sans-serif}
.kc .kv span{grid-area:a;color:#6b7591;font-weight:600;font-size:10.5px}.kc .kv em{grid-area:e;color:#a3abc0;font-size:9px}
.kc .kv b{grid-area:v;text-align:start;font-weight:700;font-size:13px;color:#111;min-height:19px;margin-top:2px}
.kc .bx.g2{display:grid;grid-template-columns:1fr 1fr;align-content:start}.kc .bx.g2>:not(.kv){grid-column:1/-1}.kc .bx.g2>.kv:nth-child(even){border-inline-start:1px solid #f0f2f7}
.kc .dec{font-size:12px;line-height:1.8;padding:10px 14px}
.kc .sg .bx,.kc .ft .bx{border-style:dashed}.kc .sg .bh,.kc .ft .bh{border-bottom:0}.kc .sg .bh span,.kc .ft .bh span{box-shadow:none}
.kc .ren{border-collapse:collapse}.kc .ren td{border:0;border-bottom:1px solid #f0f2f7;border-inline-start:1px solid #f0f2f7}
.kc .ren tr:first-child td{background:#f3f5fa!important;color:#56617d;font-size:10px}
.kc .wm img{opacity:.035}
.kc .strip{display:grid;grid-template-columns:1.35fr 1.35fr .8fr 1fr 1fr;gap:8px}
.kc .strip>div{border:1px solid #d5dae6;border-radius:12px;padding:7px 10px;display:flex;flex-direction:column;gap:1px;background:#fff}
.kc .strip>div.hi{background:var(--dc,#1f2f57);border-color:var(--dc,#1f2f57);color:#fff}
.kc .strip small{font-size:10px;color:#6b7591;font-weight:600}.kc .strip small i{font:600 9px Manrope,sans-serif;font-style:normal;color:#a3abc0;margin-inline-start:4px}
.kc .strip .hi small,.kc .strip .hi small i{color:#c9d3ee}
.kc .strip b{font-size:15px;color:var(--dc,#1f2f57)}.kc .strip .hi b{color:#fff}.kc .strip span{font-size:10.5px;color:#56617d}.kc .strip .hi span{color:#c9d3ee}
.kc .rt{display:grid;grid-template-columns:repeat(5,1fr)}.kc .rt .kv{border-bottom:0;border-inline-start:1px solid #f0f2f7}.kc .rt .kv:first-child{border-inline-start:0}.kc .rt .kv em{display:none}.kc .rt .kv{grid-template-columns:1fr;grid-template-areas:"a" "v";padding:6px 8px}
.kc .rn{display:grid;grid-template-columns:repeat(5,1fr);font-size:10.5px}.kc .rn>div{padding:4px 6px;border-inline-start:1px solid #f0f2f7;text-align:center;min-height:34px}.kc .rn>div:first-child{border-inline-start:0}.kc .rn small{display:block;color:#a3abc0;font-size:9px}
/* black text & borders (user: too faint); rent box not shaded */
.kc,.kc *{color:#000!important}
.kc .hd{border-bottom-color:#000;box-shadow:none}
.kc .no{background:#fff!important;border:1.5px solid #000}
.kc .meta,.kc .bx,.kc .strip>div,.kc .strip>div.hi{border-color:#000!important}
.kc .meta td,.kc .meta tr:last-child td,.kc .bh,.kc .kv,.kc .bx.g2>.kv:nth-child(even),.kc .ren td,.kc .rt .kv,.kc .rn>div{border-color:#000!important}
.kc .kv{border-bottom-color:#000}
.kc .strip>div.hi{background:#fff!important}
.kc .bh span{box-shadow:none}
.kc .meta tr:first-child td,.kc .ren tr:first-child td{background:#fff!important}
.kc .cl b,.kc .bh i,.kc .kv em,.kc .strip small i,.kc .rn small{color:#000!important}
</style>`;
function dailyHTML(k){const cu=byId('customers',k.customerId)||{},c=byId('cars',k.carId)||{};
  const months=num(k.months)||(k.plan==='شهري'?Math.max(1,Math.round((toDate(k.end)-toDate(k.start))/(864e5*30.44))):'');
  const days=Math.max(1,Math.round((toDate(k.end)-toDate(k.start))/864e5));
  const emp=(users().find(u=>u.username===k.by)||{}).name||CU?.name||'';
  const lessor=S.company||'يونيفرسال لتأجير السيارات',od=money(num(k.overDaily)||num(S.overDaily)||num(c.daily)||6);
  const kv=(a,e,v)=>`<div class="kv"><span>${a}</span><b>${v||''}</b><em>${e}</em></div>`,bh=(a,e)=>`<div class="bh"><span>${a}</span><i>${e}</i></div>`,n=v=>'<span class="num">'+esc(v??'')+'</span>';
  const hd=`<div class="hd"><img src="${LOGO}" alt=""><div class="tt"><b>عقد تأجير سيارة</b><span>CAR RENTAL CONTRACT</span></div><div class="co">${esc(lessor)}${S.phone?'<br><span class="num">'+esc(S.phone)+'</span>':''}${S.address?'<br>'+esc(S.address):''}</div><div class="no"><small>رقم العقد<br>Contract No.</small><b class="num">${esc(k.no)}</b></div></div>`;
  const wm=`<div class="wm"><img src="${LOGO}" alt=""></div>`,km=num(k.kmLimit)?esc(k.kmLimit):'—',xk=money(k.extraKmPrice);
  const st=(a,e,b,s,hi)=>`<div${hi?' class="hi"':''}><small>${a}<i>${e}</i></small><b class="num">${b||'—'}</b><span>${s||''}</span></div>`;
  const ren=(k.renewals||[]).concat(Array(5).fill(null)).slice(0,5);
  const p1=`<div class="pg">${wm}${hd}
  <div class="strip">${st('الاستلام','From',kD(k.start),kDay(k.start)+' '+kT(k.start))}${st('التسليم المتفق عليه','To',kD(k.end),kDay(k.end))}${st('المدة','Term',months||days,months?'شهر':'يوم')}${st('الإيجار','Rent',money(k.rate),k.plan||'',1)}${st('عداد التسليم','Odometer Out',esc(k.kmOut??''),'كم')}</div>
  <div class="row"><div class="bx g2" style="flex:1">${bh('بيانات المستأجر','Lessee Details')}${kv('الاسم','Name',esc(cu.name))}${kv('الجنسية','Nationality',esc(cu.nationality))}${kv('الرقم المدني','Civil ID',n(cu.civilId))}${kv('انتهاء المدني','Expiry',n(kD(cu.civilExp)))}${kv('رقم الرخصة','License No.',n(cu.licenseNo))}${kv('انتهاء الرخصة','Expiry',n(kD(cu.licenseExp)))}${kv('التلفون','Phone',n([cu.phone,cu.phone2].filter(Boolean).join(' / ')))}${kv('الشركة','Company',esc(cu.company))}${kv('عنوان السكن','Home Address',esc(cu.address))}${kv('عنوان العمل','Work Address',esc(cu.workAddress))}</div>
  <div class="bx g2" style="flex:1">${bh('بيانات السيارة','Car Details')}${kv('رقم اللوحة','Plate No.',n(c.plate))}${kv('الماركة','Brand',esc([c.make,c.model].filter(Boolean).join(' ')))}${kv('الموديل','Model',n(c.year))}${kv('اللون','Color',esc(c.color))}${kv('الشكل','Type',esc(c.category))}${kv('رقم الشاصي','Chassis',n(c.chassis))}${kv('مؤمنة لدى','Insured with',esc(c.insurer))}${kv('نهاية التأمين','Ins. Expiry',n(kD(c.insExp)))}</div></div>
  <div class="row"><div class="bx g2" style="flex:1">${bh('السائق الثاني والكفيل','Second Driver & Sponsor')}${kv('السائق الثاني','Driver',esc(k.driver2))}${kv('رقم الرخصة','License No.',n(k.driver2License))}${kv('الكفيل','Sponsor',esc(k.sponsorName))}${kv('مدني الكفيل','Civil ID',n(k.sponsorCivil))}${kv('تلفون الكفيل','Phone',n(k.sponsorPhone))}${kv('الموظف','Employee',esc(emp))}</div>
  <div class="bx" style="flex:1">${bh('تجديد العقد','Contract Renewals')}<div class="rn">${ren.map((r,i)=>`<div><small>${i+1}</small><span class="num">${r?kD(r.from):''}</span><br><span class="num">${r?kD(r.to):''}</span></div>`).join('')}</div>
  ${bh('إعادة السيارة','Car Return')}<div class="rt">${kv('التاريخ','Date',n(k.closed&&k.returnAt?kD(k.returnAt):''))}${kv('الوقت','Time',k.closed&&k.returnAt?kT(k.returnAt):'')}${kv('العداد','Odometer',n(k.closed?k.kmIn??'':''))}${kv('الموظف','Employee','')}${kv('توقيع','Sign','')}</div></div></div>
  <div class="bx"><div class="dec"><p>أقر أنا الموقع أدناه <b>(المستأجر)</b> / <b>${esc(cu.name)}</b> بأنني استأجرت السيارة المبينة بياناتها أعلاه وقمت بمعاينتها معاينة وافية نافية للجهالة وهي بحالة سليمة من <b>(المؤجر)</b> / <b>${esc(lessor)}</b>، وأتعهد بالمحافظة عليها وإعادتها بحالتها عند انتهاء المدة المتفق عليها، وأتحمل تكاليف إصلاح كافة التلفيات خلال فترة العقد وتجديداته، وألتزم بالشروط المتفق عليها. ويلتزم المستأجر باستخدام السيارة <b class="num">${km}</b> كيلومتر يوميًا، وفي حالة الزيادة يدفع <b class="num">${xk}</b> دينار عن كل كيلومتر زائد.</p>
  <p class="en">I, the undersigned (the lessee), acknowledge that I rented the car shown above from (the lessor) in good condition after full inspection. I pledge to keep it and return it at the end of the agreed period, to bear the cost of all damage during the contract and its renewals, and to abide by its conditions. Allowed use is <b>${km}</b> KM per day; every extra kilometer is charged <b>${xk}</b> KD.</p></div></div>
  <div class="sg"><div class="bx">${bh('المستأجر','Lessee')}<div class="sv">${esc(cu.name)}</div></div><div class="bx">${bh('الكفيل','Sponsor')}<div class="sv">${esc(k.sponsorName)}</div></div><div class="bx">${bh('المؤجر','Lessor')}<div class="sv">${esc(emp)}</div></div></div></div>`;
  const cl=(a,i)=>`<p><b class="num">${pad(i+1)} -</b> ${a.replace('{OD}','<b class="num">'+od+'</b>')}</p>`;
  const p2=`<div class="pg">${wm}${hd.replace('class="hd"','class="hd sm"')}
  <div class="bx" style="flex-shrink:0"><div class="dec" style="font-size:10.5px;line-height:1.6;padding:6px 12px"><p>أقر أنا الموقع أدناه (المستأجر) / <b>${esc(cu.name)}</b> بأنني استأجرت السيارة رقم <b class="num">${esc(c.plate)}</b> بحالة سليمة لاستخدامها داخل دولة الكويت فقط، وبعد اطلاعي الكامل على الشروط التالية وموافقتي عليها وقّعت على العقد، وللمؤجر اتخاذ كافة الإجراءات القانونية ضدي في حال مخالفة أي منها.</p></div></div>
  <div class="cl"><div class="a">${KCL_AR.map(cl).join('')}</div><div class="e">${KCL_EN.map(cl).join('')}</div></div>
  <div class="ft"><div class="bx">${bh('إسم المستأجر','Lessee\'s Name')}<div class="sv">${esc(cu.name)}</div></div><div class="bx">${bh('توقيع المستأجر','Lessee\'s Sign.')}<div class="sv"></div></div></div></div>`;
  return `<style>.kc .sg .bx{height:150px}.kc .cl p{margin:0 0 1px}.kc .cl{line-height:1.39}.kc .ft{flex-shrink:0}.kc .ft .bx{min-height:64px;display:flex;flex-direction:column}</style><div class="kc">${p1}${p2}</div>`}
const _kHTML17=contractHTML;contractHTML=function(k){const h=k&&!k.lease?dailyHTML(k):_kHTML17(k);
  return KCSS17+h.replace(/<div class="bx" style="flex:1\.45">(<div class="bh"><span>(بيانات المستأجر|بيانات السيارة))/g,'<div class="bx g2" style="flex:1.45">$1')};
/* new-contract page: pick the contract type first; it decides which form prints */
TL['طويل']='سنوي';
const _newk17=R.newk;R.newk=function(){let h=_newk17.call(R);const m=h.match(/<div class="seg" id="nkT">[\s\S]*?<\/div>/);if(!m)return h;h=h.replace(m[0],'');
  return h.replace('<form id="nkF" class="ct" novalidate><div>',`<form id="nkF" class="ct" novalidate><div><section class="card"><h2>نوع العقد</h2>${m[0]}<p class="muted small" style="margin:8px 0 0">يومي / أسبوعي / شهري ← يطبع <b>عقد التأجير اليومي</b> · سنوي ← يطبع <b>عقد تأجير سيارة</b> بالأقساط الشهرية · منتهي بالتملك ← يطبع <b>عقد التملك</b></p></section>`)};
Object.assign(EN,{"نوع العقد":"Contract type","سنوي":"Annual","منتهي بالتملك":"Lease to own"});
NOREP.add('newk');
/* car condition at checkout: unfolded diagram — right side, front, top, rear, left side */
plan2=(m,live)=>{const S='stroke="light-dark(#4d6365,#9db3b2)" stroke-width="1.6"',B='fill="light-dark(#eef3ef,#1a2f31)"',G='fill="light-dark(#c8d8d8,#36595c)"',T=(x,y,t)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="10.5" font-weight="600" fill="currentColor" opacity=".75">${t}</text>`;
  const side=`<path d="M10 62Q8 48 22 44L70 40Q95 14 130 12H200Q232 14 254 40L282 46Q292 50 292 62V70Q292 74 288 74H10Q6 72 10 62Z" ${B}/><path d="M84 40Q103 19 132 17H160V40ZM166 17H200Q226 19 242 40H166Z" ${G}/><path d="M163 40V72M110 50h12M210 50h12" fill="none"/><rect x="11" y="49" width="12" height="6" rx="2" ${G}/><circle cx="70" cy="74" r="15" fill="light-dark(#4d6365,#9db3b2)"/><circle cx="70" cy="74" r="6" ${B}/><circle cx="232" cy="74" r="15" fill="light-dark(#4d6365,#9db3b2)"/><circle cx="232" cy="74" r="6" ${B}/>`;
  const end=f=>`<rect x="4" y="26" width="64" height="26" rx="8" ${B}/><path d="M13 26L20 6H52L59 26Z" ${G}/><rect x="8" y="31" width="13" height="6" rx="2" ${f?G:'fill="light-dark(#e4a29c,#7a3a35)"'}/><rect x="51" y="31" width="13" height="6" rx="2" ${f?G:'fill="light-dark(#e4a29c,#7a3a35)"'}/><rect x="27" y="${f?34:40}" width="18" height="${f?9:6}" rx="2" fill="none"/><rect x="8" y="52" width="11" height="9" rx="2" fill="light-dark(#4d6365,#9db3b2)"/><rect x="53" y="52" width="11" height="9" rx="2" fill="light-dark(#4d6365,#9db3b2)"/><path d="M4 22h6M62 22h6" />`;
  const top=`<rect x="52" y="3" width="36" height="12" rx="5"/><rect x="212" y="3" width="36" height="12" rx="5"/><rect x="52" y="115" width="36" height="12" rx="5"/><rect x="212" y="115" width="36" height="12" rx="5"/><path d="M34 12H262Q292 16 292 65T262 118H34Q8 112 8 65T34 12Z"/><path d="M92 24Q78 65 92 106L118 96V34ZM232 26Q246 65 232 104L208 95V35Z" ${G}/><path d="M118 34H208V95H118ZM100 20H226M100 110H226M163 12V30M163 100V118" fill="none"/>`;
  const P=p=>p.v?[num(p.x),num(p.y)]:[num(p.x)+80,num(p.y)+105];
  return `<svg class="dmg" ${live?'id="dm"':''} viewBox="0 0 460 340" role="img" aria-label="مخطط السيارة مفرود: الجانبين والأمام والخلف ومن الأعلى"><g ${S}>
  <g transform="translate(380 8) scale(-1 1)">${side}</g><g transform="translate(80 105)" ${B}>${top}</g><g transform="translate(80 246)">${side}</g>
  <g transform="translate(4 140)">${end(1)}</g><g transform="translate(386 140)">${end(0)}</g></g>
  ${T(230,102,'الجانب الأيمن')}${T(230,338,'الجانب الأيسر')}${T(40,215,'الأمام')}${T(422,215,'الخلف')}
  ${(m||[]).map((p,i)=>{const[x,y]=P(p);return `<g data-m="${i}"><circle cx="${x}" cy="${y}" r="9" fill="#b8261d"/><path d="M${x-3.5} ${y-3.5}l7 7m0-7l-7 7" stroke="#fff" stroke-width="2.2"/></g>`}).join('')}</svg>`};
Object.assign(EN,{"الجانب الأيمن":"Right side","الجانب الأيسر":"Left side","الخلف":"Rear","من الأعلى":"Top"});
/* new contract: the car can be one of ours or a brand-new (zero-km) car straight from the dealer */
const _newk17b=R.newk;R.newk=function(){const h=_newk17b.call(R),yr=new Date().getFullYear(),mk=[...new Set(D.cars.map(c=>c.make).filter(Boolean))],md=[...new Set(D.cars.map(c=>c.model).filter(Boolean))];
  return h.replace('<div class="pick" id="nkP"></div></section>',`<div class="seg" id="nkSrc" style="margin:0 0 10px"><button type="button" data-src="old" aria-pressed="true">سيارة من سياراتي</button><button type="button" data-src="new" aria-pressed="false">سيارة جديدة (زيرو من الوكالة)</button></div><div class="pick" id="nkP"></div>
  <div id="nkNew" hidden><p class="muted small" style="margin:0 0 8px">السيارة هتتضاف لصفحة السيارات بعداد صفر، وتتحجز للعقد ده.</p><div class="form"><label>رقم اللوحة *<input id="nn_plate" placeholder="مثلًا 23/12345"></label><label>الماركة<input id="nn_make" list="nnMk"></label><label>الموديل<input id="nn_model" list="nnMd"></label><label>سنة الصنع<input id="nn_year" type="number" value="${yr}"></label><label>اللون<input id="nn_color"></label><label>رقم الشاصي<input id="nn_vin" dir="ltr"></label><label>الإيجار الشهري<input id="nn_m" type="number" step="0.001"></label><label>الإيجار اليومي<input id="nn_d" type="number" step="0.001"></label></div>
  <datalist id="nnMk">${mk.map(x=>`<option value="${esc(x)}">`).join('')}</datalist><datalist id="nnMd">${md.map(x=>`<option value="${esc(x)}">`).join('')}</datalist><button type="button" class="btn p" id="nn_ok" style="margin-top:8px">إضافة السيارة واختيارها</button> <span class="small" id="nn_err" style="color:#b8261d"></span></div></section>`)};
function restore17(){const K=NK&&NK.keep;if(!K||!$('#nkF'))return;for(const[id,v]of Object.entries(K.v)){const e=document.getElementById(id);if(e&&e.value!==v)e.value=v}
  const c=K.c;$('#nkP').hidden=false;$('#nkNew').hidden=true;$('#nkP').innerHTML=`<button type="button" data-p="${esc(c.id)}" aria-pressed="true">${pic(c)}${plate(c)}<b>${esc(carName(c))}</b><span class="muted small">جديدة — عداد 0</span></button>`;
  const rate=$('#f_rate'),km=$('#f_kmOut');if(rate&&!num(rate.value))rate.value=NK.type==='يوم'||NK.type==='أسبوع'?(c.daily||''):(c.monthly||'');if(km)km.value=0;$('#nkF').dispatchEvent(new Event('input',{bubbles:true}));if(Date.now()>K.until)NK.keep=null}
const _draw17=draw;draw=function(){_draw17();if(location.hash.slice(1).split('/')[0]!=='newk')return;if(NK&&NK.keep)setTimeout(restore17,0);if(!$('#nkSrc')||$('#nkSrc').dataset.b)return;$('#nkSrc').dataset.b=1;
  const show=src=>{$('#nkSrc').querySelectorAll('[data-src]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.src===src));$('#nkNew').hidden=src!=='new';$('#nkP').hidden=src==='new';$('#nkq').hidden=src==='new'};
  $('#nkSrc').onclick=e=>{const b=e.target.closest('[data-src]');if(b){e.stopPropagation();show(b.dataset.src)}};
  $('#nn_ok').onclick=async e=>{e.stopPropagation();const v=k=>$('#nn_'+k).value.trim(),err=t=>$('#nn_err').textContent=t;const plate=v('plate');if(!plate)return err('اكتب رقم اللوحة.');
    const np=normP(plate);if(D.cars.some(c=>normP(c.plate)===np))return err('اللوحة دي موجودة عندك — اختارها من «سيارة من سياراتي».');if(v('vin')&&D.cars.some(c=>c.chassis&&c.chassis.toUpperCase()===v('vin').toUpperCase()))return err('رقم الشاصي ده متسجل على سيارة تانية.');
    const keepV={};$('#nkF').querySelectorAll('input[id],select[id],textarea[id]').forEach(i=>{if(i.id&&!i.id.startsWith('nn_')&&i.id!=='nkq')keepV[i.id]=i.value});$('#nn_ok').disabled=true;try{const c=await put('cars',{plate,make:v('make'),model:v('model'),year:num(v('year'))||'',color:v('color'),chassis:v('vin').toUpperCase(),km:0,monthly:num(v('m'))||'',daily:num(v('d'))||'',status:'متاحة',owner:'universal',isNew:1,notes:'سيارة جديدة (زيرو) من الوكالة — اتضافت مع عقد '+today()});
      if(!byId('cars',c.id))D.cars.push(c);NK.car=c.id;NK.keep={v:keepV,c,until:Date.now()+4000};restore17();
      toast('اتضافت السيارة '+plate+' واتحددت للعقد')}catch(x){err('تعذّر حفظ السيارة.')}finally{$('#nn_ok').disabled=false}}};
Object.assign(EN,{"سيارة من سياراتي":"One of my cars","سيارة جديدة (زيرو من الوكالة)":"New car (zero km from dealer)","إضافة السيارة واختيارها":"Add & select car"});
