import subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont
D='/usr/share/fonts/truetype/google-fonts/'
B=lambda s:ImageFont.truetype(D+'Poppins-Bold.ttf',s)
M=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Medium.otf',s) if os.path.exists('/usr/share/fonts/opentype/inter/Inter-Medium.otf') else ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Bold.otf',s)
P=[[(40,280),(95,280),(261.4,20),(206.4,20)],[(135,280),(190,280),(356.4,20),(301.4,20)],[(230,280),(396.4,20),(451.4,20),(333,205),(460,205),(460,280)]]
C=(2.0,8.6)
V=[('39-press-militar-corto','TS-VER-001','Press militar sin\narquear la espalda',['Glúteos y abdomen firmes','Empuja la barra en línea recta','Exhala al empujar'],C,1),
('40-dominadas-corto','TS-TRA-001','Dominadas\nsin balanceo',['Empieza bajando las escápulas','Lleva el pecho hacia la barra','Baja en 2 s, brazos estirados'],C,2),
('33-sentadilla-sumo-corto','TI-SEN-006','Sentadilla sumo:\nglúteo y aductor',['Pies anchos, puntas afuera','Rodillas hacia las puntas','Tronco erguido, core activo'],C,2),
('34-remo-con-mancuerna-corto','TS-TRA-006','Remo a una mano:\nespalda fuerte',['Espalda recta y firme','Lleva el codo a la cadera','El tronco no gira'],C,0),
('35-zancada-lateral-corto','TI-ZAN-003','Zancada lateral:\npierna y aductor',['Paso amplio al lado','Lleva la cadera hacia atrás','Empuja con el talón'],C,1),
('36-press-de-banca-con-mancuernas-corto','TS-EMP-006','Press de banca\ncon mancuernas',['Escápulas juntas en el banco','Codos a 45-60° del cuerpo','Pies firmes en el suelo'],C,2),
('37-sentadilla-en-pared-corto','TI-SEN-012','Aguanta: sentadilla\nen la pared',['Muslos paralelos al suelo','Espalda pegada a la pared','Respira, no apoyes las manos'],C,0),
('38-crunch-inverso-corto','CO-FLE-009','Crunch inverso\nsin impulso',['Lleva las rodillas al pecho','Despega la cadera del suelo','Baja lento y con control'],C,1)]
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
AF="highpass=f=35,bass=g=-4:f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=2500:t=q:w=0.8:g=4,treble=g=4:f=7000,acompressor=threshold=-16dB:ratio=3:attack=8:release=120"
MU=['Gym-1-Trap','Gym-2-Rap','Gym-3-Phonk']
for n,c,h,cl,cut,j in V:
    base('b.png',h,cl)
    full=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'../src/{c}.mp4'],text=True))
    ss,dur=cut or (0,full)
    mu='trap-largo' if dur>31.4 else MU[j%3]
    subprocess.run(['ffmpeg','-v','error','-y','-loop','1','-framerate','24','-i','b.png','-ss',str(ss),'-i',f'../src/{c}.mp4','-loop','1','-framerate','24','-i','mask.png','-i',f'../mus/{mu}.wav','-filter_complex',f'[1:v]scale=1080:{VH}:flags=lanczos,format=yuv420p[v];[2:v]format=gray[m];[v][m]alphamerge[a];[0:v][a]overlay=0:{VY}:shortest=1,format=yuv420p[o];[3:a]{AF},afade=t=in:d=0.01,afade=t=out:st={dur-(1.5 if not cut else 0.4)}:d={1.5 if not cut else 0.4},loudnorm=I=-13:TP=-1:LRA=7[au]','-map','[o]','-map','[au]','-t',str(dur),'-ar','44100','-c:v','libx264','-preset','veryfast','-crf','19','-c:a','aac','-b:a','160k','-movflags','+faststart',f'/mnt/user-data/outputs/{n}.mp4'],check=True)
    print(n,round(dur,1),mu)
