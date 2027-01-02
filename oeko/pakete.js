/* Pakete: die EINE Stelle, an der steht, welche Bereiche es gibt und was man buchen kann.
   Stand liegt in der Hausi-Fit-App unter S.pk = {m:'frei'|'verkauf', aus:[Bereich], kauf:[Produkt]}.
   frei    = alles offen, einzelne Bereiche lassen sich ausblenden (Hausis Modus)
   verkauf = nur Gratis-Bereiche und gebuchte Produkte sind offen, der Rest zeigt ein Schloss
   In der iPhone-App kommen echte Käufe über window.KAEUFE dazu (StoreKit). Preise dort sind maßgeblich, hier stehen Beispiele.
   Achtung vor einem Verkauf: Diese Prüfung läuft im Gerät. Echte Käufe prüft StoreKit, im Web braucht es zusätzlich einen Server. */
(()=>{
const F=[
 ['k_train','heute','Trainingswoche','Training week','Semana de entrenamiento',1],['k_water','heute','Wasser','Water','Agua',1],['k_steps','heute','Schritte','Steps','Pasos',1],
 ['k_plan','heute','Trainingsplan mit Eintragen','Workout logging','Registro del plan'],['k_kcal','heute','Energie','Energy','Energía'],['k_mac','heute','Makros','Macros','Macros'],['k_sleep','heute','Schlaf','Sleep','Sueño'],['k_body','heute','Körper','Body','Cuerpo'],['k_km','heute','Cardio','Cardio','Cardio'],['k_eigen','heute','Eigene Kacheln','Custom tiles','Tarjetas propias'],
 ['p_gk3','training','Ganzkörperplan','Full body plan','Plan de cuerpo completo',1],['p_split2','training','2er Split','2-day split','Rutina de 2 días'],['p_split3','training','3er Split','3-day split','Rutina de 3 días'],['p_split4','training','4er Split','4-day split','Rutina de 4 días'],['p_split5','training','2er+3er (5 Tage)','5-day split','Rutina de 5 días'],['hw','training','Training zu Hause','Home workouts','Entrenar en casa'],['pause','training','Pausentimer','Rest timer','Temporizador'],
 ['calc','essen','Kalorienrechner','Calorie calculator','Calculadora'],['myday','essen','Tagesplaner','Day planner','Plan del día'],['log','essen','Tagebuch','Diary','Diario'],['top','essen','Ernährungshinweise','Food guide','Guía de alimentos'],['db','essen','Zutaten','Ingredients','Ingredientes'],['recipes','essen','Rezepte','Recipes','Recetas'],['shop','essen','Einkaufsliste','Shopping list','Lista de la compra'],
 ['kalender','planen','Kalender','Calendar','Calendario',1],['vision','planen','Vision Board','Vision board','Tablero de visión'],['todo','planen','To-do und Gewohnheiten','To-dos and habits','Tareas y hábitos'],
 ['meas','ich','Messungen','Measurements','Medidas',1],['home','ich','Tagescheck','Daily check','Chequeo diario'],['wissen','ich','Wissen und Supplements','Knowledge and supplements','Guía y suplementos'],
 ['health','ich','Apple Health','Apple Health','Apple Health']
].map(([id,g,de,en,es,gratis])=>({id,g,n:{de,en,es},gratis:!!gratis}));
const alle=F.map(f=>f.id),von=g=>F.filter(f=>f.g==g).map(f=>f.id),plaene=alle.filter(i=>i.startsWith('p_'));
const B='io.github.captheavenger.hausifit.';
const P=[
 [B+'komplett.jahr','abo','Alles, ein Jahr','Everything, yearly','Todo, un año','59,99 €',alle],
 [B+'komplett.monat','abo','Alles, monatlich','Everything, monthly','Todo, mensual','7,99 €',alle],
 [B+'ernaehrung.monat','abo','Ernährung komplett','Nutrition','Nutrición completa','3,99 €',[...von('essen'),'k_kcal','k_mac']],
 [B+'zentrale.monat','abo','Zentrale Plus','Dashboard Plus','Panel Plus','2,99 €',[...von('heute'),...von('planen'),'home','health']],
 [B+'plaene.alle','einmal','Alle Trainingspläne','All workout plans','Todos los planes','14,99 €',[...plaene,'hw','pause','k_plan']],
 [B+'plan.split2','einmal','Nur 2er Split','2-day split only','Solo rutina de 2 días','4,99 €',['p_split2','pause','k_plan']],
 [B+'plan.split3','einmal','Nur 3er Split','3-day split only','Solo rutina de 3 días','4,99 €',['p_split3','pause','k_plan']],
 [B+'plan.split4','einmal','Nur 4er Split','4-day split only','Solo rutina de 4 días','4,99 €',['p_split4','pause','k_plan']],
 [B+'plan.split5','einmal','Nur 5-Tage-Plan','5-day split only','Solo rutina de 5 días','4,99 €',['p_split5','pause','k_plan']],
 [B+'rechner','einmal','Kalorienrechner','Calorie calculator','Calculadora','2,99 €',['calc']],
 [B+'wissen','einmal','Wissen und Supplements','Knowledge','Guía y suplementos','2,99 €',['wissen','top']]
].map(([id,typ,de,en,es,preis,f])=>({id,typ,n:{de,en,es},preis,f}));
const leer=()=>({m:'frei',aus:[],kauf:[]});
// Mit Konto gilt das Paket, das Cami vergeben hat (RA.recht). Kacheln ohne Recht fallen weg, Bereiche zeigen ein Schloss.
const REC={k_plan:'p_gym',p_:'p_gym',pause:'p_gym',hw:'p_hw',calc:'e_ca',k_kcal:'e_ca',k_mac:'e_ca',myday:'e_ta',log:'e_ta',top:'e_ta',db:'e_ta',recipes:'e_ku',shop:'e_ei',wissen:'y_wi'};
const stand=(id,pk)=>{pk=pk||leer();const K=window.RA?.recht?.();if(K&&K.r=='kundin'){if((pk.aus||[]).includes(id))return'weg';const q=REC[id.startsWith('p_')?'p_':id];if(!q)return'an';if(!K.b.includes(q))return id.startsWith('k_')&&id!='k_plan'?'weg':'zu';return/^p_(gym|hw)$/.test(q)&&RA.wartet()?'zu':'an'}const f=F.find(x=>x.id==id);if(!f)return'an';if((pk.aus||[]).includes(id))return'weg';if(pk.m!='verkauf'||f.gratis)return'an';
 const k=new Set([...(pk.kauf||[]),...(window.KAEUFE||[])]);return P.some(p=>k.has(p.id)&&p.f.includes(id))?'an':'zu'};
window.PK={F,P,G:{heute:['Heute','Today','Hoy'],training:['Training','Training','Entreno'],essen:['Essen','Food','Comida'],planen:['Planen','Plan','Plan'],ich:['Ich','Me','Yo']},leer,stand,an:(id,pk)=>stand(id,pk)=='an',passend:id=>P.filter(p=>p.f.includes(id)).sort((a,b)=>a.f.length-b.f.length)};
})();
