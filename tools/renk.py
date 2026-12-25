import cv2,numpy as np,sys
x=np.arange(256)/255.0
LC=np.clip(255*(x+0.06*np.sin(2*np.pi*x)*-1*-1*0+0.045*np.sin(np.pi*(2*x-1))*1),0,255).astype(np.uint8)
def grade(src,dst,k=0.22,warm=3):
    im=cv2.imread(src);lab=cv2.cvtColor(im,cv2.COLOR_BGR2LAB)
    L,a,b=cv2.split(lab);Lf=L.astype(np.float32)/255
    f=1+k*(1-Lf**3)*np.clip(Lf*3,0,1)          # less boost near white and deep black
    a2=128+(a.astype(np.float32)-128)*f
    b2=128+(b.astype(np.float32)-128)*f+warm*(1-Lf**3)
    L=cv2.LUT(L,LC)
    out=cv2.merge([L,np.clip(a2,0,255).astype(np.uint8),np.clip(b2,0,255).astype(np.uint8)])
    cv2.imwrite(dst,cv2.cvtColor(out,cv2.COLOR_LAB2BGR),[cv2.IMWRITE_JPEG_QUALITY,93])
if __name__=='__main__': grade(sys.argv[1],sys.argv[2])
