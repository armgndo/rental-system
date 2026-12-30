
/* ---------- ext33: table alignment + safer English ---------- */
document.head.insertAdjacentHTML('beforeend',`<style id="al33">
[dir=rtl] table:not(.sheet) td.num,[dir=rtl] table:not(.sheet) td.r,[dir=rtl] table:not(.sheet) th.num,[dir=rtl] table:not(.sheet) th.r{text-align:right}
[dir=ltr] table:not(.sheet) td.r,[dir=ltr] table:not(.sheet) th.r{text-align:right}
th,td{vertical-align:middle}
.form label:not(.ck):not(.w){justify-content:flex-end}
@media(min-width:761px){table:not(.sheet) td:last-child:has(>.btn){white-space:nowrap;text-align:end}}
@media(max-width:760px){[dir=rtl] .stack td.num,[dir=rtl] .stack td.r{text-align:right}}
</style>`);
/* header follows the alignment of its column's cells */
function alignHeads(root){try{(root||document).querySelectorAll('table:not(.sheet)').forEach(t=>{if(t.closest('.sheet,.kc,.doc,.rep,#printArea'))return;const h=t.tHead&&t.tHead.rows[0];if(!h)return;const b=t.tBodies[0];if(!b||!b.rows.length)return;
  [...h.cells].forEach((th,i)=>{const c=[...b.rows].slice(0,4).map(r=>r.cells[i]).find(x=>x&&x.textContent.trim()&&x.colSpan===1);if(!c)return;const a=getComputedStyle(c).textAlign,d=getComputedStyle(c).direction;const eff=a==='start'?(d==='rtl'?'right':'left'):a==='end'?(d==='rtl'?'left':'right'):a;if(eff==='left'||eff==='right'||eff==='center')th.style.textAlign=eff})})}catch(e){}}
let _ah33=0;new MutationObserver(()=>{cancelAnimationFrame(_ah33);_ah33=requestAnimationFrame(()=>alignHeads())}).observe(document.body,{childList:true,subtree:true});
/* English: never leave half-translated text (names, contract text) */
let W33=null,W33n=0;
const words33=()=>{const n=Object.keys(EN).length;if(!W33||n!==W33n){W33n=n;W33=Object.entries(EN).filter(([k,v])=>k.length>=3&&v&&!/[\u0600-\u06FF]/.test(v)).sort((a,b)=>b[0].length-a[0].length).map(([k,v])=>[new RegExp('(^|[^\\u0600-\\u06FF])'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^\\u0600-\\u06FF])','g'),v])}return W33};
trText=function(s){const t=s.trim();if(!t||!AR.test(t))return null;const r=EN[t];if(r!=null)return s.replace(t,r);
  for(const[re,f]of ENRX){const m=t.match(re);if(m){const v=f(m);if(v!=null)return s.replace(t,v)}}
  if(t.length>120)return null;let out=t;for(const[re,v]of words33())out=out.replace(re,(m,p)=>p+v);
  if(out===t||AR.test(out))return null;return s.replace(t,out)};
const _trN33=trNode;trNode=function(root){if(root&&root.nodeType===1&&root.closest&&root.closest('.kc,.doc,.sheet,[contenteditable],#tplE,.notr'))return;return _trN33(root)};
ENRX.push([/^باقي (\d+) (يوم|أيام)$/,m=>m[1]+' days left'],[/^باقي يومين$/,()=>'2 days left'],[/^باقي يوم واحد$/,()=>'1 day left'],
 [/^متأخرة ([\d,]+) كم$/,m=>'Overdue '+m[1]+' km'],[/^باقي ([\d,]+) كم$/,m=>m[1]+' km left'],
 [/^(\d+) مستند سيارة انتهى أو هينتهي خلال 30 يوم \((.+)\)$/,m=>m[1]+' car document(s) expired or expiring within 30 days ('+m[2].split('، ').map(x=>EN[x]||x).join(', ')+')'],
 [/^👤 (.+)$/,m=>null],[/^عقد #(\d+)$/,m=>'Contract #'+m[1]],[/^متأخر (\d+) (أشهر|شهرًا|شهر)$/,m=>m[1]+' months overdue'],[/^متأخر شهرين$/,()=>'2 months overdue'],[/^متأخر شهر واحد$/,()=>'1 month overdue']);
Object.assign(EN,{
 // maintenance
 "تغيير زيت وفلاتر":"Oil & filters change","فحص دوري":"Periodic inspection","فرامل":"Brakes","إطارات":"Tyres","بطارية":"Battery","كهرباء":"Electrical","ميكانيك":"Mechanical","ناقل حركة (جير)":"Gearbox","تكييف":"A/C","سمكرة وصبغ":"Body & paint","زجاج":"Glass","غسيل وتلميع":"Wash & polish","قطع غيار":"Spare parts",
 "من سجلات المصروفات اللي بندها «صيانة» أو «قطع غيار» ومربوطة بسيارة.":"From expenses filed under “Maintenance” or “Spare parts” and linked to a car.",
 "كل مصروفات السيارة (وقود، غسيل…)":"All car expenses (fuel, wash…)","تقرير صيانة السيارات":"Car maintenance report","+ تسجيل صيانة":"+ Log maintenance","🖨 طباعة / PDF":"🖨 Print / PDF","⬇ Excel":"⬇ Excel","نوع الصيانة":"Maintenance type",
 "تكلفة الصيانة":"Maintenance cost","عدد عمليات الصيانة":"Maintenance jobs","سيارات اتعملها صيانة":"Cars serviced","محتاجة صيانة قريب":"Service due soon","ملخص كل سيارة":"Summary per car","تفاصيل الصيانة":"Maintenance details",
 "العمليات":"Jobs","التكلفة":"Cost","آخر صيانة":"Last service","العداد الحالي":"Current odometer","الصيانة الجاية":"Next service","مفيش سجلات صيانة.":"No maintenance records.","مفيش سجلات صيانة في الفترة دي.":"No maintenance records in this period.","تسجيل صيانة سيارة":"Log car maintenance","مفيش بيانات.":"No data.","الكراج / الجهة":"Garage / vendor","رقم الفاتورة":"Invoice no.","الصيانة الجاية عند":"Next service at","الكيلومترات الباقية":"Km left","ملخص السيارات":"Cars summary","عدد العمليات":"Jobs",
 // depreciation
 "مجمع إهلاك السيارات":"Accumulated depreciation","قسط ثابت، العمر الافتراضي 5 سنين، والإهلاك بيتسجل آخر كل شهر.":"Straight line, 5-year useful life, booked at each month end.","حتى تاريخ":"As of","⬇ تنزيل إكسيل (بالمعادلات)":"⬇ Download Excel (with formulas)","⬇ شيت أسعار السيارات":"⬇ Car prices sheet","⬆ رفع شيت الأسعار":"⬆ Upload prices sheet",
 "تكلفة السيارات":"Cars cost","مجمع الإهلاك":"Accumulated depreciation","القيمة الدفترية":"Book value","الإهلاك الشهري الحالي":"Current monthly depreciation","الإهلاك الشهري":"Monthly depreciation","العمر الافتراضي":"Useful life","العمر الافتراضي سنين":"Useful life (years)","العمر":"Life","الشهور":"Months","ملاحظة":"Note","سعر الشراء":"Purchase price","تاريخ الشراء":"Purchase date",
 "— أي سيارة ليها عمر مختلف تكتبه في بياناتها.":"— a car with a different life: set it in the car's details.","ناقص سعر أو تاريخ الشراء":"Missing purchase price or date",
 "من غير سعر أو تاريخ شراء، فمش داخلة في الحساب. نزّل «شيت أسعار السيارات»، املاه، وارفعه.":"have no purchase price or date and are left out. Download the car prices sheet, fill it in and upload it.",
 "عليها إيجار منتهي بالتملك: الإهلاك واقف من بداية العقد (إيجار تمويلي).":"are on lease-to-own: depreciation stops at the contract start (finance lease).","رفع أسعار السيارات":"Upload car prices","مفيش تغييرات في الشيت":"No changes in the sheet","اتحدثت":"Updated","سنين":"years",
 // branches / users
 "فروع الشركة":"Company branches","+ فرع جديد":"+ New branch","الفرع / الاسم التجاري":"Branch / trade name","الموظفين":"Employees","السجلات":"Records","الرمز":"Code","المنطقة":"Area","الرقم الموحد":"Unified no.","رئيسي":"Main","الفرع الرئيسي":"Main branch","الفرع":"Branch","كل الفروع":"All branches","يشوف كل الفروع":"Sees all branches",
 "كل موظف بيتسجل على فرعه، وكل عقد وفاتورة وسند وسيارة بتتسجل على فرع الموظف اللي عملها. الموظف يشوف فرعه بس، إلا لو مدير أو معلم عليه «يشوف كل الفروع».":"Each employee belongs to a branch, and every contract, invoice, receipt and car is stamped with the branch of the employee who made it. Employees see only their branch unless they are admins or marked “Sees all branches”.",
 "تلفون 1":"Phone 1","تلفون 2":"Phone 2","تلفون 3":"Phone 3","تلفون 4":"Phone 4","اكتب اسم الفرع":"Enter the branch name","الاسم ده موجود":"This name already exists","الرمز ده مستخدم لفرع تاني":"This code is used by another branch","اتحفظ الفرع":"Branch saved","اتحذف الفرع":"Branch deleted",
 // look
 "ستايل البرنامج":"App style","الحالي (بسيط)":"Classic (simple)","فخم (كحلي ودهبي)":"Luxury (navy & gold)","الكحلي":"Navy","الدهبي":"Gold","اسم البرنامج":"App name","السطر اللي تحته":"Line below it","الجملة اللي تحت الصفحة الرئيسية":"Tagline under the home page","رفع صورة المعرض (بانر)":"Upload showroom photo (banner)",
 "صورة عريضة لمعرضكم (أحسن مقاس 1600×400). بتظهر في الصفحة الرئيسية بس.":"A wide photo of your showroom (best 1600×400). Shown on the home page only.","دوس «حفظ للجميع» عشان الصورة تتحفظ":"Press “Save for everyone” to keep the photo","تعذّر قراءة الصورة":"Couldn't read the image","نظام إدارة مبيعات وتأجير السيارات":"Car sales & rental management system",
 "«فخم» = قائمة كحلي وتمييز دهبي، والصفحة الرئيسية كحلي فيها اسم البرنامج وصورة المعرض. الشاشات الداخلية بتفضل فاتحة عشان القراية. الشكل بيظهر لكل المستخدمين بعد «حفظ للجميع».":"“Luxury” = navy menu with gold accents and a navy home page with the app name and showroom photo. Inner screens stay light for easy reading. Applies to all users after “Save for everyone”.",
 "الكمية":"Qty","نوع السيارة":"Car type","اتفاقية الإيجار (العقد السنوي)":"Lease agreement (annual)","عقد التملك":"Lease-to-own contract","العقد اليومي":"Daily contract","طلب التأمين":"Insurance request","عقد تأجير":"Rental contract",
 // car documents
 "مستندات السيارة":"Car documents","عقد شراء / تمويل":"Purchase / finance contract","دفتر السيارة":"Registration book","تأمين":"Insurance","فاتورة":"Invoice","صور السيارة":"Car photos","أخرى":"Other","النوع":"Type","الملف":"File","اترفع":"Uploaded","ينتهي":"Expires","الحجم":"Size","مفيش مستندات لسه.":"No documents yet.","تاريخ الانتهاء (اختياري)":"Expiry date (optional)",
 "الصور بتتصغّر تلقائياً، وملفات PDF لحد 600KB.":"Photos are shrunk automatically; PDFs up to 600KB.","الملفات بتتحفظ في مخزن الملفات (Storage) — صور وPDF وWord وExcel.":"Files are kept in file storage — photos, PDF, Word and Excel.","⬆ رفع ملفات":"⬆ Upload files","جارٍ الرفع…":"Uploading…","تأكيد الحذف؟":"Confirm delete?","اتحذف":"Deleted","تعذّر فتح المستند":"Couldn't open the document","مثلاً: تأمين شامل — الخليج":"e.g. comprehensive insurance — Gulf",
 // replacement car + misc
 "سيارات بديلة على العقد ده":"Replacement cars on this contract","تسليم سيارة بديلة":"Hand over a replacement car","عودة السيارة البديلة":"Replacement car return","السيارة البديلة":"Replacement car","سبب البديلة":"Reason","تعطل السيارة":"Breakdown","صيانة طويلة":"Long maintenance","حادث":"Accident","احتساب إيجار للبديلة":"Charge rent for it","لا — بدون رسوم":"No — free","نعم — إيجار يومي":"Yes — daily rent","الإيجار اليومي":"Daily rent","موعد العودة المتوقع":"Expected return","مرجع إضافي":"Extra reference","ملاحظات الخروج":"Out notes","حالة السيارة بعد العودة":"Car status after return","حفظ وطباعة":"Save & print","خرجت":"Out","رجعت":"Returned","مع العميل":"With customer","بديلة":"Replacement",
 "باقي بيانات العميل":"More customer details","سعر اليوم بعد انتهاء العقد دون تسليم (بند 9)":"Daily rate after the contract ends without return (clause 9)","الموظف":"Employee","عقوده":"Contracts"
});
Object.assign(EN,{
 "كل موظف بيتسجل على فرعه، وكل عقد وفاتورة وسند وسيارة بتتسجل على فرع الموظف اللي عملها. الموظف يشوف فرعه بس، إلا لو مدير أو معلم عليه «يشوف كل الفروع». أول فرع هو الرئيسي، والبيانات القديمة محسوبة عليه.":"Each employee belongs to a branch, and every contract, invoice, receipt and car is stamped with the branch of the employee who made it. Employees see only their branch unless they are admins or marked “Sees all branches”. The first branch is the main one, and older records count under it.",
 "العقد بيتطبع حسب نوعه: اليومي بالشكل الحالي، و«عقد طويل الأجل» سنوي، ولو نوعه «lease to own» بيطلع عقد تأجير منتهي بالتملك.":"Contracts print by type: daily in the current layout, long-term as the annual agreement, and “lease to own” as a lease-to-own contract.",
 "الاسم والعنوان وممثل الشركة وبيانات البنك اللي بتتطبع على اتفاقية الإيجار واستمارة الاستلام وأمر التحويل وطلب التأمين. لو غيّرت اللوجو أو الألوان من فوق، كل المستندات بتتغير معاهم.":"The name, address, company representative and bank details printed on the lease agreement, handover form, transfer order and insurance request. Changing the logo or colours above updates all documents.",
 "ارفع ملف Word جديد بدل أي عقد أو طلب، أو عدّل نصه من هنا. حط البيانات المتغيرة بين {{ }} زي {{اسم_العميل}} و{{رقم_اللوحة}} و{{الإيجار_الشهري}}، والبرنامج يملاها من العقد. ولتعديل بيان في مستند واحد بس: افتحه ودوس «✎ تعديل البيانات».":"Upload a new Word file to replace any contract or request, or edit its text here. Put changing data between {{ }} such as {{اسم_العميل}}, {{رقم_اللوحة}} and {{الإيجار_الشهري}} and the app fills it from the contract. To change one document only, open it and press “✎ Edit details”."
});
ENRX.push([/^كشف حساب: (.+)$/,m=>'Statement: '+m[1]]);
