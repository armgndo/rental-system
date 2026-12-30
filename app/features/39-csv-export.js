
/* ---------- ext39: every Excel export can also be saved as CSV ---------- */
let W39=null;const _wb39=workbook;workbook=function(sheets){W39=sheets;return _wb39(sheets)};
const csvCell=v=>{if(v&&typeof v==='object')v=v.v!=null?v.v:(v.f?'':'');if(v==null)return '';const s=String(v);return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
const toCSV=rows=>'\ufeff'+(rows||[]).map(r=>(r||[]).map(csvCell).join(',')).join('\r\n');
const fmt39=()=>{try{return localStorage.getItem('dp.expFmt')||''}catch(e){return ''}};
const _dl39=download;download=async function(name,data,type){
  if(!/\.xlsx$/i.test(name||'')||!W39||window.__noFmt39)return _dl39(name,data,type);
  const sheets=W39;W39=null;let f=fmt39();
  if(!f)f=await new Promise(ok=>{openDlg(LANG==='en'?'Export format':'صيغة التصدير',`<p style="margin:0 0 10px">${LANG==='en'?'Save':'حفظ'} «${esc(name.replace(/\.xlsx$/i,''))}» ${LANG==='en'?'as':'كـ'}:</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn p" data-f="xlsx" type="button">Excel (.xlsx)</button><button class="btn" data-f="csv" type="button">CSV (.csv)</button></div><label class="ck" style="margin-top:12px"><input type="checkbox" id="f39r"> ${LANG==='en'?'Remember my choice':'افتكر اختياري'}</label><p class="muted small" style="margin:8px 0 0">${sheets.length>1?(LANG==='en'?'CSV saves one file per sheet ('+sheets.length+' files).':'الـ CSV بيحفظ ملف لكل شيت ('+sheets.length+' ملفات).'):''} ${LANG==='en'?'CSV keeps values only (no formulas or formatting).':'الـ CSV بيحفظ القيم بس، من غير معادلات أو تنسيق.'}</p>`,`<button class="btn" data-c type="button">${LANG==='en'?'Cancel':'إلغاء'}</button>`);
    dlg.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{if($('#f39r')?.checked)try{localStorage.setItem('dp.expFmt',b.dataset.f)}catch(e){}dlg.close();ok(b.dataset.f)});
    dlg.querySelector('[data-c]').onclick=()=>{dlg.close();ok('')};dlg.addEventListener('close',()=>ok(''),{once:true})});
  if(!f)return;
  if(f==='xlsx')return _dl39(name,data,type);
  const base=name.replace(/\.xlsx$/i,'');
  for(const sh of sheets){const nm=sheets.length>1?base+' - '+String(sh.name||'').replace(/[\\/:*?"<>|]/g,'-'):base;await _dl39(nm+'.csv',toCSV(sh.rows),'text/csv;charset=utf-8')}
  toast(LANG==='en'?'CSV exported':'تم التصدير CSV')};
/* change the remembered choice from Settings */
const _set39=R.settings;if(_set39)R.settings=function(){let h=_set39.apply(this,arguments);const f=fmt39();
  return h+`<section class="card" style="margin-top:12px"><h3 style="margin:0 0 6px">صيغة التصدير</h3><p class="muted small" style="margin:0 0 8px">لما تصدّر أي تقرير أو كشف، البرنامج بيسألك Excel ولا CSV، إلا لو اخترت صيغة ثابتة.</p><select id="fmt39"><option value=""${!f?' selected':''}>اسألني كل مرة</option><option value="xlsx"${f==='xlsx'?' selected':''}>Excel دايمًا</option><option value="csv"${f==='csv'?' selected':''}>CSV دايمًا</option></select></section>`};
document.addEventListener('change',e=>{if(e.target&&e.target.id==='fmt39'){try{e.target.value?localStorage.setItem('dp.expFmt',e.target.value):localStorage.removeItem('dp.expFmt')}catch(x){}toast('اتحفظ')}});
Object.assign(EN,{"صيغة التصدير":"Export format","اسألني كل مرة":"Ask me every time","Excel دايمًا":"Always Excel","CSV دايمًا":"Always CSV","لما تصدّر أي تقرير أو كشف، البرنامج بيسألك Excel ولا CSV، إلا لو اخترت صيغة ثابتة.":"When you export any report or statement, the app asks Excel or CSV unless you set a fixed format."});
