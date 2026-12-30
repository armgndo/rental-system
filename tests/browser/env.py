# paths shared by the browser tests
import os,tempfile
HERE=os.path.dirname(os.path.abspath(__file__))
ROOT=os.path.dirname(os.path.dirname(HERE))
PAGE=os.environ.get('PAGE') or os.path.join(ROOT,'out','test-tables.html')   # Supabase (tables) build under test
FULL=os.environ.get('FULL') or os.path.join(ROOT,'out','app-full.html')       # same program, browser storage: the reference numbers
DATA=os.environ.get('DATA') or os.path.join(ROOT,'tests','fixtures','sample.json')
TMP=tempfile.gettempdir()
# numbers the program shows (contracts, ledger, trial balance, balance sheets, depreciation, invoices, insurance, performance)
J=r"""()=>{GLX=null;const G=GL();const yrs=[2024,2025,2026],t=today();
const trial={},nets={},sheets={};
for(const y of yrs){const to=y===2026?t:y+'-12-31';const m=moves(y+'-01-01',to);trial[y]=Object.fromEntries(Object.entries(m).map(([k,[a,b]])=>[k,[+a.toFixed(3),+b.toFixed(3)]]));
 const c=netAt(to);nets[y]=Object.fromEntries(Object.entries(c).map(([k,v])=>[k,+v.toFixed(3)]));
 const sum=ty=>kidsOf('').filter(a=>a.type===ty).reduce((s,a)=>s+nat(ty,roll(a.id,c)),0);sheets[y]={asset:+sum('asset').toFixed(3),liab:+sum('liab').toFixed(3),equity:+sum('equity').toFixed(3),net:+net(c).toFixed(3)}}
const dep={};for(const as of ['2025-06-30','2025-12-31',t])dep[as]=D.cars.map(c=>{const r=depOf(c,as);return [c.id,r.n,r.acc,r.book,r.mon,r.why?1:0,r.flag?1:0]});
const inv=D.invoices.map(i=>[i.id,+invTot(i).toFixed(3),+invPaid(i).toFixed(3)]);
const ins=D.cars.map(c=>[c.id,typeof insDays==='function'?insDays(c.insExp):null]);
let perf=null;try{Q.py='2026';const d=perfData();perf={rev:+d.rev.toFixed(3),exp:+d.exp.toFixed(3),fix:+d.fix.toFixed(3),varM:+d.varM.toFixed(3),revM:+d.revM.toFixed(3),beCars:isFinite(d.beCars)?+d.beCars.toFixed(4):null,beRev:isFinite(d.beRev)?+d.beRev.toFixed(3):null,util:d.util,coll:+d.coll.toFixed(6),arr:+d.arr.toFixed(3),age:d.age.map(x=>+x.toFixed(3))}}catch(e){perf=String(e)}
const kc=D.contracts.map(k=>{const c=calc(k);return [k.id,+c.total.toFixed(3),+c.paid.toFixed(3),+c.bal.toFixed(3),c.days,+c.rent.toFixed(3),c.late?1:0]});
return {kc,today:t,gl:G.map(e=>({d:e.d,src:e.src,l:e.l.map(x=>[x[0],+(+x[1]).toFixed(3),+(+x[2]).toFixed(3)])})),accounts:D.accounts.map(a=>({id:a.id,code:a.code,type:a.type,parent:a.parent||''})),re:amap('re'),trial,nets,sheets,dep,inv,ins,perf,depLife:DEPL()}}"""
