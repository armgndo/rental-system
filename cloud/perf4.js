/* phase 4: lookups by id and by field use an index built once per list (rebuilt when the list changes) */
const __IX=new WeakMap();
function ixOf(a){let e=__IX.get(a);if(!e||e.n!==a.length){const m=new Map();for(const x of a)if(x&&!m.has(x.id))m.set(x.id,x);e={n:a.length,m,g:{}};__IX.set(a,e)}return e}
const byId=(c,id)=>{const a=D[c];return a?ixOf(a).m.get(id):undefined};
const ixGrp=(c,k)=>{const a=D[c]||[],e=ixOf(a);if(!e.g[k]){const m=new Map();for(const x of a){const v=x&&x[k];if(v==null||v==='')continue;let l=m.get(v);if(!l)m.set(v,l=[]);l.push(x)}e.g[k]=m}return e.g[k]};
const ixGrpOf=(c,k,v)=>ixGrp(c,k).get(v)||[];
