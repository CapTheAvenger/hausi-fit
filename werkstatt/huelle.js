const BER={train:'training',hw:'training',calc:'essen',food:'essen',home:'ich',meas:'ich',wissen:'ich',pakete:'ich',konto:'ich'};
const SICHT={hw:'more',wissen:'more',pakete:'more',konto:'more'};
const LETZT={training:'train',essen:'food',ich:'home'};
/* [Reiter, Name, Paket-Bereich, Unterreiter der Ernährung] */
const UNTER={
  training:()=>[['train',t('u_plan')],['hw',t('hw_title'),'hw']],
  essen:()=>[['food',t('food_myday'),'myday','myday'],['food',t('food_log'),'log','log'],['calc',t('tab_calc'),'calc'],['food',t('food_top'),'top','top'],['food',t('food_db'),'db','db'],['food',t('food_recipes'),'recipes','recipes'],['food',t('food_shop'),'shop','shop']],
  ich:()=>[['home',t('u_home'),'home'],['meas',t('tab_meas'),'meas'],['wissen',t('u_wissen'),'wissen'],['pakete',t('u_pakete')],['konto',t('u_konto')]]
};
const planAn=id=>PK.an('p_'+id,S.pk);
const haken=ok=>`<span class="haken ${ok?'an':''}">${ok?RA.ic('ja'):''}</span>`;
let activeTab = (S.setup && !S.setup.done) ? 'home' : 'train';
const einrichten=()=>S.setup && !S.setup.done;
const jetzt=()=>UNTER[BER[activeTab]]().find(u=>u[0]===activeTab && (!u[3] || u[3]===S.foodTab)) || [activeTab];
function renderTabs(){
  const b=BER[activeTab], nav=document.getElementById('tabbar'), z=document.getElementById('unter');
  window.SPRACHE=S.lang;
  nav.innerHTML=RA.leiste(b); nav.hidden=z.hidden=!!einrichten();
  document.getElementById('titel').textContent=einrichten()?'Hausi Fit':RA.N[b][RA.L()];
  const i=document.getElementById('ichbtn'); i.innerHTML=RA.ic('ich'); i.setAttribute('aria-label',RA.N.ich[RA.L()]); i.setAttribute('aria-pressed',b==='ich'); i.hidden=!!einrichten();
  z.innerHTML=UNTER[b]().filter(u=>!u[2]||PK.stand(u[2],S.pk)!=='weg').map(u=>{
    const on=u[0]===activeTab&&(!u[3]||u[3]===S.foodTab), zu=u[2]&&!PK.an(u[2],S.pk);
    return `<button type="button" aria-pressed="${on}" onclick="${u[3]?`S.foodTab='${u[3]}';save();`:''}showTab('${u[0]}')">${zu?RA.ic('schloss',15):''}${esc(u[1])}</button>`;}).join('');
  const e=z.querySelector('[aria-pressed=true]'); if(e) z.scrollLeft=e.offsetLeft-z.clientWidth/2+e.offsetWidth/2;
}
function showTab(id){
  if(!BER[id]) id='train';
  if(einrichten()) id='home';
  activeTab=id;
  /* ausgeblendeter Bereich: auf den ersten sichtbaren desselben Bereichs ausweichen */
  if(!einrichten() && jetzt()[2] && PK.stand(jetzt()[2],S.pk)==='weg'){
    const u=UNTER[BER[id]]().find(x=>!x[2]||PK.stand(x[2],S.pk)!=='weg');
    if(u){ if(u[3]) S.foodTab=u[3]; activeTab=id=u[0]; }else{ activeTab=id='pakete'; }
  }
  LETZT[BER[id]]=id;
  const v=document.getElementById('v-'+(SICHT[id]||id));
  document.querySelectorAll('.view').forEach(x=>x.classList.remove('active')); v.classList.add('active');
  renderTabs();
  const f=jetzt()[2];
  if(!einrichten() && f && !PK.an(f,S.pk)) v.innerHTML=schloss(f);
  else if(id==='home') renderHome();
  else if(id==='train') renderTrain();
  else if(id==='calc') renderCalc();
  else if(id==='meas') renderMeas();
  else if(id==='food') renderFood();
  else renderMore();
  if(!RA.nativ && !einrichten()) try{ history.replaceState(null,'',location.pathname+location.search+'#'+BER[id]+'-'+(id==='food'?S.foodTab:id)); }catch(e){}
  heldAn(); window.scrollTo(0,0);
}
/* Aufruf aus der Leiste, aus der Adresse und aus der iPhone-App */
window.zeige=(b,u)=>{
  const z=ZD(); if(z && (!z.uid || (cloudUser && z.uid===cloudUser.uid))){ const a=applyDash(z), c=applyTage(z); if(a||c) farbwelt(); }
  farbwelt(); closeModal();
  if(b==='anmelden'){ nachLogin=true; b='ich'; u='konto'; }
  if(!UNTER[b]) b='training';
  const treffer=UNTER[b]().find(x=>u && (x[3]===u || x[0]===u)); if(treffer && treffer[3]) S.foodTab=treffer[3];
  showTab(treffer?treffer[0]:LETZT[b]);
};
let nachLogin=false;
function ausAdresse(){ const m=location.hash.match(/^#(training|essen|ich|anmelden)(?:-(\w+))?$/); if(m) window.zeige(m[1],m[2]); return !!m; }
window.addEventListener('hashchange',ausAdresse);
function farbwelt(){ const z=ZD(); document.documentElement.dataset.look=(z&&z.look)||'glut'; }
function renderAll(){
  farbwelt();
  const dateStr = new Date().toLocaleDateString(S.lang==='de'?'de-DE':(S.lang==='es'?'es-ES':'en-US'),{weekday:'long', day:'numeric', month:'long'});
  document.getElementById('hsub').innerHTML = `<span class="syncdot ${syncState==='ok'?'ok':(syncState==='err'?'err':'')}" id="syncdot"></span>` + esc(dateStr);
  document.documentElement.lang=S.lang; renderLogin(); showTab(activeTab);
}
/* ---- Pakete ---- */
const PN=x=>x.n[S.lang]||x.n.de;
const schloss=f=>`<div class="card schloss">${RA.ic('schloss',44)}<h2 style="margin:0">${esc(PN(PK.F.find(x=>x.id===f)))}</h2><div class="note" style="max-width:34ch">${esc(t('zu_text'))}</div><button class="btn" onclick="kaufBox('${f}')">${esc(t('zu_btn'))}</button></div>`;
const preis=p=>(window.PREISE&&window.PREISE[p.id])||p.preis;
const hatP=p=>((S.pk||{}).kauf||[]).includes(p.id)||(window.KAEUFE||[]).includes(p.id);
const angebot=p=>`<div class="pk"><span><b>${esc(PN(p))}</b><small>${esc(preis(p))} · ${esc(t(p.typ==='abo'?'pk_abo':'pk_einmal'))}</small></span><button class="btn ${hatP(p)?'':'sec'}" onclick="kaufen('${p.id}')">${esc(t(hatP(p)?'pk_ab':'pk_an'))}</button></div>`;
function kaufBox(f){ openModal(`<h3>${esc(PN(PK.F.find(x=>x.id===f)))}</h3>${PK.passend(f).map(angebot).join('')}<button class="btn sec" style="width:100%;margin-top:12px" onclick="closeModal()">${esc(t('close'))}</button>`); }
function pkSetz(fn){ S.pk=Object.assign(PK.leer(),S.pk); fn(S.pk); save(); closeModal(); showTab(activeTab); }
function kaufen(id){
  if(RA.nativ && window.PREISE && window.PREISE[id]){ closeModal(); return RA.post({t:'kauf',id}); }
  pkSetz(k=>{ k.kauf=k.kauf.includes(id)?k.kauf.filter(x=>x!==id):[...k.kauf,id]; });
}
window.kaeufeDa=(k,p)=>{ window.KAEUFE=k; window.PREISE=p; showTab(activeTab); };
function pkBereich(id){ const y=window.scrollY; pkSetz(k=>{ k.aus=k.aus.includes(id)?k.aus.filter(x=>x!==id):[...k.aus,id]; }); window.scrollTo(0,y); }
function paketeSeite(){
  const k=Object.assign(PK.leer(),S.pk), v=k.m==='verkauf';
  let h=`<div class="note" style="margin:0 2px 10px">${esc(t('pk_sub'))}</div><div class="card"><div class="seg">
    <button class="${v?'':'on'}" onclick="pkSetz(k=>{k.m='frei'})">${esc(t('pk_frei'))}</button><button class="${v?'on':''}" onclick="pkSetz(k=>{k.m='verkauf'})">${esc(t('pk_verkauf'))}</button></div>
    <div class="note" style="margin-top:10px">${esc(t(v?'pk_verkauf_t':'pk_frei_t'))}</div></div>`;
  if(v) h+=`<h2>${esc(t('pk_angebot'))}</h2><div class="card">${PK.P.map(angebot).join('')}${RA.nativ?`<button class="btn sec" style="width:100%;margin-top:10px" onclick="RA.post({t:'wiederher'})">${esc(t('pk_restore'))}</button>`:''}</div>`;
  h+=`<h2>${esc(t('pk_bereiche'))}</h2>`;
  for(const g in PK.G) h+=`<div class="card"><h3 style="margin-top:0">${esc(RA.N[g][RA.L()])}</h3>${PK.F.filter(f=>f.g===g).map(f=>{const s=PK.stand(f.id,S.pk);
    return `<label class="pk" for="pk_${f.id}"><span>${esc(PN(f))}${v&&f.gratis?`<small>${esc(t('pk_gratis'))}</small>`:''}</span>${s==='zu'?`<span style="flex:none;color:var(--a)">${RA.ic('schloss',18)}</span>`:''}<input class="sw2" type="checkbox" role="switch" id="pk_${f.id}" ${s==='weg'?'':'checked'} onchange="pkBereich('${f.id}')"></label>`;}).join('')}</div>`;
  return h;
}
/* ---- Köpfe der Bereiche ---- */
const HEUTE=()=>{ const sp=getSplit(); return sp.days[S.dayIdx].slots.map((x,i)=>slotExercise(sp.id,S.dayIdx,i)); };
const offenGleich=()=>HEUTE().filter(e=>{const l=lastLog(e);return l&&l.w!=null&&l.d!==todayISO();});
function trainHeld(){
  const sp=getSplit(), d=sp.days[S.dayIdx], E=HEUTE(), da=E.filter(e=>(lastLog(e)||{}).d===todayISO()).length, m=[...new Set(E.map(e=>tc(exMeta(e).muskel||'').split(',')[0].trim()).filter(Boolean))].slice(0,4);
  return `<div class="held"><div class="bild"><canvas id="kp" role="img" aria-label="${esc(m.join(', '))}"></canvas></div><div class="rt"><div class="gross">${esc(t(d.nameKey))}</div><p>${m.map(esc).join('<br>')}</p>
    <div><div class="bar"><i style="width:${da/E.length*100}%"></i></div><p style="margin-top:6px">${esc(t('heute_von').replace('{a}',da).replace('{b}',E.length))}</p></div>
    ${offenGleich().length?`<button class="btn" onclick="alleGleich()">${esc(t('alle_gleich'))} (${offenGleich().length})</button>`:''}</div></div>`;
}
function alleGleich(){
  const d=todayISO();
  for(const id of offenGleich()){ const e=ensureEx(id), l=lastLog(id), v=slotVals(id,true), n={d,w:l.w,r:l.r,s:l.s}; if(l.rir!=null) n.rir=l.rir; e.hist.push(n); if(e.hist.length>60) e.hist=e.hist.slice(-60); v.w=l.w; v.r=l.r; v.s=l.s; }
  save(); RA.post({t:'gut'}); toast(t('saved')); showTab('train');
}
function essenHeld(){
  const z=ZD(), d=(z&&z.days&&z.days[todayISO()])||{}, R=calcAll(), m=macroCalc(R.intake), g=(z&&z.goals)||{kcal:R.intake,p:m.p,f:m.f,c:m.c}, dg=(S.diary||{})[todayISO()]||{}, k=d.kcal||dg.kcal||0, p=d.p||dg.p||0, rest=Math.round(g.kcal-k), q=Math.max(0,Math.min(1,k/g.kcal));
  let s=''; for(let i=0;i<60;i++){ const a=(i/60*360-90)*Math.PI/180, on=i/60<q, r=on?50:53; s+=`<path d="M${(70+r*Math.cos(a)).toFixed(1)} ${(70+r*Math.sin(a)).toFixed(1)}L${(70+63*Math.cos(a)).toFixed(1)} ${(70+63*Math.sin(a)).toFixed(1)}" stroke="var(--${on?(i%5?'a':'hot'):'line'})" stroke-width="${on?3.4:2}"/>`; }
  const b=(n,v,w)=>`<div><span>${esc(n)}<span><b>${fmt(v)}</b> / ${fmt(w)} g</span></span><div class="bar"><i style="width:${Math.min(100,v/(w||1)*100)}%"></i></div></div>`;
  return `<div class="rest"><svg viewBox="0 0 140 140" role="img" aria-label="${fmt(Math.abs(rest))} ${esc(t(rest>=0?'noch_kcal':'ueber_kcal'))}">${s}<circle cx="70" cy="70" r="44" fill="none" stroke="var(--cy)" stroke-opacity=".4" stroke-dasharray="2 5"/><text x="70" y="74" text-anchor="middle" fill="var(--ink)" font-family="Oxanium" font-weight="300" font-size="29">${fmt(Math.abs(rest))}</text><text x="70" y="91" text-anchor="middle" fill="var(--dim)" font-size="12.5">${esc(t(rest>=0?'noch_kcal':'ueber_kcal'))}</text></svg><div class="mz">${b(t('protein'),p,g.p)}${b(t('fat'),d.f||0,g.f)}${b(t('carbs'),d.c||0,g.c)}</div></div>`;
}
function heldAn(){ const c=document.getElementById('kp'); if(c && activeTab==='train' && window.KP) KP.an(c,HEUTE()); else if(window.KP) KP.aus(); }
