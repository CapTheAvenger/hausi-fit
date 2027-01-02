/* Gemeinsamer Rahmen für Hausi Fit und Zentrale: eine Leiste, ein Weg zwischen den Bereichen, Brücke zur iPhone-App. */
(()=>{
const nativ=location.protocol=='hausifit:',W={
 heute:'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 .01 0',training:'M3 9v6M6 6v12M6 12h12M18 6v12M21 9v6',essen:'M12 8c-2-3-8-2-8 4 0 5 4 9 6 9 1 0 1-.6 2-.6s1 .6 2 .6c2 0 6-4 6-9 0-6-6-7-8-4zM12 8c0-3 1-4 3-5',planen:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
 ich:'M12 4a4 4 0 1 0 .01 0M4 21c0-5 4-7 8-7s8 2 8 7',plus:'M12 5v14M5 12h14',ja:'M5 13l5 5L20 7',offen:'M12 5a7 7 0 1 0 .01 0',schloss:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',weiter:'M9 5l7 7-7 7',stern:'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17l-5.6 3.2 1.2-6.3L3 9.6l6.3-.8z',tausch:'M4 8h14l-3-3M20 16H6l3 3',uhr:'M12 4a8 8 0 1 0 .01 0M12 8v4l3 2',laden:'M12 4v11M7 11l5 5 5-5M5 20h14',hoch:'M12 16V5M7 9l5-5 5 5M5 20h14',com:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',play:'M8 5l12 7-12 7z',mega:'M4 10v4h3l8 5V5L7 10zM18 9a4 4 0 0 1 0 6',doc:'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6',haus:'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',topf:'M5 10h14v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4zM2 10h20M9 3v3M15 3v3',korb:'M4 9h16l-2 11H6zM8 9l3-5M16 9l-3-5',rechner:'M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1',linie:'M4 19V5M4 19h16M8 14l4-4 3 3 5-6',buch:'M5 4h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H5zM21 4h-6a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h6z',person:'M12 3a2 2 0 1 0 .01 0M5 9c4 2 10 2 14 0M12 10v5M12 15l-4 6M12 15l4 6',zahnrad:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'};
const ic=(k,w=22)=>`<svg class="ic" viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${W[k]}"/></svg>`;
const N={heute:['Heute','Today','Hoy'],training:['Training','Training','Entreno'],essen:['Essen','Food','Comida'],planen:['Planen','Plan','Plan'],ich:['Ich','Me','Yo'],community:['Community','Community','Comunidad'],plus:['Schnell eintragen','Quick add','Añadir rápido']};
const L=()=>{const i=['de','en','es'].indexOf(window.SPRACHE||'de');return i<0?0:i};
const post=m=>{try{window.webkit.messageHandlers.hausi.postMessage(m)}catch{}};
const inZ=/\/zentrale\//.test(location.pathname),inC=/\/camifit\//.test(location.pathname);
// Farbwelt: Camilas Look ist der Standard. Erst eine eigene Wahl in „Anpassen“ (lk) schaltet um.
const look=z=>z&&z.lk?z.look||'glut':'cami',setzLook=z=>{const l=look(z);document.documentElement.dataset.look=l;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=l=='cami'?'#EFE8DD':'#04070b';return l};
{let z=null;try{z=JSON.parse(localStorage.getItem('zentrale2')||'null')}catch{}setzLook(inC?null:z)}
const cami=()=>document.documentElement.dataset.look=='cami';
const CF=['community','kurse','core','pdf','nutri','rezepte','einkauf','kundin','verwaltung','pakete'];
// Ziel → Seite. Zentrale: heute, planen, eintragen. App: training, essen, ich.
const geh=(b,u='')=>{const c=CF.includes(b),z=['heute','planen','eintragen','anpassen'].includes(b);
 if(nativ&&c&&inZ)return post({t:'geh',b:'training',u:'cf_'+b+(u?'.'+u:'')});
 if(nativ&&!(c||inC&&!z)){post({t:'geh',b,u});if(inC)setTimeout(()=>location.replace('../index.html#training'),400);return} // Trainingsseite schon im Hintergrund laden
 if((c?inC:z?inZ:!inZ&&!inC)&&window.zeige)return window.zeige(b,u);
 const w=inZ||inC?'../':'',los=()=>location.href=w+(z?'zentrale/index.html':c?'camifit/index.html':'index.html')+'#'+b+(u?'-'+u:'');if(window.vorWechsel)Promise.race([window.vorWechsel(),new Promise(r=>setTimeout(r,1500))]).then(los,los);else los()};
const leiste=an=>cami()?['heute','training','community','essen','ich'].map(k=>`<button type="button" data-geh="${k}" id="lb-${k}" ${an==k||k=='heute'&&an=='planen'?'aria-current="page"':''}>${ic(k=='community'?'com':k,24)}<span>${N[k][L()]}</span></button>`).join(''):['heute','training','plus','essen','planen'].map(k=>k=='plus'?`<button class="plus" type="button" data-geh="eintragen" id="quick" aria-label="${N.plus[L()]}">${ic('plus',26)}</button>`:`<button type="button" data-geh="${k}" id="lb-${k}" ${an==k?'aria-current="page"':''}>${ic(k)}<span>${N[k][L()]}</span></button>`).join('');
// Obere Leiste: je Bereich bis zu fünf feste Ziele, gleiche Form wie unten. [Bereich, Unterziel, de, en, es, Zeichen]
const OB={heute:[['heute','','Überblick','Overview','Resumen','heute'],['planen','kalender','Kalender','Calendar','Agenda','planen'],['planen','vision','Ziele','Goals','Metas','stern'],['planen','todo','Aufgaben','Tasks','Tareas','ja'],['eintragen','','Eintragen','Add','Anotar','plus']],
 training:[['training','train','Gym','Gym','Gym','training'],['core','','CORE','CORE','CORE','person'],['kurse','','Kurse','Courses','Cursos','play'],['training','hw','Zuhause','Home','En casa','haus'],['pdf','','PDF','PDF','PDF','doc']],
 community:[['community','chat','Chats','Chats','Chats','com'],['community','cal','Live','Live','En vivo','planen'],['community','uno','1:1 Cami','1:1 Cami','1:1 Cami','ich'],['community','an','News','News','Anuncios','mega']],
 essen:[['essen','myday','Mein Tag','My day','Mi día','essen'],['rezepte','','Rezepte','Recipes','Recetas','topf'],['nutri','','Kurs','Course','Curso','play'],['einkauf','','Einkauf','Shopping','Mercado','korb'],['essen','calc','Rechner','Calculator','Calcular','rechner']],
 ich:[['ich','home','Check','Check','Chequeo','ja'],['ich','meas','Messen','Measure','Medidas','linie'],['ich','wissen','Wissen','Guide','Guía','buch'],['verwaltung','','Verwalten','Manage','Admin','zahnrad'],['ich','konto','Konto','Account','Cuenta','ich']]};
const oben=(a,b,u='')=>OB[a].map(([z,y,de,en,es,i])=>`<button type="button" data-geh="${z}" data-u="${y}" aria-pressed="${z==b&&y==u}">${ic(i,22)}<span>${[de,en,es][L()]}</span></button>`).join('');
document.addEventListener('click',e=>{const g=e.target.closest('[data-geh]');if(g){e.preventDefault();geh(g.dataset.geh,g.dataset.u||'')}if(nativ&&e.target.closest('button,summary,input[type=checkbox]'))post({t:'tipp'})},true);
// Nach dem Öffnen kennt die Webansicht die Ränder des iPhones (Statuszeile, Strich unten) manchmal noch nicht. Dann gelten die zuletzt gemessenen.
if(nativ){const R=document.documentElement,P=document.createElement('i');P.style.cssText='position:fixed;visibility:hidden;pointer-events:none;width:0;height:0;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)';
 const rand=()=>{if(innerWidth>innerHeight){R.style.removeProperty('--st');R.style.removeProperty('--sb');return}let m=null;if(P.isConnected){const c=getComputedStyle(P);m=[parseFloat(c.paddingTop)||0,parseFloat(c.paddingBottom)||0]}
  try{if(m&&m[0])localStorage.setItem('cfrand',JSON.stringify(m));else m=JSON.parse(localStorage.getItem('cfrand')||'null')}catch{}
  if(!m||!m[0])m=screen.height>=812?[59,34]:[20,0];R.style.setProperty('--st',m[0]+'px');R.style.setProperty('--sb',m[1]+'px')};
 rand();document.addEventListener('DOMContentLoaded',()=>{document.body.append(P);rand();for(const t of[300,1000,3000])setTimeout(rand,t)});addEventListener('resize',rand);document.addEventListener('visibilitychange',rand)}
if(nativ){document.documentElement.classList.add('nativ');const pruef=()=>{const auf=cami()||!!document.querySelector('dialog[open],.modal.open,#login.open');if(auf!=pruef.v){pruef.v=auf;post({t:'leiste',an:!auf})}};document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(pruef).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','class']});new MutationObserver(pruef).observe(document.documentElement,{attributes:true,attributeFilter:['data-look']});pruef()})}
window.RA={look,setzLook,cami,nativ,ic,geh,leiste,oben,post,N,L};
})();
