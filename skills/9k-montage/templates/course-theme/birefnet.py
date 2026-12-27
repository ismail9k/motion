# /// script
# requires-python = ">=3.12"
# dependencies = ["torch==2.16.0", "torchvision", "transformers==4.57.1", "einops", "kornia", "timm", "numpy", "opencv-python-headless"]
# ///
# uv run course/birefnet.py matte FOOTAGE RAW [19.45-25.6,40-52.1]   BiRefNet alpha -> RAW, raw gray, only in those seconds (default: all).
# About 1 s a frame. A frame that RAW already has is kept, so run it again to resume or to add seconds. Delete RAW after a new cut.
# uv run course/birefnet.py clean FOOTAGE RAW HEAD.webm [TOP]   removes smudges and bits of chair, writes the transparent video
# TOP: clean only the rows above this one, a little below the window's top edge (700 suits the course theme; default: every row).
# The camera must not move: the chair is recognised by what the empty background looks like.
# Run one at a time: two copies fill 48 GB of memory.
import os,subprocess,sys,time
def size(src):
    w,h,r=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate','-of','csv=p=0',src],text=True).strip().split(',')[:3]
    return int(w),int(h),r
MODEL,REV='ZhengPeng7/BiRefNet_HR-matting','235c7cfcaf922db398d9ef61365f7709dea159f0'   # MIT; the revision is pinned because it runs its own code

def matte(src,raw,ranges=None):
    import numpy as np,torch,torch.nn.functional as F
    from transformers import AutoModelForImageSegmentation
    W,H,fps=size(src); N=W*H; a,b=map(int,fps.split('/')); fps=a/b
    n=int(subprocess.check_output(['ffprobe','-v','error','-count_packets','-select_streams','v:0','-show_entries','stream=nb_read_packets','-of','csv=p=0',src],text=True).strip().strip(','))
    want=np.ones(n,bool)
    if ranges:
        want[:]=False
        for r in ranges.split(','): s,e=map(float,r.split('-')); assert e>s,r; want[max(0,int(s*fps)-3):int(e*fps)+4]=True   # 3 spare frames each side
    if not os.path.exists(raw): open(raw,'wb').truncate(n*N)   # sparse: skipped frames take no disk space
    assert os.path.getsize(raw)==n*N,f'{raw} belongs to another cut: delete it'
    out=np.memmap(raw,np.uint8,'r+',shape=(n,H,W)); todo=want&~np.array([out[i,::8,::8].any() for i in range(n)])
    print(f'{todo.sum()} frames to do, {want.sum()-todo.sum()} already done, {n-want.sum()} skipped',flush=True)
    if not todo.any(): return print(f'done: {n} frames',flush=True)
    torch.mps.set_per_process_memory_fraction(.6)
    m=AutoModelForImageSegmentation.from_pretrained(MODEL,revision=REV,trust_remote_code=True).to('mps').eval().half()
    mean,std=(torch.tensor(v,device='mps').view(1,3,1,1) for v in((.485,.456,.406),(.229,.224,.225)))
    p=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE); t=time.time(); i=k=0
    with torch.no_grad():
        while len(b:=p.stdout.read(N*3))==N*3:
            i+=1
            if i>n or not todo[i-1]: continue
            x=torch.from_numpy(np.frombuffer(b,np.uint8).copy()).to('mps').view(1,H,W,3).permute(0,3,1,2).float()/255
            x=(F.interpolate(x,(2048,2048),mode='bilinear')-mean)/std
            a=F.interpolate(m(x.half())[-1].sigmoid().float(),(H,W),mode='bilinear')[0,0]
            assert torch.isfinite(a).all(),f'bad matte at frame {i-1}'
            out[i-1]=(a*255).round().byte().cpu().numpy(); k+=1
            if k%10==0: torch.mps.empty_cache()
            if k%100==0: print(f'{k} of {todo.sum()} frames, {(time.time()-t)/k:.2f} s each',flush=True)
    assert p.wait()==0 and k==todo.sum(),f'only {k} of {todo.sum()} frames'
    out.flush(); print(f'done: {i} frames',flush=True)

def clean(src,raw,out,top=None):
    import cv2,numpy as np
    from concurrent.futures import ThreadPoolExecutor
    W,H,fps=size(src); T=min(H,int(top or H))
    a=np.memmap(raw,np.uint8,'r').reshape(-1,H,W); n=len(a)
    E=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
    cap=cv2.VideoCapture(src); assert int(cap.get(cv2.CAP_PROP_FRAME_COUNT))==n,'the matte does not cover the footage'
    done=[i for i in range(n) if a[i,::8,::8].any()]; assert done,'the matte is empty'   # the rest was skipped: nothing to clean, and no view of the background
    st=[]; pick=set(done[::max(1,len(done)//60)]); done=set(done)
    for i in range(n):
        assert cap.grab()
        if i not in pick: continue
        x=cv2.GaussianBlur(cap.retrieve()[1][:T],(0,0),2).astype(np.float32); x[cv2.dilate(a[i,:T],E(8))>25]=np.nan; st.append(x)
    st=np.stack(st); seen=(~np.isnan(st[...,0])).sum(0)>=3
    plate=np.full((T,W,3),999,np.int16)
    for y in range(T):
        if seen[y].any(): plate[y,seen[y]]=np.nanmedian(st[:,y,seen[y]],0)
    del st
    def one(i,f):
        if i not in done: return a[i],0
        m=a[i].copy(); t=m[:T]; core=(t>215).astype(np.uint8)
        k,l,s,_=cv2.connectedComponentsWithStats(core)
        if k<2: m[:]=0; return m,0
        d=np.abs(cv2.GaussianBlur(f[:T],(0,0),2).astype(np.int16)-plate).max(2)
        big=1+s[1:,4].argmax()   # his body, plus a raised hand: a separate piece that does not look like the background
        keep=[c for c in range(1,k) if c==big or (s[c,4]>800 and np.median(d[l==c])>=22)]
        core=cv2.morphologyEx(np.isin(l,keep).astype(np.uint8),cv2.MORPH_OPEN,E(9))
        # a solid bit of chair sticks out of the outline and matches the empty background
        q=cv2.copyMakeBorder(cv2.resize(core,None,fx=.25,fy=.25,interpolation=cv2.INTER_NEAREST),40,40,40,40,cv2.BORDER_REPLICATE)
        o=cv2.resize(cv2.morphologyEx(q,cv2.MORPH_OPEN,E(28))[40:-40,40:-40],(W,T),interpolation=cv2.INTER_LINEAR)
        bg=cv2.morphologyEx(((core>0)&(o==0)&(d<22)).astype(np.uint8),cv2.MORPH_OPEN,E(3))
        k1,l1,s1,_=cv2.connectedComponentsWithStats(bg); bg=np.isin(l1,[c for c in range(1,k1) if s1[c,4]>150 or np.median(f[:T][l1==c])<80]).astype(np.uint8)   # a bright speck is skin, not chair
        # a piece that is solid in this frame only and matches the background is a flash of chair
        nb=cv2.dilate((np.maximum(a[max(i-1,0),:T],a[min(i+1,n-1),:T])>215).astype(np.uint8),E(6))
        k2,l2,s2,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(core&(1-nb),cv2.MORPH_OPEN,E(3)))
        for c in range(1,k2):
            if s2[c,4]>150 and np.median(d[l2==c])<22: bg|=((l2==c)|((cv2.dilate((l2==c).astype(np.uint8),E(30))&core)>0)&(d<22)).astype(np.uint8)
        hit=int(bg.any())
        if hit: core=cv2.morphologyEx(core&(1-cv2.dilate(bg,E(6))),cv2.MORPH_OPEN,E(9))
        near=cv2.GaussianBlur(cv2.dilate(core,E(5))*255,(0,0),1.5)   # nothing survives far from the solid outline
        if len(keep)>1: near=np.maximum(near,cv2.dilate(np.isin(l,[c for c in keep if c!=big]).astype(np.uint8),E(20))*255)   # a moving hand keeps its blur
        m[:T]=np.minimum(np.clip((t.astype(np.float32)-70)/145,0,1)*255,near); return m,hit
    e=subprocess.Popen(['ffmpeg','-v','error','-y','-i',src,'-f','rawvideo','-pix_fmt','gray','-s',f'{W}x{H}','-r',fps,'-i','-','-filter_complex','[0:v]scale=out_range=tv:out_color_matrix=bt709,format=yuv420p[c];[1:v]format=gray[a];[c][a]alphamerge,format=yuva420p','-an','-c:v','libvpx-vp9','-crf','18','-b:v','0','-deadline','realtime','-cpu-used','5','-row-mt','1','-tile-columns','2','-g','30','-auto-alt-ref','0','-colorspace','bt709','-color_range','tv','-metadata:s:v:0','alpha_mode=1',out],stdin=subprocess.PIPE)
    cap=cv2.VideoCapture(src); hits=0
    with ThreadPoolExecutor(6) as ex:
        for j in range(0,n,48):
            fr=[cap.read()[1] for _ in range(j,min(n,j+48))]
            for m,h in ex.map(one,range(j,j+len(fr)),fr): e.stdin.write(m.tobytes()); hits+=h
    e.stdin.close(); assert e.wait()==0; print(f'{n} frames, chair removed in {hits}')

if __name__=='__main__':
    {'matte':matte,'clean':clean}[sys.argv[1]](*sys.argv[2:])
