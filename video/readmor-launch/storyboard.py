#!/usr/bin/env python3
import sys, math, subprocess, os
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent))
from build import *
from PIL import ImageDraw
R=Path(__file__).resolve().parent
FPS=60
out=R.parent.parent/'public/readmor-launch.mp4'
def render(t):
 im=Image.new('RGB',(1280,720),BG); d=ImageDraw.Draw(im); brand(d,t)
 if t<5:
  caption(d,'Reading an Indian-language book?')
  s='devanagari' if t<2.6 else 'telugu' if t<3.3 else 'tamil'
  word={'devanagari':'संगम','telugu':'సంగమం','tamil':'சங்கமம்'}[s]
  text(d,(640,250),word,100,ORANGE_DARK,True,'ma',s)
  card(d,(260,410,1020,593),20)
  for row,keys in enumerate(['Q W E R T Y U I O P','A S D F G H J K L','Z X C V B N M']):
   text(d,(640+int(math.sin(t*28)*5 if t>3.7 else 0),435+row*42),keys,22,MUTED,True,'ma')
  if t>3: pill(d,511,622,"CAN'T EVEN TYPE IT?",(255,233,224),ORANGE_DARK,14,15,36)
 elif t<12:
  caption(d,'Draw the word directly.')
  card(d,(230,180,1050,616),26)
  text(d,(273,213),'HANDWRITING CANVAS',14,MUTED,True)
  draw=Image.new('RGBA',(500,210)); gd=ImageDraw.Draw(draw)
  gd.text((250,82),'संगम',font=font(114,False,'devanagari'),fill=(*INK,255),anchor='mm')
  progress=min(1,max(0,(t-6)/3.1)); crop=draw.crop((0,0,int(500*progress),210)); im.paste(crop,(390,270),crop)
  d.line((330,468,950,468),fill=LINE,width=2)
  if t>9.3: pill(d,397,526,'Recognizing via Sarvam Document AI  →',(255,233,224),ORANGE_DARK,16,20,46)
 elif t<20:
  caption(d,'From sketch to understanding.')
  labels=['Sketch','Document AI','DB check: MISS','Sarvam 105B','Mayura Translate','Bulbul Audio']
  for i,label in enumerate(labels):
   p=pop(t,12+i*.35,.5)
   x=42+i*202; y=int(245+(1-p)*28)
   if p>0:
    card(d,(x,y,x+185,y+90),14, WARM if i==0 else PAPER)
    text(d,(x+92,y+37),label,13,ORANGE_DARK if i==0 else INK,True,'mm')
    if i<5: text(d,(x+194,y+35),'→',19,MUTED,True,'mm')
  if t>15:
   p=pop(t,15,.55); y=int(385+(1-p)*35)
   card(d,(260,y,1020,y+214),24)
   text(d,(300,y+24),'संगम',38,INK,True,script='devanagari')
   text(d,(445,y+38),'sangam  ·  CONFLUENCE',16,MUTED,True)
   text(d,(300,y+93),'A meeting or coming together.',22,INK,True)
   text(d,(300,y+135),'The rivers meet at the sangam.',17,MUTED)
   for i in range(18):
    h=8+int(20*(.5+.5*math.sin(t*10+i*.7))); x=810+i*8
    d.rounded_rectangle((x,y+147-h,x+4,y+147+h),radius=2,fill=GREEN)
 elif t<28:
  caption(d,'Two minutes later. Another reader.')
  card(d,(215,210,1065,574),26)
  rounded(d,(253,247,1027,310),16,(249,247,246),LINE)
  word='संगम'; n=min(len(word),max(0,int((t-20.1)*6)))
  text(d,(283,261),word[:n],27,INK,True,script='devanagari')
  if t>21:
   pill(d,270,347,'⚡  INSTANT DB CACHE HIT',(231,245,255),BLUE,17,15,42)
   count=min(128,max(1,int(1+127*ease((t-21.6)/2.7))))
   text(d,(273,423),f'{count} lookups',40,INK,True)
   text(d,(273,481),'A shared definition, ready for the next reader.',17,MUTED)
  if t>24:
   for i,label in enumerate(['10 Indian Languages','Saved to Book Shelf','Chrome Extension','Community Notes']):
    if t>24+i*.33: pill(d,703,337+i*48,label,(249,247,246),INK,13,12,34)
 else:
  q=pop(t,28,.8); text(d,(640,275),'ReadMor',78,INK,True,'ma')
  text(d,(640,395),'Draw it. Understand it.',27,INK,True,'ma')
  text(d,(640,436),'Save it for the next reader.',27,INK,True,'ma')
  text(d,(640,580),'Built for #SarvamYearEndHackathon  ·  Powered by Sarvam AI',15,MUTED,True,'ma')
 # paper grain, deterministic and subtle, changes slowly
 d=ImageDraw.Draw(im)
 for j in range(160):
  x=(j*977+31)%1280; y=(j*557+49)%710
  d.point((x,y),fill=(246,245,241))
 return im.resize((1920,1080),Image.Resampling.BILINEAR)
cmd=['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','60','-i','-','-stream_loop','-1','-i',str(R/'music.wav'),'-filter_complex','[1:a]volume=0.35,afade=t=out:st=33:d=2[a]','-map','0:v','-map','[a]','-t','35','-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',str(out)]
p=subprocess.Popen(cmd,stdin=subprocess.PIPE)
for i in range(2100):
 p.stdin.write(render(i/60).tobytes())
 if i%300==0: print(f'{i}/2100 frames',flush=True)
p.stdin.close()
if p.wait(): raise SystemExit('Render failed')
print('Created',out)
