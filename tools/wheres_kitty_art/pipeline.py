"""Where's Kitty art pipeline (one scene).
usage: python pipeline.py <scene>   reads <scene>-color.jpg, <scene>-lines.jpg, <scene>-cats.json
cats.json: [{"label":..., "box":[x0,y0,x1,y1]} ...] in 1024-wide display coords (scaled to source).
writes out/<scene>-lines.webp, out/<scene>-final.webp, out/<scene>-masks.png, out/<scene>-cats.json, checks/*.png
"""
import cv2,numpy as np,json,sys,os
from segment_anything import sam_model_registry,SamPredictor
sc=sys.argv[1]; W,H=1920,1080
import time; TS=time.strftime('%H%M%S')
os.makedirs('out',exist_ok=True); os.makedirs('checks',exist_ok=True)
col0=cv2.imread(f'{sc}-color.jpg'); h0,w0=col0.shape[:2]; k=w0/1024
ln0=cv2.resize(cv2.imread(f'{sc}-lines.jpg',0),(w0,h0),interpolation=cv2.INTER_AREA)
cats=json.load(open(f'{sc}-cats.json'))
# --- alignment check
g=cv2.cvtColor(col0,cv2.COLOR_BGR2GRAY); ec=cv2.Canny(cv2.GaussianBlur(g,(3,3),0),30,90)
el=ln0<140; d=cv2.distanceTransform(255-ec,cv2.DIST_L2,3)
print('alignment: ink within 1.5px of a color edge = %.1f%%'%(100*(d[el]<=1.5).mean()))
# --- SAM masks at source resolution
sam=sam_model_registry['vit_b'](checkpoint='/workspace/sam-weights/sam_vit_b_01ec64.pth')
P=SamPredictor(sam); P.set_image(cv2.cvtColor(col0,cv2.COLOR_BGR2RGB))
soft=[]
for i,ct in enumerate(cats):
    x0,y0,x1,y1=[v*k for v in ct['box']]
    pts=[[ (x0+x1)/2,(y0+y1)/2 ]]+[[p[0]*k,p[1]*k] for p in ct.get('fg',[])]
    neg=[[p[0]*k,p[1]*k] for p in ct.get('bg',[])]
    coords=np.array(pts+neg,float); labels=np.array([1]*len(pts)+[0]*len(neg))
    if ct.get('nocenter'): coords=coords[1:]; labels=labels[1:]
    ms,scs,_=P.predict(point_coords=coords if len(coords) else None,point_labels=labels if len(coords) else None,box=np.array([x0,y0,x1,y1]),multimask_output=True)
    j=int(np.argmax(scs)) if 'pick' not in ct else ct['pick']
    f=ms[j].astype(np.uint8)
    n,lb,st,_=cv2.connectedComponentsWithStats(f)
    if n>1: f=(lb==1+np.argmax(st[1:,4])).astype(np.uint8)
    cn,_=cv2.findContours(f,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); f=np.zeros_like(f); cv2.drawContours(f,cn,-1,1,-1)
    up=cv2.resize(f.astype(np.float32),(W,H),interpolation=cv2.INTER_LINEAR)
    soft.append(up>0.5)
    print(i+1,ct['label'],'sam score %.3f'%scs[j],'width %.1f%% of picture'%(100*(np.ptp(np.where(f.any(0))[0])+1)/w0))
# --- line art: upscale, thicken a little, pure white paper
ln=cv2.resize(ln0,(W,H),interpolation=cv2.INTER_LANCZOS4).astype(np.float32)
thick=cv2.erode(ln,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3)))
ln=0.5*ln+0.5*thick
ln=np.clip((ln-40)/(205-40),0,1)**1.3
lines=(ln*255).astype(np.uint8)
col=cv2.resize(col0,(W,H),interpolation=cv2.INTER_LANCZOS4)
col=cv2.addWeighted(col,1.35,cv2.GaussianBlur(col,(0,0),1.2),-0.35,0)  # gentle unsharp after upscale
L3=np.dstack([ln]*3)
final=(col.astype(np.float32)*(0.45+0.55*L3))
# --- per-cat core + ink ring; mask covers core+ring, final carries the ring
INK=np.array([38,42,48],np.float32); E=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)); R=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9))
mask=np.zeros((H,W),np.uint8); meta=[]
for i,m in enumerate(soft):
    core=cv2.erode(m.astype(np.uint8),E); full=cv2.dilate(core,R); ring=(full-core).astype(np.float32)
    r=cv2.GaussianBlur(ring,(3,3),0)[...,None]*0.9
    final=np.minimum(final,final*(1-r)+INK*r)
    sel=(full>0)&(mask==0); mask[sel]=i+1
    ys,xs=np.where(mask==i+1)
    meta.append({'id':i+1,'label':cats[i]['label'],'x':int(xs.mean()),'y':int(ys.mean()),'r':int(max(np.ptp(xs),np.ptp(ys))/2),'bbox':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())]})
final=final.clip(0,255).astype(np.uint8)
cv2.imwrite(f'out/{sc}-lines.webp',lines,[cv2.IMWRITE_WEBP_QUALITY,90])
cv2.imwrite(f'out/{sc}-final.webp',final,[cv2.IMWRITE_WEBP_QUALITY,90])
cv2.imwrite(f'out/{sc}-masks.png',mask,[cv2.IMWRITE_PNG_COMPRESSION,9])
json.dump(meta,open(f'out/{sc}-cats.json','w'),indent=0)
# --- checks: per cat hidden / tapped (exact game composite) / final, plus SAM overlay
fin_r=cv2.imread(f'out/{sc}-final.webp'); lin_r=cv2.imread(f'out/{sc}-lines.webp')
rows=[]
for c_ in meta:
    x0,y0,x1,y1=c_['bbox']; p=45; X0,Y0,X1,Y1=max(0,x0-p),max(0,y0-p),min(W,x1+p),min(H,y1+p)
    sel=(mask==c_['id'])[...,None]
    tap=np.where(sel,fin_r,lin_r)
    ov=col.copy(); ov[mask==c_['id']]=(255,0,255); ov=cv2.addWeighted(col,0.55,ov,0.45,0)
    t=[cv2.resize(x[Y0:Y1,X0:X1],(int((X1-X0)*230/(Y1-Y0)),230),interpolation=cv2.INTER_CUBIC) for x in (lin_r,tap,fin_r,ov)]
    rows.append(np.hstack([cv2.copyMakeBorder(x,3,3,3,3,0,value=(90,90,90)) for x in t]))
wm=max(r.shape[1] for r in rows)
rows=[cv2.copyMakeBorder(r,0,0,0,wm-r.shape[1],0,value=(255,255,255)) for r in rows]
half=(len(rows)+1)//2
cv2.imwrite(f'checks/{sc}-closeups-a-{TS}.png',np.vstack(rows[:half])); cv2.imwrite(f'checks/{sc}-closeups-b-{TS}.png',np.vstack(rows[half:]))
print(json.dumps(meta))
