import numpy as np, wave, sys
from numpy.fft import rfft, irfft, rfftfreq
sr=44100
def bandnoise(n,lo,hi,rng,tilt=-0.5):
    X=rfft(rng.standard_normal(n));f=rfftfreq(n,1/sr);f[0]=1
    g=(f**tilt)*((f>lo)&(f<hi));return irfft(X*g,n)
def sea(T,seed):
    rng=np.random.default_rng(seed);n=int(sr*T);t=np.arange(n)/sr
    hiss=bandnoise(n,300,9000,rng,-0.3);body=bandnoise(n,120,1500,rng,-0.6)
    hiss/=np.abs(hiss).max();body/=np.abs(body).max()
    env=np.zeros(n);c=rng.uniform(0,1.5)
    while c<T+3:   # dalga: yavaş yükselir, kırılır, köpük olarak söner
        L=rng.uniform(3.5,6.0);pk=c+L*rng.uniform(.45,.6);a=rng.uniform(.6,1)
        e=np.where(t<pk,np.clip((t-c)/(pk-c),0,1)**2,np.exp(-(t-pk)/rng.uniform(1.0,1.8)))*(t>c)
        env=np.maximum(env,a*e);c+=L*rng.uniform(.75,.95)
    y=body*(0.25+0.5*env)+hiss*(0.08+0.5*env**1.5)
    return y/np.abs(y).max()*0.5
def pluck(T,notes,seed,start=1.0,step=0.9):
    n=int(sr*T);t=np.arange(n)/sr;y=np.zeros(n);rng=np.random.default_rng(seed)
    for k,f in enumerate(notes):
        t0=start+k*step+rng.uniform(-.05,.05);m=t>=t0;tt=t[m]-t0
        y[m]+=(np.sin(2*np.pi*f*tt)+0.3*np.sin(4*np.pi*f*tt)+0.1*np.sin(6*np.pi*f*tt))*np.exp(-tt*2.2)*0.5
    return y
def mix(T,seed,notes,out):
    n=int(sr*T);t=np.arange(n)/sr
    y=sea(T,seed)*0.9+pluck(T,notes,seed)*0.22
    y*=np.minimum(1,t/0.8)*np.minimum(1,(T-t)/1.0)
    y=np.clip(y,-1,1);s=(y*30000).astype(np.int16)
    # hafif stereo: sağ kanal 12 ms gecikmeli
    d=int(.012*sr);r=np.concatenate([np.zeros(d,np.int16),s[:-d]])
    with wave.open(out,'wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes(np.stack([s,r],1).tobytes())
A=[440,554.37,659.25,880,659.25,554.37,440,493.88,554.37]       # La majör, sakin
D=[587.33,739.99,880,739.99,659.25,587.33,493.88,587.33,659.25] # Re majör
mix(10,3,A,'ornek-1.wav');mix(10,11,D,'ornek-2.wav');mix(10,21,[],'ornek-3-sadece-deniz.wav')
