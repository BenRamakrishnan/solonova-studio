"""Render the six original concept films and the single video texture used by the hero.

Optional authoring dependencies: Pillow, fontTools[woff], and imageio-ffmpeg.
Run from the project root. The production site serves the finished WebP/MP4 files.
"""
import math
from functools import lru_cache
from pathlib import Path
from subprocess import PIPE, run, Popen
from tempfile import TemporaryDirectory
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from imageio_ffmpeg import get_ffmpeg_exe

W, H, FPS, FRAMES = 864, 480, 20, 112
TAU = 2 * math.pi
SHOW = Path('public/showcase')
REEL = Path('public/reel')
NAMES = ['strata', 'velour', 'lumina', 'apex', 'kroma', 'carepulse']
FACES = {'serif':'instrument-serif-latin','italic':'instrument-serif-italic-latin','sans':'geist-latin','mono':'geist-mono-latin'}
FONT_DIR = None

@lru_cache(maxsize=64)
def font(face, size):
    return ImageFont.truetype(str(FONT_DIR / (face + '.ttf')), size)

@lru_cache(maxsize=40)
def photo(file):
    with Image.open(file) as source:
        return source.convert('RGB')

def label(draw,x,y,text,size,fill,face='sans'):
    draw.text((int(x),int(y)),text,font=font(face,size),fill=fill,anchor='lt')

def photograph(frame, source, box, time, bias=.5):
    x,y,w,h = box
    wave = (1-math.cos(TAU*time))/2
    scale = max(w/source.width,h/source.height)*(1.015+.07*wave)
    sw,sh = w/scale,h/scale
    left=(source.width-sw)*max(0,min(1,bias+.15*math.sin(TAU*time)))
    top=(source.height-sh)*(.43+.14*wave)
    tile=source.resize((w,h),Image.Resampling.BICUBIC,box=(left,top,left+sw,top+sh))
    frame.paste(tile,(x,y))

def header(draw,word,nav,ink,face='sans'):
    label(draw,24,16,word,23,ink,face)
    label(draw,595,22,nav,10,ink,'mono')
    draw.line((24,52,W-24,52),fill=ink,width=1)

def strata(t):
    frame=Image.new('RGB',(W,H),'#eee8dd'); d=ImageDraw.Draw(frame)
    header(d,'STRATA STUDIO','WORK      PRACTICE      CONTACT','#252822','serif')
    art=photo(SHOW/'strata-editorial.webp')
    cover=photo('public/art/strata-880.webp')
    photograph(frame,cover,(24,65,816,284),t)
    # A travelling editorial wipe opens the second architectural view.
    split=int((.5-.48*math.cos(TAU*t))*816)
    if split:
        layer=Image.new('RGB',(816,284));photograph(layer,art,(0,0,816,284),t)
        frame.paste(layer.crop((0,0,split,284)),(24,65))
    label(d,24,364,'RESIDENTIAL  /  SELECTED PROJECT',10,'#504d43','mono')
    label(d,22,389,'Courtyard House',61,'#24261f','serif')
    label(d,655,368,'ARCHITECTURE',10,'#504d43','mono')
    label(d,655,399,'Light, stone and space.',14,'#33332d')
    return frame

def velour(t):
    frame=Image.new('RGB',(W,H),'#f8f2e6');d=ImageDraw.Draw(frame)
    header(d,'VELOUR','COLLECTIONS     ATELIER     BAG','#412830','serif')
    photograph(frame,photo(SHOW/'velour-editorial.webp'),(22,65,398,390),t,.62)
    label(d,453,95,'THE SILVER EDIT    /    No. 02',10,'#735359','mono')
    label(d,452,131,'The Arc Cuff',57,'#362228','serif')
    label(d,455,210,'Sculpted silver. A study in form.',17,'#4b3b39')
    d.line((455,259,823,259),fill='#c7b6a6')
    label(d,455,275,'FINISH',10,'#67504f','mono')
    for i,c in enumerate(['#c6c2be','#bd9e67','#d4a197']):
        x=461+36*i;d.ellipse((x,301,x+24,325),fill=c)
    x=461+36*(int(t*3)%3);d.ellipse((x-3,298,x+27,328),outline='#5a4350',width=2)
    d.rectangle((455,353,824,397),fill='#452a33');label(d,556,370,'EXPLORE THE PIECE',12,'#fff9ea','mono')
    label(d,455,425,'01  /  03      Collection story',12,'#6b5755')
    return frame

def lumina(t):
    frame=Image.new('RGB',(W,H),'#101522');d=ImageDraw.Draw(frame)
    header(d,'Lumina Engine','WORKSPACE    /    AUTOMATIONS','#d8e8eb')
    d.rectangle((22,69,153,456),fill='#18202d')
    label(d,35,88,'WORKSPACE',10,'#92a4b1','mono')
    for i,s in enumerate(['Overview','Flow editor','Connections','Run history']):
        y=122+i*42
        if i==1:d.rounded_rectangle((30,y-9,145,y+22),6,fill='#293a45')
        label(d,40,y,s,13,'#d5e5e8')
    label(d,182,82,'Research workflow',26,'#ecfaf8')
    for x in range(180,645,16):
        for y in range(142,435,16):d.point((x,y),fill='#3a4c5c')
    nodes=[(191,233,'Input'),(333,157,'Research'),(333,306,'Review'),(487,233,'Publish')]
    for a,b in [(0,1),(0,2),(1,3),(2,3)]:
        x,y,_=nodes[a];xx,yy,_=nodes[b];pts=[(x+93,y+21),(x+107,y+21),(xx-15,yy+21),(xx,yy+21)]
        d.line(pts,fill='#458b96',width=2)
        k=(t+(a*.24+b*.12))%1;ix=min(2,int(k*3));v=k*3-ix
        px=pts[ix][0]+(pts[ix+1][0]-pts[ix][0])*v;py=pts[ix][1]+(pts[ix+1][1]-pts[ix][1])*v
        d.ellipse((px-3,py-3,px+3,py+3),fill='#65ffea')
    for i,(x,y,s) in enumerate(nodes):
        d.rounded_rectangle((x,y,x+93,y+42),8,fill='#1b2b39',outline='#4a727e',width=2)
        label(d,x+10,y+16,s,13,'#d9fff7')
    d.rounded_rectangle((641,78,837,452),9,fill='#1a2333')
    photograph(frame,photo(SHOW/'lumina-editorial.webp'),(652,89,174,115),t)
    label(d,655,225,'Run activity',19,'#e4edf0')
    for i,s in enumerate(['Input received','Sources indexed','Review ready','Output stored']):
        y=272+i*37;d.ellipse((656,y,663,y+7),fill='#69efd8' if i<=int(t*4) else '#556474');label(d,675,y-1,s,11,'#adbec8','mono')
    return frame

def apex(t):
    frame=Image.new('RGB',(W,H),'#111b20');d=ImageDraw.Draw(frame)
    header(d,'APEX TERMINAL','MARKETS    CHART    WORKSPACE','#e2efea')
    label(d,24,77,'Market overview',27,'#e2efea')
    label(d,25,118,'INDEX SIMULATION      1D  /  1W  /  1M',10,'#8ea99e','mono')
    for j in range(6):d.line((25,163+j*42,598,163+j*42),fill='#2b393e')
    for i in range(45):
        x=28+i*12;v=math.sin(i*.32+t*TAU)*21+math.cos(i*.69)*12
        y=322-i*2.6+v;dy=6+math.sin(i*1.73+t*TAU)*13;c='#70d5ad' if dy<7 else '#d18c82'
        d.line((x+3,y-11,x+3,y+dy+15),fill=c);d.rectangle((x,min(y,y+dy),x+7,max(y,y+dy)),fill=c)
    cross=48+int((.5-.45*math.cos(TAU*t))*502)
    for y in range(155,410,8):d.line((cross,y,cross,y+3),fill='#9cafae')
    d.rectangle((628,69,839,451),fill='#1b272d');label(d,646,86,'Order book',21,'#dbeae4')
    label(d,646,131,'PRICE        SIZE',10,'#9baea9','mono')
    for i in range(11):
        y=163+i*24;value=.5+.43*math.sin(i*1.72+t*TAU);c='#354a47' if i>5 else '#513a3d'
        d.rectangle((818-120*value,y-2,821,y+12),fill=c)
        label(d,647,y,f'{3275-i*3:.2f}    {int(110+value*246)}',10,'#d2e6de','mono')
    label(d,26,435,'APX COMPOSITE     •     CONCEPT DATA',10,'#92b0a4','mono')
    return frame

def kroma(t):
    frame=Image.new('RGB',(W,H),'#19151e');d=ImageDraw.Draw(frame)
    header(d,'Kroma Labs','PROJECTS    /    MOTION STUDIO','#f2e8ff')
    label(d,24,77,'Sequence 01',25,'#f6edff')
    label(d,24,135,'MEDIA BIN',10,'#b3a6c0','mono')
    for i,(n,txt) in enumerate([('kroma','Focus pull'),('lumina','Refraction'),('apex','Structures')]):
        y=163+i*63;photograph(frame,photo(SHOW/(n+'-editorial.webp')),(24,y,75,44),t)
        label(d,109,y+17,txt,12,'#d5cddd')
    photograph(frame,photo(SHOW/'kroma-editorial.webp'),(263,69,575,251),t,.65)
    label(d,272,80,'A  /  CAMERA 01',10,'#fff','mono')
    label(d,24,373,'TIMELINE',10,'#d7cae5','mono')
    for i in range(9):
        x=136+i*76;c=['#8c69d4','#6d57b3','#b391e1'][i%3];d.rounded_rectangle((x,370,x+71,417),4,fill=c)
        for k in range(8):
            bar=5+abs(math.sin(k*2+i))*18;d.line((x+7+k*8,395-bar/2,x+7+k*8,395+bar/2),fill='#dfcef2',width=2)
    x=140+int(t*682);d.polygon([(x-5,352),(x+5,352),(x,362)],fill='#ff9ed7');d.line((x,358,x,433),fill='#ff9ed7',width=2)
    return frame

def carepulse(t):
    frame=Image.new('RGB',(W,H),'#f7faf6');d=ImageDraw.Draw(frame)
    header(d,'CarePulse','OVERVIEW    APPOINTMENTS    CARE TEAM','#25423a')
    label(d,25,82,'Your care, at a glance',34,'#234239')
    d.rounded_rectangle((26,145,525,449),11,fill='white',outline='#d6e3dc')
    label(d,48,163,'Appointment calendar',21,'#2a483d')
    for i,s in enumerate(['M','T','W','T','F','S','S']):label(d,55+i*66,211,s,12,'#5e7469','mono')
    selected=9+int(t*4)
    for i in range(21):
        x=48+(i%7)*66;y=245+(i//7)*58
        if i==selected:d.rounded_rectangle((x-3,y-8,x+40,y+28),7,fill='#a0d6bd')
        label(d,x+6,y,str(i+1),16,'#243d32')
    photograph(frame,photo(SHOW/'carepulse-editorial.webp'),(549,146,288,172),t,.4)
    label(d,551,335,'Meet your care team',24,'#29463d');label(d,551,381,'People at the center of every visit.',14,'#50675d')
    d.rounded_rectangle((551,412,680,442),15,fill='#326653');label(d,571,422,'View team',12,'white')
    return frame

def encoder(file,size,fps,quality):
    return Popen([get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{size[0]}x{size[1]}','-r',str(fps),'-i','-','-an','-c:v','libx264','-threads','2','-preset','medium','-crf',str(quality),'-pix_fmt','yuv420p','-movflags','+faststart',str(file)],stdin=PIPE)

def finish(proc):
    proc.stdin.close()
    if proc.wait():raise RuntimeError('Video encoding failed')

def studio_texture():
    tw,th=144,248
    shots=['direction','strata','silver','studio','object','camera','velour','stone','kroma','lumina','apex','carepulse']
    proc=encoder(REEL/'portrait-wall.mp4',(tw*4,th*3),FPS,25)
    # Two studio films supply real moving footage; the other cells are individually framed.
    footage={}
    for shot,file in [('direction','design-loop'),('silver','material-loop')]:
        raw=run([get_ffmpeg_exe(),'-hide_banner','-loglevel','error','-stream_loop','-1','-i',str(REEL/(file+'.mp4')),'-vf',f'scale={tw}:{th}:force_original_aspect_ratio=increase,crop={tw}:{th},fps={FPS}','-frames:v',str(FRAMES),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
        footage[shot]=raw
    framebytes=tw*th*3
    for k in range(FRAMES):
        frame=Image.new('RGB',(tw*4,th*3));t=k/FRAMES
        for i,shot in enumerate(shots):
            x=i%4*tw;y=i//4*th
            if shot in footage:
                tile=Image.frombytes('RGB',(tw,th),footage[shot][k*framebytes:(k+1)*framebytes]);frame.paste(tile,(x,y));continue
            # Project portraits alternate between their campaign image and their interface detail.
            phase=(t+i*.137)%1
            source=photo(SHOW/(shot+'-editorial.webp')) if shot in NAMES else photo(REEL/(shot+'-wide.webp'))
            photograph(frame,source,(x,y,tw,th),phase,.5)
            if shot in NAMES:
                mix=max(0,min(1,(phase-.48)*12,(1-phase)*10))
                if mix:
                    tile=Image.new('RGB',(tw,th));photograph(tile,photo(SHOW/(shot+'-motion.webp')),(0,0,tw,th),phase,.48)
                    frame.paste(tile,(x,y),Image.new('L',(tw,th),int(mix*255)))
        if k == 0:
            for i, shot in enumerate(shots):
                x, y = i % 4 * tw, i // 4 * th
                frame.crop((x,y,x+tw,y+th)).save(REEL/(shot+'-small.webp'),quality=88,method=6)
        proc.stdin.write(frame.tobytes())
    finish(proc)

if __name__=='__main__':
    with TemporaryDirectory() as directory:
        FONT_DIR=Path(directory)
        for face,name in FACES.items():
            ttf=TTFont('public/fonts/'+name+'.woff2');ttf.flavor=None;ttf.save(FONT_DIR/(face+'.ttf'))
        for name,draw in zip(NAMES,[strata,velour,lumina,apex,kroma,carepulse]):
            proc=encoder(SHOW/(name+'-film.mp4'),(W,H),FPS,23)
            for k in range(FRAMES):
                frame=draw(k/FRAMES)
                if k==20:frame.save(SHOW/(name+'-motion.webp'),quality=89,method=6)
                proc.stdin.write(frame.tobytes())
            finish(proc);print('Rendered',name,flush=True)
        studio_texture();print('Rendered portrait wall',flush=True)
