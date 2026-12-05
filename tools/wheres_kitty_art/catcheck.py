import cv2,numpy as np,json,sys,time
sc=sys.argv[1]; ids=[int(x) for x in sys.argv[2:]]
m=cv2.imread(f'out/{sc}-masks.png',0); f=cv2.imread(f'out/{sc}-final.webp'); l=cv2.imread(f'out/{sc}-lines.webp')
col=cv2.resize(cv2.imread(f'{sc}-color.jpg'),(1920,1080)); meta=json.load(open(f'out/{sc}-cats.json'))
rows=[]
for i in ids:
    b=meta[i-1]['bbox']; p=40; X0,Y0,X1,Y1=max(0,b[0]-p),max(0,b[1]-p),min(1920,b[2]+p),min(1080,b[3]+p)
    sel=(m==i)[...,None]; tap=np.where(sel,f,l); ov=col.copy(); ov[m==i]=(255,0,255)
    rows.append(np.hstack([cv2.resize(x[Y0:Y1,X0:X1],(300,int(300*(Y1-Y0)/(X1-X0))),interpolation=cv2.INTER_CUBIC) for x in (tap,col,ov)]))
out=f'checks/{sc}-cat-{"-".join(map(str,ids))}-{time.strftime("%H%M%S")}.png'; cv2.imwrite(out,np.vstack([cv2.resize(r,(900,r.shape[0]*900//r.shape[1])) for r in rows])); print(out)
