# Supabase version that keeps every record in one «docs» table (the current work site)
# usage: cloud_docs.py IN.html OUT.html
import os,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import re
IN,OUT=sys.argv[1],sys.argv[2]
s=open(IN,encoding='utf-8').read()
ov=open(os.path.join(ROOT,'cloud','overlay.js'),encoding='utf-8').read()
lib=open(os.path.join(ROOT,'vendor','supabase.js'),encoding='utf-8').read()
def r(a,b,n=1):
    global s
    c=s.count(a);assert c==n,(a[:60],c);s=s.replace(a,b)
# base: users come from Supabase members, login always required
r("const users=()=>Array.isArray(S.users)?S.users:[];","const users=()=>MEMBERS.map(toU);")
r("const isAdmin=()=>!users().length||CU?.role==='admin';","const isAdmin=()=>CU?.role==='admin';")
r("applyWM();if(users().length&&!CU)restoreUser();","applyWM();")
r("if(users().length&&!CU){$('#nav').innerHTML=railExtra()","if(!CU){$('#nav').innerHTML=railExtra()")
# overlay tweaks
def o(a,b):
    global ov
    assert ov.count(a)==1,a[:60];ov=ov.replace(a,b)
o("perms:m.perms||{}};","perms:m.perms||{},branch:(m.perms||{}).branch||'',allBr:!!(m.perms||{}).allBr};")
o("if(++got>=COLS.length)clearTimeout(timer);","if(++got>=COLS.length){clearTimeout(timer);LOADED=true}")
o("edit:$('#u_edit').checked,del:$('#u_del').checked}};","edit:$('#u_edit').checked,del:$('#u_del').checked,branch:$('#u_branch')?.value||'',allBr:!!$('#u_allBr')?.checked}};")
# replace-all restore + keep branch UI on the Supabase users page
o("bulk=async function(obj){if(mode!=='cloud')return 0;const rows=[];",
  "bulk=async function(obj){if(mode!=='cloud')return 0;if(obj&&obj.replaceAll){if(!isAdmin())throw new Error('admin only');const old={settings:S,exported:new Date().toString()};COLS.forEach(c=>old[c]=D[c]);try{await download('نسخة-قبل-الاستبدال-'+today()+'.json',JSON.stringify(old),'application/json')}catch(e){}\n    for(const c of COLS){setSync(true,'جارٍ مسح '+c);const{error}=await sb.from('docs').delete().eq('col',c);if(error)throw error}}const rows=[];")
o("\nif('serviceWorker' in navigator","\n{const _ru=R.users;R.users=function(){return brInject(_ru.call(R))};const _uf=userForm;userForm=function(u){BRU=u;_uf(u);brUserFields()}}\nif('serviceWorker' in navigator")
o("const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'dp.auth'}});","const sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'dp.auth'}});try{window.SBST=sb.storage.from('car-files')}catch(e){}")
# swap the end of the main app script for the Supabase overlay
tail="applyLang();init();\n}\n</script>"
assert s.count(tail)==1
s=s.replace(tail,ov.rstrip('\n')+"\n</script>")
# supabase library before the first script
i=s.find('<script')
s=s[:i]+'<script>'+lib.replace('</script','<\\/script')+'</script>\n'+s[i:]
s=s.replace('<title>','<title>',1)
open(OUT,'w',encoding='utf-8').write(s)
print(len(s))
