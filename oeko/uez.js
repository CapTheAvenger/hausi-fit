/* Übersetzung der Zentrale (Heute, Kalender, Ziele, Aufgaben). Die Seite schreibt deutsch, diese Schicht tauscht beim Anzeigen gegen Englisch oder Spanisch (Kolumbien).
   Zeile: Deutsch¦English¦Español. Mit ~ am Anfang ist es ein Muster, $1 … sind Teile daraus (werden selbst übersetzt).
   Eigene Eingaben stehen in Elementen mit translate="no" und bleiben, wie sie sind. Was fehlt, sammelt window.UEZ.fehlt (Test: werkstatt). */
(()=>{
const D=new Map,X=[],fehlt=new Set,LC=()=>['de-DE','en-US','es-CO'][RA.L()];
const dazu=t=>{for(const z of t.split('\n')){if(!z.trim())continue;const[a,b,c]=z.split('¦');if(c==null)continue;if(a[0]=='~')X.push([new RegExp('^'+a.slice(1)+'$','s'),[b,c]]);else D.set(a,[b,c])}};
const tr=(s,tief=0)=>{const l=RA.L();if(!l)return s;const m=String(s).match(/^(\s*)(.*?)(\s*)$/s),k=m[2];if(!/[a-zäöüß]{2}/i.test(k))return s;
 const e=D.get(k)||D.get(k.replace(/\s+/g,' '));if(e)return m[1]+e[l-1]+m[3];
 for(const[r,z]of X){const g=k.match(r);if(g)return m[1]+z[l-1].replace(/\$(\d)/g,(_,i)=>{const q=g[i]??'';return q?tr(q,1)??q:''})+m[3]}
 for(const[t,v]of[[/(?<=[.!?]) /,' '],[/, /,', ']]){const p=k.split(t);if(p.length>1){const o=p.map(x=>/[a-zäöüß]{2}/i.test(x)?tr(x,1):x);if(o.every(x=>x!=null))return m[1]+o.join(v)+m[3]}}
 if(!tief)fehlt.add(k);return tief?null:s};
const att=e=>{for(const a of['aria-label','placeholder','title'])if(e.hasAttribute(a)){const v=e.getAttribute(a),n=tr(v);if(n!=v)e.setAttribute(a,n)}};
const fest=n=>n.parentElement?.closest('[translate=no],textarea,script,style,pre'),fertig=new WeakSet;
const lauf=n=>{if(n.nodeType==3){if(fertig.has(n)||fest(n))return;fertig.add(n);const v=tr(n.data);if(v!=n.data)n.data=v;return}if(n.nodeType!=1)return;if(n.closest('[translate=no]'))return;att(n);n.querySelectorAll('[aria-label],[placeholder],[title]').forEach(e=>e.closest('[translate=no]')||att(e));const w=document.createTreeWalker(n,4);let t;while(t=w.nextNode())lauf(t)};
window.UEZ={dazu,fehlt,LC};window.TR=s=>tr(s);
{new MutationObserver(L=>{if(RA.L())for(const m of L)for(const n of m.addedNodes)if(n.isConnected)lauf(n)}).observe(document.documentElement,{childList:true,subtree:true})}   // ab sofort, nicht erst wenn alles geladen ist
dazu(`
Rückgängig machen¦Undo¦Deshacer
Bereiche¦Sections¦Secciones
Planen¦Plan¦Plan
Training¦Training¦Entreno
Trainingsplan¦Workout plan¦Plan de entreno
Energie¦Energy¦Energía
Makros¦Macros¦Macros
Schlaf¦Sleep¦Sueño
Schritte¦Steps¦Pasos
Körper¦Body¦Cuerpo
Wasser¦Water¦Agua
Cardio¦Cardio¦Cardio
Supplements¦Supplements¦Suplementos
Kalorienziel¦Calorie goal¦Meta de calorías
Proteinziel¦Protein goal¦Meta de proteína
Kalorien¦Calories¦Calorías
Protein¦Protein¦Proteína
Fett¦Fat¦Grasa
Kohlenhydrate¦Carbs¦Carbohidratos
Verbrannt¦Burned¦Quemadas
Gewicht¦Weight¦Peso
Körperfett¦Body fat¦Grasa corporal
kcal¦kcal¦kcal
Mo¦Mo¦Lu
Di¦Tu¦Ma
Mi¦We¦Mi
Do¦Th¦Ju
Fr¦Fr¦Vi
Sa¦Sa¦Sá
So¦Su¦Do
Montag¦Monday¦lunes
Dienstag¦Tuesday¦martes
Mittwoch¦Wednesday¦miércoles
Donnerstag¦Thursday¦jueves
Freitag¦Friday¦viernes
Samstag¦Saturday¦sábado
Sonntag¦Sunday¦domingo
Heute¦Today¦Hoy
heute¦today¦hoy
morgen¦tomorrow¦mañana
geschafft¦done¦logrado
verfehlt¦missed¦fallado
verschoben¦moved¦aplazado
heute offen¦open today¦pendiente hoy
noch offen¦still open¦pendiente
geplant¦planned¦planeado
ohne Eintrag¦no entry¦sin registro
kein Plantag¦not a plan day¦día sin plan
nichts geplant¦nothing planned¦nada planeado
~(.+) nicht geschafft¦$1 not done¦$1 no logrado
~(.+) von (\\d+) geschafft¦$1 of $2 done¦$1 de $2 logrados
~von (\\d+) geschafft¦of $1 done¦de $1 logrados
~von (\\d+) geschafft, (\\d+) zusätzlich¦of $1 done, $2 extra¦de $1 logrados, $2 extra
~geschafft, (\\d+) zusätzlich¦done, $1 extra¦logrados, $1 extra
~(\\d+) von (\\d+)¦$1 of $2¦$1 de $2
~(\\d+) zusätzlich¦$1 extra¦$1 extra
~(\\d+) von (\\d+), (\\d+) zusätzlich¦$1 of $2, $3 extra¦$1 de $2, $3 extra
~(\\d+) von (\\d+), (\\d+) zusätzlich geschafft¦$1 of $2, $3 extra done¦$1 de $2, $3 extra logrados
~(\\d+) zusätzlich geschafft¦$1 extra done¦$1 extra logrados
nichts geplant geschafft¦nothing planned¦nada planeado
~(\\d+) verfehlt¦$1 missed¦$1 fallados
~(\\d+) verschoben¦$1 moved¦$1 aplazados
~(.+), (.+): (geschafft|verfehlt|verschoben|heute offen|geplant|ohne Eintrag|kein Plantag)¦$1, $2: $3¦$1, $2: $3
~Guten Morgen, (.+)¦Good morning, $1¦Buenos días, $1
~Hallo, (.+)¦Hello, $1¦Hola, $1
~Guten Abend, (.+)¦Good evening, $1¦Buenas noches, $1
Guten Morgen¦Good morning¦Buenos días
Hallo¦Hello¦Hola
Guten Abend¦Good evening¦Buenas noches
Kalender¦Calendar¦Calendario
Vision Board¦Vision board¦Tablero de visión
To-do¦To-do¦Tareas
To-do und Gewohnheiten¦To-dos and habits¦Tareas y hábitos
Anpassen¦Customize¦Personalizar
Ich: Messungen, Wissen, Pakete, Konto¦Me: measurements, guide, plans, account¦Yo: medidas, guía, planes, cuenta
~Training: (.+) in dieser Woche, heute steht eins an\\.¦Training: $1 this week, one is due today.¦Entreno: $1 esta semana, hoy te toca uno.
~Training: (.+) in dieser Woche\\.¦Training: $1 this week.¦Entreno: $1 esta semana.
~Dir fehlen (heute|an diesem Tag) noch (.+) Gramm Protein\\.¦You still need $2 grams of protein $1.¦Te faltan $2 gramos de proteína $1.
an diesem Tag¦that day¦ese día
Dein Proteinziel ist erreicht.¦You reached your protein goal.¦Lograste tu meta de proteína.
~Bis zum Kalorienziel sind es noch (.+) Kilokalorien\\.¦$1 kcal left to your calorie goal.¦Te quedan $1 kcal para tu meta.
~Du liegst (.+) Kilokalorien über dem Ziel\\.¦You are $1 kcal over your goal.¦Estás $1 kcal por encima de tu meta.
~Zu trinken sind noch (.+) Liter\\.¦$1 liters left to drink.¦Te faltan $1 litros de agua.
Dein Trinkziel ist erreicht.¦You reached your water goal.¦Lograste tu meta de agua.
Weiter im CORE-Plan¦Continue your CORE plan¦Sigue tu plan CORE
~(.+), Woche (\\d+)¦$1, week $2¦$1, semana $2
~([\\d:]+) Min\\.¦$1 min¦$1 min
Wenig Zeit?¦Short on time?¦¿Poco tiempo?
10-Minuten-Routinen¦10-minute routines¦Rutinas de 10 minutos
Gym heute¦Gym today¦Gym hoy
Plan wählen¦Choose a plan¦Elige un plan
Nächste Live-Klasse¦Next live class¦Próxima clase en vivo
~(.+), 17 Uhr¦$1, 5 pm Berlin¦$1, 5 p. m. Berlín
Community¦Community¦Comunidad
~(\\d+) neue Nachrichten¦$1 new messages¦$1 mensajes nuevos
1 neue Nachricht¦1 new message¦1 mensaje nuevo
Alles gelesen¦All read¦Todo leído
Essen¦Food¦Comida
Ideen für heute¦Ideas for today¦Ideas para hoy
Deine Tests¦Your tests¦Tus pruebas
~(\\d+) von 3 gemacht¦$1 of 3 done¦$1 de 3 hechas
Deine Werte¦Your numbers¦Tus datos
~Tagesstand (\\d+) Prozent¦Daily progress $1 percent¦Avance del día $1 por ciento
Tagesstand¦Today¦Tu día
Tag zurück¦Previous day¦Día anterior
Tag vor¦Next day¦Día siguiente
~Heute, (.+)¦Today, $1¦Hoy, $1
~Plan: (.+)¦Plan: $1¦Plan: $1
keine Tage¦no days¦sin días
Alle geplanten Tage geschafft.¦All planned days done.¦Cumpliste todos los días planeados.
Tag antippen zum Abhaken oder Verschieben.¦Tap a day to check it off or move it.¦Toca un día para marcarlo o aplazarlo.
~(.+) verpasst\\. Antippen zum Verschieben\\.¦Missed: $1. Tap to move.¦Te faltó: $1. Toca para aplazar.
Training geschafft¦Workout done¦Entreno hecho
wie davor¦same as before¦igual que antes
~([+−])(.+) Wdh\\.¦$1$2 reps¦$1$2 reps
~(.+) Wdh\\.¦$1 reps¦$1 reps
~Rest wie letztes Mal \\((\\d+)\\)¦Rest same as last time ($1)¦El resto igual que la última vez ($1)
~Alles geschafft wie letztes Mal \\((\\d+)\\)¦All done, same as last time ($1)¦Todo hecho, igual que la última vez ($1)
Zum Training¦Go to workout¦Ir al entreno
~(\\d+) von (\\d+) Übungen heute eingetragen\\.¦$1 of $2 exercises logged today.¦$1 de $2 ejercicios anotados hoy.
~(\\d+) von (\\d+) Übungen am (.+) eingetragen\\.¦$1 of $2 exercises logged on $3.¦$1 de $2 ejercicios anotados el $3.
Haken antippen heißt: gleiche Kilos und Wiederholungen. Übung antippen zum Ändern.¦Tap the check mark for the same weight and reps. Tap the exercise to change it.¦Toca el visto para repetir peso y repeticiones. Toca el ejercicio para cambiarlo.
Melde dich einmal an. Dann stehen hier deine Übungen mit Gewicht und Wiederholungen vom letzten Mal.¦Sign in once. Then your exercises show up here with last time's weight and reps.¦Inicia sesión una vez. Aquí verás tus ejercicios con el peso y las repeticiones de la última vez.
Jetzt anmelden¦Sign in now¦Iniciar sesión
Anmelden¦Sign in¦Iniciar sesión
~Letztes Mal am (.+)¦Last time: $1¦Última vez: $1
Noch nicht trainiert¦Not trained yet¦Aún sin entrenar
~Trainierte Muskeln: (.*)¦Muscles trained: $1¦Músculos trabajados: $1
trainiert¦trained¦entrenado
Tag¦Day¦Día
Tage her¦days ago¦días atrás
Tag her¦day ago¦día atrás
noch nie¦never¦nunca
~(\\d+) Sätze, Ziel ([\\d–x× ]+)¦$1 sets, goal $2¦$1 series, meta $2
~(\\d+) Sätze, Ziel ([\\d–x× ]+), vom (.+)¦$1 sets, goal $2, from $3¦$1 series, meta $2, del $3
~(.+) Sätze, Ziel (.+)¦$1 sets, goal $2¦$1 series, meta $2
kg Hilfe¦kg assist¦kg de ayuda
eintragen¦add¦anotar
~(.+): eingetragen, ändern¦$1: logged, change¦$1: anotado, cambiar
~(.+): geschafft wie letztes Mal¦$1: done, same as last time¦$1: hecho, igual que la última vez
~(.+): eintragen¦$1: add¦$1: anotar
~(.+ziel) geschafft¦$1 reached¦$1 lograda
~(.+ziel) abhaken¦Check off $1¦Marcar $1
1 Glas¦1 glass¦1 vaso
~(.+) Gläser¦$1 glasses¦$1 vasos
Ein halber Liter vor dem Essen: In drei Studien nahmen Erwachsene damit über Wochen mehr ab als ohne.¦Half a liter before meals: in three studies, adults lost more weight over several weeks with it than without.¦Medio litro antes de comer: en tres estudios, los adultos bajaron más de peso en varias semanas que sin hacerlo.
~Gut für den Kopf: Fehlen deinem Körper rund (.+) Liter, lassen Aufmerksamkeit und Koordination nach\\.¦Good for your head: when your body is short of about $1 liters, attention and coordination drop.¦Bueno para la mente: si a tu cuerpo le faltan unos $1 litros, bajan la atención y la coordinación.
Gut für den Kopf: Bei größerem Wassermangel lassen Aufmerksamkeit und Koordination nach.¦Good for your head: with a larger lack of water, attention and coordination drop.¦Bueno para la mente: cuando falta bastante agua, bajan la atención y la coordinación.
Ab 2 Litern am Tag ist belegt: Wasser hilft Körper und Kopf, normal zu funktionieren, und hält deine Temperatur im Lot.¦From 2 liters a day it is proven: water helps body and mind work normally and keeps your temperature in balance.¦Desde 2 litros al día está comprobado: el agua ayuda al cuerpo y a la mente a funcionar bien y regula tu temperatura.
2 Liter, Tagesziel geschafft. Ab hier ist belegt, dass Wasser Körper, Kopf und Temperatur im Lot hält.¦2 liters, daily goal reached. From here it is proven that water keeps body, mind and temperature in balance.¦2 litros, meta del día lograda. Desde aquí está comprobado que el agua mantiene en equilibrio cuerpo, mente y temperatura.
Tagesziel geschafft, dein Körper ist gut versorgt. Mehr musst du heute nicht trinken.¦Daily goal reached, your body is well supplied. You don't need to drink more today.¦Meta del día lograda, tu cuerpo está bien hidratado. Hoy no necesitas tomar más.
Jetzt nichts mehr nachholen, das kostet nur Schlaf. Morgen einfach früher anfangen.¦Don't catch up now, it only costs you sleep. Just start earlier tomorrow.¦No lo recuperes ahora, solo te quita sueño. Mañana empieza más temprano.
Guter Start: ein Glas direkt nach dem Aufstehen.¦Good start: one glass right after getting up.¦Buen comienzo: un vaso apenas te levantes.
~Für einen lockeren Rhythmus bis 21 Uhr fehlen gerade (.+)\\. Trink jetzt eins, den Rest verteilst du\\.¦For an easy pace until 9 pm you are $1 behind. Drink one now and spread out the rest.¦Para un ritmo tranquilo hasta las 9 p. m. te faltan $1. Tómate uno ahora y reparte el resto.
Du liegst gut im Rhythmus.¦You are right on pace.¦Vas a buen ritmo.
~Ziel ([\\d.,]+) Liter¦Goal $1 liters¦Meta $1 litros
~Wasserstand (\\d+) Prozent¦Water level $1 percent¦Nivel de agua $1 por ciento
~Getrunken: (.+) Liter, Wert eingeben¦Drunk: $1 liters, enter value¦Tomaste: $1 litros, escribir valor
~von (.+) Litern¦of $1 liters¦de $1 litros
~Nächste Stufe bei (.+) Liter, noch (.+)\\.¦Next step at $1 liters, $2 to go.¦Siguiente nivel a los $1 litros, faltan $2.
~Erste Stufe bei (.+) Liter, noch (.+)\\.¦First step at $1 liters, $2 to go.¦Primer nivel a los $1 litros, faltan $2.
Glas¦Glass¦Vaso
Dose¦Can¦Lata
Flasche¦Bottle¦Botella
Warum?¦Why?¦¿Por qué?
belegt¦the facts¦con evidencia
~Ziel ([\\d.,]+) kcal¦Goal $1 kcal¦Meta $1 kcal
kcal gegessen¦kcal eaten¦kcal consumidas
Verbrauch¦Burn¦Gasto
Defizit bisher¦Deficit so far¦Déficit hasta ahora
Überschuss¦Surplus¦Superávit
~Verbrannt: (.+)¦Burned: $1¦Quemadas: $1
Kalorienziel eingehalten¦Calorie goal met¦Meta de calorías cumplida
in Gramm¦in grams¦en gramos
~von ([\\d.,]+) g¦of $1 g¦de $1 g
~Gewicht (.+), Körperfett (.+)¦Weight $1, body fat $2¦Peso $1, grasa $2
~Gemessen am (.+)¦Measured $1¦Medido el $1
Noch keine Messung¦No measurement yet¦Sin medición
% Körperfett¦% body fat¦% grasa corporal
~Start ([\\d.,]+) %¦Start $1%¦Inicio $1 %
~Ziel ([\\d.,]+) %¦Goal $1%¦Meta $1 %
Messung eintragen¦Add measurement¦Anotar medición
~Ziel ([\\d.,]+) ?(.*) pro Woche¦Goal $1 $2 per week¦Meta $1 $2 por semana
~Ziel ([\\d.,]+) ?(.*)¦Goal $1 $2¦Meta $1 $2
~(.+): ([\\d.,]+) ?(.*), Wert eingeben¦$1: $2 $3, enter value¦$1: $2 $3, escribir valor
~(.+): Ziel geschafft¦$1: goal reached¦$1: meta lograda
Gehört zu einem Paket, das du noch nicht gebucht hast.¦Part of a plan you don't have yet.¦Hace parte de un plan que aún no tienes.
Dein Start mit Cami¦Your start with Cami¦Tu inicio con Cami
Finde, was zu dir passt¦Find what suits you¦Encuentra lo que va contigo
Zuerst schaut Cami drauf¦Cami takes a look first¦Primero lo revisa Cami
CORE-Plan¦CORE plan¦Plan CORE
Dein Training öffnet sich, sobald sie es freigibt¦Your training opens once she approves it¦Tu entreno se abre cuando ella lo apruebe
Pakete ansehen¦See plans¦Ver planes
~(.+) bis (.+)¦$1 to $2¦$1 a $2
Alle Ziele¦All goals¦Todas las metas
~(.+): (\\d+) von (\\d+) Zielen geschafft¦$1: $2 of $3 goals done¦$1: $2 de $3 metas logradas
Woche¦Week¦Semana
Monat¦Month¦Mes
Zurück¦Back¦Atrás
Weiter¦Next¦Siguiente
Alle Ziele eingehalten¦All goals met¦Todas las metas cumplidas
Schalte unter „Anpassen“ Ziele ein, dann erscheinen sie hier.¦Turn on goals under “Customize” and they will show up here.¦Activa metas en “Personalizar” y aparecerán aquí.
Rückblick¦Review¦Resumen
diese Woche¦this week¦esta semana
Bilanz je Ziel¦Result per goal¦Balance por meta
~verschoben auf (.+), (.+)¦moved to $1, $2¦aplazado al $1, $2
~(.+) geschafft¦$1 done¦$1 logrado
~(.+) verschieben¦Move $1¦Aplazar $1
Verschieben auf¦Move to¦Aplazar a
In den nächsten Tagen ist kein freier Tag.¦No free day in the next days.¦No hay un día libre en los próximos días.
Fertig¦Done¦Listo
Sobald du ein paar Tage abgehakt hast, steht hier, was gut läuft und wo es hängt.¦Once you have checked off a few days, you will see here what goes well and what doesn't.¦Cuando marques unos días, aquí verás qué va bien y qué cuesta más.
~läuft am besten: (\\d+) von (\\d+) geschafft\\.¦is going best: $1 of $2 done.¦va mejor: $1 de $2 logrados.
~hängt am meisten: (\\d+) von (\\d+) verfehlt\\.¦needs the most attention: $1 of $2 missed.¦es lo que más cuesta: $1 de $2 fallados.
Am¦On¦El
~geht am meisten schief \\((\\d+) Mal\\)\\. Vielleicht passt ein anderer Tag besser\\.¦the most goes wrong ($1 times). Maybe another day fits better.¦es cuando más falla ($1 veces). Quizás otro día te quede mejor.
~Training vom (.+) ist noch offen\\.¦The workout from $1 is still open.¦El entreno del $1 sigue pendiente.
Nachholen planen¦Plan a catch-up¦Reprogramar
Ich¦Me¦Yo
Gesundheit¦Health¦Salud
Fit¦Fit¦Salud
Liebe¦Love¦Amor
Familie¦Family¦Familia
Freunde¦Friends¦Amigos
Arbeit¦Work¦Trabajo
Geld¦Money¦Dinero
Spaß¦Fun¦Diversión
~(.+) weniger¦$1 less¦$1 menos
~(.+) mehr¦$1 more¦$1 más
~(\\d+) von (\\d+) Schritten¦$1 of $2 steps¦$1 de $2 pasos
~von (\\d+) Schritten¦of $1 steps¦de $1 pasos
~von (\\d+) (.+)¦of $1 $2¦de $1 $2
~von (\\d+)¦of $1¦de $1
Ziel erreicht.¦Goal reached.¦Meta lograda.
Geht am 1. Januar los.¦Starts on January 1.¦Empieza el 1 de enero.
Du bist im Plan.¦You are on track.¦Vas al día.
~(\\d+) hinter dem Plan\\.¦$1 behind schedule.¦$1 por debajo del plan.
+ 1 eintragen¦+ 1¦+ 1
~Prozentpunkte bis (.+) %¦percentage points to $1%¦puntos para llegar a $1 %
~von (\\d+) in den letzten (\\d+) Tagen¦of $1 in the last $2 days¦de $1 en los últimos $2 días
noch nicht gemeldet¦not in touch yet¦aún sin contacto
heute gemeldet¦in touch today¦contacto hoy
gestern gemeldet¦in touch yesterday¦contacto ayer
~vor (\\d+) Tagen gemeldet¦in touch $1 days ago¦contacto hace $1 días
Gemeldet¦In touch¦Contacté
Bearbeiten¦Edit¦Editar
Lebensrad¦Wheel of life¦Rueda de la vida
Wie zufrieden bist du gerade, von 0 bis 10? Einmal im Monat reicht.¦How happy are you right now, from 0 to 10? Once a month is enough.¦¿Qué tan satisfecha o satisfecho estás hoy, de 0 a 10? Basta una vez al mes.
~Mein (\\d+)¦My $1¦Mi $1
Morgen geht es los¦It starts tomorrow¦Empieza mañana
~Startet in (\\d+) Tagen¦Starts in $1 days¦Empieza en $1 días
~Tag (\\d+) von (\\d+)¦Day $1 of $2¦Día $1 de $2
Was nimmst du dir noch vor?¦What else do you want to achieve?¦¿Qué más te propones?
Jahresziel anlegen¦Add yearly goal¦Crear meta del año
überfällig,¦overdue,¦vencida,
~überfällig, (.+)¦overdue, $1¦vencida, $1
Aufgaben¦Tasks¦Tareas
~(\\d+) offen¦$1 open¦$1 pendientes
Neue Aufgabe¦New task¦Nueva tarea
Aufgabe hinzufügen¦Add task¦Agregar tarea
Fällig am¦Due on¦Para el
Nichts offen.¦Nothing open.¦Nada pendiente.
Zuletzt erledigt¦Recently done¦Hechas hace poco
Erledigte entfernen¦Remove completed¦Quitar las hechas
Supplements heute¦Supplements today¦Suplementos de hoy
Trag ein, was du täglich nimmst. Dann hakst du es hier mit einem Tipp ab.¦Add what you take every day. Then check it off here with one tap.¦Anota lo que tomas a diario. Después lo marcas aquí con un toque.
Liste bearbeiten¦Edit list¦Editar lista
Supplements eintragen¦Add supplements¦Agregar suplementos
Gewohnheiten¦Habits¦Hábitos
~(\\d+) in Folge¦$1 in a row¦$1 seguidos
Beim letzten Mal ausgelassen, die Serie zählt weiter, wenn du heute wieder dabei bist.¦You skipped last time. The streak continues if you are back today.¦La última vez te lo saltaste. La racha sigue si hoy vuelves.
Was willst du dir angewöhnen? Such dir eine kleine Sache aus und hak sie täglich ab.¦What habit do you want to build? Pick something small and check it off daily.¦¿Qué hábito quieres crear? Elige algo pequeño y márcalo cada día.
Gewohnheit anlegen¦Add habit¦Crear hábito
Eigene Kachel anlegen¦Add your own tile¦Crear tarjeta propia
Werte von diesem Tag leeren¦Clear this day's values¦Borrar los datos de este día
Wochentage¦Weekdays¦Días de la semana
Speichern¦Save¦Guardar
Abbrechen¦Cancel¦Cancelar
Löschen¦Delete¦Eliminar
Schließen¦Close¦Cerrar
Anlegen¦Create¦Crear
Bitte nur Zahlen ab 0 eintragen.¦Please enter only numbers from 0 up.¦Escribe solo números desde 0.
~Verbunden mit (.+)\\. Handy und PC zeigen denselben Stand\\.¦Connected as $1. Phone and computer show the same data.¦Conectado con $1. Celular y computador muestran lo mismo.
Angemeldet, aber das Speichern im Konto klappt gerade nicht. Deine Daten liegen in diesem Browser.¦Signed in, but saving to your account isn't working right now. Your data is kept in this browser.¦Sesión iniciada, pero ahora no se puede guardar en tu cuenta. Tus datos están en este navegador.
Verbindung wird aufgebaut.¦Connecting.¦Conectando.
Nicht angemeldet, deine Daten liegen nur in diesem Browser. Melde dich an, dann gleichen sich Handy und PC ab.¦Not signed in, your data is only in this browser. Sign in to sync phone and computer.¦Sin sesión, tus datos están solo en este navegador. Inicia sesión para sincronizar celular y computador.
~(.+) nach oben¦Move $1 up¦Subir $1
Name¦Name¦Nombre
Farbwelt¦Color theme¦Colores
Camila (Creme und Terrakotta)¦Camila (cream and terracotta)¦Camila (crema y terracota)
Glut (Orange)¦Ember (orange)¦Brasa (naranja)
Hologramm (Blau)¦Hologram (blue)¦Holograma (azul)
Moos¦Moss¦Musgo
Aubergine¦Aubergine¦Berenjena
Ziele und Tage im Kalender¦Goals and days in the calendar¦Metas y días del calendario
Kacheln im Reiter Fitness¦Tiles on Today¦Tarjetas de Hoy
Zielwerte¦Target values¦Valores meta
Kalorien (kcal)¦Calories (kcal)¦Calorías (kcal)
Protein (g)¦Protein (g)¦Proteína (g)
Fett (g)¦Fat (g)¦Grasa (g)
Kohlenhydrate (g)¦Carbs (g)¦Carbohidratos (g)
~(.+) pro Woche \\((.+)\\)¦$1 per week ($2)¦$1 por semana ($2)
~(.+) pro Woche¦$1 per week¦$1 por semana
~(.+) \\(([hl]|km)\\)¦$1 ($2)¦$1 ($2)
Brustpresse flach¦Flat chest press¦Press de pecho plano
Trinkziel aus Gewicht und Training berechnen¦Calculate water goal from weight and training¦Calcular la meta de agua según peso y entreno
Grundumsatz (kcal)¦Basal rate (kcal)¦Metabolismo basal (kcal)
Körperfett Start (%)¦Body fat start (%)¦Grasa corporal inicial (%)
Körperfett Ziel (%)¦Body fat goal (%)¦Grasa corporal meta (%)
Jahr im Vision Board¦Vision board year¦Año del tablero
Apple Health und Yazio¦Apple Health and Yazio¦Apple Health y Yazio
Essen, Wasser, Schritte, Schlaf, Laufen und Gewicht kommen direkt aus Apple Health.¦Food, water, steps, sleep, running and weight come straight from Apple Health.¦Comida, agua, pasos, sueño, carrera y peso llegan directo de Apple Health.
Holt Essen, Wasser, Schritte und Gewicht per Kurzbefehl vom iPhone.¦Gets food, water, steps and weight from the iPhone with a shortcut.¦Trae comida, agua, pasos y peso del iPhone con un atajo.
Apple Health verbinden¦Connect Apple Health¦Conectar Apple Health
Erinnerungen und Widget¦Reminders and widget¦Recordatorios y widget
Health-Werte löschen¦Delete Health values¦Borrar datos de Health
Konto und Sicherung¦Account and backup¦Cuenta y copia
Sicherungstext¦Backup text¦Texto de la copia
Sicherung kopieren¦Copy backup¦Copiar la copia
Eingefügten Text laden¦Load pasted text¦Cargar texto pegado
Zielwerte müssen größer als 0 sein.¦Target values must be greater than 0.¦Los valores meta deben ser mayores que 0.
Das Körperfett-Ziel muss unter dem Startwert liegen.¦The body fat goal must be below the start value.¦La meta de grasa debe ser menor que el valor inicial.
Bitte das Jahr prüfen.¦Please check the year.¦Revisa el año.
Ziel¦Goal¦Meta
Notiz (optional)¦Note (optional)¦Nota (opcional)
Anzahl im Jahr¦Number per year¦Cantidad al año
Einheit¦Unit¦Unidad
z. B. Bücher¦e.g. books¦p. ej. libros
Bild¦Picture¦Imagen
Punkte¦Dots¦Puntos
Bücherregal¦Bookshelf¦Biblioteca
Schritte, einer pro Zeile¦Steps, one per line¦Pasos, uno por línea
Namen, einer pro Zeile¦Names, one per line¦Nombres, uno por línea
Spätestens alle … Tage¦At least every … days¦Mínimo cada … días
Der Stand kommt aus deinen Messungen. Start und Ziel änderst du unter „Anpassen“.¦Your progress comes from your measurements. Change start and goal under “Customize”.¦El avance sale de tus mediciones. Cambia inicio y meta en “Personalizar”.
Neues Jahresziel¦New yearly goal¦Nueva meta del año
Ziel bearbeiten¦Edit goal¦Editar meta
Gib dem Ziel einen Namen.¦Give the goal a name.¦Ponle un nombre a la meta.
Die Anzahl muss zwischen 1 und 1.000 liegen.¦The number must be between 1 and 1,000.¦La cantidad debe estar entre 1 y 1.000.
Trag mindestens einen Schritt ein.¦Enter at least one step.¦Escribe al menos un paso.
Trag mindestens einen Namen und die Tage ein.¦Enter at least one name and the days.¦Escribe al menos un nombre y los días.
Was willst du eintragen?¦What do you want to add?¦¿Qué quieres anotar?
Körpermessung¦Body measurement¦Medición corporal
Aufgabe¦Task¦Tarea
Gewohnheit¦Habit¦Hábito
Jahresziel¦Yearly goal¦Meta del año
~(Heute|.+, .+)\\. Letztes Mal am (.+): (.+) kg, (.+) Wdh\\., (.+) Sätze\\.¦$1. Last time on $2: $3 kg, $4 reps, $5 sets.¦$1. Última vez el $2: $3 kg, $4 reps, $5 series.
~(Heute|.+, .+)\\. Dein erster Eintrag\\.¦$1. Your first entry.¦$1. Tu primer registro.
Hilfe (kg)¦Assist (kg)¦Ayuda (kg)
Gewicht (kg)¦Weight (kg)¦Peso (kg)
Wdh.¦Reps¦Reps
Sätze¦Sets¦Series
Verlauf¦History¦Historial
~(.+) kg, (.+) Wdh\\., (.+) Sätze¦$1 kg, $2 reps, $3 sets¦$1 kg, $2 reps, $3 series
Bitte das Gewicht prüfen. Ohne Zusatzgewicht trägst du 0 ein.¦Please check the weight. Enter 0 for no extra weight.¦Revisa el peso. Sin peso adicional escribe 0.
Bitte Wiederholungen und Sätze prüfen.¦Please check reps and sets.¦Revisa repeticiones y series.
Eintrag löschen¦Delete entry¦Eliminar registro
Tag leeren?¦Clear this day?¦¿Borrar el día?
~Entfernt für (heute|den .+) alle Werte zu Essen, Wasser, Schlaf, Schritten, Cardio, Supplements, dazu Haken und Körpermessung\\. Deine Übungen bleiben\\.¦Removes all food, water, sleep, step, cardio and supplement values for $1, plus check marks and body measurement. Your exercises stay.¦Borra para $1 los datos de comida, agua, sueño, pasos, cardio y suplementos, además de los vistos y la medición. Tus ejercicios se quedan.
~den (.+)¦$1¦el $1
Leeren¦Clear¦Borrar
Direkt verbinden geht mit dieser Installation nicht.¦A direct connection isn't possible with this installation.¦Con esta instalación no se puede conectar directamente.
Sideloadly nimmt der App beim Installieren das Recht für Apple Health weg, deshalb gibt es hier keinen Schalter dafür.¦Sideloadly removes the app's Apple Health permission during installation, so there is no switch for it here.¦Sideloadly le quita a la app el permiso de Apple Health al instalarla, por eso aquí no hay un interruptor.
So geht es direkt:¦How to connect directly:¦Así se conecta directo:
Installier die App einmal mit Xcode an deinem Mac, kostenlos mit deiner Apple-ID. Dann fragt sie beim Start nach Apple Health, und der Kurzbefehl ist überflüssig.¦Install the app once with Xcode on your Mac, free with your Apple ID. It will then ask for Apple Health at launch and you no longer need the shortcut.¦Instala la app una vez con Xcode en tu Mac, gratis con tu Apple ID. Al abrirla te pedirá permiso para Apple Health y ya no necesitas el atajo.
Bis dahin:¦Until then:¦Mientras tanto:
Der Kurzbefehl bringt dieselben Werte in die App. So richtest du ihn ein:¦The shortcut brings the same values into the app. Here is how to set it up:¦El atajo trae los mismos datos a la app. Así lo configuras:
Einmal einrichten, danach reicht ein Tipp.¦Set it up once, then one tap is enough.¦Configúralo una vez, después basta un toque.
~Einmal einrichten, danach reicht ein Tipp\\. Zuletzt übernommen: (.+) Uhr\\.¦Set it up once, then one tap is enough. Last import: $1.¦Configúralo una vez, después basta un toque. Última importación: $1.
1. Yazio freigeben¦1. Allow Yazio¦1. Autorizar Yazio
In Yazio Apple Health verbinden und alle Rechte einschalten.¦In Yazio, connect Apple Health and turn on all permissions.¦En Yazio, conecta Apple Health y activa todos los permisos.
2. Kurzbefehl beschreiben¦2. Describe the shortcut¦2. Describir el atajo
App „Kurzbefehle“, oben auf Plus. Füg diese Beschreibung in das Textfeld ein. Das geht ab iOS 27 mit Apple Intelligence.¦Open the Shortcuts app and tap plus at the top. Paste this description into the text field. This works from iOS 27 with Apple Intelligence.¦Abre la app Atajos y toca el más arriba. Pega esta descripción en el campo de texto. Funciona desde iOS 27 con Apple Intelligence.
Beschreibung¦Description¦Descripción
Beschreibung kopieren¦Copy description¦Copiar descripción
3. Starten¦3. Run it¦3. Ejecutar
Tipp auf Play und erlaub alle Health-Rechte. Das Dashboard öffnet sich und zeigt, welche Tage und Werte angekommen sind.¦Tap play and allow all Health permissions. The dashboard opens and shows which days and values arrived.¦Toca reproducir y autoriza todos los permisos de Health. Se abre el panel y muestra qué días y datos llegaron.
4. Doppelte Werte vermeiden¦4. Avoid double counting¦4. Evitar datos dobles
iPhone und Apple Watch zählen beide Schritte und Kalorien, der Kurzbefehl würde sie addieren. Öffne „Bearbeiten“ und prüf bei den Suchen „Schritte“ und „Aktivitätsenergie“, ob der Filter „Quelle ist“ mit deiner Apple Watch gesetzt ist. Wenn nicht: „Filter hinzufügen“, „Quelle“, deine Apple Watch wählen.¦iPhone and Apple Watch both count steps and calories, and the shortcut would add them up. Open “Edit” and check in the searches “Steps” and “Active Energy” that the filter “Source is” is set to your Apple Watch. If not: “Add Filter”, “Source”, choose your Apple Watch.¦El iPhone y el Apple Watch cuentan pasos y calorías, y el atajo los sumaría. Abre “Editar” y revisa en las búsquedas “Pasos” y “Energía activa” que el filtro “Fuente es” tenga tu Apple Watch. Si no: “Agregar filtro”, “Fuente”, elige tu Apple Watch.
5. Von allein auslösen¦5. Run automatically¦5. Ejecutar solo
Beschreib danach als Änderung: „Führe diesen Kurzbefehl automatisch und ohne Nachfrage aus, wenn ich die App Yazio schließe.“¦Then describe this change: “Run this shortcut automatically and without asking when I close the Yazio app.”¦Después describe este cambio: “Ejecuta este atajo automáticamente y sin preguntar cuando cierre la app Yazio.”
Gut zu wissen¦Good to know¦Bueno saberlo
Korrigierte Werte der letzten 7 Tage ersetzen beim nächsten Start die alten. Werte ohne Inhalt überschreiben nie etwas. Die Werte gehen nur an dein Dashboard, nicht an einen anderen Dienst.¦Corrected values from the last 7 days replace the old ones on the next run. Empty values never overwrite anything. The values go only to your dashboard, not to any other service.¦Los datos corregidos de los últimos 7 días reemplazan a los anteriores en la próxima ejecución. Los vacíos nunca borran nada. Los datos van solo a tu panel, a ningún otro servicio.
Gilt für heute und die letzten 6 Tage. Dein Training, deine Haken und deine Ziele bleiben. Beim nächsten Start holt der Kurzbefehl die Werte neu.¦Applies to today and the last 6 days. Your workouts, check marks and goals stay. The shortcut gets the values again on its next run.¦Aplica para hoy y los últimos 6 días. Tu entreno, tus vistos y tus metas se quedan. El atajo vuelve a traer los datos en la próxima ejecución.
Nur Schritte und Verbrannt¦Only steps and burned¦Solo pasos y quemadas
Schritte, Verbrannt und Essen¦Steps, burned and food¦Pasos, quemadas y comida
Kopiert¦Copied¦Copiado
Kopiert.¦Copied.¦Copiado.
Bitte markierten Text von Hand kopieren¦Please copy the selected text by hand¦Copia a mano el texto marcado
Bitte den markierten Text von Hand kopieren.¦Please copy the selected text by hand.¦Copia a mano el texto marcado.
Was Trinken wirklich bringt¦What drinking water really does¦Lo que de verdad logra tomar agua
~Dein Ziel: (.+) Liter¦Your goal: $1 liters¦Tu meta: $1 litros
~Bei (.+) kg brauchst du etwa (.+) Liter Wasser am Tag\\. Gut ein Drittel steckt schon im Essen, übers Trinken bleiben rund (.+) Liter\\. Ich rechne mindestens 2 Liter und heute (.+) Liter fürs Training dazu\\. Deine Größe spielt dabei keine eigene Rolle\\.¦At $1 kg you need about $2 liters of water a day. A good third is already in your food, which leaves about $3 liters to drink. I use at least 2 liters and add $4 liters for today's training. Your height doesn't matter here.¦Con $1 kg necesitas unos $2 litros de agua al día. Más de un tercio ya está en la comida, así que te quedan unos $3 litros por tomar. Calculo mínimo 2 litros y hoy sumo $4 litros por el entreno. Tu estatura no cambia el resultado.
~Bei (.+) kg brauchst du etwa (.+) Liter Wasser am Tag\\. Gut ein Drittel steckt schon im Essen, übers Trinken bleiben rund (.+) Liter\\. Ich rechne mindestens 2 Liter und an Trainingstagen einen halben Liter mehr\\. Deine Größe spielt dabei keine eigene Rolle\\.¦At $1 kg you need about $2 liters of water a day. A good third is already in your food, which leaves about $3 liters to drink. I use at least 2 liters and half a liter more on training days. Your height doesn't matter here.¦Con $1 kg necesitas unos $2 litros de agua al día. Más de un tercio ya está en la comida, así que te quedan unos $3 litros por tomar. Calculo mínimo 2 litros y medio litro más los días de entreno. Tu estatura no cambia el resultado.
Das ist dein selbst gewählter Wert.¦This is the value you chose.¦Este es el valor que tú elegiste.
Trag dein Gewicht ein, dann rechne ich dein Ziel passend aus.¦Enter your weight and I'll calculate your goal.¦Anota tu peso y calculo tu meta.
Gut belegt¦Well proven¦Bien comprobado
Ab 2 Litern am Tag trägt Wasser dazu bei, dass Körper, Kopf und Temperatur normal arbeiten (EFSA).¦From 2 liters a day, water helps body, mind and temperature work normally (EFSA).¦Desde 2 litros al día, el agua ayuda a que cuerpo, mente y temperatura funcionen bien (EFSA).
Fehlen etwa 2 % Körpergewicht an Wasser, leiden Aufmerksamkeit und Koordination (Auswertung von 33 Studien).¦When you lack water worth about 2% of your body weight, attention and coordination suffer (review of 33 studies).¦Si te falta agua equivalente a un 2 % de tu peso, bajan la atención y la coordinación (análisis de 33 estudios).
Ein halber Liter vor den Mahlzeiten hat in drei Studien beim Abnehmen geholfen.¦Half a liter before meals helped with weight loss in three studies.¦Medio litro antes de las comidas ayudó a bajar de peso en tres estudios.
Wer schon Nierensteine hatte, bekommt mit viel Trinken seltener neue.¦People who have had kidney stones get new ones less often when they drink a lot.¦Quien ya tuvo cálculos renales vuelve a tenerlos con menos frecuencia si toma bastante agua.
Nicht gut belegt¦Not well proven¦Sin buena evidencia
Dass Wasser „entgiftet“ oder schöne Haut macht, dafür fehlen gute Studien. Deshalb steht es hier nicht als Ansporn.¦There are no good studies showing that water “detoxes” or gives you beautiful skin. That's why it isn't used as motivation here.¦No hay buenos estudios de que el agua “desintoxique” o embellezca la piel. Por eso aquí no aparece como motivación.
Kaffee und Tee zählen mit. Trink über den Tag verteilt und nie mehrere Liter in kurzer Zeit. Mit einer Herz- oder Nierenerkrankung klärst du die Menge mit deinem Arzt.¦Coffee and tea count too. Spread your drinking over the day and never drink several liters in a short time. If you have a heart or kidney condition, check the amount with your doctor.¦El café y el té también cuentan. Toma a lo largo del día y nunca varios litros en poco tiempo. Si tienes una enfermedad del corazón o de los riñones, define la cantidad con tu médico.
Aktiv verbrannt¦Active calories burned¦Calorías activas quemadas
Gegessen¦Eaten¦Consumidas
~Wert für (.+) \\((.+)\\)¦Value for $1 ($2)¦Valor para $1 ($2)
~Wert für (.+)¦Value for $1¦Valor para $1
Essen eintragen¦Add food¦Anotar comida
~Wird zu (.+) dazugezählt\\. Tageswerte überschreibst du, indem du sie antippst\\.¦Will be added to $1. To overwrite a daily value, tap it.¦Se suma a $1. Para cambiar un valor del día, tócalo.
Trag mindestens einen Wert ein.¦Enter at least one value.¦Escribe al menos un valor.
Dazuzählen¦Add¦Sumar
~Messung für (.+)¦Measurement for $1¦Medición del $1
Körperfett (%)¦Body fat (%)¦Grasa corporal (%)
Bitte beide Werte prüfen.¦Please check both values.¦Revisa los dos valores.
Eigene Kachel¦Your own tile¦Tarjeta propia
z. B. Lesen¦e.g. reading¦p. ej. leer
z. B. Seiten¦e.g. pages¦p. ej. páginas
Schritt pro Tipp¦Step per tap¦Aumento por toque
Zeitraum¦Period¦Período
pro Tag¦per day¦por día
pro Woche¦per week¦por semana
Gib der Kachel einen Namen.¦Give the tile a name.¦Ponle un nombre a la tarjeta.
Ziel und Schritt müssen größer als 0 sein.¦Goal and step must be greater than 0.¦Meta y aumento deben ser mayores que 0.
Neue Gewohnheit¦New habit¦Nuevo hábito
Was willst du dir angewöhnen?¦What habit do you want to build?¦¿Qué hábito quieres crear?
z. B. 10 Seiten lesen¦e.g. read 10 pages¦p. ej. leer 10 páginas
Wann genau? (hilft beim Dranbleiben)¦When exactly? (helps you stick with it)¦¿Cuándo exactamente? (ayuda a mantenerlo)
z. B. Nach dem Zähneputzen¦e.g. after brushing my teeth¦p. ej. después de cepillarme
An welchen Tagen?¦On which days?¦¿Qué días?
Gib der Gewohnheit einen Namen.¦Give the habit a name.¦Ponle un nombre al hábito.
Wähl mindestens einen Tag.¦Choose at least one day.¦Elige al menos un día.
Eins pro Zeile¦One per line¦Uno por línea
Was für ein Ziel ist es?¦What kind of goal is it?¦¿Qué tipo de meta es?
Etwas zählen, z. B. Bücher¦Count something, e.g. books¦Contar algo, p. ej. libros
In Schritten erreichen¦Reach it in steps¦Lograrla por pasos
Kontakt zu Leuten halten¦Stay in touch with people¦Mantener contacto con personas
Körperfett senken¦Lower body fat¦Bajar la grasa corporal
Der Text ist keine gültige Sicherung.¦This text is not a valid backup.¦El texto no es una copia válida.
~(\\d+) von (\\d+) Werten angekommen¦$1 of $2 values arrived¦Llegaron $1 de $2 datos
Keine Werte angekommen¦No values arrived¦No llegaron datos
~Für (.+)¦For $1¦Para $1
Meist ist das iPhone gerade gesperrt gewesen oder der Kurzbefehl darf Health noch nicht lesen. Deine bisherigen Werte sind unverändert.¦Usually the iPhone was locked or the shortcut isn't allowed to read Health yet. Your existing values are unchanged.¦Casi siempre el iPhone estaba bloqueado o el atajo aún no puede leer Health. Tus datos anteriores no cambiaron.
~Leer angekommen: (.+)\\. Dafür steht in Apple Health nichts, oder der Kurzbefehl darf es nicht lesen\\.¦Arrived empty: $1. Apple Health has nothing for it, or the shortcut isn't allowed to read it.¦Llegó vacío: $1. Apple Health no tiene esos datos o el atajo no puede leerlos.
~Nicht zuzuordnen: (.+)\\. Tage und Werte passen nicht zusammen, schick bitte einen Screenshot von „Was genau ankam“\\.¦Could not match: $1. Days and values don't fit together, please send a screenshot of “What exactly arrived”.¦No se pudo asignar: $1. Días y datos no coinciden, envía una captura de “Qué llegó exactamente”.
Du bist in diesem Browser nicht angemeldet, die Werte bleiben deshalb nur hier.¦You are not signed in on this browser, so the values stay here only.¦No has iniciado sesión en este navegador, así que los datos se quedan solo aquí.
und den Kurzbefehl danach noch mal starten.¦and then run the shortcut again.¦y después ejecuta el atajo otra vez.
Was genau ankam¦What exactly arrived¦Qué llegó exactamente
Brust¦Chest¦Pecho
Schulter¦Shoulder¦Hombro
Trizeps¦Triceps¦Tríceps
Bizeps¦Biceps¦Bíceps
Rücken¦Back¦Espalda
Nacken¦Neck¦Cuello
Oberschenkel vorn¦Front thighs¦Cuádriceps
Oberschenkel hinten¦Hamstrings¦Isquiotibiales
Gesäß¦Glutes¦Glúteos
Waden¦Calves¦Pantorrillas
Bauch¦Abs¦Abdomen
`);
})();
