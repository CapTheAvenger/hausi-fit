# Einmaliger Umbau der Hausi-Fit-App auf den gemeinsamen Rahmen (31.12.2026). Danach ist index.html wieder die Quelle.
import re
p='/home/claude/hausi-fit/index.html';s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:110]);s=s.replace(a,b)
r('</style>\n</head>','''</style>
<link rel="stylesheet" href="oeko/schrift.css"><link rel="stylesheet" href="oeko/rahmen.css?v=__O__"><link rel="stylesheet" href="oeko/haut.css?v=__O__">
<link rel="apple-touch-icon" href="zentrale/icon.png"><link rel="icon" href="zentrale/icon.png">
<script src="oeko/rahmen.js?v=__O__"></script><script src="oeko/pakete.js?v=__O__"></script><script src="oeko/koerper.js?v=__O__"></script>
</head>''')
s=re.sub(r'<meta name="theme-color"[^>]*>\n<meta name="theme-color"[^>]*>','<meta name="theme-color" content="#04070b">',s)
a=s.index('<header class="app">');b=s.index('<main>')
s=s[:a]+'''<header class="app">
  <div><h1 id="titel">Hausi Fit</h1><div class="hsub" id="hsub"></div></div>
  <div class="hbtns"><button class="hbtn" id="ichbtn" data-geh="ich"></button></div>
</header>
<nav class="tabbar" id="tabbar" aria-label="Bereiche"></nav>
<div class="unter" id="unter" role="group" aria-label="Unterbereiche"></div>
'''+s[b:]
r('</main>\n<nav class="tabbar" id="tabbar"></nav>','</main>')
r('<h1>🏋️ Hausi Fit</h1>\n    <div class="sub"','<h1>Hausi Fit</h1>\n    <div class="sub"')
# Ortszeit statt UTC
r("function todayISO(){ const d=new Date(); return d.toISOString().slice(0,10); }","function todayISO(){ const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }")
# Werte aus der Zentrale übernehmen
r("async function pullDash(uid){","""/* Schritte, Essen und Gewicht aus der Zentrale (Apple Health) in Tagebuch, Schritte und Messungen übernehmen. */
function applyTage(z){
  if(!z || !z.days || !(z.ts > (S.zdt||0))) return false;
  const ab = dTime(todayISO()) - 14*DAYMS; let n = 0;
  for(const d in z.days){ if(dTime(d) < ab || d > todayISO()) continue;
    const x = z.days[d];
    if(x.steps > 0 && (S.steps||{})[d] !== Math.round(x.steps)){ S.steps = S.steps||{}; S.steps[d] = Math.round(x.steps); n++; }
    if(x.kcal > 0 || x.p > 0){ S.diary = S.diary||{}; const o = S.diary[d]||{}, k = x.kcal>0?Math.round(x.kcal):o.kcal, q = x.p>0?Math.round(x.p):o.p;
      if(o.kcal!==k || o.p!==q){ S.diary[d] = Object.assign({}, o, {kcal:k, p:q}); n++; } }
  }
  for(const b of z.body||[]) if(b.kg > 25 && dTime(b.d) >= ab && b.d <= todayISO()){
    const m = (S.meas.gewicht||[]).find(e=>e.d===b.d);
    if(!m || m.v !== b.kg){ logWeight(b.d, b.kg); n++; }
  }
  S.zdt = z.ts;
  if(n) save();
  return n > 0;
}
/* Tagesziele aus dem Rechner an die Zentrale geben (sie holt sie sich, die App schreibt dort nie hinein). */
function zieleRaus(still){ const R=calcAll(), m=macroCalc(R.intake); S.zielOut={ts:Date.now(),kcal:Math.round(R.intake),p:Math.round(m.p),f:Math.round(m.f),c:Math.round(m.c),bmr:Math.round(R.bmr)}; save(); if(!still) toast(t('ziel_ok')); }
function ZD(){ try{ return JSON.parse(localStorage.getItem('zentrale2')||'null'); }catch(e){ return null; } }
async function pullDash(uid){""")
r("    if(x.ld && (!z.ld || x.ld.ts > z.ld.ts)) z.ld = x.ld;\n  }\n  return applyDash(z);","    if(x.ld && (!z.ld || x.ld.ts > z.ld.ts)) z.ld = x.ld;\n    if(x.days && (!z.ts || x.ts > z.ts)){ z.ts = x.ts; z.days = x.days; z.body = x.body; }\n  }\n  const a = applyDash(z), b = applyTage(z);\n  return a || b;")
# Training
r("""  let h = '<div class="chips" style="flex-wrap:wrap;overflow:visible">';   /* fuenf Plaene: umbrechen statt seitlich verstecken */
  const ordered = DATA.splits.slice()""","""  if(!DATA.splits.some(x=>planAn(x.id))){ document.getElementById('v-train').innerHTML = schloss('p_split3'); return; }
  let h = trainHeld() + '<div class="chips" style="flex-wrap:wrap;overflow:visible">';   /* fuenf Plaene: umbrechen statt seitlich verstecken */
  const ordered = DATA.splits.filter(x=>PK.stand('p_'+x.id,S.pk)!=='weg')""")
r("function renderTrain(){\n  const sp = getSplit();","function renderTrain(){\n  if(!planAn(S.split)){ const e = DATA.splits.find(x=>planAn(x.id)); if(e){ S.split = e.id; S.dayIdx = 0; } }\n  const sp = getSplit();")
r("""${isFav?'⭐':'☆'}</span>` : (isFav?' ⭐':'');""","""${isFav?RA.ic('stern',16).replace('fill="none"','fill="currentColor"'):RA.ic('stern',16)}</span>` : (isFav?RA.ic('stern',14).replace('fill="none"','fill="currentColor"'):'');
    if(!planAn(s.id)){ h += `<button class="chip" onclick="kaufBox('p_${s.id}')">${RA.ic('schloss',15)} ${esc(t(s.nameKey))}</button>`; continue; }""")
r("""<div class="card excard">
      <div class="exhead">""","""<div class="card excard ${ll&&ll.d===todayISO()?'fertig':''}">
      <div class="exhead">""")
r("""<span class="sw">⇄ ${esc(t('swap'))}</span>""","""<span class="sw">${RA.ic('tausch',15)} ${esc(t('swap'))}</span>""")
r("""onclick="logSet('${eid}',${si})">✓</button>""","""onclick="logSet('${eid}',${si})" aria-label="${esc(t('saved'))}">${RA.ic('ja')}</button>""")
r("""onclick="finishDay()">✓ ${esc""","""onclick="finishDay()">${esc""")
r("  const m = exMeta(eid);\n  const sec =","  if(!PK.an('pause',S.pk)) return;\n  const m = exMeta(eid);\n  const sec =")
r("  _restEnd = Date.now() + sec*1000;\n","  _restEnd = Date.now() + sec*1000;\n  RA.post({t:'pause',ende:_restEnd,name:exName(eid)});\n")
r("  _restT = null; _restEnd = 0;\n  const bar","  _restT = null; _restEnd = 0; RA.post({t:'pauseEnde'});\n  const bar")
r("  save(); toast(t('train_finished')); renderTrain();","  save(); RA.post({t:'gut'}); toast(t('train_finished')); renderTrain();")
r("  save(); toast(t('saved')); renderTrain();","  save(); RA.post({t:'gut'}); toast(t('saved')); renderTrain();")
# Einrichtung
r("function renderSetup(){","""function fertigHeute(){ zieleRaus(true); RA.geh('heute'); }
function renderSetup(){""")
r("  save(); renderAll(); showTab('home'); window.scrollTo(0,0);\n}","  save(); fertigHeute();\n}")
r("S.setup = {done:true, step:0}; save(); renderAll(); showTab('home'); }","S.setup = {done:true, step:0}; save(); fertigHeute(); }")
r("    for(const sp of DATA.splits){\n      const on = S.split===sp.id;","    for(const sp of DATA.splits.filter(x=>planAn(x.id))){\n      const on = S.split===sp.id;")
r("    setSync('off');\n    renderLogin();\n    return;","    setSync('off');\n    renderLogin(); RA.post({t:'anmelden'});\n    return;")
r("  }catch(e){ setSync('err'); }\n  renderAll();\n}","  }catch(e){ setSync('err'); }\n  renderAll(); RA.post({t:'angemeldet',neu:!!einrichten()});\n  if(nachLogin && !einrichten()){ nachLogin=false; RA.geh('heute'); }\n}")
r("function startGuest(){","function startGuest(){\n  setTimeout(()=>RA.post({t:'angemeldet',neu:!!einrichten()}),0);")
r("if(S.fav && DATA.splits.some(s=>s.id===S.fav)) S.split = S.fav;\n\n","if(S.fav && DATA.splits.some(s=>s.id===S.fav)) S.split = S.fav;\nif(S.foodTab==='top' && !S.neu27){ S.foodTab='myday'; } S.neu27=1;\n\n")
# Haken statt Emoji
s=s.replace("${ok?'✅':'⬜'}","${haken(ok)}").replace("${ck[key]?'✅':'⬜'}","${haken(ck[key])}").replace("${ck.sleep?'✅':'⬜'}","${haken(ck.sleep)}")
for a in('✅ ','🔵 ','💾 ','↩️ ','🧮 ','⬇ ','⬆ '): s=s.replace('>'+a+'${','>${')
s=s.replace("${S.fav?' ⭐':''}","").replace('#2e9e5b','var(--hot)').replace('#d9822b','var(--bad)').replace('#8883','var(--low)')
s=s.replace("""onclick="addStepsToday()">✓</button>""","""onclick="addStepsToday()">${RA.ic('ja')}</button>""").replace("""onclick="addDiary()">✓</button>""","""onclick="addDiary()">${RA.ic('ja')}</button>""")
s=s.replace("<span>${a.ic} ${esc(tc(a.title))}</span>","<span><span class=\"emo\">${a.ic}</span> ${esc(tc(a.title))}</span>").replace("""<div style="font-size:24px">${s.ic}</div>""","""<div class="emo" style="font-size:24px">${s.ic}</div>""")
# Rechner: Ziele übernehmen
r("""  <h2>${esc(t('calc_title'))}</h2>
  <div class="card"><h3""","""  <button class="btn" style="width:100%;margin-top:8px" onclick="zieleRaus()">${esc(t('ziel_btn'))}</button>
  <h2>${esc(t('calc_title'))}</h2>
  <div class="card"><h3""")
# Ernährung: Unterreiter wandern in die gemeinsame Zeile
a=s.index("  let h = `<div class=\"subtabs\">\n    ${['top','myday'");b=s.index("  if(S.foodTab==='top'){",a)
s=s[:a]+"  let h = ['myday','log'].includes(S.foodTab) ? essenHeld() : '';\n"+s[b:]
# Mehr-Seite in Teile
r("function renderMore(){\n  let h = '';","function renderMore(){\n  let h = ''; const TEIL = {};")
r("  // ===== Homeworkouts =====\n","  TEIL.wissen = h; h = '';\n")
r("""  h += `<h2>${esc(t('account'))}</h2>""","""  TEIL.hw = h; h = '';
  if(activeTab==='pakete'){ document.getElementById('v-more').innerHTML = paketeSeite(); return; }
  h += `<h2>${esc(t('account'))}</h2>""")
a=s.index("""    <div class="fld" style="margin-bottom:10px"><label>${esc(t('theme'))}</label>""");b=s.index("""    <div class="fld" style="margin-bottom:10px"><label>${esc(t('rir_setting'))}</label>""")
s=s[:a]+"""    <div class="fld" style="margin-bottom:10px"><label>${esc(t('look'))}</label><button class="btn sec" style="width:100%" data-geh="anpassen">${esc(t('look_btn'))}</button></div>
    ${RA.nativ? `<div class="fld" style="margin-bottom:10px"><label>${esc(t('iphone'))}</label><button class="btn" style="width:100%" onclick="RA.post({t:'optionen'})">${esc(t('iphone_btn'))}</button></div>`:''}
"""+s[b:]
r("  document.getElementById('v-more').innerHTML = h;\n}\nfunction setLang","  TEIL.konto = h;\n  document.getElementById('v-more').innerHTML = TEIL[activeTab] ?? h;\n}\nfunction setLang")
r("  const blob = new Blob([JSON.stringify(S,null,1)], {type:'application/json'});","  if(RA.nativ) return RA.post({t:'teilen',name:'hausi-fit-backup-'+todayISO()+'.json',text:JSON.stringify(S,null,1)});\n  const blob = new Blob([JSON.stringify(S,null,1)], {type:'application/json'});")
r("  S.theme=th; save();\n  if(th==='auto') document.documentElement.removeAttribute('data-theme');\n  else document.documentElement.setAttribute('data-theme', th);","  S.theme=th; save();")
r("if(S.theme && S.theme!=='auto') document.documentElement.setAttribute('data-theme', S.theme);\n","")
r("      if(S.theme==='auto') document.documentElement.removeAttribute('data-theme');\n      else document.documentElement.setAttribute('data-theme', S.theme);\n","")
# Hülle
a=s.index("const TABS = [");b=s.index("/* Select-all on focus")
s=s[:a]+open('/home/claude/hausi-fit/werkstatt/huelle.js',encoding='utf8').read()+s[b:]
# Texte
K={'ziel_btn':('Als Tagesziele in „Heute“ übernehmen','Use as daily targets in Today','Usar como objetivos diarios en Hoy'),'ziel_ok':('Tagesziele übernommen','Daily targets saved','Objetivos guardados'),
'u_plan':('Mein Plan','My plan','Mi plan'),'u_home':('Tagescheck','Daily check','Chequeo'),'u_wissen':('Wissen','Knowledge','Guía'),'u_pakete':('Pakete','Packages','Paquetes'),'u_konto':('Konto','Account','Cuenta'),
'look':('Farbwelt und Ziele','Colours and targets','Colores y objetivos'),'look_btn':('Zentrale anpassen','Customise dashboard','Personalizar panel'),'iphone':('iPhone','iPhone','iPhone'),'iphone_btn':('Apple Health, Erinnerungen, Widget','Apple Health, reminders, widget','Apple Health, avisos, widget'),
'alle_gleich':('Alle wie letztes Mal','All same as last time','Todo como la última vez'),'heute_von':('{a} von {b} Übungen heute','{a} of {b} exercises today','{a} de {b} ejercicios hoy'),'noch_kcal':('kcal übrig','kcal left','kcal restantes'),'ueber_kcal':('kcal drüber','kcal over','kcal de más'),
'zu_text':('Dieser Bereich gehört zu einem Paket, das du noch nicht gebucht hast.','This area is part of a package you have not booked yet.','Esta sección pertenece a un paquete que aún no tienes.'),'zu_btn':('Pakete ansehen','See packages','Ver paquetes'),
'pk_sub':('Hier bestimmst du, was die App zeigt.','Choose what the app shows.','Elige qué muestra la app.'),'pk_frei':('Alles offen','All open','Todo abierto'),'pk_verkauf':('Verkauf testen','Test selling','Probar venta'),'pk_frei_t':('Alles ist offen. Schalte aus, was du nicht brauchst.','Everything is open. Switch off what you do not need.','Todo está abierto. Desactiva lo que no necesites.'),'pk_verkauf_t':('So sieht die App für Kunden aus: Nur Gratis-Bereiche und gebuchte Pakete sind offen. Die Preise sind Beispiele, hier wird nichts bezahlt.','This is what customers see: only free areas and booked packages are open. Prices are examples, nothing is charged.','Así la ven los clientes: solo lo gratuito y lo reservado está abierto. Precios de ejemplo, no se cobra nada.'),
'pk_an':('Buchen','Book','Reservar'),'pk_ab':('Gebucht','Booked','Reservado'),'pk_abo':('Abo','Subscription','Suscripción'),'pk_einmal':('einmalig','one-time','pago único'),'pk_bereiche':('Bereiche ein- und ausschalten','Switch areas on and off','Activar o desactivar secciones'),'pk_gratis':('gratis','free','gratis'),'pk_restore':('Käufe wiederherstellen','Restore purchases','Restaurar compras'),'pk_angebot':('Angebote','Offers','Ofertas')}
import json
for i,l in enumerate(('de','en','es')):
    m=re.search(r'\n(\s*)'+l+r'\s*:\s*\{',s[s.index('const I18N'):]);q=s.index('const I18N')+m.end()
    s=s[:q]+'\n'+' '.join(f"{k}:{json.dumps(v[i],ensure_ascii=False)}," for k,v in K.items())+s[q:]
# Konto-Modul lokal statt von Google-Servern
a=s.index("import { initializeApp } from 'https://");b=s.index("const firebaseConfig",a)
s=s[:a]+"import { start, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, sendPasswordResetEmail, signOut, doc, getDoc, setDoc } from './oeko/fb.js';\n\n"+s[b:]
r("  const app = initializeApp(firebaseConfig);\n  const auth = getAuth(app);\n  const db = getFirestore(app);","  const { auth, db, nativ } = start(firebaseConfig);")
r("  getRedirectResult(auth).catch(()=>{});","  if(!nativ) getRedirectResult(auth).catch(()=>{});")
open(p,'w',encoding='utf8').write(s)
