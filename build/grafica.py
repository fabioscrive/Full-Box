"""Icona, copertine per Steam e immagine dell'app, a partire da scatola.png (resa 3D: cartella scatola/)."""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b=Image.open('scatola.png').convert('RGBA'); b=b.crop(b.getbbox())
def fondo(w,h,cx,cy):
    y,x=np.mgrid[0:h,0:w].astype(np.float32); d=np.sqrt(((x-cx)/max(w,h))**2+((y-cy)/max(w,h))**2); t=np.clip(d/.75,0,1)[...,None]
    c=np.array([34,96,99])*(1-t)+np.array([8,28,32])*t; c+=np.random.default_rng(1).normal(0,.9,(h,w,1)); return Image.fromarray(np.clip(c,0,255).astype(np.uint8)).convert('RGBA')
def metti(im,h,cx,base):
    o=b.resize((int(b.width*h/b.height),h),Image.LANCZOS); s=Image.new('L',im.size,0); w=o.width
    ImageDraw.Draw(s).ellipse((cx-w*.36,base-h*.07,cx+w*.40,base+h*.045),fill=150); s=s.filter(ImageFilter.GaussianBlur(h*.03)); im.paste(Image.new('RGBA',im.size,(3,12,14,255)),(0,0),s)
    im.alpha_composite(o,(int(cx-w/2),int(base-h))); return im
def testo(im,s,size,x,y,a='mm',bold=True,col='#fff4e2'):
    f=ImageFont.truetype('/usr/share/fonts/truetype/google-fonts/Poppins-%s.ttf'%('Bold' if bold else 'Regular'),size); ImageDraw.Draw(im).text((x,y),s,font=f,fill=col,anchor=a)
os.makedirs('../grafica-steam',exist_ok=True); S='../grafica-steam/'; K='Client non ufficiale per Xbox Cloud Gaming'
q=Image.new('RGBA',(max(b.size),)*2,(0,0,0,0)); q.alpha_composite(b,((q.width-b.width)//2,(q.height-b.height)//2)); q.resize((640,640),Image.LANCZOS).save('../src/scatola.png')
ic=metti(fondo(1024,1024,512,480),860,512,945); k=Image.new('L',(1024,1024),0); ImageDraw.Draw(k).rounded_rectangle((0,0,1023,1023),200,fill=255); ic.putalpha(k); ic.resize((512,512),Image.LANCZOS).save('icon.png')
c=metti(fondo(600,900,300,360),540,300,655); testo(c,'Full-Box!',92,300,755); testo(c,K,23,300,828,bold=False,col='#cfe3e0'); c.convert('RGB').save(S+'copertina-verticale.png')
c=metti(fondo(920,430,230,215),370,225,405); testo(c,'Full-Box!',84,455,190,'lm'); testo(c,K,20,459,262,'lm',False,'#cfe3e0'); c.convert('RGB').save(S+'copertina-orizzontale.png')
metti(fondo(1920,620,1440,300),560,1440,600).convert('RGB').save(S+'sfondo.png')
l=Image.new('RGBA',(900,240),(0,0,0,0)); testo(l,'Full-Box!',170,450,120); l.save(S+'logo.png')
