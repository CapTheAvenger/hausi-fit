/* Google-Anmeldung der iPhone-App über den normalen Browser.
   Google sperrt seine Anmeldung in eingebetteten Seiten. Deshalb: App erzeugt ein Schlüsselpaar und öffnet koppeln.html im Browser,
   dort meldet man sich bei Google an, und die Antwort kommt verschlüsselt über hausifit:// zurück. Lesen kann sie nur die App, die gefragt hat. */
import nacl from 'tweetnacl';
const zu=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),auf=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const M='koppel',A='koppelAntwort',lies=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}};
window.KOPPEL={
 // App: Frage stellen, liefert die Adresse für den Browser
 frage(){const k=nacl.box.keyPair(),s=zu(nacl.randomBytes(12));localStorage.setItem(M,JSON.stringify({sk:zu(k.secretKey),s,ts:Date.now()}));localStorage.removeItem(A);return'https://captheavenger.github.io/hausi-fit/koppeln.html#k='+zu(k.publicKey)+'&s='+s+'&v=2&l='+(window.SPRACHE||'en')},
 // Browser: Antwort verschlüsseln
 packen(k,s,x){const e=nacl.box.keyPair(),n=nacl.randomBytes(24);return['KOPPEL',s,zu(e.publicKey),zu(n),zu(nacl.box(new TextEncoder().encode(JSON.stringify(x)),n,auf(k),e.secretKey))].join('.')},
 // App: Antwort öffnen. Gilt einmal, zehn Minuten lang und nur zur eigenen Frage.
 lesen(t){const f=lies(M);if(!f||Date.now()-f.ts>6e5)return null;const[w,s,p,n,c]=String(t).split('.');if(w!='KOPPEL'||s!=f.s)return null;try{const o=nacl.box.open(auf(c),auf(n),auf(p),auf(f.sk));if(!o)return null;localStorage.removeItem(M);return JSON.parse(new TextDecoder().decode(o))}catch{return null}},
 // Bezahlte Inhalte öffnen: Code -> Schlüssel
 inhalt(code,b){try{const r=auf(b),o=nacl.secretbox.open(r.subarray(24),r.subarray(0,24),nacl.hash(new TextEncoder().encode('camifit:'+code)).subarray(0,32));return o&&JSON.parse(new TextDecoder().decode(o))}catch{return null}},
 ablegen(t){localStorage.setItem(A,JSON.stringify(t))},
 async holen(){for(let i=0;i<25;i++){const t=lies(A);if(t){localStorage.removeItem(A);return t}await new Promise(r=>setTimeout(r,200))}return null}
};
