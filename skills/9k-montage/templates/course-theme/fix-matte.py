# python3 course/fix-matte.py X0 Y0 X1 Y1   (from the project root; the box is in 1920x1080 footage pixels)
# For a chair back that drops out of the head cutout when a hand passes in front of it. The chair barely moves, so inside
# the box it is filled from the rolling 6 s median of the matte. Rewrites studio/assets/head.webm.
# shortcut: the box fades in from its left edge, so it suits a part on the RIGHT of the head; flip `ramp` for the left.
import os,subprocess,sys,numpy as np
W,H=1920,1080; X0,Y0,X1,Y1=map(int,sys.argv[1:5]); RAW='studio/assets/head.webm'; TMP='work/head-fixed.webm'
rd=lambda vf:subprocess.Popen(['ffmpeg','-v','error','-c:v','libvpx-vp9','-i',RAW,'-vf','alphaextract,format=gray'+vf,'-f','rawvideo','-pix_fmt','gray','-'],stdout=subprocess.PIPE)
A=np.frombuffer(rd(f',crop={X1-X0}:{Y1-Y0}:{X0}:{Y0}').stdout.read(),np.uint8).reshape(-1,Y1-Y0,X1-X0); n=len(A)
med=np.stack([np.median(A[max(0,k-90):k+91:6],axis=0) for k in range(0,n,15)])
M=lambda i:med[min(len(med)-1,round(i/15))]
bad=np.array([((M(i)[40:-40,60:-40]>200)&(A[i][40:-40,60:-40]<90)).sum() for i in range(n)])
hit=np.convolve(bad>500,np.ones(5),'same')>0   # two frames either side, so the fill does not flicker
ramp=np.clip(np.arange(X1-X0)/35,0,1)[None,:]
e=subprocess.Popen(['ffmpeg','-v','error','-y','-i','studio/assets/footage.mp4','-f','rawvideo','-pix_fmt','gray','-s',f'{W}x{H}','-r','30','-i','-','-filter_complex','[0:v]scale=out_range=tv:out_color_matrix=bt709,format=yuv420p[c];[1:v]format=gray[a];[c][a]alphamerge,format=yuva420p','-an','-c:v','libvpx-vp9','-crf','18','-b:v','0','-deadline','realtime','-cpu-used','5','-row-mt','1','-tile-columns','2','-g','30','-auto-alt-ref','0','-colorspace','bt709','-color_range','tv','-metadata:s:v:0','alpha_mode=1',TMP],stdin=subprocess.PIPE)
p=rd('')
for i in range(n):
    f=np.frombuffer(p.stdout.read(W*H),np.uint8).reshape(H,W)
    if hit[i]: f=f.copy(); r=f[Y0:Y1,X0:X1]; f[Y0:Y1,X0:X1]=np.maximum(r,M(i)*ramp).astype(np.uint8)
    e.stdin.write(f.tobytes())
e.stdin.close(); assert e.wait()==0; os.replace(TMP,RAW)
print(n,'frames, repaired',int(hit.sum()))
