# Nachtrainiertes Modell -> ONNX 800x800 mit 16-Bit-Gewichten: python export.py ziel.pt darts.onnx
import sys,os,torch,onnx,numpy as np
from onnx import numpy_helper as nh,helper as h,TensorProto as T
from ultralytics import YOLO
src,out=sys.argv[1:3]
y=YOLO('basis/weights.pt');y.model.float().load_state_dict(torch.load(src));y.ckpt_path=y.model.pt_path=os.path.abspath(out[:-5]+'_voll.pt')
m=onnx.load(y.export(format='onnx',imgsz=800,opset=17,simplify=True));g=m.graph;new=[];casts=[]
for i in g.initializer:
    a=nh.to_array(i)
    if a.dtype==np.float32 and a.size>64 and np.abs(a).max()<65000:
        new.append(nh.from_array(a.astype(np.float16),i.name+'_h'));casts.append(h.make_node('Cast',[i.name+'_h'],[i.name],to=T.FLOAT))
    else:new.append(i)
del g.initializer[:];g.initializer.extend(new);n=list(g.node);del g.node[:];g.node.extend(casts+n)
onnx.checker.check_model(m);onnx.save(m,out);print(os.path.getsize(out),'Bytes')
