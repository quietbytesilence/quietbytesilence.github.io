#!/usr/bin/env python3
"""Prova de colorização manual por máscaras, com luminância fotográfica preservada."""
import argparse,hashlib,json
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
W=np.array([.2126,.7152,.0722],dtype=np.float32)
# Linhas: (altura, limite esquerdo, limite direito), em décimos da imagem.
# Máscaras desenhadas sobre os recortes, encerradas antes do colarinho.
ROWS={
 1:[(0.62,3.15,5.75),(0.98,2.72,6.53),(1.55,2.57,6.90),(2.58,2.62,7.03),(3.48,3.05,6.55),(4.05,3.45,5.97),(4.51,3.69,5.60),(4.71,3.87,4.72)],
 2:[(2.47,4.04,5.27),(2.66,3.42,5.84),(3.13,3.06,6.42),(3.85,2.86,6.62),(4.50,3.28,6.21),(5.06,3.84,5.76),(5.51,4.15,5.56),(5.88,4.61,5.17)],
 3:[(1.60,4.05,5.84),(1.83,3.30,6.05),(2.40,3.05,6.66),(3.18,2.86,6.98),(4.05,3.08,6.83),(4.68,3.48,6.20),(5.13,3.43,5.98),(5.54,4.02,5.25)],
 4:[(1.28,4.04,6.21),(1.63,3.51,6.84),(2.35,3.37,7.05),(3.10,3.36,7.28),(4.08,3.62,6.78),(4.58,4.20,6.32),(4.98,4.47,6.15),(5.12,5.17,5.91)],
 5:[(1.64,4.40,6.10),(2.00,3.63,6.55),(2.71,3.32,7.02),(3.43,3.03,7.28),(4.20,3.43,6.99),(4.84,3.99,6.34),(5.37,4.25,6.29),(5.68,4.66,5.87)],
 6:[(1.49,4.50,5.65),(1.83,3.63,6.00),(2.58,3.36,6.49),(3.37,3.17,6.81),(4.15,3.47,6.57),(4.80,3.77,6.22),(5.32,4.17,5.78),(5.50,4.75,5.36)],
 7:[(1.67,4.12,5.61),(1.99,3.35,6.27),(2.65,3.12,6.65),(3.48,2.91,7.04),(4.20,3.27,6.70),(4.82,3.56,6.24),(5.43,3.90,5.76),(5.73,4.38,5.54)],
 8:[(3.02,4.04,6.14),(3.25,3.72,6.53),(3.79,3.55,6.79),(4.39,3.51,6.92),(5.04,3.74,6.59),(5.58,4.20,6.30),(6.01,4.70,5.95)],
 9:[(2.00,4.32,5.94),(2.40,3.43,6.60),(3.09,3.12,6.87),(3.91,2.96,7.22),(4.55,3.46,6.84),(5.01,3.90,6.40),(5.45,4.13,6.08),(5.61,4.54,5.84)],
10:[(2.47,4.00,6.02),(2.73,3.56,6.40),(3.34,3.19,6.77),(3.94,2.66,7.02),(4.39,2.71,6.96),(4.72,2.91,6.75),(4.95,3.67,6.48),(5.58,3.83,5.96),(6.05,3.92,5.87),(6.37,4.39,5.60)],
11:[(1.88,4.22,6.08),(2.17,3.64,6.51),(2.86,3.25,6.83),(3.59,3.01,7.09),(4.32,3.33,6.84),(4.96,3.77,6.32),(5.44,4.08,6.01),(5.63,4.65,5.62)],
12:[(1.94,4.57,5.83),(2.21,3.86,6.40),(2.80,3.41,6.71),(3.56,3.06,7.05),(4.19,3.10,7.06),(5.04,3.55,6.70),(5.69,4.02,6.37),(6.21,4.24,5.66),(6.35,4.61,5.31)],
13:[(1.75,4.46,5.66),(2.04,3.94,6.27),(2.71,3.58,6.71),(3.43,3.32,6.98),(4.14,3.39,6.91),(4.85,3.85,6.48),(5.49,4.07,6.10),(5.89,4.58,5.91)],
14:[(1.78,5.89,6.30),(2.02,4.79,6.76),(2.34,3.76,6.87),(3.18,3.31,7.16),(3.91,3.25,7.42),(4.72,3.55,7.12),(5.47,3.92,6.62),(5.99,4.34,6.38),(6.20,4.94,5.77)],
15:[(1.18,4.46,5.56),(1.46,3.85,6.26),(2.11,3.41,6.75),(2.91,3.20,7.03),(3.57,3.25,7.12),(4.26,3.51,6.67),(4.86,3.90,6.22),(5.42,4.23,5.96),(5.63,4.69,5.42)],
17:[(1.98,4.60,5.72),(2.24,3.69,6.33),(2.93,3.23,6.90),(3.68,3.12,7.21),(4.42,3.38,6.98),(5.17,3.77,6.54),(5.76,4.18,6.31),(6.28,4.48,6.02),(6.48,5.03,5.75)],
18:[(1.23,5.55,7.15),(1.62,4.86,7.87),(2.23,4.50,8.30),(2.98,4.29,8.48),(3.66,4.49,8.30),(4.41,4.86,7.71),(5.02,5.15,6.90),(5.48,5.36,6.66),(5.68,5.96,6.50)],
19:[(2.25,4.34,5.61),(2.55,3.62,6.22),(3.15,3.30,6.61),(3.83,2.99,7.08),(4.52,3.21,6.85),(5.17,3.70,6.52),(5.89,4.16,6.10),(6.18,4.75,5.87)],
20:[(1.60,4.37,5.29),(1.87,3.53,6.37),(2.52,3.13,6.74),(3.36,2.81,7.15),(4.17,2.95,6.97),(4.99,3.39,6.56),(5.74,3.63,6.38),(6.21,4.26,5.90),(6.44,4.49,5.62)],
21:[(0.50,4.88,5.73),(0.76,4.05,6.28),(1.29,3.54,6.77),(2.10,3.30,7.02),(2.94,3.12,7.44),(3.70,3.20,7.17),(4.53,3.53,6.69),(5.18,3.81,6.37),(5.60,4.40,5.97)],
23:[(1.20,4.25,5.18),(1.46,3.83,5.86),(1.88,3.52,6.48),(2.72,3.24,6.72),(3.61,3.25,6.96),(4.45,3.59,6.63),(5.14,3.75,6.34),(5.60,4.10,6.07),(5.73,4.55,5.75)]
}
ROWS[16]=ROWS[14];ROWS[22]=ROWS[20]
def chroma(coeff):
 t=np.array(coeff,dtype=np.float32)
 return t-(t@W)
def colorize(raw,k):
 im=Image.open(BytesIO(raw)).convert('RGB')
 w,h=im.size
 arr=np.asarray(im,dtype=np.float32)
 y=arr@W
 poly=[(round(w*l/10),round(h*y2/10)) for y2,l,r in ROWS[k]]+[(round(w*r/10),round(h*y2/10)) for y2,l,r in ROWS[k][::-1]]
 s=Image.new('L',(w,h))
 ImageDraw.Draw(s).polygon(poly,fill=255)
 margin=max(6,round(w*.014))
 f=np.asarray(s.filter(ImageFilter.GaussianBlur(margin/2)),dtype=np.float32)/255
 # Limite duro abaixo da última linha: uniforme e insígnias ficam neutros.
 bottom=int(ROWS[k][-1][0]*h/10)+margin
 f[bottom:,:]=0
 # Reduz intensidade em sombra, branco de reflexo, cabelo, óculos escuros.
 tonal=np.clip((y-34)/82,0,1)*np.clip((245-y)/42,0,1)
 warm=chroma([29,3,-23])
 pigment=tonal[:,:,None]*f[:,:,None]*warm
 # Neutralidade no uniforme: nenhuma cor é atribuída a medalhas, bordados e botões.
 out=np.rint(np.clip(y[:,:,None]+pigment,0,255)).astype(np.uint8)
 assert np.max(np.abs(out.astype(np.float32)@W-y))<1.1
 assert (out[bottom:,:,0]==out[bottom:,:,1]).all() and (out[bottom:,:,1]==out[bottom:,:,2]).all()
 return im,out,round(float(np.abs(out.astype(np.float32)@W-y).max()),3),bottom
def blob(b):return hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()
def main():
 p=argparse.ArgumentParser()
 p.add_argument('zip',type=Path);p.add_argument('destino',type=Path);p.add_argument('--piloto',type=int)
 a=p.parse_args()
 (a.destino/'retratos').mkdir(parents=True,exist_ok=True)
 results={}
 with ZipFile(a.zip) as z:
  for k in ([a.piloto] if a.piloto else range(1,24)):
   no=f'{k:02d}';origin=z.read(f'Corregedores/Originais/{no}.png')
   source,buf,error,end=colorize(origin,k)
   pic=Image.fromarray(buf);path=a.destino/'retratos'/f'{no}.png';pic.save(path,optimize=True)
   results[no]={'origem':f'../../imagens/original-{no}.png','arquivo':f'retratos/{no}.png','sha':blob(path.read_bytes()),'sha_origem':blob(origin),'bytes':path.stat().st_size,'erro_max_luminancia':error,'altura_neutra_a_partir_de_px':end}
   if a.piloto:
    w,h=source.size;c=Image.new('RGB',(w*2,h));c.paste(source,(0,0));c.paste(pic,(w,0));c.save(a.destino/'piloto.png')
 if not a.piloto:(a.destino/'manifesto.json').write_text(json.dumps(results,indent=2)+'\n')
if __name__=='__main__':main()
