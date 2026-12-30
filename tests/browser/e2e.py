import sys, json, traceback, base64
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)));from env import *;from hx import *
RES = []
def rec(area, step, ok, info=''):
    RES.append([area, step, 'PASS' if ok else 'FAIL', str(info)[:300]]); print(('✅' if ok else '❌'), area, '|', step, '|', str(info)[:160])
FILL = r"""(sc)=>{const root=sc?document.querySelector(sc):dlg;const out={};
 root.querySelectorAll('input,select,textarea').forEach(e=>{if(!e.id||e.disabled||e.type==='hidden'||e.type==='file'||e.readOnly)return;const id=e.id;
  if(e.tagName==='SELECT'){const o=[...e.options].filter(o=>o.value);if(!o.length)return;const v=(o[1]||o[0]).value;e.value=v;out[id]=v}
  else if(e.type==='checkbox'){e.checked=true;out[id]=true}
  else if(e.type==='date'){e.value='2026-12-20';out[id]=e.value}
  else if(e.type==='datetime-local'){e.value='2026-12-20T10:00';out[id]=e.value}
  else if(e.type==='month'){e.value='2026-12';out[id]=e.value}
  else if(e.type==='number'){e.value=id.includes('year')?'2024':'123';out[id]=e.value}
  else if(e.type==='email'){e.value='test@example.com';out[id]=e.value}
  else if(e.type==='search')return;
  else{e.value='اختبار '+id.replace(/^f_/,'');out[id]=e.value}
  e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});return out}"""
def save(g):
    g.evaluate("()=>{const b=dlg.querySelector('#save')||[...dlg.querySelectorAll('.btn.p')].pop();b.click()}"); g.wait_for_timeout(900)
def D(g, col): return g.evaluate(f"()=>__e('D')['{col}'].map(x=>x.id)")
def doc(g, col, i): return g.evaluate(f"()=>__e('byId')('{col}','{i}')")
def closeDlg(g): g.evaluate("()=>{try{dlg.open&&dlg.close()}catch(e){}}"); g.wait_for_timeout(200)

with P() as p:
    b = p.chromium.launch(); er = []; g = page(b, er)
    g.evaluate("()=>{window.__wo=[];window.open=(u)=>{__wo.push(String(u));return {document:{write(){},close(){}},close(){},location:{},focus(){},print(){}}}}")
    sch = g.evaluate("()=>Object.fromEntries(Object.entries(__e('SCHEMA')).map(([k,v])=>[k,v.f.map(f=>[f[0],(f[2]||{}).t||((f[2]||{}).o?'sel':'txt')])]))")
    # ---------- 1) every field of every form: add / edit / delete ----------
    for col, fs in sch.items():
        try:
            closeDlg(g); before = set(D(g, col))
            g.evaluate(f"()=>__e('edit')('{col}')"); g.wait_for_timeout(500)
            filled = g.evaluate(FILL)
            save(g)
            new = [x for x in D(g, col) if x not in before]
            if not new:
                err = g.evaluate("()=>dlg.open?(dlg.querySelector('#err,.err')?.textContent||'dialog still open'):''")
                rec('النماذج', f'{col}: إضافة', False, err); g.screenshot(path=f'e2e_{col}.png'); continue
            o = doc(g, col, new[0]); bad = []
            for f, t in fs:
                fid = 'f_' + f
                if fid not in filled: continue
                v = o.get(f); exp = filled[fid]
                if (col == 'cases' and f == 'amount') or (col == 'moves' and f in ('kind', 'toBr')): continue
                if t in ('money', 'number'): ok = v is not None and abs(float(v or 0) - float(exp)) < .001
                elif t == 'check': ok = v is True
                else: ok = str(v or '')[:len(str(exp))] == str(exp) or str(v) == str(exp)
                if not ok: bad.append(f'{f}: {exp!r}→{v!r}')
            rec('النماذج', f'{col}: إضافة ({len(filled)} خانة)', not bad, '; '.join(bad) or 'كل الخانات اتحفظت')
            # edit
            txt = next((f for f, t in fs if t == 'txt' and 'f_' + f in filled and f not in ('plate',)), None) or next((f for f, t in fs if t in ('money', 'number') and 'f_' + f in filled), None)
            g.evaluate(f"()=>__e('edit')('{col}',__e('byId')('{col}','{new[0]}'))"); g.wait_for_timeout(400)
            nv = '77' if dict(fs).get(txt) in ('money', 'number') else 'تعديل اختبار'
            g.evaluate(f"()=>{{const e=dlg.querySelector('#f_{txt}');e.value='{nv}';e.dispatchEvent(new Event('input',{{bubbles:true}}))}}"); save(g)
            o2 = doc(g, col, new[0]); rec('النماذج', f'{col}: تعديل خانة {txt}', str(o2.get(txt)) in (nv, str(float(nv)) if nv == '77' else nv, '77.0'), o2.get(txt))
            # delete (on a second record)
            closeDlg(g); b2 = set(D(g, col)); g.evaluate(f"()=>__e('edit')('{col}')"); g.wait_for_timeout(400); g.evaluate(FILL); g.evaluate("()=>{const e=dlg.querySelector('#f_plate');if(e)e.value='ZZ/'+Date.now()%10000;const c=dlg.querySelector('#f_chassis');if(c)c.value='CH'+Date.now()}"); save(g)
            n2 = [x for x in D(g, col) if x not in b2]
            if n2: g.evaluate(f"()=>__e('del')('{col}','{n2[0]}')"); g.wait_for_timeout(600)
            rec('النماذج', f'{col}: حذف', bool(n2) and n2[0] not in D(g, col))
        except Exception as e:
            rec('النماذج', col, False, traceback.format_exc()[-400:].replace(chr(10),' ')); closeDlg(g)
    # ---------- 1b) yes / no confirmation ----------
    try:
        closeDlg(g); g.evaluate("()=>{window.__autoYes=false}"); b0 = len(D(g, 'notes'))
        g.evaluate("()=>__e('edit')('notes')"); g.wait_for_timeout(400); g.evaluate(FILL); g.click('#dlg #save'); g.wait_for_timeout(400)
        shown = g.evaluate("()=>document.getElementById('cf34').open"); txt = g.evaluate("()=>document.getElementById('cf34t').textContent")
        g.click('#cf34n'); g.wait_for_timeout(500); no_ = len(D(g, 'notes')) == b0
        g.click('#dlg #save'); g.wait_for_timeout(300); g.click('#cf34y'); g.wait_for_timeout(900); yes_ = len(D(g, 'notes')) == b0 + 1
        rec('التأكيد', 'شاشة نعم/لا قبل الحفظ', shown and no_ and yes_, f'ظهرت={shown} «{txt}» لا=ماتحفظش:{no_} نعم=اتحفظ:{yes_}')
        g.evaluate("()=>{window.__autoYes=true}"); closeDlg(g)
    except Exception:
        rec('التأكيد', 'نعم/لا', False, traceback.format_exc()[-300:]); g.evaluate("()=>{window.__autoYes=true}"); closeDlg(g)
    # ---------- 2) new daily contract from the contract page ----------
    try:
        closeDlg(g); k0 = set(D(g, 'contracts')); c0 = set(D(g, 'customers')); p0 = set(D(g, 'payments'))
        g.evaluate("location.hash='newk'"); g.wait_for_timeout(700)
        g.click("button:has-text('يومي')"); g.wait_for_timeout(200)
        g.locator('#main button:has-text("80/70739")').first.click(); g.wait_for_timeout(300)
        g.evaluate("()=>document.querySelectorAll('#main details').forEach(d=>d.open=true)")
        g.fill('#f_name', 'عميل اختبار يومي'); g.fill('#f_phone', '99990001'); g.fill('#f_civilId', '290010100001'); g.fill('#f_licenseNo', 'L-1'); g.fill('#f_licenseExp', '2027-05-01')
        g.fill('#f_cx_email', 'x@test.com'); g.select_option('#f_cx_nationality', index=1); g.fill('#f_cx_address', 'العارضية'); g.fill('#f_driver2', 'سائق 2'); g.fill('#f_sponsorName', 'كفيل')
        g.fill('#f_n', '3'); g.fill('#f_rate', '15'); g.fill('#f_k_od', '9'); g.fill('#f_advance', '20'); g.select_option('#f_payType', 'نقدي'); g.fill('#f_extras', '5'); g.fill('#f_discount', '2'); g.fill('#f_kmOut', '1000'); g.select_option('#f_fuelOut', index=1); g.fill('#f_notes', 'خدش بسيط')
        g.click('#nkGo'); g.wait_for_timeout(1500)
        nk = [x for x in D(g, 'contracts') if x not in k0]; K = doc(g, 'contracts', nk[0]) if nk else {}
        cu = [x for x in D(g, 'customers') if x not in c0]; C = doc(g, 'customers', cu[0]) if cu else {}
        car = g.evaluate(f"()=>__e('byId')('cars','{K.get('carId','')}')") or {}
        pay = [doc(g, 'payments', x) for x in D(g, 'payments') if x not in p0]
        rec('العقود', 'فتح عقد يومي جديد', bool(nk), f"#{K.get('no')} {K.get('type')} rate={K.get('rate')} od={K.get('overDaily')} kmOut={K.get('kmOut')}")
        rec('العقود', 'العميل الجديد اتسجل ببياناته الكاملة', bool(C) and C.get('email') == 'x@test.com' and C.get('address') == 'العارضية', {k: C.get(k) for k in ('name', 'phone', 'civilId', 'email', 'nationality', 'address')})
        st = g.evaluate(f"()=>__e('carState')(__e('byId')('cars','{K.get('carId','')}'))[1]"); rec('العقود', 'السيارة بقت «مؤجرة»', st == 'مؤجرة', st)
        rec('العقود', 'المدفوع مع العقد اليومي اتسجل إيجار (مش مقدم)', any(not x.get('advance') and float(x['amount']) == 20 for x in pay), [(x.get('amount'), x.get('advance')) for x in pay])
        DAILY = K
        h = g.evaluate(f"()=>{{const k=__e('byId')('contracts','{K['id']}');return __e('contractHTML')(k).length}}")
        rec('الطباعة', 'نموذج العقد اليومي', h > 2000, f'{h} حرف')
    except Exception:
        rec('العقود', 'عقد يومي', False, traceback.format_exc()[-400:].replace(chr(10),' ')); g.screenshot(path='e2e_newk.png'); DAILY = None
    # ---------- 3) close the daily contract ----------
    try:
        closeDlg(g); gl0 = g.evaluate("()=>{__e('GLX=null');return __e('GL')().length}")
        g.evaluate(f"()=>__e('EXTRA').editClose('{DAILY['id']}')"); g.wait_for_timeout(600)
        fl = g.evaluate("()=>[...dlg.querySelectorAll('input,select')].map(e=>e.id).join(',')")
        g.evaluate("()=>{const s=(id,v)=>{const e=dlg.querySelector('#'+id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}};s('f_kmIn','1900');s('f_returnAt','2026-12-23T10:00');s('f_fuelIn','3/4');s('f_damages','12');s('f_fuelCharge','3')}")
        save(g); K = doc(g, 'contracts', DAILY['id'])
        gl = g.evaluate(f"()=>{{__e('GLX=null');return __e('GL')().filter(e=>e.ref==='#{K.get('no')}').map(e=>[e.desc,e.l.map(l=>[__e('acc')(l[0])?.code,+l[1].toFixed(3),+l[2].toFixed(3)])])}}")
        rec('العقود', 'إقفال العقد اليومي (عداد، وقود، تلفيات)', K.get('closed') is True, f"kmIn={K.get('kmIn')} damages={K.get('damages')} fields={fl[:120]}")
        rec('القيود', 'قيد إقفال الإيجار التلقائي', any('إقفال' in x[0] for x in gl), json.dumps(gl, ensure_ascii=False)[:250])
        car = g.evaluate(f"()=>__e('byId')('cars','{K['carId']}')"); rec('العقود', 'السيارة رجعت «متاحة» بعد الإقفال', car.get('status') in ('متاحة', ''), car.get('status'))
    except Exception:
        rec('العقود', 'إقفال عقد', False, traceback.format_exc()[-400:].replace(chr(10),' ')); g.screenshot(path='e2e_close.png')
    # ---------- 4) monthly contract → invoice → receipt allocation ----------
    try:
        closeDlg(g); k0 = set(D(g, 'contracts'))
        g.evaluate("location.hash='newk'"); g.wait_for_timeout(700)
        g.click("button:has-text('شهري')"); g.wait_for_timeout(200)
        g.locator('#main button:has-text("80/70955")').first.click(); g.wait_for_timeout(300)
        g.fill('#f_name', 'شركة اختبار شهري'); g.fill('#f_phone', '99990002'); g.fill('#f_n', '12'); g.fill('#f_rate', '165'); g.fill('#f_kmOut', '5000'); g.fill('#f_advance', '165'); g.select_option('#f_payType', index=1)
        p0m = set(D(g, 'payments')); g.click('#nkGo'); g.wait_for_timeout(1500)
        pm = [doc(g, 'payments', x) for x in D(g, 'payments') if x not in p0m]
        nk = [x for x in D(g, 'contracts') if x not in k0]; M = doc(g, 'contracts', nk[0]) if nk else None
        rec('العقود', 'فتح عقد شهري 12 شهر', bool(M), M and f"#{M.get('no')} lease={M.get('lease')} plan={M.get('plan')}")
        rec('العقود', 'المقدم مع العقد الشهري اتسجل «مقدم» ومش بيتخصم من الأقساط', any(x.get('advance') for x in pm), [(x.get('amount'), x.get('advance')) for x in pm])
        i0 = set(D(g, 'invoices')); closeDlg(g)
        g.evaluate(f"()=>__e('EXTRA').invK('{M['id']}')"); g.wait_for_timeout(700)
        g.wait_for_timeout(400); g.click('#main [data-a=saveInv]'); g.wait_for_timeout(1200)
        ni = [x for x in D(g, 'invoices') if x not in i0]; I = doc(g, 'invoices', ni[0]) if ni else None
        rec('الفواتير', 'إصدار فاتورة إيجار للعقد الشهري', bool(I), I and f"#{I.get('no')} total={g.evaluate(f'()=>__e(\"invTot\")(__e(\"byId\")(\"invoices\",\"{I["id"]}\"))')}")
        p0 = set(D(g, 'payments'))
        g.evaluate(f"()=>__e('EXTRA').payInv('{I['id']}')"); g.wait_for_timeout(600)
        g.evaluate("()=>{const e=dlg.querySelector('#f_amount');if(e){e.value='165';e.dispatchEvent(new Event('input',{bubbles:true}))}const m=dlg.querySelector('#f_method');if(m){m.value='كي نت';m.dispatchEvent(new Event('change',{bubbles:true}))}}")
        save(g)
        paid = g.evaluate(f"()=>__e('invPaid')(__e('byId')('invoices','{I['id']}'))")
        rec('سندات القبض', 'سند قبض على الفاتورة (كي نت) والفاتورة اتسددت', abs(paid - 165) < .01, f'المسدد {paid}')
        np = [x for x in D(g, 'payments') if x not in p0]
        h = g.evaluate(f"()=>{{try{{return (__e('rcptHTML')||__e('payHTML'))(__e('byId')('payments','{np[0]}')).length}}catch(e){{return String(e).slice(0,80)}}}}") if np else 0
        rec('الطباعة', 'سند القبض', isinstance(h, int) and h > 300, h)
        g.evaluate(f"()=>__e('EXTRA').printInv&&__e('EXTRA').printInv('{I['id']}')"); g.wait_for_timeout(800); hi = g.evaluate("()=>document.getElementById('printArea')?.innerHTML.length||0")
        rec('الطباعة', 'الفاتورة', isinstance(hi, int) and hi > 300, hi)
        MON = M
    except Exception:
        rec('الفواتير', 'عقد شهري/فاتورة/سند', False, traceback.format_exc()[-400:].replace(chr(10),' ')); g.screenshot(path='e2e_month.png'); MON = None
    # ---------- 5) maintenance + car document + replacement car + status change ----------
    try:
        closeDlg(g); cid = MON['carId']; e0 = set(D(g, 'expenses'))
        g.evaluate(f"()=>{{__e('Q').mCar='{cid}';__e('EXTRA').mNew()}}"); g.wait_for_timeout(600)
        g.evaluate("()=>{const s=(id,v)=>{const e=dlg.querySelector('#'+id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}};s('f_amount','35');s('f_km','15000');s('f_nextKm','20000');s('f_vendor','كراج اختبار');s('f_invNo','INV-9');const t=dlg.querySelector('#f_mtype');if(t&&t.options.length>1){t.selectedIndex=1;t.dispatchEvent(new Event('change',{bubbles:true}))}}")
        save(g); ne = [x for x in D(g, 'expenses') if x not in e0]; car = doc(g, 'cars', cid)
        rec('الصيانة', 'تسجيل صيانة وتحديث موعد الصيانة الجاية للسيارة', bool(ne) and str(car.get('nextServiceKm')) in ('20000', '20000.0'), f"nextServiceKm={car.get('nextServiceKm')} km={car.get('km')}")
        ph = g.evaluate(f"()=>__e('mPrintHTML')?__e('mPrintHTML')('{cid}').length:0") if g.evaluate("()=>typeof __e('mPrintHTML')==='function'") else -1
        g.evaluate(f"()=>__e('carFile')('{cid}')"); g.wait_for_timeout(500)
        from PIL import Image; Image.new('RGB', (900, 600), (20, 60, 120)).save(TMP+'/dl.jpg')
        g.set_input_files('#cd_f', [TMP+'/dl.jpg']); g.wait_for_timeout(2500)
        nd = g.evaluate(f"()=>__e('D').cardocs.filter(d=>d.carId==='{cid}').length")
        rec('مستندات السيارة', 'رفع مستند من ملف السيارة', nd >= 1, f'{nd} مستند')
        closeDlg(g)
        # replacement car out
        r0 = g.evaluate("()=>__e('D').repls.length")
        g.evaluate(f"()=>__e('EXTRA').docs('{MON['id']}')"); g.wait_for_timeout(600)
        has = g.evaluate("()=>{const t=dlg.querySelector('#d18t');if(!t)return 'no #d18t';const o=[...t.options].find(o=>o.value==='rep');if(!o)return 'no rep';t.value='rep';t.dispatchEvent(new Event('change',{bubbles:true}));return 'ok'}"); g.wait_for_timeout(500)
        ids = g.evaluate("()=>[...dlg.querySelectorAll('input,select')].map(e=>e.id).filter(Boolean).join(',')")
        g.evaluate("()=>{const sv=(id,v,ix)=>{const e=dlg.querySelector('#'+id);if(!e)return;if(ix!=null)e.selectedIndex=ix<0?e.options.length-1:ix;else e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))};sv('rp_car',null,1);sv('rp_cc','23/99999');sv('rp_km','15010');sv('rp_f',null,1);sv('rp_due','2026-12-30');sv('rp_e','موظف اختبار');sv('rp_why',null,1);sv('rp_bill',null,-1);sv('rp_rate','10');sv('rp_ref','RP-1');sv('rp_n','خدش أمامي')}")
        g.click('#d18go'); g.wait_for_timeout(1200); r1 = g.evaluate("()=>__e('D').repls.length")
        rec('السيارة البديلة', 'تسليم سيارة بديلة', r1 > r0, f'{has}; fields={ids[:150]}')
        if r1 > r0:
            rid = g.evaluate("()=>__e('D').repls.slice(-1)[0].id"); i0 = len(D(g, 'invoices'))
            g.evaluate(f"()=>__e('EXTRA').rpBack('{rid}')"); g.wait_for_timeout(600)
            g.evaluate("()=>{const s=(id,v)=>{const e=dlg.querySelector('#'+id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}};[...dlg.querySelectorAll('input[type=datetime-local],input[type=date]')].forEach(e=>{e.value=e.type==='date'?'2026-12-25':'2026-12-25T10:00';e.dispatchEvent(new Event('input',{bubbles:true}))});[...dlg.querySelectorAll('input[type=number]')].forEach(e=>{if(!e.value){e.value='15100';e.dispatchEvent(new Event('input',{bubbles:true}))}})}")
            save(g); R_ = g.evaluate(f"()=>__e('byId')('repls','{rid}')")
            rec('السيارة البديلة', 'رجوع البديلة + فاتورة الأيام', bool(R_.get('back') or R_.get('backAt') or R_.get('returned')), f"invoices +{len(D(g,'invoices'))-i0}; {json.dumps({k:R_.get(k) for k in ('back','backAt','bill','rate','days')},ensure_ascii=False)}")
        closeDlg(g)
        # status → showroom closes contract
        g.evaluate(f"()=>__e('EXTRA').setSt('{cid}|معرض')"); g.wait_for_timeout(900)
        op = g.evaluate("()=>dlg.open?dlg.querySelector('h2,h3')?.textContent:''")
        rec('حالة السيارة', 'تحويل سيارة مؤجرة للمعرض يفتح إقفال العقد', bool(op), op)
        closeDlg(g)
    except Exception:
        rec('السيارات', 'صيانة/مستند/بديلة/حالة', False, traceback.format_exc()[-400:].replace(chr(10),' ')); g.screenshot(path='e2e_car.png'); closeDlg(g)
    # ---------- 6) accounting: manual entry, unbalanced entry, sub account ----------
    try:
        closeDlg(g); n0 = len(D(g, 'entries'))
        g.evaluate("()=>{location.hash='accounts';__e('Q').at='entries';__e('render')()}"); g.wait_for_timeout(500)
        g.evaluate("()=>__e('EXTRA').entNew()"); g.wait_for_timeout(600)
        ids = g.evaluate("()=>[...dlg.querySelectorAll('input,select,textarea')].map(e=>e.id||e.className).join(',')")
        sel = g.locator('#dlg select'); num = g.locator('#dlg input[type=number]'); g.fill('#en_t', 'قيد اختبار: سداد مصروف مستحق نقدًا'); sel.nth(0).select_option('a2104'); sel.nth(1).select_option('a1101'); num.nth(0).fill('40'); num.nth(3).fill('40')
        g.evaluate("()=>{const sel=[],num=[];const d=null;if(d)d.value='2026-12-26';const t=dlg.querySelector('#en_t');if(t){t.value='قيد اختبار: سداد مصروفات مستحقة';t.dispatchEvent(new Event('input',{bubbles:true}))}const pick=(s,code)=>{const o=[...s.options].find(o=>o.textContent.trim().startsWith(code));if(o)s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))};if(sel[0])pick(sel[0],'5203');if(sel[1])pick(sel[1],'1101');if(num[0]){num[0].value='40';num[0].dispatchEvent(new Event('input',{bubbles:true}))}if(num[3]){num[3].value='40';num[3].dispatchEvent(new Event('input',{bubbles:true}))}}")
        save(g); n1 = len(D(g, 'entries'))
        rec('القيود', 'قيد يومية يدوي متوازن', n1 > n0, f'fields={ids[:160]}')
        if n1 == n0: g.screenshot(path='e2e_ent.png')
        closeDlg(g)
        g.evaluate("()=>__e('EXTRA').entNew()"); g.wait_for_timeout(500)
        g.evaluate("()=>{const t=dlg.querySelector('#en_t');if(t)t.value='قيد غير متوازن';const sel=[...dlg.querySelectorAll('select')],num=[...dlg.querySelectorAll('input[type=number]')];if(sel[0])sel[0].selectedIndex=3;if(sel[1])sel[1].selectedIndex=4;if(num[0]){num[0].value='50';num[0].dispatchEvent(new Event('input',{bubbles:true}))}if(num[3]){num[3].value='30';num[3].dispatchEvent(new Event('input',{bubbles:true}))}}")
        save(g); n2 = len(D(g, 'entries'))
        rec('القيود', 'قيد غير متوازن بيترفض', n2 == n1, g.evaluate("()=>dlg.open?(dlg.querySelector('.err,#err')?.textContent||'مفتوح'):'اتقفل'"))
        closeDlg(g); a0 = len(D(g, 'accounts'))
        g.evaluate("()=>__e('EXTRA').accSub('a52')"); g.wait_for_timeout(500)
        g.fill('#ac_c', '520301'); g.fill('#ac_n', 'مصروفات اختبار فرعية')
        save(g); a1 = len(D(g, 'accounts')); rec('شجرة الحسابات', 'إضافة حساب فرعي', a1 > a0, a1 - a0)
        closeDlg(g)
        if a1 > a0:
            nid = g.evaluate("()=>__e('D').accounts.find(a=>a.code==='520301')?.id")
            g.evaluate(f"()=>__e('del')('accounts','{nid}')"); g.wait_for_timeout(500); rec('شجرة الحسابات', 'حذف الحساب الفرعي', len(D(g, 'accounts')) == a0)
        tb = g.evaluate("()=>{__e('GLX=null');const m=__e('moves')('2026-01-01','2026-12-31');let d=0,c=0;for(const[a,b]of Object.values(m)){d+=a;c+=b}return [+d.toFixed(3),+c.toFixed(3)]}")
        rec('القيود', 'ميزان المراجعة 2026 بعد كل العمليات', abs(tb[0] - tb[1]) < .01, tb)
        bs = g.evaluate("()=>{const c=__e('netAt')(__e('today')()),n=__e('net')(c),sum=ty=>__e('kidsOf')('').filter(a=>a.type===ty).reduce((s,a)=>s+__e('nat')(ty,__e('roll')(a.id,c)),0);return +(sum('asset')-sum('liab')-sum('equity')-n).toFixed(3)}")
        rec('القيود', 'الميزانية العمومية متوازنة بعد كل العمليات', abs(bs) < .01, bs)
    except Exception:
        rec('الحسابات', 'قيود/شجرة', False, traceback.format_exc()[-400:].replace(chr(10),' ')); closeDlg(g)
    # ---------- 7) year close ----------
    try:
        closeDlg(g); g.evaluate("()=>__e('EXTRA').yearLock(2024)"); g.wait_for_timeout(400); g.click('#yes'); g.wait_for_timeout(700)
        g.evaluate("()=>__e('EXTRA').yearLock(2025)"); g.wait_for_timeout(400); g.click('#yes'); g.wait_for_timeout(700)
        lk = g.evaluate("()=>__e('S').lockTo"); rec('إقفال السنة', 'إقفال 2024 ثم 2025', lk == '2025-12-31', lk)
        r = g.evaluate("()=>{const i=__e('D').invoices.find(x=>String(x.date).startsWith('2025'));return __e('put')('invoices',{...i,billTo:'x'}).then(()=>'saved').catch(()=>'rejected')}")
        rec('إقفال السنة', 'تعديل فاتورة 2025 بعد الإقفال بيترفض', r == 'rejected', r)
        r = g.evaluate("()=>__e('put')('expenses',{id:'zz9',date:'2026-12-26',category:'أخرى',amount:1}).then(()=>'saved').catch(()=>'rejected')")
        rec('إقفال السنة', 'مصروف 2026 بيتحفظ عادي', r == 'saved', r)
        g.evaluate("()=>__e('EXTRA').yearOpen()"); g.wait_for_timeout(400); g.click('#yes'); g.wait_for_timeout(700)
        rec('إقفال السنة', 'إعادة فتح 2025', g.evaluate("()=>__e('S').lockTo") == '2024-12-31', g.evaluate("()=>__e('S').lockTo"))
    except Exception:
        rec('إقفال السنة', 'إقفال', False, traceback.format_exc()[-400:].replace(chr(10),' ')); closeDlg(g)
    # ---------- 8) branches + user ----------
    try:
        closeDlg(g); g.evaluate("location.hash='users'"); g.wait_for_timeout(500)
        g.evaluate("()=>__e('EXTRA').brNew()"); g.wait_for_timeout(500)
        for i_, v_ in [('br_c', '02'), ('br_n', 'فرع الجهراء (اختبار)'), ('br_ar', 'الجهراء'), ('br_t', 'يونيفرسال الجهراء'), ('br_u', '12345'), ('br_a', 'الجهراء قطعة 1'), ('br_r', 'مدير الفرع'), ('br_p', '22223333')]: g.fill('#' + i_, v_)
        g.click('#br_ok'); g.wait_for_timeout(900)
        brs = g.evaluate("()=>(__e('S').branches||[]).map(b=>b.name)"); rec('الفروع', 'إضافة فرع جديد', any('الجهراء' in x for x in brs), brs)
        closeDlg(g); u0 = len(g.evaluate("()=>__e('users')()"))
        g.evaluate("()=>__e('EXTRA').newUser()"); g.wait_for_timeout(500)
        g.fill('#u_name', 'مدير اختبار'); g.fill('#u_user', 'admin1'); g.fill('#u_pass', 'Test-1234'); g.click('#u_save'); g.wait_for_timeout(900); closeDlg(g)
        g.evaluate("()=>__e('EXTRA').newUser()"); g.wait_for_timeout(500)
        g.evaluate("()=>{const r=dlg.querySelector('#u_role');if(r){const o=[...r.options].find(o=>o.value!=='admin');if(o){r.value=o.value;r.dispatchEvent(new Event('change',{bubbles:true}))}}}")
        g.fill('#u_name', 'موظف اختبار'); g.fill('#u_user', 'tester1'); g.fill('#u_pass', 'Test-1234'); 
        g.evaluate("()=>{const b=dlg.querySelector('#u_branch');const o=[...b.options].find(o=>o.textContent.includes('الجهراء'));if(o){b.value=o.value;b.dispatchEvent(new Event('change',{bubbles:true}))}}")
        g.click('#u_save'); g.wait_for_timeout(900); us = g.evaluate("()=>__e('users')().map(u=>[u.name,u.branch])")
        rec('الفروع', 'إضافة موظف على الفرع الجديد', len(us) > u0, us[-2:])
        closeDlg(g)
    except Exception:
        rec('الفروع', 'فروع/مستخدمين', False, traceback.format_exc()[-400:].replace(chr(10),' ')); closeDlg(g)
    # ---------- 8b) transfer cars between branches + what each branch sees ----------
    try:
        closeDlg(g); B = g.evaluate("()=>(__e('S').branches||[]).find(b=>b.name.includes('الجهراء'))?.id"); M0 = g.evaluate("()=>__e('brMain')()")
        car = g.evaluate("()=>__e('D').cars.find(c=>!__e('activeK')(c.id)&&!['مباعة','سكراب'].includes(c.status))")
        g.evaluate(f"()=>__e('EXTRA').carFile?0:0"); g.evaluate(f"()=>__e('carFile')('{car['id']}')"); g.wait_for_timeout(500)
        has_btn = g.evaluate("()=>!!dlg.querySelector('[data-a=brMove]')"); g.click('#dlg [data-a=brMove]'); g.wait_for_timeout(500)
        g.select_option('#f_toBr', B); g.fill('#f_driver', 'سائق التحويل'); g.fill('#f_kmOut', '30000'); save(g)
        c2 = doc(g, 'cars', car['id']); mv = g.evaluate(f"()=>__e('D').moves.filter(m=>m.carId==='{car['id']}'&&m.toBr).slice(-1)[0]")
        rec('الفروع', 'تحويل سيارة من الرئيسي لفرع الجهراء (من ملف السيارة)', has_btn and c2.get('branch') == B and mv and mv.get('fromBr') == M0, f"{car['plate']}: branch={c2.get('branch')==B} حركة: {mv and mv.get('to')} سجل={len(c2.get('brHist') or [])}")
        kc = g.evaluate("()=>__e('D').cars.find(c=>__e('activeK')(c.id))"); m0 = len(D(g, 'moves'))
        r = g.evaluate(f"()=>__e('put')('moves',{{carId:'{kc['id']}',kind:'تحويل لمكتب آخر',toBr:'{B}',to:'x',driver:'x',date:'2026-12-27'}}).then(()=>'saved').catch(()=>'rejected')")
        rec('الفروع', 'تحويل سيارة عليها عقد مفتوح بيترفض', r == 'rejected', f"{kc['plate']}: {r}")
        # login as the Jahra employee
        g.evaluate("()=>{__e(\"CU=users().find(u=>u.username==='tester1')\");__e(\"CU={...CU,perms:{views:VIEWS.map(v=>v[0]),edit:true,del:false}};canWrite=true\");__e('FORCE=true');location.hash='cars';__e('render')()}"); g.wait_for_timeout(800)
        vis = g.evaluate("()=>document.querySelector('#main').innerText"); print('VIS', vis[:300].replace(chr(10),' | '), g.evaluate("()=>JSON.stringify(__e('CU'))")[:300]); g.screenshot(path='e2e_emp.png')
        rec('الفروع', 'موظف الجهراء بيشوف سيارة فرعه بس', car['plate'] in vis and kc['plate'] not in vis, f"يشوف {car['plate']}={car['plate'] in vis}، ومش شايف {kc['plate']}={kc['plate'] not in vis}")
        n0 = set(D(g, 'notes')); g.evaluate("()=>__e('edit')('notes')"); g.wait_for_timeout(400); g.evaluate(FILL); save(g)
        nn = [x for x in D(g, 'notes') if x not in n0]
        rec('الفروع', 'أي سجل يعمله موظف الجهراء بيتسجل على فرعه', bool(nn) and doc(g, 'notes', nn[0]).get('branch') == B, nn and doc(g, 'notes', nn[0]).get('branch'))
        g.evaluate(f"()=>{{__e(\"CU=toU(MEMBERS.find(m=>m.username==='boss'));canWrite=true\");__e('FORCE=true');location.hash='cars';__e('render')()}}"); g.wait_for_timeout(600)
        # back to main
        g.evaluate(f"()=>__e('carFile')('{car['id']}')"); g.wait_for_timeout(400); g.click('#dlg [data-a=brMove]'); g.wait_for_timeout(400); g.select_option('#f_toBr', M0); g.fill('#f_driver', 'سائق'); save(g)
        c3 = doc(g, 'cars', car['id']); rec('الفروع', 'رجوع السيارة للفرع الرئيسي + سجل التحويل', c3.get('branch') == M0 and len(c3.get('brHist') or []) == 2, f"سجل={len(c3.get('brHist') or [])}")
        closeDlg(g)
    except Exception:
        rec('الفروع', 'تحويل بين الفروع', False, traceback.format_exc()[-900:-500]); g.screenshot(path='e2e_br.png'); closeDlg(g)
    # ---------- 9) exports, whatsapp, every page renders ----------
    for a in ['xlsxAll', 'xlsxCars', 'depXls', 'mXls', 'xArrears']:
        try:
            n0 = g.evaluate("()=>(window.__dl||[]).length"); g.evaluate(f"()=>__e('EXTRA').{a}&&__e('EXTRA').{a}()"); g.wait_for_timeout(1500)
            dl = g.evaluate("()=>(window.__dl||[]).slice(-1)[0]"); rec('التصدير', a, g.evaluate("()=>(window.__dl||[]).length") > n0, dl)
        except Exception: rec('التصدير', a, False, traceback.format_exc()[-400:].replace(chr(10),' '))
    try:
        cid = g.evaluate("()=>__e('D').customers.find(c=>c.phone)?.id"); g.evaluate(f"()=>__e('EXTRA').waCust('{cid}')"); g.wait_for_timeout(500)
        wo = g.evaluate("()=>{const a=[...dlg.querySelectorAll('a')].map(a=>a.href).find(h=>/wa\\.me|whatsapp/.test(h));return (a||__wo.slice(-1)[0]||'')+' | '+(dlg.querySelector('#waT')?.value||'').slice(0,60)}"); rec('واتساب', 'رسالة واتساب لعميل', 'wa.me' in wo or 'whatsapp' in wo, wo[:150])
    except Exception: rec('واتساب', 'waCust', False, traceback.format_exc()[-400:].replace(chr(10),' '))
    closeDlg(g)
    for v in g.evaluate("()=>__e('VIEWS').map(v=>v[0])"):
        e0 = len(er); g.evaluate(f"location.hash='{v}'"); g.wait_for_timeout(450)
        txt = g.evaluate("()=>document.querySelector('#main').innerText.length")
        rec('الشاشات', v, txt > 50 and len(er) == e0, f'{txt} حرف' + ('; ' + er[-1] if len(er) > e0 else ''))
    for t in ['tree', 'entries', 'trial', 'ledger', 'income', 'sheet', 'budget', 'setup', 'close']:
        e0 = len(er); g.evaluate(f"()=>{{__e('Q').at='{t}';location.hash='accounts';__e('render')()}}"); g.wait_for_timeout(300)
        rec('الحسابات', t, len(er) == e0, '' if len(er) == e0 else er[-1])
    json.dump(RES, open(TMP+'/e2e.json', 'w'), ensure_ascii=False, indent=0)
    print('page errors:', er[:8]); b.close()
