import os
import re,json
s=open('/home/claude/hausi-fit/index.html',encoding='utf8').read()
l=[x for x in s.split('\n') if re.match(r'\s*const DATA\s*=',x)][0]; d=json.loads(l[l.index('=')+1:].strip().rstrip(';'))
T=lambda k:re.search(r'\b'+k+r':"([^"]*)"',s).group(1)
spl={x['id']:[[T(q['nameKey']),[[z['exercise'],z['set'],z['rep']] for z in q['slots']]] for q in x['days']] for x in d['splits']}
exn={k:v['name'] for k,v in d['exercises'].items()}
ct=json.loads([x for x in s.split('\n') if x.startswith('const CT = ')][0][11:].strip().rstrip(';'))
T3=lambda k:re.findall(r'\b'+k+r':"([^"]*)"',s)[:3]   # Reihenfolge in I18N: de, en, es
EXU='\n'.join(sorted({'¦'.join([n,ct[n]['en'],ct[n]['es']]) for n in exn.values() if n in ct}|{'¦'.join(t) for x in d['splits'] for q in x['days'] for t in [T3(q['nameKey'])] if len(t)==3}|{'¦'.join(y.split(' · ')[-1] for y in t) for x in d['splits'] for q in x['days'] for t in [T3(q['nameKey'])] if len(t)==3}))
K=[('brust','Brust'),('nacken','Nacken|Oberer Trapez'),('schulter','Schulter'),('trizeps','Trizeps'),('bizeps','Bizeps|Brach'),('ruecken','Latissimus|Rücken|rücken|Trapez'),('quad','ordere Oberschenkel|Rectus'),('ham','intere Oberschenkel'),('po','Gesäß'),('waden','waden|Schollen'),('bauch','auchm|Hüftb')]
def mus(t):
    o=[]
    for p in t.split(','):
        for k,q in K:
            if re.search(q,p):
                if k not in o:o.append(k)
                break
    return ' '.join(o)
mm={k:mus(v.get('muskel','')) for k,v in d['exercises'].items()}
print('ohne Muskel:',[k for k,v in mm.items() if not v])
cfg=re.search(r'firebaseConfig = (\{.*?\});',s,re.S).group(1)
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
o=open('/home/claude/hausi-fit/werkstatt/vorlage.html',encoding='utf8').read().replace('__SPL__',J(spl)).replace('__EXN__',J(exn)).replace('__EXU__',J(EXU)).replace('__MUS__',J(mm)).replace('__STEP__',J({k:v['step'] for k,v in d['exercises'].items() if v.get('step') and v['step']!=2.5})).replace('__CFG__',re.sub(r'\s*\n\s*','',cfg))
# Körper-Hologramm auch für Hausi Fit bereitstellen (gleicher Code, eine Quelle)
Q=o.split('\n');von=next(i for i,x in enumerate(Q) if x.startswith('const rgb='));bis=next(i for i,x in enumerate(Q) if x.startswith('const PTS='));kv=next(i for i,x in enumerate(Q) if x.startswith('const lerp='));kb=next(i for i,x in enumerate(Q) if x.startswith('const sicht='))
kp='/* Erzeugt von werkstatt/bau.py aus vorlage.html, nicht von Hand ändern. */\n(()=>{const MUS='+J(mm)+";\nconst ruhig=matchMedia('(prefers-reduced-motion:reduce)'),cv={b:null,w:null};let FC={},glow=new Set,weak=new Set,mx=0,my=0,wp=0,last=0,lief=0;\n"+'\n'.join(Q[von:bis]+Q[kv:kb])+"""
const lauf=t=>{if(!lief)return;if(!cv.b||!cv.b.isConnected){lief=0;return}if(t-last>32){last=t;const r=cv.b.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight&&r.width)koerper(t)}if(!ruhig.matches)requestAnimationFrame(lauf);else lief=0};
addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
window.KP={an(c,ids){farben();cv.b=c;glow=new Set;weak=new Set;for(const i of ids)(MUS[i]||'').split(' ').forEach((m,j)=>m&&(j?weak:glow).add(m));koerper(performance.now());last=0;if(!lief){lief=1;requestAnimationFrame(lauf)}},aus(){lief=0;cv.b=null}};
})();"""
open('/home/claude/hausi-fit/oeko/koerper.js','w',encoding='utf8').write(kp)
m=re.search(r'<script>(\{.*?\n\})</script>',o,re.S);open('/home/claude/hausi-fit/zentrale/app.js','w',encoding='utf8').write(m.group(1));o=o.replace(m.group(0),'<script src="app.js?v=__V__"></script>')
import hashlib,glob;W='/home/claude/hausi-fit/'
O=hashlib.sha1(b''.join(open(f,'rb').read() for f in sorted(glob.glob(W+'oeko/*.*')))).hexdigest()[:8]
o=o.replace('__V__',hashlib.sha1((m.group(1)+O).encode()).hexdigest()[:8]).replace('__O__',O)
cf=open(W+'werkstatt/camifit.html',encoding='utf8').read().replace('/*DATEN*/',open(W+'werkstatt/kurse.js',encoding='utf8').read()).replace('/*INICIO*/',open(W+'werkstatt/inicio.js',encoding='utf8').read()).replace('/*LIVE*/',open(W+'werkstatt/live.js',encoding='utf8').read()).replace('__CFG__',re.sub(r'\s*\n\s*','',cfg)).replace('__O__',O);open(W+'camifit/index.html','w',encoding='utf8').write(cf)
h=open(W+'index.html',encoding='utf8').read();h=re.sub(r'(oeko/[a-z]+\.(?:css|js)\?v=)(?:__O__|[0-9a-f]{8})',lambda k:k.group(1)+O,h);open(W+'index.html','w',encoding='utf8').write(h)
open('/home/claude/hausi-fit/zentrale/index.html','w',encoding='utf8').write(o); print(len(o.encode()),len(m.group(1).encode()),[(k,[q[0] for q in v]) for k,v in spl.items()])
# Symbol: ios/HausiFit/Assets.xcassets/AppIcon.appiconset/icon.png, verkleinert als zentrale/icon.png

# Verzeichnis für die iPhone-App: neue Stände lädt sie sich von der Live-Seite, geprüft über die Prüfsumme.
# "bruecke" erhöhen, wenn die Seiten etwas brauchen, das nur eine neue App-Fassung kann.
import json,time
F=['index.html']+sorted(f[len(W):] for d in('oeko','zentrale','camifit') for f in glob.glob(W+d+'/**/*',recursive=True) if os.path.isfile(f))
D={x:hashlib.sha256(open(W+x,'rb').read()).hexdigest() for x in F}
try:alt=json.load(open(W+'stand.json'))
except Exception:alt={}
if alt.get('dateien')!=D:json.dump({'nr':int(time.time()),'bruecke':1,'dateien':D},open(W+'stand.json','w'),indent=1)
