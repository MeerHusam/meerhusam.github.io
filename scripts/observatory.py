"""Bake the landscape and the dust band for the observatory. Run from the project root."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.ndimage import zoom, gaussian_filter
rng=np.random.default_rng(91)
out=Path("public/observatory")
W,H=2560,820
x=np.linspace(0,1,W)
y=np.arange(H)[:,None]
def noise(h,w,size):
    z=rng.standard_normal((max(2,int(h/size)),max(2,int(w/size))))
    return zoom(z,(h/z.shape[0],w/z.shape[1]),order=1)
def rgb(c):
    return np.array(list(bytes.fromhex(c)))
def save(a,name,q):
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save(out/(name+'.webp'),quality=q,method=6)
# A mottled band of dust with a central dark lane
h,w=1120,2000
n=sum(noise(h,w,s)*s**.22 for s in (320,160,80,40,20,10,5,2))
a=np.linspace(0,1,w)[None,:]
b=np.linspace(0,1,h)[:,None]
d=b+1.38*a-1.41+.035*np.sin(a*11)
light=np.exp(-d*d*15)*(1-.82*np.exp(-75*np.abs(d+.005*n)))*np.clip(18+3*n+noise(h,w,1)*6,0,60)
sky=light[:,:,None]*np.array([.82,1,1.44])
for i in range(21000):
    u=rng.integers(w)
    v=int(h*(1.41-1.38*u/w+rng.normal(0,.21)))
    if 0<=v<h:sky[v,u]+=rng.random()**3*125
save(sky,"veil",84)
# Each ridge is a depth sweep of a rock surface with receding strata.
profiles=[
[.43,.34,.42,.36,.44,.37,.33,.35,.32,.38,.34,.36,.4,.42,.41,.4,.37,.34,.28,.31,.22],
[.35,.39,.49,.45,.51,.46,.42,.39,.42,.4,.44,.42,.44,.46,.44,.46,.41,.35,.34,.38,.31],
[.30,.37,.42,.49,.5,.47,.52,.46,.48,.53,.51,.54,.50,.52,.51,.46,.45,.41,.38,.27,.24],
[.36,.44,.46,.5,.58,.59,.54,.59,.6,.62,.63,.61,.59,.57,.56,.54,.51,.46,.39,.31,.27],
[.46,.52,.56,.63,.65,.66,.65,.71,.7,.69,.73,.71,.7,.64,.62,.59,.49,.48,.4,.33,.3],
[.43,.49,.56,.61,.65,.69,.75,.76,.8,.81,.8,.81,.78,.74,.7,.65,.59,.58,.51,.42,.38],
[.55,.61,.67,.72,.76,.82,.84,.88,.87,.88,.87,.85,.81,.79,.73,.68,.58,.55,.56,.57,.51]]
night=['b17c77','8d6371','634e66','3e3955','21243e','11182d','090e1d']
day=['eedfc6','cebfb2','af9e9a','927e77','776159','58464a','3a3341']
def base():
    return np.zeros((H,W,4),dtype=np.float32)
land=[base(),base()]
for i,p in enumerate(profiles):
    if i==5:
        for j,im in enumerate(land):save(im,['far','sunfar'][j],89)
        land=[base(),base()]
    z=456
    # Skewed multifractal ridges, lit from the centre of the valley
    elevation=np.interp(x,np.linspace(0,1,len(p)),p)*H
    depth=np.arange(z)[:,None]
    surface=elevation+depth*1.03
    for s in (160,80,40,20,10,5,2):
        layer=noise(z,W,s)
        shift=(depth*(x[None,:]-.6)*1.8).astype(int)
        surface+=np.abs(layer[np.arange(z)[:,None],(np.arange(W)+shift)%W])*s**.72*(.64+i*.11)
    surface-=30
    slope=np.gradient(gaussian_filter(surface,1.1),axis=1)
    lit=np.clip(slope*np.sign(.735-x)*.4,0,1)
    light=np.zeros((H,W))
    line=surface.min(axis=0).astype(int)
    for k in range(z):
        r=np.clip(surface[k].astype(int),0,H-4)
        for off in range(4):light[r+off,np.arange(W)]=lit[k]
    light=gaussian_filter(light,.55)*np.exp(-np.maximum(0,y-line)/90)
    mask=y>=line
    for j,im in enumerate(land):
        tint=rgb([night,day][j][i])
        haze=np.exp(-((x-.73)*3.7)**2)*(1-i/7)
        basecolor=tint*(.58+.44*np.minimum(x*1.8,1))[:,None]+haze[:,None]*[49,19,3]
        col=basecolor[None,:,:]+light[:,:,None]*([40,20,14] if not j else [90,68,31])*((7-i)/7+.28)
        col+=np.clip((y-line)/240,0,1)[:,:,None]*([22,11,10] if i<4 else [-7,-7,-9])
        col+=rng.normal(0,2.3,(H,W,1))
        im[mask,:3]=col[mask]
        im[mask,3]=255
    if i in (3,4):
        for _ in range(740):
            u=int(rng.normal(1470 if i==3 else 1210,330))
            if 1<u<W-1:
                v=line[u]+rng.integers(25,93)
                land[0][v:v+1,u:u+2,:3]=rgb('ffd998')*rng.uniform(.45,1)
    if i==6:
        # Place the dome on a rocky outcrop
        for j,im in enumerate(land):
            view=Image.fromarray(np.clip(im,0,255).astype('uint8'))
            draw=ImageDraw.Draw(view)
            u=int(.852*W)
            v=int(line[u-34:u+35].min())-8
            print("dome",u,v)
            c=('#090f1e','#443944')[j]
            draw.rectangle((u-38,v,u+38,v+54),fill=c)
            draw.rectangle((u-27,v-17,u+27,v),fill=c)
            draw.pieslice((u-26,v-43,u+26,v+9),180,360,fill=c,outline='#ba9279',width=1)
            draw.line((u-18,v-36,u-6,v-18),fill='#b58b74',width=3)
            draw.line((u-16,v-29,u-31,v-43),fill=c,width=6)
            for k in range(7):draw.rectangle((u-31+k*9,v+3,u-26+k*9,v+6),fill='#ffce82')
            draw.line((u+45,v+32,u+45,v-35),fill=c,width=2)
            draw.ellipse((u+44,v-36,u+46,v-34),fill='#ff794d')
            view.save(out/(['near','sunnear'][j]+'.webp'),quality=92,method=6)
