
/* ---------- ext35: transfer a car between branches (through «الخروج والتحويل») ---------- */
const TRK='تحويل لمكتب آخر';
if(SCHEMA.moves&&!SCHEMA.moves.f.some(f=>f[0]==='toBr'))SCHEMA.moves.f.splice(2,0,['toBr','الفرع المحول إليه',{o:()=>[['',' —'],...branches().map(b=>[b.id,b.name])]}]);
const _put35=put;put=async function(col,o){
  if(col==='moves'&&o&&o.toBr&&o.kind===TRK){const c=byId('cars',o.carId);if(!c){toast('اختر السيارة');throw new Error('car')}
    const from=brOf(c);if(o.toBr===from&&!o.id){const{toBr,...x}=o;return _put35(col,x)}
    if(!o.id&&typeof activeK==='function'&&activeK(c.id)){toast('السيارة عليها عقد مفتوح — اقفل العقد الأول قبل تحويلها لفرع تاني');throw new Error('open')}
    if(!o.fromBr)o={...o,fromBr:from};if(!o.to)o={...o,to:brName(o.toBr)};
    const r=await _put35(col,{...o,branch:o.fromBr});if(brOf(c)!==o.toBr)await _put35('cars',{...c,branch:o.toBr,brHist:[...(c.brHist||[]),{d:o.date||today(),from:o.fromBr,to:o.toBr,by:CU?.username||''}]});toast('اتحولت '+c.plate+' إلى '+brName(o.toBr));return r}
  return _put35(col,o)};
/* in the form: picking a branch fills «إلى» and sets the kind */
const _ed35=edit;edit=function(col,obj){_ed35(col,obj);if(col!=='moves')return;const b=dlg.querySelector('#f_toBr'),k=dlg.querySelector('#f_kind'),t=dlg.querySelector('#f_to');if(!b)return;
  if(branches().length<2)b.closest('label').hidden=true;
  b.addEventListener('change',()=>{if(!b.value)return;if(k){k.value=TRK;k.dispatchEvent(new Event('change',{bubbles:true}))}if(t&&(!t.value||branches().some(x=>x.name===t.value)))t.value=brName(b.value)})};
EXTRA.brMove=id=>{edit('moves',{carId:id,kind:TRK,date:today()})};
const _allow35=allow;allow=function(a){return a==='brMove'?canWrite&&branches().length>1:_allow35(a)};
/* car file: branch + transfer history */
const _cf35=carFile;carFile=function(id){_cf35(id);try{const c=byId('cars',id);if(!c||branches().length<2)return;const db=dlg.querySelector('.db');if(!db)return;
  const h=(c.brHist||[]).slice().reverse().map(x=>`<li class="small">${fmtD(x.d)}: ${esc(brName(x.from))} ← ${esc(brName(x.to))}${x.by?' — '+esc(x.by):''}</li>`).join('');
  db.insertAdjacentHTML('afterbegin',`<div class="bar" style="margin-bottom:8px;align-items:center;gap:8px"><span class="pill">🏢 ${esc(brName(brOf(c)))}</span>${allow('brMove')?`<button class="btn s" data-a="brMove" data-id="${esc(c.id)}">تحويل لفرع تاني</button>`:''}</div>${h?`<details style="margin-bottom:8px"><summary class="small">سجل التحويل بين الفروع (${(c.brHist||[]).length})</summary><ul style="margin:4px 0">${h}</ul></details>`:''}`);const bt=db.querySelector('[data-a=brMove]');if(bt)bt.onclick=e=>{e.stopPropagation();EXTRA.brMove(c.id)}}catch(e){}};
Object.assign(EN,{"الفرع المحول إليه":"Transfer to branch","تحويل لفرع تاني":"Transfer to another branch","سجل التحويل بين الفروع":"Branch transfer history"});
