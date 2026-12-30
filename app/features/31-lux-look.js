
/* ===== «فخم» look: navy & gold, product name (CarFlow) + optional showroom banner; chosen in الشكل والطباعة ===== */
Object.assign(LOOK0,{style:'classic',prod:'',prodSub:'نظام إدارة مبيعات وتأجير السيارات',tag:'معًا لرحلة أعمال أكثر نجاحًا'});
const LUXCSS=`<style id="luxcss">
body.lux{--lx1:#0b1630;--lx2:#13244d;--lx3:#1b3166;--gd:#e2b04a;--gd2:#f6d37a;--gdk:#3a2a05}
body.lux .rail{background:linear-gradient(180deg,var(--lx2),var(--lx1));color:#e9eefb;border-inline-start:1px solid #ffffff14}
body.lux .rail .brand b,body.lux .rail .brand small{color:#fff}
body.lux .rail .nav a{color:#cfd8ee}body.lux .rail .nav a svg{color:var(--gd)}
body.lux .rail .nav a:hover{background:#ffffff12;color:#fff}
body.lux .rail .nav a.on{background:linear-gradient(90deg,var(--gd),var(--gd2));color:var(--gdk);font-weight:700;box-shadow:0 4px 14px #e2b04a40}
body.lux .rail .nav a.on svg{color:var(--gdk)}
body.lux .rail .rx,body.lux .rail .nm,body.lux .rail .nm span,body.lux #sync{color:#e9eefb}
body.lux .rail .btn{background:transparent;border-color:#ffffff40;color:#fff}
body.lux .lxprod{display:flex!important}
.lxprod{display:none;align-items:center;gap:8px;padding:4px 6px 12px;margin-bottom:6px;border-bottom:1px solid #ffffff1c}
.lxprod svg{width:46px;height:22px;flex:none}.lxprod b{font:800 22px Manrope,"Readex Pro",sans-serif;color:#fff;letter-spacing:.2px}.lxprod b i{font-style:normal;color:var(--gd)}
.lxprod small{display:block;font-size:10.5px;color:#cfd8ee;line-height:1.3}
body.lux.v-dash .app>div{background:radial-gradient(1200px 500px at 80% -10%,#24407e 0,transparent 60%),linear-gradient(180deg,var(--lx2),var(--lx1))}
body.lux .hero2{background:linear-gradient(180deg,var(--lx3),var(--lx1));border:1px solid #e2b04a55;color:#fff;box-shadow:0 10px 30px #00000040}
body.lux .hero2 .btn.lime{background:linear-gradient(90deg,var(--gd),var(--gd2));color:var(--gdk);border:0;font-weight:800;box-shadow:0 4px 14px #e2b04a55}
body.lux .nums{gap:14px}
body.lux .nums a{border:1px solid #ffffff22;border-radius:16px;padding:14px 16px;background:#ffffff08;display:flex;align-items:center;gap:14px}
body.lux .nums a:hover{border-color:var(--gd)}body.lux .nums a>div{flex:1}
body.lux .nums b,body.lux .nums a b{color:#fff!important}body.lux .nums span{color:#cfd8ee}
body.lux .nums .lxi{width:44px;height:44px;flex:none;color:var(--gd)}
body.lux .acts2 .ac{background:#fff;color:#0b1630;border:0;box-shadow:0 8px 22px #00000030}
body.lux .acts2 .ac.hot{background:linear-gradient(160deg,var(--gd2),var(--gd));color:var(--gdk)}
body.lux .btn.p,body.lux .acts2 .ac .btn:first-of-type{background:var(--lx2);color:#fff;border-color:var(--lx2)}
body.lux .acts2 .ac .btn:last-of-type{border-color:var(--gd);color:#0b1630;background:#fff}
body.lux .acts2 .ac.hot .btn:last-of-type{background:#ffffffcc}
body.lux main .card{border-radius:20px}
body.lux:not(.v-dash) .top h1{color:var(--lx2)}
body.lux .lxban{position:relative;height:150px;border-radius:22px;overflow:hidden;margin-bottom:16px;background:var(--lx1) center/cover no-repeat;border:1px solid #e2b04a55}
body.lux .lxban:after{content:"";position:absolute;inset:0;background:linear-gradient(270deg,#0b1630f0 0,#0b163099 40%,#0b163000 75%)}
body.lux .lxban .t{position:absolute;inset-inline-start:26px;top:50%;transform:translateY(-50%);z-index:1;color:#fff;text-align:start}
body.lux .lxban .t b{font:800 38px Manrope,"Readex Pro",sans-serif;display:block;line-height:1}body.lux .lxban .t b i{font-style:normal;color:var(--gd)}
body.lux .lxban .t small{font-size:14px;color:#e9eefb}
body.lux .lxfoot{display:flex!important}
.lxfoot{display:none;justify-content:space-between;align-items:center;gap:10px;margin-top:6px;padding:14px 6px 4px;border-top:1px solid #e2b04a55;color:#e9eefb;font-size:13px}
.lxfoot b{color:var(--gd)}.lxfoot em{font-style:normal;font-size:17px;font-weight:600}


/* whole app follows the navy/gold palette */
body.lux{--bg:#eef1f7;--br:var(--lx2);--brd:var(--lx1);--nv:var(--lx2);--nvp:var(--lx2);--nvs:#e4e9f5;--ac:var(--gd);--lime:var(--gd);--onac:#3a2a05;--onbr:#fff;--brs:#c9d3ea;--g:#a87414;--gs:#f8ebc6;--b:#1f3a7a;--bs:#dde5f6;--line:#d6dcea}
body.lux .pill.g{background:#f8ebc6;color:#6b4a07}body.lux .pill.b{background:#dde5f6;color:#1f3a7a}
body.lux .kpi .v{color:var(--lx2)}
body.lux .dh{border-bottom:2px solid var(--gd)}
body.lux input:focus,body.lux select:focus,body.lux textarea:focus{outline-color:var(--gd);border-color:var(--gd)}
/* phone / narrow screens: bottom bar navy */
body.lux aside.rail .nav{background:linear-gradient(180deg,var(--lx2),var(--lx1));border-top-color:#e2b04a66}
body.lux aside.rail .nav a span{color:inherit}
/* stronger text (user: faint in some screens) */
:root{--mut:light-dark(#3c4849,#c4d2d1)}
th{color:light-dark(#2a3536,#d6e2e1)!important;font-weight:600}
.muted,.small.muted{color:var(--mut)}
body.lux{--mut:light-dark(#38425a,#c9d3ea)}
body.lux th{color:#1e2a45!important}
body.lux .rail .brand small,body.lux .rail small{color:#d9e1f5!important}
body.lux .hero2 .nums .num,body.lux .hero2 .hh p{color:#fff!important}
body.lux .hero2 .nums span{color:#dfe6f7!important}
body.lux .acts2 .ac .muted,body.lux .acts2 .ac p{color:#1e2a45}
body.lux .acts2 .ac.hot .muted,body.lux .acts2 .ac.hot p{color:#2b1f02}
@media(max-width:760px){body.lux .lxban{height:110px}body.lux .lxban .t b{font-size:28px}}
body.lux .lxban{height:190px;background:radial-gradient(600px 220px at 30% 120%,#2a4a8f 0,transparent 70%),linear-gradient(180deg,#14275a,#0b1630)}
body.lux .lxban.img{background-size:cover;background-position:center}
body.lux .lxban:after{background:linear-gradient(270deg,#0b1630f2 0,#0b163099 34%,#0b163000 60%,#0b163066 100%)}
body.lux .lxban .lxsky{position:absolute;left:4%;bottom:0;height:78%;width:56%;z-index:0}
body.lux .lxban .t{inset-inline-start:30px;top:46%;display:flex;flex-direction:column;align-items:flex-start}
body.lux .lxban .t svg{width:150px;height:44px;margin-bottom:-6px}
body.lux .lxban .t b{font-size:52px}
body.lux .lxco{position:absolute;z-index:1;inset-inline-end:26px;top:26px;display:flex;align-items:center;gap:12px;color:#fff}
body.lux .lxco img{width:64px;height:64px;border-radius:50%;background:#fff;object-fit:contain;box-shadow:0 0 0 3px #e2b04a66}
body.lux .lxco b{display:block;font-size:20px}body.lux .lxco small{color:#cfd8ee;font-size:12px}
body.lux .lxwave{position:absolute;left:0;right:0;bottom:-6px;width:100%;height:46px;z-index:1}
body.lux .hh h1{display:flex;align-items:center;gap:12px}body.lux .lxic{width:38px;height:38px;color:var(--gd);flex:none}
body.lux .acts2 .ac .ach b{background:linear-gradient(90deg,var(--gd2),var(--gd));color:var(--gdk);padding:3px 12px;border-radius:14px;font-weight:800}
body.lux .acts2 .ac.hot .ach b{background:#ffffffb0}
body.lux .acts2 .ac h3{font-size:20px}
body.lux .lxbi{width:16px;height:16px;flex:none}body.lux .acts2 [data-a=remindX] .lxbi{color:var(--gd)}
body.lux .lxfoot{position:relative;min-height:96px;border-top:0;padding:28px 10px 8px;margin-top:10px}
body.lux .lxfoot .lxsky{position:absolute;inset-inline-end:0;bottom:6px;height:84px;width:280px}
body.lux .lxfoot .lxnm{position:absolute;z-index:1;inset-inline-end:300px;bottom:16px;color:var(--gd);letter-spacing:.5px;font-size:15px}body.lux .lxfoot .lxnm b{color:var(--gd)}
body.lux .lxfoot em{position:relative;z-index:1;font:600 22px "Readex Pro",sans-serif;color:#fff}
body.lux .lxfoot .lxwave{top:0;bottom:auto;height:34px;transform:scaleY(-1)}
@media(max-width:760px){body.lux .lxban{height:150px}body.lux .lxban .t b{font-size:34px}body.lux .lxco{top:14px;inset-inline-end:14px}body.lux .lxco img{width:44px;height:44px}body.lux .lxco b{font-size:15px}body.lux .lxfoot .lxsky{width:160px}body.lux .lxfoot .lxnm{inset-inline-end:170px}}
</style>`;
document.head.insertAdjacentHTML('beforeend',LUXCSS);

const SKY=(fill,op)=>`<svg class="lxsky" viewBox="0 0 400 120" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><g fill="${fill}" opacity="${op}">${[[14,82,14,36],[32,90,10,28],[96,70,12,48],[112,58,14,60],[130,46,12,72],[146,74,18,44],[168,62,10,56],[214,52,14,66],[232,36,10,82],[246,66,18,52],[268,56,12,62],[284,76,20,42],[308,60,14,58],[326,44,10,74],[340,72,20,46],[364,62,14,56],[382,82,16,36]].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1"/>`).join('')}
<rect x="58.5" y="8" width="3" height="110"/><circle cx="60" cy="52" r="11"/><circle cx="60" cy="29" r="6"/><rect x="76.5" y="38" width="3" height="80"/><circle cx="78" cy="62" r="9"/><rect x="46" y="56" width="2" height="62"/>
<rect x="196" y="30" width="8" height="88"/><ellipse cx="200" cy="34" rx="9" ry="11"/><rect x="199.3" y="4" width="1.4" height="22"/><rect x="0" y="116" width="400" height="4"/></g></svg>`;
const WAVE=`<svg class="lxwave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52 C300 10 600 70 900 26 S1150 20 1200 6" stroke="url(#lxg)" stroke-width="3" fill="none"/><path d="M0 58 C340 26 620 74 920 38 S1160 34 1200 22" stroke="url(#lxg)" stroke-width="1.4" fill="none" opacity=".7"/><defs><linearGradient id="lxg" x1="0" x2="1"><stop offset="0" stop-color="#e2b04a" stop-opacity=".1"/><stop offset=".5" stop-color="#f6d37a"/><stop offset="1" stop-color="#e2b04a" stop-opacity=".2"/></linearGradient></defs></svg>`;
const ICN={cal:'<svg viewBox="0 0 24 24" class="lxic"><rect x="3" y="5" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8"/><path d="M7 13h2v2H7zM11 13h2v2h-2zM15 13h2v2h-2zM7 17h2v2H7zM11 17h2v2h-2z" fill="currentColor"/></svg>',
 doc:'<svg viewBox="0 0 24 24" class="lxbi"><path d="M6 2h9l5 5v15H6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 12h7M9 15h7M9 18h4" stroke="currentColor" stroke-width="1.8"/></svg>',
 bell:'<svg viewBox="0 0 24 24" class="lxbi"><path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6zM10 19a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>'};
const lxL=()=>LK?.l||look();
const swoosh='<svg viewBox="0 0 92 40" fill="none"><path d="M4 30c10-14 28-24 48-24 14 0 26 5 36 14-12-6-24-8-36-7-17 1-32 7-48 17z" fill="#e2b04a"/></svg>';
const wordmark=p=>{p=String(p||look().name||'');const i=Math.ceil(p.length/2);return /^[A-Za-z ]+$/.test(p)&&p.length>3?esc(p.slice(0,i))+'<i>'+esc(p.slice(i))+'</i>':esc(p)};
const lxBanner=()=>(LK&&LK.banner!==undefined)?LK.banner:brandImg('banner');
function lxApply(){const l=lxL(),on=l.style==='lux';document.body.classList.toggle('lux',on);if(on){const B=document.body.style,n=hx(l.lxN,'#13244d'),g=hx(l.lxG,'#e2b04a');B.setProperty('--lx2',n);B.setProperty('--lx1',mixH(n,'#000000',.35));B.setProperty('--lx3',mixH(n,'#ffffff',.12));B.setProperty('--gd',g);B.setProperty('--gd2',mixH(g,'#ffffff',.35))}const v=(location.hash.slice(1)||'dash').split('/')[0];document.body.classList.toggle('v-dash',v===''||v==='dash'||v==='dashboard');
  const rail=document.querySelector('.rail');if(rail&&!rail.querySelector('.lxprod'))rail.insertAdjacentHTML('afterbegin','<div class="lxprod"></div>');
  const pr=rail?.querySelector('.lxprod');if(pr)pr.style.cssText=l.prod?'':'display:none!important';if(pr)pr.innerHTML=`${swoosh}<div><b>${wordmark(l.prod)}</b><small>${esc(l.prodSub||'')}</small></div>`;
  if(!on)return;const M=$('#main'),h=M?.querySelector('.hero2');if(!h)return;
  if(!M.querySelector('.lxban')){const img=lxBanner(),co=look();h.insertAdjacentHTML('beforebegin',`<div class="lxban${img?' img':''}" style="${img?`background-image:url('${img}')`:''}">${img?'':SKY('#e2b04a',.22)}<div class="lxco"><img src="${LOGO}" alt="">${l.prod?`<span><b>${esc(co.name||'')}</b><small>${esc(co.sub||'')}</small></span>`:''}</div><div class="t">${swoosh}<b>${wordmark(l.prod)}</b><small>${esc(l.prodSub||'')}</small></div>${WAVE}</div>`)}
  const t1=h.querySelector('.hh h1');if(t1&&!t1.querySelector('.lxic'))t1.insertAdjacentHTML('afterbegin',ICN.cal);
  h.querySelectorAll('.acts2 [data-a=cust]').forEach(b=>{if(!b.querySelector('.lxbi'))b.insertAdjacentHTML('afterbegin',ICN.doc)});h.querySelectorAll('.acts2 [data-a=remindX]').forEach(b=>{if(!b.querySelector('.lxbi'))b.insertAdjacentHTML('afterbegin',ICN.bell)});
  const ic=['<path d="M12 3c-4 0-7 1.3-7 3v12c0 1.7 3 3 7 3s7-1.3 7-3V6c0-1.7-3-3-7-3zm0 2c3.3 0 5 .9 5 1s-1.7 1-5 1-5-.9-5-1 1.7-1 5-1zM7 9.3c1.3.5 3 .7 5 .7s3.7-.2 5-.7V12c0 .1-1.7 1-5 1s-5-.9-5-1V9.3zm0 5c1.3.5 3 .7 5 .7s3.7-.2 5-.7V18c0 .1-1.7 1-5 1s-5-.9-5-1v-3.7z" fill="currentColor"/>','<path d="M6 2h9l5 5v15H6V2zm8 1.5V8h4.5M9 12h8M9 15h8M9 18h5" stroke="currentColor" stroke-width="1.6" fill="none"/>','<path d="M5 16l1.5-5.5C7 9 8 8 9.5 8h5C16 8 17 9 17.5 10.5L19 16v3h-2v-1.5H7V19H5v-3zm2.2-1h9.6l-1-3.8c-.2-.7-.7-1.2-1.4-1.2H9.6c-.7 0-1.2.5-1.4 1.2L7.2 15zM8 13.5a1 1 0 1 0 0 .01zM16 13.5a1 1 0 1 0 0 .01z" fill="currentColor"/>'];
  h.querySelectorAll('.nums a').forEach((a,i)=>{if(a.querySelector('.lxi'))return;const inner=a.innerHTML;a.innerHTML=`<svg class="lxi" viewBox="0 0 24 24">${ic[i]||ic[0]}</svg><div>${inner}</div>`});
  if(!M.querySelector('.lxfoot'))M.insertAdjacentHTML('beforeend',`<div class="lxfoot">${SKY('#e2b04a',.9)}<span class="lxnm"><b>${esc(look().name||'')}</b>${l.prod?` &nbsp;|&nbsp; <b>${esc(l.prod)}</b>`:''}</span><em>${esc(l.tag||'')}</em>${WAVE}</div>`)}
const _al31=applyLook;applyLook=async function(f){const r=await _al31(f);lxApply();return r};
const _draw31=draw;draw=function(){_draw31();lxApply()};
/* look page: style picker, product name, banner */
if(R.look){const _lk31=R.look;R.look=function(){const h=_lk31.call(R),l=lxL(),b=lxBanner();if(!isAdmin())return h;
  const card=`<section class="card" style="margin-bottom:14px"><h2 style="margin:0 0 6px">ستايل البرنامج</h2><p class="muted small" style="margin:0 0 10px">«فخم» = قائمة كحلي وتمييز دهبي، والصفحة الرئيسية كحلي فيها اسم البرنامج وصورة المعرض. الشاشات الداخلية بتفضل فاتحة عشان القراية. الشكل بيظهر لكل المستخدمين بعد «حفظ للجميع».</p>
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:10px">${[['classic','الحالي (بسيط)'],['lux','فخم (كحلي ودهبي)']].map(([v,t])=>`<label class="ck" style="border:1px solid var(--line);border-radius:14px;padding:8px 14px"><input type="radio" name="lxst" data-lk="style" value="${v}"${(l.style||'classic')===v?' checked':''}> ${t}</label>`).join('')}</div>
   <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:10px"><label class="colr"><input type="color" data-lk="lxN" value="${hx(l.lxN,'#13244d')}"><span><b>اللون الأساسي</b><small>الكحلي</small></span></label><label class="colr"><input type="color" data-lk="lxG" value="${hx(l.lxG,'#e2b04a')}"><span><b>لون التمييز</b><small>الدهبي</small></span></label></div><div class="form"><label>اسم البرنامج<input data-lk="prod" value="${esc(l.prod||'')}" maxlength="24" placeholder="فاضي = اسم الشركة (${esc(look().name||'')})"></label><label>السطر اللي تحته<input data-lk="prodSub" value="${esc(l.prodSub||'')}" maxlength="60"></label><label class="w">الجملة اللي تحت الصفحة الرئيسية<input data-lk="tag" value="${esc(l.tag||'')}" maxlength="60"></label></div>
   <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:10px"><div style="width:220px;height:70px;border-radius:12px;border:1px solid var(--line);background:${b?`url('${b}') center/cover`:'#13244d'}"></div><button class="btn s" data-a="lxBanUp">${b?'تغيير صورة المعرض':'رفع صورة المعرض (بانر)'}</button>${b?'<button class="btn s d" data-a="lxBanDel">شيل الصورة</button>':''}<span class="muted small">صورة عريضة لمعرضكم (أحسن مقاس 1600×400). بتظهر في الصفحة الرئيسية بس.</span></div></section>`;
  const i=h.indexOf('<div class="lk">');return i<0?card+h:h.slice(0,i)+card+h.slice(i)}}
document.addEventListener('change',e=>{if(e.target&&e.target.name==='lxst'&&LK){LK.l.style=e.target.value;LK.dirty=true;applyLook(true)}});
EXTRA.lxBanUp=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{const f=i.files[0];if(!f||!LK)return;try{const im=await loadImg(URL.createObjectURL(f)),W=1600,H=Math.round(Math.min(600,im.height*W/im.width)),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');const s=Math.max(W/im.width,H/im.height);g.drawImage(im,(W-im.width*s)/2,(H-im.height*s)/2,im.width*s,im.height*s);
  let q=.8,d=c.toDataURL('image/jpeg',q);while(d.length>230000&&q>.35){q-=.1;d=c.toDataURL('image/jpeg',q)}LK.banner=d;LK.dirty=true;render();toast('دوس «حفظ للجميع» عشان الصورة تتحفظ')}catch(e){toast('تعذّر قراءة الصورة')}};i.click()};
EXTRA.lxBanDel=()=>{if(!LK)return;LK.banner='';LK.dirty=true;render()};
const _lks31=EXTRA.lkSave;EXTRA.lkSave=async function(){const k=LK;if(k&&k.banner!==undefined&&k.banner!==brandImg('banner')){try{if(k.banner)await put('brand',{id:'banner',img:k.banner});else if(byId('brand','banner'))await del('brand','banner')}catch(e){}}return _lks31.apply(this,arguments)};
const _allow31=allow;allow=function(a){if(a==='lxBanUp'||a==='lxBanDel')return isAdmin();return _allow31(a)};
Object.assign(EN,{"ستايل البرنامج":"App style","الحالي (بسيط)":"Current (simple)","فخم (كحلي ودهبي)":"Premium (navy & gold)","اسم البرنامج":"Product name","السطر اللي تحته":"Tagline","رفع صورة المعرض (بانر)":"Upload showroom banner","تغيير صورة المعرض":"Change banner","شيل الصورة":"Remove image"});
