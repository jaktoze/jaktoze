"""Kreslené číslice, listy kalendáře a další drobnosti pro skripty lekcí: from cislice import *"""
import math
from spol import *
C=lambda x,y,m,b=CE,**k:{'typ':'clovek','pos':[x,y],'m':m,'barva':b,'videt':0,'vrstva':3,**k}
Zm=lambda x,y,b='#b4dfa8',w=5,**k:{'typ':'mnohouhelnik','body':[[x-w,y-6],[x-w,y],[x+w,y],[x+w,y-6]],'barva':b,'rovne':1,'videt':0,'vrstva':.5,**k}
Ca=lambda B,c,tl=.08,**k:{'typ':'cara','body':B,'barva':c,'tl':tl,'hladka':0,'videt':0,'vrstva':3,**k}
Si=lambda a,b,c=MO,tl=.12,**k:{'typ':'sipka','od':list(a),'do':list(b),'tl':tl,'barva':c,'videt':0,'vrstva':4,**k}
M_=lambda ty,x,y,m,**k:{'typ':ty,'pos':[x,y],'m':m,'videt':0,'vrstva':3,**k}
Di=lambda ty,d,x,y,m=1,**k:{'typ':ty,'dily':d,'pos':[x,y],'m':m,'videt':0,'vrstva':3,**k}
g=lambda *x:{k:{'videt':1} for k in x};n=lambda x:{k:{'videt':0} for k in x};v=lambda d:{**d,'videt':1}
EL=lambda cx,cy,rx,ry,a,b,N=14:[[round(cx+rx*math.cos(math.radians(a+(b-a)*i/N)),3),round(cy+ry*math.sin(math.radians(a+(b-a)*i/N)),3)] for i in range(N+1)]
CI={'0':[EL(0,0,.2,.32,90,450)],'1':[[[-.13,.18],[.04,.32],[.04,-.32]]],'2':[EL(0,.13,.19,.19,160,-30)+[[-.2,-.32],[.21,-.32]]],'3':[EL(-.02,.15,.18,.17,140,-80),EL(-.02,-.14,.2,.18,85,-140)],'4':[[[.08,-.32],[.08,.32],[-.2,-.1],[.2,-.1]]],'5':[[[.17,.32],[-.14,.32],[-.17,.04]]+EL(-.01,-.1,.2,.21,120,-140)],'6':[[[.12,.32],[-.12,.06]]+EL(0,-.12,.19,.2,160,520)],'7':[[[-.19,.32],[.2,.32],[-.06,-.32]]],'8':[EL(0,.15,.16,.16,90,450),EL(0,-.15,.2,.17,90,450)],'9':[EL(0,.12,.19,.2,-20,340)+[[.08,-.32]]]}
def cis(s,b,x=0,y=0,m=1,tl=.09):
    s=str(s);k=.5*m;x0=x-k*(len(s)-1)/2
    return [["cara",b,[[round(x0+i*k+p[0]*m,3),round(y+p[1]*m,3)] for p in t_],tl] for i,c in enumerate(s) for t_ in CI[c]]
def lis(s,b=CE,cb=IN,m=1.15): return [["obdelnik","#ffffff",-.75,-.8,1.5,1.6,.05],["obdelnik",b,-.75,.45,1.5,.38,.05]]+cis(s,cb,0,-.18,m,.1)
def kruhc(s,b=ZL,cb=IN,m=.95): return [["kruh",b,0,0,.52]]+cis(s,cb,0,0,m if len(str(s))<2 else m*.8,.09)
nn=lambda c,a,b,ce=None:{'c':t(c,ce or c),'t':t(a,b)};pj=lambda a,b,c,d:{'t':t(a,b),'p':t(c,d)}
q=lambda a,b,A,pr:{'q':t(a,b),'a':[t(*x) for x in A],'proc':t(*pr)}
m=lambda a,b,c=None,d=None:{'t':t(a,b),**({'proc':t(c,d)} if c else {})}
