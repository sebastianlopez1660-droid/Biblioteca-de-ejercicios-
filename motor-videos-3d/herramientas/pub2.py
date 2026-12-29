# uso: pub2.py "mensaje" COD:segundo ... -> commit+push, miniaturas y new.html
import subprocess,json,re,sys,os,shutil
msg=sys.argv[1];C=[a.split(':') for a in sys.argv[2:]]
wt='/home/claude/wt';g=lambda *a:subprocess.check_output(['git','-C',wt,*a],text=True)
for c,_ in C:
  shutil.copy(f'/home/claude/engine/out/{c}.mp4',f'{wt}/videos-3d/{c}.mp4');g('add','--sparse',f'videos-3d/{c}.mp4')
g('add','--sparse','motor-videos-3d/js')
g('-c','user.name=Claude','-c','user.email=noreply@anthropic.com','commit','-q','-m',msg);subprocess.run(['git','-C',wt,'push','-q','origin','videos-3d'],check=True)
sha=g('rev-parse','HEAD').strip();assert g('ls-remote','origin','refs/heads/videos-3d').split()[0]==sha
p='/home/claude/work/new.html';s=open(p,encoding='utf-8',newline='').read()
M=json.loads(re.search(r'<script id="videos-3d" type="application/json">(.*?)</script>',s,re.S)[1])
D=lambda e:json.dumps(e,ensure_ascii=False,separators=(',',':'))
out=[{'as':'index.html','path':p}]
for c,t in C:
  src=f'/home/claude/engine/out/{c}.mp4'
  d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],text=True));assert abs(d-M[c]['dur'])<.12,(c,d,M[c]['dur'])
  subprocess.run(['ffmpeg','-v','error','-y','-ss',t,'-i',src,'-frames:v','1','-vf','scale=400:-2','-q:v','3',f'/home/claude/work/th/{c}.jpg'],check=True)
  o=f'"{c}":'+D(M[c]);assert s.count(o)==1,c
  e=dict(M[c]);e['ext']=f'https://cdn.jsdelivr.net/gh/sebastianlopez1660-droid/biblioteca-de-ejercicios-@{sha}/videos-3d/{c}.mp4';e['thumb']=f'videos/thumbs/{c}.jpg'
  s=s.replace(o,f'"{c}":'+D(e));out.append({'as':f'videos/thumbs/{c}.jpg','path':f'/home/claude/work/th/{c}.jpg'})
open(p,'w',encoding='utf-8',newline='').write(s);print(sha);print(json.dumps(out))
