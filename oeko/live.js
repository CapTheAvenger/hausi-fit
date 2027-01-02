/* Echte Personen: Rollen, Pakete, Chats, Pläne, Termine. Daten liegen in Firestore, wer was darf entscheiden die Regeln auf dem Server (server/firestore.rules).
   Ablage im Gerät: cfrolle = eigene Rechte für alle Seiten (RA.recht), cfgel = bis wann welcher Raum gelesen ist.
   Antwortet der Server nicht oder kennt er die Regeln noch nicht, bleibt alles wie in der Testfassung. */
import{doc,collection,getDoc,setDoc,updateDoc,deleteDoc,addDoc,onSnapshot,query,orderBy,limitToLast,serverTimestamp}from'./fb2.js';
export function live(db,tief=false){
 const W=window,lies=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},leg=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
 let u=null,mail='',haupt=[],fein={},R=null,angelegt=false;
 const ST=[ 'c_an','c_ge','c_mo','c_co','c_ca','c_hi','c_gym'],d=(...p)=>doc(db,...p),c=(...p)=>collection(db,...p),da=x=>W.liveDa?.(x),ms=t=>t?.toMillis?t.toMillis():+t||0;
 const L={an:false,ich:null,leute:{},akten:{},plaene:{},msg:{},raeume:[],termine:[],plan:null,akte:null};W.LIVE=L;
 const team=()=>L.ich&&L.ich.rolle!='kundin',leeren=()=>{haupt.forEach(f=>f());haupt=[];for(const k in fein)fein[k]();fein={};Object.assign(L,{an:false,ich:null,leute:{},akten:{},plaene:{},msg:{},raeume:[],termine:[],plan:null,akte:null});R=null};
 const hoer=(k,q,f)=>{if(!fein[k])fein[k]=onSnapshot(q,f,()=>{fein[k]?.();delete fein[k]})},lass=k=>{fein[k]?.();delete fein[k]};
 const recht=()=>{const i=L.ich;if(!i)return;const r={u,r:i.rolle,p:i.paket,b:i.b||[],n:i.name,ok:L.plan?.ok??'',sig:L.akte?.sig??''},s=JSON.stringify(r);if(s===JSON.stringify(R||lies('cfrolle'))){R=r;return}const alt=R||lies('cfrolle');R=r;leg('cfrolle',r);da({t:'recht',alt:alt&&alt.u==u?alt:null,neu:r})};
 const nachr=(k,pfad)=>hoer('m:'+k,query(c(...pfad,'msg'),orderBy('t'),limitToLast(80)),s=>{L.msg[k]=s.docs.map(x=>{const m=x.data({serverTimestamps:'estimate'});return{id:x.id,...m,t:ms(m.t)||Date.now()}});da({t:'msg',f:k})});
 // Was gerade erlaubt ist, wird mitgehört. Ändert sich das Paket, kommen Räume dazu oder fallen weg.
 const abgleich=()=>{const t=team(),b=new Set(L.ich?.b||[]),will=new Set,ja=(k,f)=>{will.add(k);f()};
  if(tief){ja('raeume',()=>hoer('raeume',c('raum'),s=>{L.raeume=s.docs.map(x=>({f:x.id,...x.data()})).filter(x=>x.n);abgleich();da({t:'raeume'})}));
   ja('termine',()=>hoer('termine',c('termin'),s=>{L.termine=s.docs.map(x=>({id:x.id,...x.data()}));da({t:'termine'})}));
   for(const f of[...ST,...L.raeume.map(x=>x.f)])if(t||b.has(f))ja('m:'+f,()=>nachr(f,['raum',f]));
   if(t){ja('leute',()=>hoer('leute',c('leute'),s=>{L.leute=Object.fromEntries(s.docs.map(x=>[x.id,x.data()]));abgleich();da({t:'leute'})}));
    for(const[k,n]of[['akte','akten'],['plan','plaene']])ja(k+'n',()=>hoer(k+'n',c(k),s=>{L[n]=Object.fromEntries(s.docs.map(x=>[x.id,x.data()]));da({t:k})}));
    for(const k in L.leute)if(L.leute[k].rolle=='kundin')ja('m:u:'+k,()=>nachr('u:'+k,['uno',k]))}
   else if(b.has('c_uno'))ja('m:c_uno',()=>nachr('c_uno',['uno',u]))}
  for(const k in fein)if(!will.has(k)){lass(k);if(k.startsWith('m:'))delete L.msg[k.slice(2)]}};
 const schluessel=async()=>{try{if(!W.KF)return;const c0=KF.code();if(team()){if(c0.length==20&&!/^TESTB/.test(c0)){const s=await getDoc(d('geheim','code'));if(!s.exists()||s.data().c!=c0)await setDoc(d('geheim','code'),{c:c0})}else if(!c0)holCode()}else if((L.ich.b||[]).includes('e_ku')&&!c0)holCode()}catch{}},holCode=async()=>{try{const s=await getDoc(d('geheim','code'));if(s.exists()&&KF.setz(s.data().c))da({t:'code'})}catch{}};
 const anlegen=async n=>{if(angelegt)return;angelegt=true;const x={name:n,mail,paket:'nueva',b:[],seit:serverTimestamp(),gesehen:serverTimestamp(),sp:W.SPRACHE||'es'};
  try{await setDoc(d('leute',u),{...x,rolle:'admin'})}catch{try{await setDoc(d('leute',u),{...x,rolle:'kundin'})}catch{}}};   // Admin lässt der Server nur beim Hauptkonto durch
 L.start=(user,name='')=>{if(user&&user.uid==u)return;leeren();angelegt=false;u=user?.uid||null;if(!u){leg('cfrolle',null);return}mail=user.email||'';const me=u,n=(name||user.displayName||mail.split('@')[0]||'?').slice(0,40);if((lies('cfrolle')||{}).u!=u)leg('cfrolle',null);
  haupt.push(onSnapshot(d('leute',u),{includeMetadataChanges:true},s=>{if(u!=me||s.metadata?.hasPendingWrites)return;   // nur glauben, was der Server bestätigt hat
   if(!s.exists()){if(!s.metadata?.fromCache)anlegen(n);return}const neu=!L.an;L.ich=s.data({serverTimestamps:'estimate'});L.an=true;recht();abgleich();schluessel();
   if(neu){if(Date.now()-ms(L.ich.gesehen)>36e5)updateDoc(d('leute',u),{gesehen:serverTimestamp(),sp:W.SPRACHE||'es'}).catch(()=>{});
    haupt.push(onSnapshot(d('plan',u),x=>{L.plan=x.exists()?x.data():null;recht();da({t:'meinplan'})},()=>{}),onSnapshot(d('akte',u),x=>{L.akte=x.exists()?x.data():null;recht();da({t:'meineakte'})},()=>{}));da({t:'an'})}},e=>{if(u==me){leeren();u=null;if(e?.code=='permission-denied')leg('cfrolle',null);da({t:'aus'})}}))};
 const heim=f=>f=='c_uno'?['uno',u]:f.startsWith('u:')?['uno',f.slice(2)]:['raum',f];
 Object.assign(L,{uid:()=>u,team,chefin:()=>L.ich?.rolle=='admin',ms,
  senden:(f,text)=>addDoc(c(...heim(f),'msg'),{uid:u,name:L.ich.name,text:String(text).slice(0,2000),t:serverTimestamp(),team:!!team()}),
  weg:(f,id)=>deleteDoc(d(...heim(f),'msg',id)),
  setze:(k,x)=>updateDoc(d('leute',k),x),
  name:n=>updateDoc(d('leute',u),{name:n.slice(0,40)}),
  wunsch:p=>updateDoc(d('leute',u),{wunsch:p}),
  akteSetz:x=>setDoc(d('akte',u),{einw:L.akte?.einw||Date.now(),t:Date.now(),...x},{merge:true}),
  akteWeg:()=>deleteDoc(d('akte',u)),
  planSetz:(k,x)=>setDoc(d('plan',k),{...x,ts:Date.now()},{merge:true}),
  raumNeu:(n,nur,p)=>addDoc(c('raum'),{n,nur:!!nur,p}),
  terminNeu:x=>addDoc(c('termin'),x),terminWeg:id=>deleteDoc(d('termin',id)),
  neuIn:f=>{const g=(lies('cfgel')||{})[f]||0;return(L.msg[f]||[]).filter(m=>m.uid!=u&&m.t>g).length},
  neu:()=>Object.keys(L.msg).reduce((a,f)=>a+L.neuIn(f),0),
  gelesen:f=>{const g=lies('cfgel')||{},t=(L.msg[f]||[]).at(-1)?.t;if(t&&t>(g[f]||0)){g[f]=t;leg('cfgel',g)}}});
 return L}
