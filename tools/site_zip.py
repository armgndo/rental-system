# one index.html with car pictures and the Excel library inside, zipped for Netlify
# usage: site_zip.py IN.html OUT.zip
import base64,os,json,zipfile,sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IN,ZIP=sys.argv[1],sys.argv[2]
s=open(IN).read()
CARS=os.path.join(ROOT,'assets','cars')
m={f[:-5]:'data:image/webp;base64,'+base64.b64encode(open(os.path.join(CARS,f),'rb').read()).decode() for f in os.listdir(CARS) if f.endswith('.webp')}
a='src="cars/${b}-${h}.webp"';assert s.count(a)==1
s=s.replace(a,'src="${(window.CARIMG||{})[b+\'-\'+h]||(\'cars/\'+b+\'-\'+h+\'.webp\')}"')
a="const s=document.createElement('script');s.src='lib/xls.js';s.onload=()=>window.XLSX?ok():no(new Error('lib'));"
assert s.count(a)==1
s=s.replace(a,"try{loadLib('lib_xls')}catch(e){}if(window.XLSX)return ok();"+a)
x=open(os.path.join(ROOT,'vendor','xls.js')).read()
inj='<script>window.CARIMG='+json.dumps(m)+'</script>\n<script type="text/plain" id="lib_xls">'+x+'</script>\n'
i=s.index('<script');s=s[:i]+inj+s[i:]
z=zipfile.ZipFile(ZIP,'w',zipfile.ZIP_DEFLATED);z.writestr('index.html',s);z.close()
open(ZIP[:-4]+'.html','w').write(s)
print(len(s),len(m))
