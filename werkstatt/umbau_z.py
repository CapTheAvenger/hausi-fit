p='/home/claude/hausi-fit/werkstatt/vorlage.html';s=open(p,encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:120]);s=s.replace(a,b)
r('<link href="https://fonts.googleapis.com/css2?family=Oxanium:wght@300;400;600;700&family=Saira:wght@400;500;600&display=swap" rel="stylesheet">','<link rel="stylesheet" href="../oeko/schrift.css"><link rel="stylesheet" href="../oeko/rahmen.css?v=__O__"><script src="../oeko/rahmen.js?v=__O__"></script><script src="../oeko/pakete.js?v=__O__"></script>')
r('</style></head><body>','''.nativ .wrap{padding-bottom:calc(120px + env(safe-area-inset-bottom,0px))}.nativ #toast{bottom:calc(100px + env(safe-area-inset-bottom,0px))}#nav .ic{display:block}.unter{margin:0 0 14px}
</style></head><body>''')
r('<nav id="nav" aria-label="Bereiche"></nav><main','<nav id="nav" aria-label="Bereiche"></nav><div class="unter" id="unter" role="group" aria-label="Planen" hidden></div><main')
r("view=['fitness','kalender','vision','todo'].includes(location.hash.slice(1))?location.hash.slice(1):'fitness'","view=['fitness','kalender','vision','todo'].includes(location.hash.slice(1))?location.hash.slice(1):'fitness',planen='kalender'")
# Pakete
r("const part=m=>{","const PKS=id=>PK.stand(id,APP?.pk),pks=m=>PKS(m.own?'k_eigen':'k_'+m.id),offen=m=>m.on&&pks(m)=='an';\nconst zu=(id,k='t')=>{const f=PK.F.find(x=>x.id==id);return `<section class=\"${k} schloss\">${RA.ic('schloss',38)}<h2>${E(f.n.de)}</h2><p class=\"dim sm\">Gehört zu einem Paket, das du noch nicht gebucht hast.</p><button data-geh=\"ich\" data-u=\"pakete\">Pakete ansehen</button></section>`};\nconst part=m=>{")
r("S.mods.filter(m=>m.on&&m.id!='body'&&m.id!='plan').map(m=>({n:m.n","S.mods.filter(m=>offen(m)&&m.id!='body'&&m.id!='plan').map(m=>({n:m.n")
r("on=i=>S.mods.find(m=>m.id==i&&m.on),sl","on=i=>S.mods.find(m=>m.id==i&&offen(m)),sl")
r("S.mods.filter(m=>m.on).map(tile).join('')","S.mods.filter(m=>m.on&&pks(m)!='weg').map(m=>pks(m)=='zu'?zu(m.own?'k_eigen':'k_'+m.id):tile(m)).join('')")
r("$('m').innerHTML=view=='kalender'?kalender():view=='vision'?vision():view=='todo'?todo():","$('m').innerHTML=view!='fitness'&&PKS(view)=='zu'?zu(view,'t w3'):view=='kalender'?kalender():view=='vision'?vision():view=='todo'?todo():")
r("function planTile(m){const p=plan();if(!p)","function planTile(m){const p=plan();{const k=SPL[APP?.fav]?APP.fav:APP?.split;if(p&&PKS('p_'+k)!='an')return zu('p_'+k,'t w3')}if(!p)")
# Leiste, Unterreiter, Werkzeuge
a=s.index(" const nb=([k,n,i])=>");b=s.index(" $('m').innerHTML=view!=",a)
s=s[:a]+""" {const pl=['kalender','vision','todo'].filter(k=>PKS(k)!='weg');if(view!='fitness'&&!pl.includes(view))view=pl[0]||'fitness';if(view!='fitness')planen=view;$('nav').innerHTML=RA.leiste(view=='fitness'?'heute':'planen');const u=$('unter');u.hidden=view=='fitness';u.innerHTML=[['kalender','Kalender'],['vision','Vision Board'],['todo','To-do']].filter(x=>pl.includes(x[0])).map(([k,n])=>`<button id="nv-${k}" data-do="go" data-k="${k}" aria-pressed="${view==k}">${PKS(k)=='zu'?RA.ic('schloss',15):''}${n}</button>`).join('')}
"""+s[b:]
r("aria-label=\"Anpassen\">${ic('set')}</button>`;","aria-label=\"Anpassen\">${ic('set')}</button><button class=\"ib\" id=\"ich\" data-geh=\"ich\" aria-label=\"Ich: Messungen, Wissen, Pakete, Konto\">${RA.ic('ich')}</button>`;")
r(" if(sheet&&$('dlg').open)sheet();if(f&&$(f))$(f).focus({preventScroll:true})}"," if(sheet&&$('dlg').open)sheet();if(f&&$(f))$(f).focus({preventScroll:true});stand()}")
r("vision:'Vision Board',todo:'To-do'}[view]","vision:'Vision Board',todo:'To-do und Gewohnheiten'}[view]")
r('<p><a href="../">Zur Hausi-Fit-App</a></p></section>`;',''+'<p><a href="../#anmelden" data-geh="anmelden">Jetzt anmelden</a></p></section>`;')
r("Melde dich einmal in der Hausi-Fit-App an. Dann stehen","Melde dich einmal an. Dann stehen")
r("Melde dich in der Hausi-Fit-App an, dann gleichen sich Handy und PC ab. <a href=\"../\">Zur Hausi-Fit-App</a>'","Melde dich an, dann gleichen sich Handy und PC ab. <a href=\"../#anmelden\" data-geh=\"anmelden\">Anmelden</a>'")
r('<a href="../">In Hausi Fit anmelden</a>','<a href="../#anmelden" data-geh="anmelden">Anmelden</a>')
r(" app(){location.href='../'},"," app(){RA.geh('training')},optionen(){$('dlg').close();RA.post({t:'optionen'})},")
r("id=\"b-app\">Hausi Fit öffnen</button>","id=\"b-app\">Zum Training</button>")
# Health-Bereich in der iPhone-App
r("""<h2>Apple Health und Yazio</h2><p class="dim">Holt Essen, Wasser, Schritte und Gewicht per Kurzbefehl vom iPhone.</p><div class="row"><button type="button" data-do="hinfo">Anleitung öffnen</button>""","""<h2>Apple Health und Yazio</h2><p class="dim">${RA.nativ?'Essen, Wasser, Schritte, Schlaf, Laufen und Gewicht kommen direkt aus Apple Health.':'Holt Essen, Wasser, Schritte und Gewicht per Kurzbefehl vom iPhone.'}</p><div class="row">${RA.nativ?'<button type="button" data-do="optionen">iPhone-Einstellungen</button>':'<button type="button" data-do="hinfo">Anleitung öffnen</button>'}""")
# Farbwelt/Haptik
r("const change=f=>{undo","const change=f=>{RA.post({t:'gut'});undo")
# Selbstaktualisierung nur im Web
r("const neuer=async()=>{if(!VER||","const neuer=async()=>{if(RA.nativ||!VER||")
# Native Werte und Werte aus dem Rechner
r("window.onUser=u=>{","""// Werte, die die iPhone-App direkt aus Apple Health liest: {tag:{kcal,p,f,c,water,burn,steps,sleep,km,kg,kfa}}
let hneu=null;const healthRein=()=>{if(!hneu||(user&&!ready&&sync!='fehler'))return;const T=hneu;hneu=null;let n=0;for(const d in T){if(d>today())continue;for(const k in T[d]){let v=T[d][k];if(!(v>0))continue;if(k=='kg'||k=='kfa'){v=Math.round(v*100)/100;let b=S.body.find(x=>x.d==d);if(b?.[k]==v)continue;if(!b)S.body.push(b={d});b[k]=v;n++}else{const al=S.days[d]?.[k]||0;if(k=='water')v=Math.max(al,v);v=Math.round(v*(['water','sleep','km'].includes(k)?100:1))/(['water','sleep','km'].includes(k)?100:1);if(v!=al){put(k,v,d);n++}}}}
 S.hk={ts:Date.now(),k:['iPhone']};if(n){S.ts=Date.now();keep();push()}else keep();if(!$('dlg').open)draw();RA.post({t:'healthOk',n})};
window.hausiHealth=T=>{hneu=T;healthRein()};
window.hausiWasser=l=>{if(l>0){S.ts=Date.now();put('water',val('water',today())+l,today());keep();push();draw()}};
// Ziele aus dem Rechner und Gewicht aus den Messungen der App
const vonApp=()=>{let n=0;const z=APP?.zielOut;if(z&&z.ts>(S.zin||0)){S.goals={kcal:z.kcal,p:z.p,f:z.f,c:z.c};if(z.bmr>500&&S.bmr==1800)S.bmr=z.bmr;S.zin=z.ts;n++}
 const G=APP?.meas?.gewicht||[],ab=S.gd||plus(today(),-1);for(const e of G)if(e.d>=ab&&e.v>25){let b=S.body.find(x=>x.d==e.d);if(!b){S.body.push({d:e.d,kg:e.v});n++}else if(!b.kg){b.kg=e.v;n++}}
 S.gd=today();if(!S.name&&APP?.name){S.name=APP.name;n++}if(n){S.ts=Date.now();keep();push()}return n};
// Kurzstand für Widget, Erinnerungen und Sperrbildschirm der iPhone-App
let stAlt='';const stand=()=>{if(!RA.nativ||view!='fitness'||cur!=today())return;const p=plan(),i=p?nextTab(p):0,w=S.mods.find(m=>m.id=='water'),g=Gz('train'),x={t:'stand',tag:today(),score:Math.round(score()),kcal:val('kcal'),zkcal:S.goals.kcal,p:val('p'),zp:S.goals.p,water:val('water'),zwater:w?zielVon(w):2,steps:val('steps'),zsteps:S.mods.find(m=>m.id=='steps')?.goal||10000,training:p?p[i].n:'',trainDone:status(g,today())=='y',trainPlan:planned(g,today()),tage:g.on?g.days:[],supp:S.supp.map(s=>s.n),look:S.look,name:S.name},j=JSON.stringify(x);if(j!=stAlt){stAlt=j;RA.post(x)}};
window.zeige=(b,u)=>{readApp();if(!user||ready)vonApp();if($('dlg').open)$('dlg').close();if(b=='planen')view=u||planen;else if(b=='heute'){view='fitness';cur=today()}if(!RA.nativ)try{history.replaceState(null,'','#'+view)}catch{}draw();if(b!='eintragen'&&b!='anpassen'){auf();scrollTo(0,0)}if(b=='eintragen')A.quick();if(b=='anpassen')settings()};
const ausAdr=()=>{const m=location.hash.match(/^#(heute|planen|eintragen|anpassen)(?:-(\\w+))?$/);if(m)window.zeige(m[1],m[2]);return!!m};
window.onUser=u=>{""")
r(" if(!$('dlg').open)draw();einspielen()}"," if(!user||ready)vonApp();if(!$('dlg').open)draw();einspielen();healthRein()}")
r("user=u;if(u)pull();else einspielen()};","user=u;if(u)pull();else{vonApp();draw();einspielen();healthRein()}};")
r("addEventListener('hashchange',()=>{holPost();","addEventListener('hashchange',()=>{if(ausAdr())return;holPost();")
r("draw();auf();requestAnimationFrame(lauf);","draw();if(!ausAdr())auf();requestAnimationFrame(lauf);")
r("if(e.key=='hausifit_v1'){readApp();if(","if(e.key=='hausifit_v1'){readApp();if(!user||ready)vonApp();if(")
a=s.index("import{initializeApp}from'https://");b=s.index("window.FB={save",a)
s=s[:a]+"import{start,onAuthStateChanged,doc,getDoc,setDoc}from'../oeko/fb.js';\nconst{auth,db}=start(__CFG__),ref=(u,k)=>doc(db,'users',u,'app',k);\n"+s[b:]
r("onAuthStateChanged(getAuth(app),u=>window.onUser(u));","onAuthStateChanged(auth,u=>window.onUser(u));")
open(p,'w',encoding='utf8').write(s)
