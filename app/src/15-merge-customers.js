/* ================= merge two customer records into one ================= */
function custLinks(id){const ks=D.contracts.filter(k=>k.customerId===id),ivs=D.invoices.filter(i=>i.customerId===id);const kid=new Set(ks.map(k=>k.id)),iid=new Set(ivs.map(i=>i.id));
  return{ks,ivs,ps:D.payments.filter(p=>kid.has(p.contractId)||iid.has(p.invoiceId)),bal:custBal(id)}}
function dupSuggest(){const out=[],cs=D.customers;for(let a=0;a<cs.length;a++)for(let b=a+1;b<cs.length;b++){const x=cs[a],y=cs[b],nx=normN(x.name).replace(/[\/\-]/g,' ').trim(),ny=normN(y.name).replace(/[\/\-]/g,' ').trim();
  const ph=x.phone&&y.phone&&String(x.phone).trim()===String(y.phone).trim();const nm=nx&&ny&&(nx===ny||((nx.length<=ny.length?nx:ny).includes(' ')&&Math.min(nx.length,ny.length)>=5&&(nx.includes(ny)||ny.includes(nx))));
  if(ph||nm)out.push([x,y,ph&&nm?'نفس الاسم والهاتف':ph?'نفس رقم الهاتف':'اسم متشابه'])}return out.slice(0,30)}
function mergeForm(pre){const cs=D.customers.slice().sort((a,b)=>String(a.name).localeCompare(String(b.name),'ar'));const opts=sel=>cs.map(c=>`<option value="${esc(c.id)}"${c.id===sel?' selected':''}>${esc(c.name)}${c.phone?' — '+esc(c.phone):''}</option>`).join('');
  const sg=dupSuggest();
  openDlg('دمج ملفي عميل في ملف واحد',`<p class="muted">اختر الملف الذي سيبقى، والملف الذي سيُدمج فيه. تنتقل كل العقود والفواتير وسندات القبض والمتأخرات إلى الملف الباقي، ثم يُحذف الملف الآخر.</p>
  <div class="form"><label class="w">الملف الذي يبقى<select id="mg_keep"><option value="">—</option>${opts(pre)}</select></label><label class="w">الملف الذي يُدمج ويُحذف<select id="mg_drop"><option value="">—</option>${opts('')}</select></label>
  <label class="ck w"><input type="checkbox" id="mg_fill" checked> أكمل البيانات الناقصة في الملف الباقي (الهاتف، الرقم المدني، الرخصة…) من الملف المدمج</label>
  <label class="ck w"><input type="checkbox" id="mg_bill" checked> غيّر اسم «Bill to» في فواتير الملف المدمج إلى اسم الملف الباقي</label></div>
  <div id="mg_prev"></div>
  ${sg.length?`<h3 style="margin:16px 0 6px">ملفات قد تكون مكررة</h3>${table(['الملف الأول','الملف الثاني','السبب',''],sg.map(([x,y,r])=>`<tr><td>${esc(x.name)}</td><td>${esc(y.name)}</td><td class="small">${r}</td><td><button class="btn s" data-mk="${esc(x.id)}" data-md="${esc(y.id)}">اختيار</button></td></tr>`),'')}`:''}`,
  `<button class="btn p" id="mg_go">دمج الملفين</button><button class="btn" data-c>إلغاء</button>`);
  dlg.querySelector('[data-c]').onclick=()=>dlg.close();
  const prev=()=>{const k=$('#mg_keep').value,d=$('#mg_drop').value,b=$('#mg_prev');if(!k||!d){b.innerHTML='';return}if(k===d){b.innerHTML='<p class="err">اختر ملفين مختلفين</p>';return}
    const row=(id)=>{const c=byId('customers',id),l=custLinks(id);return `<tr><td><b>${esc(c.name)}</b><br><span class="muted small num">${esc(c.phone)}</span></td><td class="num">${l.ks.length}</td><td class="num">${l.ivs.length}</td><td class="num">${l.ps.length}</td><td class="r">${M(l.bal)}</td></tr>`};
    const a=custLinks(k),z=custLinks(d);
    b.innerHTML=`<h3 style="margin:16px 0 6px">قبل الدمج</h3>${table(['الملف','العقود','الفواتير','السندات','الرصيد'],[row(k),row(d)],'')}<div class="sum" style="margin-top:10px"><div><span>العقود بعد الدمج</span><b class="num">${a.ks.length+z.ks.length}</b></div><div><span>الفواتير بعد الدمج</span><b class="num">${a.ivs.length+z.ivs.length}</b></div><div class="t"><span>الرصيد بعد الدمج</span><b>${M(a.bal+z.bal)}</b></div></div>`};
  $('#mg_keep').onchange=prev;$('#mg_drop').onchange=prev;prev();
  dlg.querySelectorAll('[data-mk]').forEach(x=>x.onclick=()=>{$('#mg_keep').value=x.dataset.mk;$('#mg_drop').value=x.dataset.md;prev();$('#mg_keep').scrollIntoView({block:'center'})});
  $('#mg_go').onclick=async()=>{const k=$('#mg_keep').value,d=$('#mg_drop').value;if(!k||!d||k===d)return $('#err').textContent='اختر ملفين مختلفين';
    const keep=byId('customers',k),drop=byId('customers',d);if(!confirm2.ok){confirm2.ok=true;$('#mg_go').textContent='تأكيد: دمج «'+drop.name+'» في «'+keep.name+'»';return}
    confirm2.ok=false;try{await mergeCustomers(k,d,$('#mg_fill').checked,$('#mg_bill').checked);dlg.close();toast('تم دمج الملفين في «'+keep.name+'»')}catch(e){console.warn(e);$('#err').textContent='تعذّر الدمج'}}}
const confirm2={ok:false};
async function mergeCustomers(k,d,fill,bill){const keep=byId('customers',k),drop=byId('customers',d);if(!keep||!drop)return;
  const out={customers:[],contracts:[],invoices:[]};
  const nk={...keep};if(fill)for(const[f,v]of Object.entries(drop)){if(['id','name','updated','fleet','demo','by'].includes(f))continue;if((nk[f]===''||nk[f]==null)&&v!==''&&v!=null)nk[f]=v}
  if(drop.blacklist)nk.blacklist=true;
  const note='دُمج معه الملف: '+drop.name+(drop.phone?' ('+drop.phone+')':'');nk.notes=[keep.notes,note].filter(Boolean).join('\n');nk.mergedIds=[...(keep.mergedIds||[]),d,...(drop.mergedIds||[])];
  out.customers.push(nk);
  D.contracts.filter(x=>x.customerId===d).forEach(x=>out.contracts.push({...x,customerId:k}));
  D.invoices.filter(x=>x.customerId===d).forEach(x=>out.invoices.push({...x,customerId:k,billTo:bill&&(!x.billTo||normN(x.billTo)===normN(drop.name))?keep.name:x.billTo,phone:x.phone||keep.phone||''}));
  await bulk(out);await del('customers',d);FORCE=true;render()}
EXTRA.mergeCust=id=>{confirm2.ok=false;mergeForm(id||'')};

