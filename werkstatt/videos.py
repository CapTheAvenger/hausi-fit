# Macht aus MP4-Dateien verschlüsselte Streams für den Zweig „videos“ und verschlüsselt die bezahlten Texte.
# Aufruf: python3 werkstatt/videos.py <Ordner mit mp4> <Ausgabe> <geheim-Ordner>
# Der geheim-Ordner liegt NIE im Repo: code.txt (Freischalt-Code), vk.txt (Videoschlüssel), inhalt.py (Texte). Ablage: Projekt Hausi Fit, claude/camifit-geheim.md
import sys,os,subprocess,secrets,json,glob,base64,hashlib
q,z,g=sys.argv[1:4];W=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NAME={'on2':'reglas-de-la-comunidad','on3':'metodologia-core','on4':'como-elegir-tu-nivel','fu2':'videos-de-fundamentos-reapiracion-diafragmatica','fu3':'videos-de-fundamentos-cuando-no-entrenar','fu4':'videos-de-fundamentos-mejorar-postura','fu5':'videos-de-fundamentos-errores-frecuentes',
're1':'reconectar-semana-1','re2':'reconectar-semana-2','re3':'reconectar-semana-3','re4':'reconectar-semana-4','re5':'test-para-avanzar-test-para-pasar-de-reconectar-a-rehabilitar','rh1':'rehabilitar-semana1-rehabilitar','rh2':'rehabilitar-semana-2-rehabilitar','rh3':'rehabilitar-semana-3-rehabilitar','rh4':'rehabilitar-semana-4','rh5':'test-para-avanzar-test-para-pasar-de-rehabilitar-a-fortalecer',
'fo1':'fortalecer-semana-1','fo2':'fortalecer-semana-2','fo3':'fortalecer-semana-3','fo4':'fortalecer-semana-4','hi1':'hipopresivos-video-1-respiracion-y-apnea','hi2':'hipopresivos-video2-pautas-posturales','hi3':'hipopresivos-video3-rutina'}
def geheim(n,neu):
    p=f'{g}/{n}'
    if not os.path.exists(p):open(p,'w').write(neu())
    return open(p).read().strip()
code=geheim('code.txt',lambda:''.join(secrets.choice('0123456789ABCDEFGHJKMNPQRSTVWXYZ') for _ in range(20)));vk=geheim('vk.txt',lambda:secrets.token_hex(16))
def strom(i,f,o):
    os.makedirs(o,exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-c','copy','-f','hls','-hls_time','8','-hls_playlist_type','vod','-hls_segment_type','fmp4','-hls_fmp4_init_filename','init.mp4','-hls_segment_filename',o+'/%03d.m4s',o+'/roh.m3u8'],check=True)
    iv=secrets.token_hex(16)
    for s in sorted(glob.glob(o+'/*.m4s')):
        subprocess.run(['openssl','enc','-aes-128-cbc','-K',vk,'-iv',iv,'-in',s,'-out',s+'.x'],check=True);os.replace(s+'.x',s)
    t=open(o+'/roh.m3u8').read();m='#EXT-X-MAP:URI="init.mp4"';assert t.count(m)==1
    open(o+'/v.m3u8','w').write(t.replace(m,m+f'\n#EXT-X-KEY:METHOD=AES-128,URI="KEY",IV=0x{iv}'));os.remove(o+'/roh.m3u8');print(i,len(glob.glob(o+'/*.m4s')),round(os.path.getsize(f)/1e6,1),'MB')
os.makedirs(W+'/camifit/p',exist_ok=True)
for i,n in NAME.items():
    f=f'{q}/{n}.mp4';o=f'{z}/{i}'
    if not os.path.exists(f):print('fehlt',i,n);continue
    if not os.path.exists(W+f'/camifit/p/{i}.jpg'):
        subprocess.run(['ffmpeg','-v','error','-y','-ss','12','-i',f,'-frames:v','1','-vf',"scale='if(gt(iw,ih),640,360)':-2",'-q:v','6',W+f'/camifit/p/{i}.jpg'],check=True)
    if os.path.exists(o+'/v.m3u8'):continue
    strom(i,f,o)
# zweite, schärfere Fassung (720p) aus <Ordner>/hd nach <id>/hd, dazu das Verzeichnis beider Fassungen m.m3u8
for i,n in NAME.items():
    f=f'{q}/hd/{n}.mp4';o=f'{z}/{i}/hd'
    if os.path.exists(f) and not os.path.exists(o+'/v.m3u8'):strom(i+'/hd',f,o)
    if not os.path.exists(f'{z}/{i}/v.m3u8'):continue
    t='#EXTM3U\n'
    for p in('v.m3u8','hd/v.m3u8'):
        if not os.path.exists(f'{z}/{i}/{p}'):continue
        m=f'{q}/hd/{n}.mp4' if p[0]=='h' else f'{q}/{n}.mp4'
        j=json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height,level:format=bit_rate','-of','json',m],capture_output=True,text=True).stdout);s=j['streams'][0]
        t+=f"#EXT-X-STREAM-INF:BANDWIDTH={int(int(j['format']['bit_rate'])*1.5)},RESOLUTION={s['width']}x{s['height']},CODECS=\"avc1.6400{s['level']:02x},mp4a.40.2\"\n{p}\n"
    open(f'{z}/{i}/m.m3u8','w').write(t)
sys.path.insert(0,g);import inhalt
from nacl.secret import SecretBox
# Öffentlicher Probe-Code: öffnet nur ein Testbild, damit der Simulator den Player prüfen kann
TC='TESTB11DTESTB11DTEST';TK=hashlib.md5(b'probe').hexdigest()
if not os.path.exists(z+'/probe/re1/m.m3u8'):
    f='/tmp/probe.mp4';subprocess.run('ffmpeg -v error -y -f lavfi -i testsrc=size=640x360:rate=25:duration=30 -f lavfi -i sine=duration=30 -c:v libx264 -profile:v high -pix_fmt yuv420p -g 100 -c:a aac -ac 2 '.split()+[f],check=True)
    echt=vk;vk=TK;strom('probe/re1',f,z+'/probe/re1');vk=echt
    open(z+'/probe/re1/m.m3u8','w').write('#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=400000,RESOLUTION=640x360,CODECS="avc1.64001e,mp4a.40.2"\nv.m3u8\n')
k=hashlib.sha512(('camifit:'+code).encode()).digest()[:32]
b=SecretBox(k).encrypt(json.dumps({'vk':vk,'yt':inhalt.YT,'rez':inhalt.REZ,'guia':inhalt.GUIA},ensure_ascii=False).encode())
open(W+'/camifit/inhalt.js','w').write("window.INHALT='"+base64.urlsafe_b64encode(bytes(b)).decode().rstrip('=')+"';\nwindow.INHALTP='"+base64.urlsafe_b64encode(bytes(SecretBox(hashlib.sha512(('camifit:'+TC).encode()).digest()[:32]).encrypt(json.dumps({'vk':TK,'probe':1,'yt':{},'rez':[],'guia':{}}).encode()))).decode().rstrip('=')+"';\n");print('Code liegt in',g)
