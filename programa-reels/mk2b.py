import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
D='/usr/share/fonts/truetype/google-fonts/'
B=lambda s:ImageFont.truetype(D+'Poppins-Bold.ttf',s)
M=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',s) if os.path.exists('/usr/share/fonts/opentype/inter/Inter-Medium.otf') else ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf',s)
P=[[(40,280),(95,280),(261.4,20),(206.4,20)],[(135,280),(190,280),(356.4,20),(301.4,20)],[(230,280),(396.4,20),(451.4,20),(333,205),(460,205),(460,280)]]
V=[('11-peso-muerto-rumano','TI-PMU-003','Peso muerto rumano:\nsiente el femoral',['Lleva la cadera hacia atrás','Barra pegada a las piernas','Espalda neutra todo el tiempo']),
('12-dominadas','TS-TRA-001','Dominadas\nsin balanceo',['Empieza bajando las escápulas','Lleva el pecho hacia la barra','Baja en 2 s, brazos estirados']),
('13-mountain-climbers','CO-CDI-001','Core y cardio\nen un ejercicio',['Manos bajo los hombros','La cadera no sube ni cae','Abdomen firme, ritmo constante']),
('14-elevaciones-laterales','TS-DEL-001','Hombros: sube\nsin impulso',['Sube hasta la altura del hombro','Codos algo flexionados','Baja controlando en 2 segundos']),
('15-zancada-atras','TI-ZAN-002','Zancada atrás:\ncontrola el paso',['Paso largo hacia atrás','El peso va en el pie delantero','Tronco firme al subir']),
('16-press-militar','TS-VER-001','Press militar sin\narquear la espalda',['Glúteos y abdomen firmes','Empuja la barra en línea recta','Exhala al empujar']),
('17-plancha-lateral','CO-AIN-001','Plancha lateral:\ncadera arriba',['Codo justo bajo el hombro','Cuerpo recto de cabeza a pies','Respira de forma continua']),
('18-curl-de-biceps','TS-BIC-002','Curl de bíceps\nsin trampa',['Codos pegados al cuerpo','Sin impulso del tronco','Baja en 2 o 3 segundos']),
('19-elevacion-de-talones','TI-PAN-001','Pantorrillas:\nrecorrido completo',['Sube y aprieta 1 segundo','Baja en 2 segundos','Rodillas estiradas sin bloquear']),
('20-salto-vertical','PL-SVE-001','Salta alto,\naterriza suave',['Baja rápido y salta','Aterriza suave, sin ruido','Rodillas en línea con los pies'])]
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
for n,c,h,cl in [v for v in V if v[0][:2] in ("12","16")]:
    base('b.png',h,cl)
    dur=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'../src/{c}.mp4'],text=True).strip()
    subprocess.run(['ffmpeg','-v','error','-y','-loop','1','-framerate','24','-i','b.png','-i',f'../src/{c}.mp4','-loop','1','-framerate','24','-i','mask.png','-f','lavfi','-i','anullsrc=r=44100:cl=stereo','-filter_complex',f'[1:v]scale=1080:{VH}:flags=lanczos,format=yuv420p[v];[2:v]format=gray[m];[v][m]alphamerge[a];[0:v][a]overlay=0:{VY}:shortest=1,format=yuv420p[o]','-map','[o]','-map','3:a','-t',dur,'-c:v','libx264','-preset','veryfast','-crf','19','-c:a','aac','-b:a','96k','-movflags','+faststart',f'{n}.mp4'],check=True)
    subprocess.run(['ffmpeg','-v','error','-y','-ss','8','-i',f'{n}.mp4','-frames:v','1','-vf','scale=430:-1',f's-{n}.png'],check=True)
