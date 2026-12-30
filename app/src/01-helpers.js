
{
/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const d=new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
const nowLocal=()=>{const d=new Date();return today()+'T'+pad(d.getHours())+':'+pad(d.getMinutes())};
const toDate=s=>{if(!s)return null;const[a,b]=String(s).split('T');const[y,m,d]=a.split('-').map(Number);const[h,mi]=(b||'00:00').split(':').map(Number);return new Date(y,m-1,d,h||0,mi||0)};
const fmtD=s=>{const d=toDate(s);return d?pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear():''};
const fmtDT=s=>{const d=toDate(s);return d?fmtD(s)+' '+pad(d.getHours())+':'+pad(d.getMinutes()):''};
const ym=s=>String(s||'').slice(0,7);
const daysTo=s=>{const d=toDate(s);if(!d)return null;const t=toDate(today());return Math.round((d-t)/864e5)};
let S={company:'شركتي لتأجير السيارات',phone:'',address:'',cur:'د.ك',dec:3,kmLimit:250,extraKm:0.05,grace:2,terms:'1. يلتزم المستأجر بإعادة السيارة في الموعد المحدد وبنفس الحالة.\n2. يتحمل المستأجر جميع المخالفات المرورية خلال فترة العقد.\n3. تحتسب الكيلومترات الزائدة عن الحد المسموح حسب التسعيرة.\n4. لا يجوز تأجير السيارة من الباطن أو مغادرة البلاد بها دون موافقة خطية.',watermark:'m.moustafa@alkhalidauto.com',invCompany:'UNIVERSAL CAR RENTAL CO',invBank:'BANK NAME : WARBA BANK\nACCOUNT NUMBER : 1453072019\nACCOUNT NAME : UNIVERSAL CAR RENTAL CO\nIBAN : KW09WRBA0000000000001453072019',invContact:'If you have any questions about this invoice, please contact\nEmail: sulata@alkhalidgroup.com · m.moustafa@alkhalidauto.com · Mobile: 55184519',invNotes:'ALL THE CARS ALLOWED KM PER YEAR (35000KM) EXCEPT 2 CARS - 50000KM PER YEAR (80/70553 - 80/70592)'};
const money=v=>num(v).toLocaleString('en-US',{minimumFractionDigits:S.dec,maximumFractionDigits:S.dec});
const M=v=>'<span class="num">'+money(v)+'</span>';
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2200)};

/* Arabic amount in words (KWD: dinar / fils) */
const ONES=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'];
const TENS=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
const HUN=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
const u1000=n=>{const p=[],h=Math.floor(n/100),r=n%100;if(h)p.push(HUN[h]);if(r&&r<20)p.push(ONES[r]);else if(r){const o=r%10,t=Math.floor(r/10);p.push(o?ONES[o]+' و'+TENS[t]:TENS[t])}return p.join(' و')};
const grp=(n,one,two,few,many)=>n===1?one:n===2?two:n<=10?u1000(n)+' '+few:u1000(n)+' '+many;
const words=n=>{if(!n)return 'صفر';const p=[],m=Math.floor(n/1e6),k=Math.floor(n%1e6/1000),r=n%1000;if(m)p.push(grp(m,'مليون','مليونان','ملايين','مليون'));if(k)p.push(grp(k,'ألف','ألفان','آلاف','ألف'));if(r)p.push(u1000(r));return p.join(' و')};
const tafqit=v=>{v=Math.round(num(v)*1000)/1000;const d=Math.floor(v),f=Math.round((v-d)*1000);let s=d?words(d)+' دينار':'';if(f)s+=(s?' و':'')+words(f)+' فلس';return (s||'صفر')+' فقط لا غير'};

