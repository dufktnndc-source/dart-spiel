import json,numpy as np
from tiles import R
T=np.load('fotos/T.npy');INV=np.load('fotos/ref_inv.npy');inv=np.load('fotos/inv.npy')
ORD=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5]
def field(x,y):
    r=np.hypot(x,y)
    if r<=7.15:return 'Bull'
    if r<=16.7:return '25'
    if r>170:return 'Aus'
    n=ORD[int(((np.degrees(np.arctan2(x,-y))+9)%360)//18)]
    return ('T' if 97.4<=r<=107.4 else 'D' if r>=160 else '')+str(n)
# Korrekturen im Referenzbild; None = Spitze verdeckt
K={(1,'c'):(562.5,800),(3,'c'):(464,719.5),(6,'a'):None,(7,'c'):(485,634),(9,'c'):(427,1030),(10,'a'):(463,870),(10,'c'):(463.5,882),(12,'c'):(542,1053),
(14,'a'):None,(14,'b'):(484,665),(16,'a'):(410.5,971),(17,'a'):None,(18,'c'):None,(21,'c'):(475.5,798),(22,'c'):(485,706.5),(26,'a'):None,(30,'b'):None,(30,'c'):(514.5,764),
(33,'a'):(320.5,1005),(33,'b'):(313,910),(35,'a'):(510,854),(36,'a'):(448.6,747.8)}
Hi=np.linalg.inv(INV);out=[];bad=0
for i,d in enumerate(R,1):
    v=d['data'];p=[];hid=[]
    for n,s in zip('abc',v['soll']):
        if (i,n) in K:
            q=K[(i,n)]
            if q is None:hid.append(s['f']);continue
        else:
            e=T[i-1]@np.array([s['x']*1080,s['y']*1920,1]);q=e[:2]/e[2]
        m=Hi@np.array([q[0],q[1],1.]);m=m[:2]/m[2];f=field(*m)
        if f!=s['f']:print(i,n,'soll',s['f'],'Ring liegt in',f,np.round(m,1));bad+=1
        im=np.linalg.inv(T[i-1])@np.array([q[0],q[1],1.]);im=im[:2]/im[2]
        p.append(dict(f=s['f'],ref=[float(a) for a in q],img=[float(a) for a in im],mm=[float(a) for a in m]))
    out.append(dict(i=i,asset=v['asset'],vis=p,hid=hid,inv=inv[i-1].ravel().tolist(),app=[a['f'] for a in v['app']],soll=[s['f'] for s in v['soll']]))
json.dump(out,open('fotos/labels.json','w'));print(sum(len(o['vis']) for o in out),'sichtbar',sum(len(o['hid']) for o in out),'verdeckt',bad,'abweichend')
