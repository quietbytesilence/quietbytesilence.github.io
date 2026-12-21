#!/usr/bin/env python3
"""Gera cópias PNG a partir dos recortes originais; não lê os retratos gerados."""
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
import argparse, hashlib, json
import numpy as np
from PIL import Image

def git_blob(b):
    return hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()

def process(data, amp):
    image=Image.open(BytesIO(data)).convert('RGB')
    a=np.asarray(image, dtype=np.int16)
    y=np.rint(a @ np.array([0.2126,0.7152,0.0722]))
    delta=np.rint(amp*np.sin(2*np.pi*(y/255-.5))).astype(np.int16)
    delta=np.clip(delta,-a.min(axis=2),255-a.max(axis=2))
    b=(a+delta[...,None]).astype(np.uint8)
    return image,b,int(np.abs(delta).max())

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('zip',type=Path)
    parser.add_argument('destino',type=Path)
    parser.add_argument('--piloto',type=int)
    args=parser.parse_args()
    (args.destino/'retratos').mkdir(parents=True,exist_ok=True)
    manifest={}
    with ZipFile(args.zip) as z:
        for i in ([args.piloto] if args.piloto else range(1,24)):
            k=f'{i:02d}'
            amp=14 if i in (21,23) else 10
            src=f'Corregedores/Originais/{k}.png'
            raw=z.read(src)
            image,b,max_delta=process(raw,amp)
            p=args.destino/'retratos'/f'{k}.png'
            Image.fromarray(b).save(p,optimize=True,icc_profile=image.info.get('icc_profile'))
            rendered=np.asarray(Image.open(p).convert('RGB'),dtype=np.int16)
            original=np.asarray(image,dtype=np.int16)
            diff=rendered-original
            assert rendered.shape==original.shape
            assert np.max(abs(diff))<=amp
            assert np.array_equal(diff[:,:,0],diff[:,:,1]) and np.array_equal(diff[:,:,1],diff[:,:,2])
            raw_out=p.read_bytes()
            manifest[k]={'fonte':f'../imagens/original-{k}.png','saida':f'retratos/{k}.png','largura':image.width,'altura':image.height,'delta_max':max_delta,'amplitude':amp,'bytes':len(raw_out),'git_sha':git_blob(raw_out),'fonte_git_sha':git_blob(raw)}
            if args.piloto:
                w,h=image.size
                c=Image.new('RGB',(2*w,h));c.paste(image,(0,0));c.paste(Image.fromarray(b),(w,0));c.save(args.destino/'piloto-lado-a-lado.png')
        if not args.piloto:
            (args.destino/'manifesto.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
if __name__=='__main__':main()
