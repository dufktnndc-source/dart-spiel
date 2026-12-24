import json,cv2,numpy as np
L=json.load(open('fotos/labels.json'));Hr=np.load('fotos/ref_inv.npy')
CAL={0:-9,1:171,2:261,3:81,5:297,6:117}
polar=lambda r,a:np.array([r*np.sin(np.radians(a)),-r*np.cos(np.radians(a))])
def ap(H,P):
    P=np.atleast_2d(P);e=H@np.c_[P,np.ones(len(P))].T;return (e[:2]/e[2]).T
def box(inv):
    p=ap(inv,np.array([polar(225.5,a) for a in range(0,360,15)]));lo,hi=p.min(0),p.max(0);s=(hi-lo).max()*1.04;return *((lo+hi-s)/2),s
SHIFT=[(0,0,1),(.012,-.008,1.03),(-.01,.011,.98),(.007,.013,1.05),(-.013,-.006,1.01)]
# vier Gruppen, 7 und 8 (dieselbe Aufnahme) zusammen, Fehler und Helligkeit gleichmäßig verteilt
FOLD={}
wrong=[1,3,7,9,10,12,18,21,35];rest=[l['i'] for l in L if l['i'] not in wrong+[8]]
for k,i in enumerate(wrong+rest):FOLD[i]=k%4
FOLD[8]=FOLD[7]
def grid(o): return o
