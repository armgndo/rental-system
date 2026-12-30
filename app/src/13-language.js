/* ================= language (Arabic / English) ================= */
let LANG=localStorage.getItem('dp.lang')||'ar';
const AR=/[؀-ۿ]/;
function trText(s){const t=s.trim();if(!t||!AR.test(t))return null;let r=EN[t];if(r!=null)return s.replace(t,r);
  for(const[re,f]of ENRX){const m=t.match(re);if(m)return s.replace(t,f(m))}
  let out=t;for(const[re,v]of ENWORDS)out=out.replace(re,(m,p)=>p+v);return out!==t?s.replace(t,out):null}
function trNode(root){if(LANG!=='en'||!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let n=root;
  do{if(n.nodeType===3){const p=n.parentNode;if(p&&(p.closest?.('.sheet,script,style,#wm')))continue;const r=trText(n.nodeValue);if(r!=null&&r!==n.nodeValue)n.nodeValue=r}
    else if(n.nodeType===1){if(n.matches('script,style'))continue;for(const at of ['placeholder','title','aria-label']){const v=n.getAttribute(at);if(v){const r=trText(v);if(r!=null)n.setAttribute(at,r)}}}}while(n=w.nextNode())}
const trObs=new MutationObserver(ms=>{if(LANG!=='en')return;for(const m of ms)for(const n of m.addedNodes)trNode(n.nodeType===3?n.parentNode:n)});
function applyLang(){document.documentElement.lang=LANG;document.documentElement.dir=LANG==='en'?'ltr':'rtl';if(LANG==='en'){trObs.observe(document.body,{childList:true,subtree:true});trNode(document.body)}else trObs.disconnect()}
function setLang(l){LANG=l;localStorage.setItem('dp.lang',l);location.reload()}
function bindRail(){const o=$('#rx_out');if(o)o.onclick=logout;const l=$('#rx_lang');if(l)l.onclick=()=>setLang(LANG==='en'?'ar':'en')}

