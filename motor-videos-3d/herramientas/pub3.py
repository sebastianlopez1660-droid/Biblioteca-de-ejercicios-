# pub3.py : publica los videos terminados en d2.log que aún no se han publicado
import subprocess,json,re,os,shutil
W='/home/claude/work/';wt='/home/claude/wt';E='/home/claude/engine/'
g=lambda *a:subprocess.check_output(['git','-C',wt,*a],text=True,stderr=subprocess.DEVNULL)
dp=W+'done3.json';done=json.load(open(dp)) if os.path.exists(dp) else []
C=[l.split()[0] for l in open(E+'out/d2.log') if ' ok ' in l];C=[c for c in dict.fromkeys(C) if c not in done]
s=open(W+'new.html',encoding='utf-8',newline='').read()
M=json.loads(re.search(r'<script id="videos-3d" type="application/json">(.*?)</script>',s,re.S)[1])
D=lambda e:json.dumps(e,ensure_ascii=False,separators=(',',':'))
for c in C:
  src=f'{E}out/{c}.mp4';d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],text=True));assert abs(d-M[c]['dur'])<.12,(c,d,M[c]['dur'])
  shutil.copy(src,f'{wt}/videos-3d/{c}.mp4');g('add','--sparse',f'videos-3d/{c}.mp4')
g('add','--sparse','motor-videos-3d/js')
g('-c','user.name=Claude','-c','user.email=noreply@anthropic.com','commit','-q','-m',f'Corrige manos, muñecas y codos en {len(C)} ejercicios');subprocess.run(['git','-C',wt,'push','-q','origin','videos-3d'],check=True,stderr=subprocess.DEVNULL)
sha=g('rev-parse','HEAD').strip();assert g('ls-remote','origin','refs/heads/videos-3d').split()[0]==sha
os.makedirs(W+'sp',exist_ok=True);files=[{'as':'index.html','path':W+'new.html'}]
for k in range(0,len(C),10):
  G=C[k:k+10];n=len(G);ins=[]
  for c in G:ins+=['-ss','3.4','-i',f'{E}out/{c}.mp4']
  fc=''.join(f'[{i}:v]trim=end_frame=1,scale=480:270[v{i}];' for i in range(n))+''.join(f'[v{i}]' for i in range(n))+(f'hstack=inputs={n}' if n>1 else 'null')
  nm=f'fix-{G[0]}.jpg';subprocess.run(['ffmpeg','-v','error','-y',*ins,'-filter_complex',fc,'-frames:v','1','-q:v','5',W+'sp/'+nm],check=True)
  files.append({'as':'videos/sprites/'+nm,'path':W+'sp/'+nm})
  for i,c in enumerate(G):
    o=f'"{c}":'+D(M[c]);assert s.count(o)==1,c
    e=dict(M[c]);e['ext']=f'https://cdn.jsdelivr.net/gh/sebastianlopez1660-droid/biblioteca-de-ejercicios-@{sha}/videos-3d/{c}.mp4';e['thumb']=f'videos/sprites/{nm}#{i}/{n}'
    s=s.replace(o,f'"{c}":'+D(e))
open(W+'new.html','w',encoding='utf-8',newline='').write(s);json.dump(done+C,open(dp,'w'));print(sha,len(C),'total',len(done+C));print(json.dumps(files))
