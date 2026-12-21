import json
from PIL import Image,ImageDraw,ImageFont
data=json.load(open('trace.json'))
frames=[]
font=ImageFont.truetype('DejaVuSans.ttf',16)
for t,d,a,e,act in data['frames']:
 im=Image.new('RGB',(780,550),'#102c2b')
 c=ImageDraw.Draw(im)
 def text(x,y,s,color='#ecf9e8'):c.text((x,y),s,font=font,fill=color)
 text(18,14,'HERDWATCH    /    DDQN      •      Seed 11     /     Nearest     /     Assist off')
 for i in range(19):
  for j in range(15):
   x,y=16+i*30,50+j*30
   c.rectangle((x,y,x+29,y+29),fill=('#91b975' if (i+j)%2 else '#99c27d') if 0<i<18 and 0<j<14 else '#467761')
 def point(p):return (31+p[0]*30,65+p[1]*30)
 for p in data['rocks']:
  x,y=point(p);c.rounded_rectangle((x-12,y-12,x+12,y+12),5,fill='#55596a')
 c.rectangle((556,260,585,289),fill='#f7d582');text(563,263,'→','#183732')
 text(605,72,'FARM    '+str(a.count(None))+' / 5','#d1f891')
 for i,p in enumerate(a):
  if p:
   x,y=point(p);c.ellipse((x-12,y-12,x+12,y+12),fill='#fff3d5');text(x-5,y-10,str(i+1),'#183732')
  text(605,115+i*35,str(i+1)+'  '+['Cattle','Sheep','Horse','Goat','Camel'][i]+('' if p else '    ✓'))
 x,y=point(d)
 for dx in (-8,8):
  for dy in (-8,8):c.ellipse((x+dx-6,y+dy-6,x+dx+6,y+dy+6),fill='#122e35')
 c.rectangle((x-6,y-6,x+6,y+6),fill='#ff9639')
 text(605,365,f'Time     {t} s');text(605,400,f'Battery  {e}');text(605,435,'Push     '+str(act or '-'))
 text(20,513,'All animals home' if not any(a) else 'Recorded simulation    /    Drone: orange    /    Gate: right')
 frames.append(im)
frames[0].save('mission.gif',save_all=True,append_images=frames[1:],duration=[70]*(len(frames)-1)+[2600],loop=0)
