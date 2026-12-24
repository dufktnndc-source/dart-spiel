# Aufruf: python train.py <Gruppe, 9 = alle Fotos> 220 6 <ziel.pt> <Threads>
import sys,time,torch,numpy as np
f=int(sys.argv[1]);steps=int(sys.argv[2]);bs=int(sys.argv[3]);out=sys.argv[4]
torch.set_num_threads(int(sys.argv[5]));import cv2;cv2.setNumThreads(1)
from types import SimpleNamespace
from common import *
from data import Data
from ultralytics import YOLO
from ultralytics.utils.loss import v8DetectionLoss
torch.manual_seed(f)
ids=[l['i'] for l in L if FOLD[l['i']]!=f]
d=Data(ids,100+f);m=YOLO('basis/weights.pt').model.float()
for p in m.parameters():p.requires_grad=True
m.args=SimpleNamespace(box=3.,cls=.31,dfl=1.54);
m.train()
for q in m.modules():
    if isinstance(q,torch.nn.BatchNorm2d):q.eval()
L_=v8DetectionLoss(m);opt=torch.optim.AdamW(m.parameters(),lr=3e-4,weight_decay=5e-4)
ema={k:v.clone() for k,v in m.state_dict().items()};t0=time.time();ac=[]
for n in range(steps):
    B=[d.sample() for _ in range(bs)];x=torch.from_numpy(np.stack([b[0][:,:,::-1].transpose(2,0,1) for b in B]).copy()).float()/255
    y=np.concatenate([np.c_[np.full(len(b[1]),k),b[1]] for k,b in enumerate(B)]);t=torch.from_numpy(y).float()
    batch=dict(batch_idx=t[:,0],cls=t[:,1:2],bboxes=torch.cat([t[:,2:4]/800,torch.full((len(t),2),.025)],1),img=x)
    for g in opt.param_groups:g['lr']=3e-4*min(1,(n+1)/15)*(.05+.95*.5*(1+np.cos(np.pi*n/steps)))
    l,_=L_(m(x),batch);l=l.sum()/bs;opt.zero_grad();l.backward();torch.nn.utils.clip_grad_norm_(m.parameters(),10);opt.step();ac.append(float(l.detach()))
    w=min(.97,(n+1)/(n+10))
    for k,v in m.state_dict().items():
        if v.dtype.is_floating_point:ema[k].mul_(w).add_(v,alpha=1-w)
    if n%10==9:print(f,n+1,round(np.mean(ac[-10:]),3),round(time.time()-t0),'s',flush=True)
    if n+1==steps//2:torch.save(ema,out.replace('.pt','_halb.pt'))
torch.save(ema,out)
