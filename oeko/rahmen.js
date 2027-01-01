/* Gemeinsamer Rahmen für Hausi Fit und Zentrale: eine Leiste, ein Weg zwischen den Bereichen, Brücke zur iPhone-App. */
(()=>{
const nativ=location.protocol=='hausifit:',W={
 heute:'M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 .01 0',training:'M3 9v6M6 6v12M6 12h12M18 6v12M21 9v6',essen:'M12 8c-2-3-8-2-8 4 0 5 4 9 6 9 1 0 1-.6 2-.6s1 .6 2 .6c2 0 6-4 6-9 0-6-6-7-8-4zM12 8c0-3 1-4 3-5',planen:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
 ich:'M12 4a4 4 0 1 0 .01 0M4 21c0-5 4-7 8-7s8 2 8 7',plus:'M12 5v14M5 12h14',ja:'M5 13l5 5L20 7',offen:'M12 5a7 7 0 1 0 .01 0',schloss:'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',weiter:'M9 5l7 7-7 7',stern:'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17l-5.6 3.2 1.2-6.3L3 9.6l6.3-.8z',tausch:'M4 8h14l-3-3M20 16H6l3 3',uhr:'M12 4a8 8 0 1 0 .01 0M12 8v4l3 2',laden:'M12 4v11M7 11l5 5 5-5M5 20h14',hoch:'M12 16V5M7 9l5-5 5 5M5 20h14',com:'M4 5h16v11H9l-5 4zM8 9h8M8 12h5',play:'M8 5l12 7-12 7z',zahnrad:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'};
const ic=(k,w=22)=>`<svg class="ic" viewBox="0 0 24 24" width="${w}" height="${w}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${W[k]}"/></svg>`;
const N={heute:['Heute','Today','Hoy'],training:['Training','Training','Entreno'],essen:['Essen','Food','Comida'],planen:['Planen','Plan','Plan'],ich:['Ich','Me','Yo'],community:['Community','Community','Comunidad'],plus:['Schnell eintragen','Quick add','Añadir rápido']};
const L=()=>{const i=['de','en','es'].indexOf(window.SPRACHE||'de');return i<0?0:i};
const post=m=>{try{window.webkit.messageHandlers.hausi.postMessage(m)}catch{}};
const inZ=/\/zentrale\//.test(location.pathname),inC=/\/camifit\//.test(location.pathname);
// Farbwelt: Camilas Look ist der Standard. Erst eine eigene Wahl in „Anpassen“ (lk) schaltet um.
const look=z=>z&&z.lk?z.look||'glut':'cami',setzLook=z=>{const l=look(z);document.documentElement.dataset.look=l;const m=document.querySelector('meta[name=theme-color]');if(m)m.content=l=='cami'?'#EFE8DD':'#04070b';return l};
{let z=null;try{z=JSON.parse(localStorage.getItem('zentrale2')||'null')}catch{}setzLook(inC?null:z)}
const cami=()=>document.documentElement.dataset.look=='cami';
const CF=['community','kurse','core','pdf','nutri','kundin','verwaltung'];
// Ziel → Seite. Zentrale: heute, planen, eintragen. App: training, essen, ich.
const geh=(b,u='')=>{const c=CF.includes(b),z=['heute','planen','eintragen','anpassen'].includes(b);
 if(nativ&&c&&inZ)return post({t:'geh',b:'training',u:'cf_'+b});
 if(nativ&&!(c||inC&&!z))return post({t:'geh',b,u});
 if((c?inC:z?inZ:!inZ&&!inC)&&window.zeige)return window.zeige(b,u);
 const w=inZ||inC?'../':'',los=()=>location.href=w+(z?'zentrale/index.html':c?'camifit/index.html':'index.html')+'#'+b+(u?'-'+u:'');if(window.vorWechsel)Promise.race([window.vorWechsel(),new Promise(r=>setTimeout(r,1500))]).then(los,los);else los()};
const leiste=an=>cami()?['heute','training','community','essen','ich'].map(k=>`<button type="button" data-geh="${k}" id="lb-${k}" ${an==k||k=='heute'&&an=='planen'?'aria-current="page"':''}>${ic(k=='community'?'com':k,24)}<span>${N[k][L()]}</span></button>`).join(''):['heute','training','plus','essen','planen'].map(k=>k=='plus'?`<button class="plus" type="button" data-geh="eintragen" id="quick" aria-label="${N.plus[L()]}">${ic('plus',26)}</button>`:`<button type="button" data-geh="${k}" id="lb-${k}" ${an==k?'aria-current="page"':''}>${ic(k)}<span>${N[k][L()]}</span></button>`).join('');
document.addEventListener('click',e=>{const g=e.target.closest('[data-geh]');if(g){e.preventDefault();geh(g.dataset.geh,g.dataset.u||'')}if(nativ&&e.target.closest('button,summary,input[type=checkbox]'))post({t:'tipp'})},true);
if(nativ){document.documentElement.classList.add('nativ');const pruef=()=>{const auf=cami()||!!document.querySelector('dialog[open],.modal.open,#login.open');if(auf!=pruef.v){pruef.v=auf;post({t:'leiste',an:!auf})}};document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(pruef).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','class']});new MutationObserver(pruef).observe(document.documentElement,{attributes:true,attributeFilter:['data-look']});pruef()})}
window.RA={look,setzLook,cami,nativ,ic,geh,leiste,post,N,L};
})();
