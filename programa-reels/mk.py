import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
D='/usr/share/fonts/truetype/google-fonts/'
B=lambda s:ImageFont.truetype(D+'Poppins-Bold.ttf',s)
M=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',s) if os.path.exists('/usr/share/fonts/opentype/inter/Inter-Medium.otf') else ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf',s)
P=[[(40,280),(95,280),(261.4,20),(206.4,20)],[(135,280),(190,280),(356.4,20),(301.4,20)],[(230,280),(396.4,20),(451.4,20),(333,205),(460,205),(460,280)]]
V=[('01-sentadilla','TI-SEN-001','¿Tu sentadilla\nestá bien hecha?',['Empuja con todo el pie','Baja en 2 segundos, sin caer','Rodillas en línea con los pies']),
('02-puente-de-gluteo','TI-PUE-001','Activa tus glúteos\nsin equipo',['Empuja con los talones','Aprieta 1 segundo arriba','No arquees la zona lumbar']),
('03-flexion-de-brazos','TS-EMP-001','Flexiones:\ncuida tus codos',['Codos a unos 45° del cuerpo','Abdomen y glúteos firmes','Cabeza en línea con la columna']),
('04-plancha','CO-AEX-001','Plancha: que no\nse caiga la cadera',['Cuerpo recto hasta los talones','Aprieta abdomen y glúteos','Mira al suelo y respira']),
('05-zancada','TI-ZAN-001','Zancadas con\nmejor control',['Talón delantero apoyado','Rodilla en línea con el pie','Empuja con el pie delantero']),
('06-hip-thrust','TI-HIP-001','Hip thrust: sube\ncon la cadera',['Empuja con los talones','Barbilla recogida arriba','Costillas abajo, sin arquear']),
('07-split-squat','TI-SPL-001','Una pierna\na la vez',['Baja en línea vertical','Tronco erguido','Rodilla trasera cerca del suelo']),
('08-step-up','TI-STU-001','Sube al cajón\nsin impulsarte',['Empuja con el talón de arriba','El pie de abajo solo acompaña','Baja controlando']),
('09-sentadilla-goblet','TI-SEN-002','Goblet: pecho alto,\nmejor sentadilla',['Kettlebell pegada al pecho','Codos por dentro de las rodillas','Baja en 2 segundos'])]
V.append(('10-plancha-elevando-pierna','CO-AEX-002','Plancha: sube\nuna pierna',['Cuerpo recto y abdomen firme','La cadera no gira ni cae','Alterna las piernas']))
if len(sys.argv)>1:V=[v for v in V if v[0].startswith(sys.argv[1])]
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
