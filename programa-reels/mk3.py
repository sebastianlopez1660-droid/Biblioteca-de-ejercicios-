import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
D='/usr/share/fonts/truetype/google-fonts/'
B=lambda s:ImageFont.truetype(D+'Poppins-Bold.ttf',s)
M=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',s) if os.path.exists('/usr/share/fonts/opentype/inter/Inter-Medium.otf') else ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf',s)
P=[[(40,280),(95,280),(261.4,20),(206.4,20)],[(135,280),(190,280),(356.4,20),(301.4,20)],[(230,280),(396.4,20),(451.4,20),(333,205),(460,205),(460,280)]]
V=[('21-puente-a-una-pierna','TI-PUE-002','Puente de glúteo\na una pierna',['Empuja con el talón de apoyo','La pelvis sube nivelada','Aprieta el glúteo arriba']),
('22-hip-thrust-con-banda','TI-HIP-004','Más glúteo\ncon una banda',['Empuja con los talones','Aprieta 1 segundo arriba','Baja sin que la banda te tire']),
('23-patada-de-gluteo-en-polea','TI-PAT-002','Patada de glúteo:\nno arquees',['Lleva la pierna atrás, lento','Aprieta el glúteo 1 segundo','No arquees la zona lumbar']),
('24-puente-con-marcha','TI-PUE-003','Puente con marcha:\nglúteo y core',['La cadera no cae','Pelvis nivelada, core firme','Alterna la pierna, lento']),
('25-abduccion-con-banda','TI-PRE-010','Glúteo medio\ncon una banda',['Tronco erguido, sin inclinarte','La punta del pie al frente','Vuelve en 2 segundos']),
('26-hip-thrust-a-una-pierna','TI-HIP-003','Hip thrust\na una pierna',['Empuja con el talón de apoyo','La pelvis no gira','Aprieta 1 segundo arriba']),
('27-zancada-cruzada','TI-ZAN-004','Zancada cruzada:\nglúteo a fondo',['Cruza el pie por detrás','Rodilla en línea con el pie','Empuja con el pie delantero']),
('28-peso-muerto-a-una-pierna','TI-PMU-004','Peso muerto\na una pierna',['Lleva la cadera hacia atrás','Espalda neutra, cadera nivelada','Rodilla de apoyo algo flexionada']),
('29-zancada-caminando','TI-ZAN-005','Zancada caminando\nsin perder control',['Paso largo y estable','Tronco erguido','Empuja con el pie delantero']),
('30-step-down','TI-PRE-001','Step down:\ncuida tu rodilla',['Baja en 3 segundos','La rodilla no se va adentro','La pierna libre solo toca'])]
VY=560;VH=608
def base(out,hook,cl):
    im=Image.new('RGB',(1080,1920),'#1a2122');d=ImageDraw.Draw(im)
    k=4;lg=Image.new('L',(120*k,75*k),0);l=ImageDraw.Draw(lg)
    for p in P:l.polygon([(x*.25*k,y*.25*k) for x,y in p],fill=255)
    lg=lg.resize((120,75),Image.LANCZOS);im.paste('#ffffff',(60,232),lg)
    d.text((198,270),'Entrenamientos personalizados',font=M(32),fill='#c3cbcb',anchor='lm')
    s=84
    while max(d.textlength(t,font=B(s)) for t in hook.split('\n'))>960:s-=2
    d.multiline_text((66,336),hook,font=B(s),fill='#ffffff',spacing=0)
    y=1222
    for i,c in enumerate(cl):
        d.ellipse((66,y,122,y+56),fill='#b3151d');d.text((94,y+29),str(i+1),font=B(32),fill='#fff',anchor='mm')
        d.text((146,y+28),c,font=M(42),fill='#f3f5f5',anchor='lm');y+=82
        assert 146+d.textlength(c,font=M(42))<960,c
    d.text((66,1502),'@entrenamientos.sl',font=B(36),fill='#ffffff',anchor='lm')
    im.save(out)
R='3a48086cc30836e17a8c850db24618ab2770849a'
m=Image.new('L',(1080,VH),255)
for y in range(36):
    for yy in(y,VH-1-y):m.paste(int(255*y/36),(0,yy,1080,yy+1))
for x in range(24):
    for xx in(x,1079-x):
        for y in range(VH):m.putpixel((xx,y),m.getpixel((xx,y))*x//24)
m.save('mask.png')
for n,c,h,cl in V:
    base('b.png',h,cl)
    dur=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'../src/{c}.mp4'],text=True).strip()
    subprocess.run(['ffmpeg','-v','error','-y','-loop','1','-framerate','24','-i','b.png','-i',f'../src/{c}.mp4','-loop','1','-framerate','24','-i','mask.png','-f','lavfi','-i','anullsrc=r=44100:cl=stereo','-filter_complex',f'[1:v]scale=1080:{VH}:flags=lanczos,format=yuv420p[v];[2:v]format=gray[m];[v][m]alphamerge[a];[0:v][a]overlay=0:{VY}:shortest=1,format=yuv420p[o]','-map','[o]','-map','3:a','-t',dur,'-c:v','libx264','-preset','veryfast','-crf','19','-c:a','aac','-b:a','96k','-movflags','+faststart',f'{n}.mp4'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-ss','8','-i',f'{n}.mp4','-frames:v','1','-vf','scale=430:-1',f's-{n}.png'],check=True)
