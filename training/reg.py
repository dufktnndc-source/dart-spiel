# Alle Bilder auf ein Referenzbild ausrichten, Kalibrierung mitteln
import json,cv2,numpy as np
from tiles import R
def gray(v):
    g=cv2.imread(f"fotos/{v['asset']}.jpg",0);return cv2.createCLAHE(3,(8,8)).apply(g)
det=cv2.SIFT_create(4000);ref=15
F=[]
for d in R:
    g=gray(d['data']);m=np.zeros_like(g);cv2.ellipse(m,(600,890),(420,570),0,0,360,255,-1);F.append(det.detectAndCompute(g,m))
bf=cv2.BFMatcher();T=[]
for i,(k,de) in enumerate(F):
    ms=[a for a,b in bf.knnMatch(de,F[ref][1],k=2) if a.distance<.75*b.distance]
    A=np.float32([k[m.queryIdx].pt for m in ms]);B=np.float32([F[ref][0][m.trainIdx].pt for m in ms])
    # nur Punkte auf der Scheibenebene (Zahlenring und innen)
    inv=np.array(R[ref]['data']['inv']).reshape(3,3);q=(np.linalg.inv(inv)@np.c_[B,np.ones(len(B))].T);q=q[:2]/q[2];ok=np.hypot(*q)<178
    H,s=cv2.findHomography(A[ok],B[ok],cv2.USAC_MAGSAC,1.0,maxIters=10000,confidence=.9999)
    T.append(H);n=int(s.sum())
    p=cv2.perspectiveTransform(A[ok][s[:,0]>0][None],H)[0];print(i+1,n,round(float(np.median(np.hypot(*(p-B[ok][s[:,0]>0]).T))),2),end=' | ')
# Kalibrierpunkte jeder Aufnahme ins Referenzbild
pol=lambda r,a:np.array([r*np.sin(np.radians(a)),-r*np.cos(np.radians(a)),1.])
W=[pol(170,a) for a in range(-9,351,18)]+[pol(107.4,a) for a in range(-9,351,18)]
Q=[]
for d,H in zip(R,T):
    e=H@np.array(d['data']['inv']).reshape(3,3)@np.array(W).T;Q.append((e[:2]/e[2]).T)
Q=np.array(Q);med=np.median(Q,0);print('\nStreuung px je Bild',np.round(np.median(np.hypot(*(Q-med).transpose(2,0,1)),1),1))
INV,_=cv2.findHomography(np.array(W)[:,:2],med)
np.save('fotos/ref_inv.npy',INV);np.save('fotos/T.npy',np.array(T))
out=[(np.linalg.inv(H)@INV) for H in T];out=[o/o[2,2] for o in out]
np.save('fotos/inv.npy',np.array(out))
