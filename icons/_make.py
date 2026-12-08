# Generates the icon set and the share image (dev helper; run from the project folder: python icons/_make.py)
import math, random
from PIL import Image, ImageDraw, ImageFilter, ImageFont
LIME=(198,255,61); WHITE=(237,237,237)

def mark(size):
    S=8; N=size*S
    im=Image.new('RGBA',(N,N),(0,0,0,255)); d=ImageDraw.Draw(im)
    u=N/64
    # rounded black tile edge
    # orbit ring (tilted ellipse) behind the triangle
    a=math.radians(-24); pts=[]
    for i in range(0,361,3):
        t=math.radians(i); x=26*math.cos(t); y=10*math.sin(t)
        pts.append(((32+x*math.cos(a)-y*math.sin(a))*u,(33+x*math.sin(a)+y*math.cos(a))*u))
    d.line(pts+[pts[0]],fill=LIME+(150,),width=int(2.2*u),joint='curve')
    # triangle ore
    tri=[(32*u,12*u),(50*u,44*u),(14*u,44*u),(32*u,12*u)]
    d.line(tri,fill=WHITE,width=int(3.2*u),joint='curve')
    # moon on the ring
    d.ellipse([(49.3-3.4)*u,(19.1-3.4)*u,(49.3+3.4)*u,(19.1+3.4)*u],fill=LIME)
    return im.resize((size,size),Image.LANCZOS)

for n,s in [('icon-512.png',512),('icon-192.png',192),('apple-touch-icon.png',180),('favicon-32.png',32)]:
    mark(s).convert('RGB').save('icons/'+n,optimize=True)
mark(256).convert('RGB').save('favicon.ico',sizes=[(16,16),(32,32),(48,48)])

# ---------- share image 1200x630 ----------
W,H=1200,630; S=2
base=Image.new('RGB',(W*S,H*S),(0,0,0))
# soft palette glow behind the star
glow=Image.new('RGB',(W*S,H*S),(0,0,0)); g=ImageDraw.Draw(glow)
for r,c in [(330,(14,18,46)),(240,(26,22,70)),(150,(46,24,92))]:
    g.ellipse([(W*.5*S)-r*S,(H*.37*S)-r*S,(W*.5*S)+r*S,(H*.37*S)+r*S],fill=c)
glow=glow.filter(ImageFilter.GaussianBlur(70*S)); base=Image.blend(base,glow,1.0)

def lines_layer(segs,color,width):
    L=Image.new('RGBA',(W*S,H*S),(0,0,0,0)); d=ImageDraw.Draw(L)
    for (x1,y1),(x2,y2) in segs: d.line([(x1*S,y1*S),(x2*S,y2*S)],fill=color,width=int(width*S))
    return L
def composite(base,layer,blur=0):
    if blur:
        glowl=layer.filter(ImageFilter.GaussianBlur(blur*S)); base.paste(glowl,(0,0),glowl)
    base.paste(layer,(0,0),layer); return base

# an icosahedron wireframe as the hero star
phi=(1+5**.5)/2
V=[(-1,phi,0),(1,phi,0),(-1,-phi,0),(1,-phi,0),(0,-1,phi),(0,1,phi),(0,-1,-phi),(0,1,-phi),(phi,0,-1),(phi,0,1),(-phi,0,-1),(-phi,0,1)]
E=[(i,j) for i in range(12) for j in range(i+1,12) if abs(sum((a-b)**2 for a,b in zip(V[i],V[j]))-4)<1e-6]
def rot(p,ax,ay):
    x,y,z=p; c,s=math.cos(ax),math.sin(ax); y,z=y*c-z*s,y*s+z*c
    c,s=math.cos(ay),math.sin(ay); x,z=x*c+z*s,z*c-x*s; return x,y,z
def hero(scale,ax,ay,cx,cy):
    P=[rot(v,ax,ay) for v in V]; out=[]
    for i,j in E:
        a,b=P[i],P[j]; f1=4/(4+a[2]); f2=4/(4+b[2])
        out.append(((cx+a[0]*scale*f1,cy+a[1]*scale*f1),(cx+b[0]*scale*f2,cy+b[1]*scale*f2)))
    return out
cx,cy=W*.5,H*.37
for sc,ax,ay,col,w in [(88,.5,.3,(120,70,255,255),3),(58,.9,1.1,(255,90,200,255),3),(33,.2,.7,(255,255,255,255),3)]:
    segs=hero(sc,ax,ay,cx,cy)
    base=composite(base,lines_layer(segs,col,w),blur=7)

# real constellation figures at the corners (Orion left, Ursa Major right)
def fig(pts,edges,ox,oy,s,col):
    P=[(ox+x*s,oy+y*s) for x,y in pts]; segs=[(P[a],P[b]) for a,b in edges]
    base2=lines_layer(segs,col+(150,),1.6)
    return P,base2
ORION=([(0,-.95),(-.55,-.8),(.55,-.75),(-.25,.05),(0,0),(.25,-.05),(-.5,.85),(.55,.8)],[(0,1),(0,2),(1,3),(2,5),(3,4),(4,5),(3,6),(5,7)])
DIPPER=([(.9,-.3),(.75,.25),(.25,.3),(.2,-.15),(-.2,-.2),(-.55,-.35),(-.95,-.1)],[(0,1),(1,2),(2,3),(3,0),(3,4),(4,5),(5,6)])
for (pts,ed),ox,oy,s in [(ORION,170,170,105),(DIPPER,1030,160,120)]:
    P,lay=fig(pts,ed,ox,oy,s,(170,200,255)); base=composite(base,lay,blur=2)
    d=ImageDraw.Draw(base)
    for x,y in P: d.ellipse([(x-5)*S,(y-5)*S,(x+5)*S,(y+5)*S],fill=(255,255,255))
# faint background stars
random.seed(7); d=ImageDraw.Draw(base)
for _ in range(120):
    x,y=random.random()*W,random.random()*H; r=random.choice([1,1,1.5,2]); a=random.randint(60,170)
    d.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=(a,a,a))
img=base.resize((W,H),Image.LANCZOS); d=ImageDraw.Draw(img)
def text_spaced(txt,cx,y,font,fill,sp):
    w=sum(d.textlength(c,font=font)+sp for c in txt)-sp; x=cx-w/2
    for c in txt: d.text((x,y),c,font=font,fill=fill); x+=d.textlength(c,font=font)+sp
big=ImageFont.truetype('C:/Windows/Fonts/consolab.ttf',112); small=ImageFont.truetype('C:/Windows/Fonts/consola.ttf',27)
text_spaced('OREBIT',W/2,418,big,(240,240,240),34)
text_spaced('MINE ORE. MERGE IT. LIGHT THE STARS.',W/2,552,small,(150,150,150),6)
img.save('icons/og-image.png',optimize=True)
print('done')
