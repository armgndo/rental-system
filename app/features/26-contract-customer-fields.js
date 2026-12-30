/* ===== new contract: the whole customer record can be filled from the contract page ===== */
const CX_SKIP=new Set(['name','phone','civilId','licenseNo','licenseExp','blacklist']);
const cxF=()=>SCHEMA.customers.f.filter(f=>!CX_SKIP.has(f[0]));
const cxCur=()=>{const n=$('#f_name')?.value.trim();return n?(D.customers.find(c=>c.name===n)||null):null};
const _newk26=R.newk;R.newk=function(){let h=_newk26.call(R);const i=h.indexOf('<datalist id="nkL">');if(i<0)return h;
  const box=`<details class="w" id="cxBox" style="grid-column:1/-1;margin-top:4px" open><summary style="cursor:pointer;font-weight:700">باقي بيانات العميل</summary><div class="form" style="margin-top:8px">${cxF().map(([k,l,o])=>field(['cx_'+k,l,{...(o||{}),req:0}],'')).join('')}</div></details>`;
  const j=h.lastIndexOf('</div>',i);return h.slice(0,j)+box+h.slice(j)};
let CX_FOR=null,CXV=null;
function cxFill(force){const cu=cxCur(),id=cu?.id||'',nm=$('#f_name')?.value.trim()||'';if(!force&&id===CX_FOR)return;CX_FOR=id;const keep=force&&CXV&&CXV._n===nm;if(!keep)CXV=null;
  cxF().forEach(([k,l,o])=>{const e=$('#f_cx_'+k);if(!e)return;const v=keep&&k in CXV?CXV[k]:cu?cu[k]:'';if(e.type==='checkbox')e.checked=!!v;else e.value=v??''})}
const _draw26=draw;draw=function(){_draw26();if(document.getElementById('cxBox')){CX_FOR=null;setTimeout(()=>cxFill(true),0)}else CXV=null};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='f_name')setTimeout(()=>cxFill(false),0)});
document.addEventListener('input',e=>{const t=e.target;if(!t)return;if(t.id==='f_name')setTimeout(()=>cxFill(false),0);else if(/^f_cx_/.test(t.id||'')){CXV={...cxVals(),_n:$('#f_name')?.value.trim()||''}}});
document.addEventListener('change',e=>{if(/^f_cx_/.test(e.target?.id||''))CXV={...cxVals(),_n:$('#f_name')?.value.trim()||''}});
const cxVals=()=>{const o={};cxF().forEach(([k,l,op])=>{const e=$('#f_cx_'+k);if(!e)return;o[k]=e.type==='checkbox'?!!e.checked:(op&&(op.t==='money'||op.t==='number')?(e.value===''?'':num(e.value)):e.value.trim())});return o};
const _put26=put;put=async function(col,obj){const onNew=!!document.getElementById('cxBox');
  if(onNew&&col==='customers'&&obj&&obj.name&&obj.name===$('#f_name')?.value.trim())obj={...obj,...cxVals()};
  const r=await _put26(col,obj);
  if(onNew&&col==='contracts'&&obj&&!obj.id&&r&&r.customerId){const cu=byId('customers',r.customerId),v=cxVals();if(cu&&Object.keys(v).some(k=>String(cu[k]??'')!==String(v[k]??'')))await _put26('customers',{...cu,...v})}
  return r};
EN["باقي بيانات العميل"]="More customer details";
/* clause 9: daily price after the contract ends without return — per contract (default from settings) */
const odDef=()=>num(S.overDaily)||6;
const _newk26b=R.newk;R.newk=function(){let h=_newk26b.call(R);const i=h.indexOf('id="f_rate"');if(i<0)return h;const j=h.indexOf('</label>',i);if(j<0)return h;
  return h.slice(0,j+8)+`<label>سعر اليوم بعد انتهاء العقد دون تسليم (بند 9)<input id="f_k_od" type="number" step="0.001" min="0" placeholder="${money(odDef())}"></label>`+h.slice(j+8)};
const _put26b=put;put=async function(col,obj){if(col==='contracts'&&obj&&!obj.id&&document.getElementById('f_k_od')){const v=$('#f_k_od').value;if(v!=='')obj={...obj,overDaily:num(v)}}return _put26b(col,obj)};
EN["سعر اليوم بعد انتهاء العقد دون تسليم (بند 9)"]="Daily price after contract end without return (clause 9)";
