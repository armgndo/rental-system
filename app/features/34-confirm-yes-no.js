
/* ---------- ext34: نعم / لا before any action that changes data ---------- */
const CF34A=new Set(['saveInv','setSt','closeOne','closeCars','noteDone','backM','paidSeed','fleetSeed','accSeed','importGo','importNewAll','importPaid','importUndo','importTo','upPend','upPendNo','lkSave','lkReset','lkUndo','lkNoLogo','lkNoBg','budCopy','newBill','remindX','setDrv','depLife','lxBanDel','mergeCust','toLegal','toLegalK']);
const CF34ID=/^(save|nkGo|d18go|br_ok|u_save|en_save|ac_save|rp_ok|spSv|op_save|coSave|lxSave)$/;
let cf34pass=null;
document.body.insertAdjacentHTML('beforeend',`<dialog id="cf34" style="max-width:380px;width:92vw;border:0;border-radius:16px;padding:22px 20px 16px;box-shadow:0 20px 60px #0005"><p id="cf34t" style="font-size:17px;font-weight:600;margin:0 0 6px;line-height:1.6"></p><p id="cf34s" class="muted small" style="margin:0 0 16px"></p><div style="display:flex;gap:8px;justify-content:flex-start"><button class="btn p" id="cf34y" type="button">نعم</button><button class="btn" id="cf34n" type="button">لا</button></div></dialog>`);
const cf34=document.getElementById('cf34');
function cf34Need(b){if(!b||b.disabled||b.closest('#cf34'))return false;
  if(b.id==='yes'||b.id==='no'||b.closest('[data-cfm-skip]'))return false;
  const a=b.dataset&&b.dataset.a;if(a)return CF34A.has(a);
  if(CF34ID.test(b.id||''))return true;
  const d=b.closest('dialog#dlg');if(d&&b.classList.contains('p')&&!/إغلاق|إلغاء|نسخ/.test(b.textContent))return true;
  return false}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!cf34Need(b))return;
  if(cf34pass===b){cf34pass=null;return}
  if(window.__autoYes)return;
  e.preventDefault();e.stopImmediatePropagation();
  const lbl=(b.textContent||'').replace(/\s+/g,' ').trim()||'تنفيذ',ttl=(b.closest('dialog#dlg')?.querySelector('h2')?.textContent||document.querySelector('#main h1')?.textContent||'').trim();
  document.getElementById('cf34t').textContent=(LANG==='en'?'Confirm: “'+lbl+'”?':'تأكيد تنفيذ «'+lbl+'»؟');document.getElementById('cf34s').textContent=ttl;
  const y=document.getElementById('cf34y'),n=document.getElementById('cf34n');y.textContent=LANG==='en'?'Yes':'نعم';n.textContent=LANG==='en'?'No':'لا';
  y.onclick=()=>{cf34.close();cf34pass=b;if(b.type==='submit'&&b.form)b.form.requestSubmit(b);else b.click()};n.onclick=()=>cf34.close();
  cf34.showModal();y.focus()},true);
/* money paid when a long-term contract opens is a held advance (never deducted from installments); on daily/weekly contracts it is rent */
const _put34=put;put=async function(col,o){if(col==='payments'&&o&&!o.id&&/^دفعة مقدمة لعقد #/.test(o.note||'')&&o.advance==null){const k=byId('contracts',o.contractId),t=typeof NK!=='undefined'&&NK?NK.type:'';const long=k?(!!k.lease||/own/.test(k.leaseType||'')):['شهر','طويل','تملك'].includes(t);if(long)o={...o,advance:1}}return _put34(col,o)};
