import cv2,numpy as np
from common import *
T=np.load('fotos/T.npy')
class Data:
    """Nur Trainingsrunden. Zufällige Ausschnitte, Licht, und Pfeile einer anderen Trainingsrunde dazu."""
    def __init__(s,ids,seed):
        s.r=np.random.default_rng(seed);s.ids=ids;G=np.load('fotos/G44.npy',mmap_mode='r');s.G={i:np.array(G[i-1],np.float32) for i in ids}
        s.im={i:cv2.imread(f"fotos/{L[i-1]['asset']}.jpg") for i in ids}
        med=np.median(np.array([s.G[i][280:1540,100:1080] for i in ids if i>7 and i!=12]),0)
        s.M={}
        for i in ids:
            D=np.zeros((1920,1080),np.float32);D[280:1540,100:1080]=cv2.GaussianBlur(np.abs(s.G[i][280:1540,100:1080]-med).max(2),(0,0),1)
            m=(D>(12 if i>7 else 22)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((4,4),np.uint8));band=np.zeros_like(m)
            for v in L[i-1]['vis']:
                x,y=v['ref'];cv2.fillPoly(band,[np.array([[x+3,y-4],[x+3,y+4],[x-60,y+26],[x-215,y+45],[x-215,y-130],[x-150,y-125],[x-60,y-45]],np.int32)],1)
            m=cv2.morphologyEx(m&band,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))
            n,lab,st,_=cv2.connectedComponentsWithStats(m);keep=np.zeros_like(m)
            for k in range(1,n):
                if st[k,4]>250:keep[lab==k]=1
            for v in L[i-1]['vis']: # dunkle Spitze mit dem Schaft verbinden
                x,y=v['ref'];ys,xs=np.nonzero(keep[int(y)-16:int(y)+13,max(0,int(x)-22):int(x)+2])
                if len(xs):
                    a=xs.max();b=ys[xs>=a-1].mean();cv2.line(keep,(max(0,int(x)-22)+int(a),int(y)-16+int(b)),(int(x),int(y)),1,4)
            s.M[i]=keep
    def sample(s):
        r=s.r;i=int(r.choice(s.ids));P=[v['ref'] for v in L[i-1]['vis']];base=s.im[i];H0=np.linalg.inv(T[i-1])
        src=[k for k in s.ids if k!=i and k>7 and k<38 and k not in (11,12,24,27,33,34)]
        if r.random()<.55:
            j=int(r.choice(src));dx,dy=r.uniform(-60,70),r.uniform(-90,110)
            A=np.float32([[1,0,dx],[0,1,dy]]);m=cv2.warpAffine(s.M[j].astype(np.float32),A,(1080,1920));m=cv2.GaussianBlur(m,(0,0),.8);g=cv2.warpAffine(s.G[j],A,(1080,1920))
            base=s.G[i]*(1-m[...,None])+g*m[...,None];H0=np.eye(3)
            P=[p for p in P if m[int(p[1])-2:int(p[1])+3,int(p[0])-2:int(p[0])+3].mean()<.35]+[(v['ref'][0]+dx,v['ref'][1]+dy) for v in L[j-1]['vis']]
        b=box(Hr);z=800/(b[2]*r.uniform(.9,1.18));c=np.array([b[0]+b[2]/2,b[1]+b[2]/2])+r.uniform(-.05,.05,2)*b[2]
        a=np.radians(r.normal(0,3));sh=r.normal(0,.03,2);A=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]])@np.array([[1,sh[0]],[sh[1],1]])*z
        K=np.eye(3);K[:2,:2]=A;K[:2,2]=400-A@c;Pj=np.eye(3);Pj[2,:2]=r.normal(0,5e-5,2);C=np.array([[1,0,400],[0,1,400],[0,0,1.]]);K=C@Pj@np.linalg.inv(C)@K
        o=cv2.warpPerspective(base.astype(np.float32),K@np.linalg.inv(np.eye(3)) if H0 is None else K@np.linalg.inv(H0),(800,800),flags=cv2.INTER_LINEAR)
        o=np.clip(o,0,255)/255;o=o**r.uniform(.75,1.35)*r.uniform(.65,1.25)*(1+r.normal(0,.05,3))
        if r.random()<.35:o=cv2.GaussianBlur(o,(0,0),r.uniform(.3,1.0))
        o=np.clip(255*(o+r.normal(0,r.uniform(0,.02),o.shape)),0,255).astype(np.uint8)
        if r.random()<.5:o=cv2.imdecode(cv2.imencode('.jpg',o,[1,int(r.uniform(55,95))])[1],1)
        y=[[4,*q] for q in ap(K,np.array(P))]+[[k,*ap(K@Hr,polar(170,d))[0]] for k,d in CAL.items()]
        y=[q for q in y if 4<q[1]<796 and 4<q[2]<796]
        return o,np.array(y,np.float32)
