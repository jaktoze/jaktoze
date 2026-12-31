import sys,math;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from spol import *
MD='https://www.mdpi.com/2073-4441/11/10/2068/htm';PH='https://phys.org/news/2018-08-amazon-river-pirating-neighboring-rio.pdf';GE='https://access.archive-ouverte.unige.ch/access/metadata/b733953d-82ae-427b-8547-a57912fd6414/download';EN='https://www.encyclopedia.com/humanities/encyclopedias-almanacs-transcripts-and-maps/casiquiare-canal';US='https://www.usgs.gov/observatories/yvo/news/two-ocean-pass-place-where-fish-can-swim-over-continental-divide';TF='https://www.taylorfrancis.com/books/9781315425931/chapters/10.4324/9781315425931-11'
ZEM,TZ,VO,TV='#a9dca4','#5bbf74','#8fd3ff','#2f7fd6'
# mapa: výřez zeměkoule
LON,LAT,RR=-60.5,2.6,13.2
def bod(la,lo):
    p,q,d=math.radians(la),math.radians(LAT),math.radians(lo-LON);return [round(RR*math.cos(p)*math.sin(d),3),round(RR*(math.cos(q)*math.sin(p)-math.sin(q)*math.cos(p)*math.cos(d)),3)]
B=lambda *x:[bod(*q) for q in x]
F=(3.14,-65.88)
OH=B((2.3,-63.5),(2.7,-64.5),F);OD=B(F,(3.9,-67.1),(5.6,-67.6),(7.2,-66.9),(7.65,-65.6),(8.1,-63.6),(8.8,-61.0))
CA=B(F,(2.6,-66.2),(2.0,-67.1));NE=B((2.0,-67.1),(.6,-67.0),(-.4,-65.2),(-1.2,-62.4),(-3.1,-60.0));AM=B((-4.0,-69.9),(-2.6,-67.5),(-3.6,-64.0),(-3.1,-60.0),(-2.4,-55.5),(-1.5,-52.3),(-.3,-50.2))
cr=lambda b,tl=.09,c=TV,**k:{'typ':'cara','body':b,'hladka':1,'tl':tl,'barva':c,'vrstva':2,'videt':0,**k}
pr=lambda b,tl,c,**k:{'typ':'proud','body':b,'hladka':1,'tl':tl,'barva':c,'vrstva':4,'videt':0,**k}
mn=lambda b,c,v=2,**k:{'typ':'mnohouhelnik','body':b,'barva':c,'rovne':1,'vrstva':v,'videt':0,**k}
kanoe=[["tvar",'#b98a5a',[[-2.1,.42],[-1.6,-.18],[1.6,-.18],[2.1,.42],[1.5,.18],[-1.5,.18]]],["cara",'#8a5a34',[[-1.35,.0],[1.35,.0]],.05]]
veslo=[["cara",'#8a5a34',[[0,.9],[.5,-.75]],.08],["hladky",'#8a5a34',[[.42,-.6],[.62,-.65],[.78,-1.15],[.56,-1.15]]]]
komar=[["hladky","#dfe8ff",[[.02,.03],[-.12,.2],[-.24,.2],[-.16,.06]]],["hladky","#dfe8ff",[[.05,.03],[.0,.24],[.12,.24],[.13,.05]]],["elipsa",IN,-.05,0,.17,.045],["kruh",IN,.15,.01,.06],["cara",IN,[[.18,0],[.32,-.09]],.022],["cara",IN,[[0,-.03],[.04,-.14]],.018],["cara",IN,[[-.09,-.03],[-.12,-.14]],.018]]
KO=[[-1.9,1.55],[-1.05,2.0],[-.1,1.7],[.85,2.05],[1.75,1.6],[-1.45,1.15,.8],[1.35,1.2,.8]]
def plavba(cx=0,vid=1,**k):
    return {'pa':{'typ':'palma','pos':[cx-2.45,-.55],'m':1.35,'kolebani':2,'vrstva':1,'videt':vid},'pb':{'typ':'palma','pos':[cx+2.5,-.5],'m':1.15,'kolebani':-2,'vrstva':1,'videt':vid},'br':{'typ':'kopce','pos':[cx,-.45],'vlna':.08,'delka':1,'barva':TZ,'videt':vid,'vrstva':.5},
     'mo':{'typ':'more','pos':[cx,-1.0],'vlna':.07,'delka':1,'barva':VO,'videt':vid,'vrstva':3},'ka':{'typ':'kanoe','dily':kanoe,'pos':[cx,-.85],'m':1.05,'vznaseni':.05,'kolebani':1,'videt':vid,'vrstva':2.6},
     'm1':{'typ':'clovek','pos':[cx-.6,-.85],'m':1.15,'barva':MO,'videt':vid,'vrstva':2.5,'vznaseni':.05},'m2':{'typ':'clovek','pos':[cx+.55,-.85],'m':1.15,'barva':ZE,'videt':vid,'vrstva':2.5,'vznaseni':.05},'ve':{'typ':'veslo','dily':veslo,'pos':[cx+.95,-.55],'videt':vid,'vrstva':2.8,'kolebani':8},
     'ko':{'typ':'komar','dily':komar,'pos':[cx,.05],'kopie':KO,'vznaseni':.12,'videt':vid,'vrstva':5}}
PL=plavba();PLK=list(PL)
# řez krajinou
kop=[[16.3,-.5],[16.9,-.85],[17.8,-.85],[19.0,.35],[20,1.25],[21,.35],[22.2,-.85],[23.1,-.85],[23.7,-.5],[23.7,-4.6],[16.3,-4.6]]
def rez(h1,h2,x=40): return [[x-3.7,.75],[x-3.3,.3],[x-2.8,-1.2],[x-1.5,-1.2],[x-.8,h1],[x,h1+.06],[x+.7,h2],[x+1.8,-1.65],[x+3.0,-1.65],[x+3.3,-1.0],[x+3.7,-.7],[x+3.7,-4.6],[x-3.7,-4.6]]
def hla(y,x2,y2,x=40): return [[x-3.7,y],[x2,y],[x2+.25,y2],[x2+.25,-2.4],[x-3.7,-2.4]]
stok=lambda y1,y2,x=40:[[x-1.2,y1+.06],[x-.1,y1],[x+.75,y2],[x+1.75,-1.2]]
KAP6=[[0,.55],[0,-.55],[1.1,.55],[1.1,-.55],[2.2,.55],[2.2,-.55]]
# řeka shora, světlá se mění na tmavou
N6=11;mix=lambda u:'#'+''.join(f'{round(a+(b-a)*u):02x}' for a,b in zip((236,217,166),(62,42,33)))
okr=lambda x:(.28+.85*((x+3.4)/6.8)**1.2,.12*math.sin((x+3.3)*1.05))
SEG={}
for i in range(N6):
    a,b=-3.4+i*6.8/N6,-3.4+(i+1)*6.8/N6;(w1,c1),(w2,c2)=okr(a),okr(b);SEG[f'e{i}']=mn([[round(100+a,3),round(c1+w1,3)],[round(100+b+.03,3),round(c2+w2,3)],[round(100+b+.03,3),round(c2-w2,3)],[round(100+a,3),round(c1-w1,3)]],mix(i/(N6-1)),3,bez=1)
PRI=[[[98.9,2.4],[98.8,1.4],[99.2,.45]],[[100.7,-2.4],[100.5,-1.5],[100.9,-.7]],[[101.6,2.4],[101.7,1.6],[102.1,.85]]]
stro={'typ':'strom','vrstva':5,'videt':0,'kolebani':1.5}
M1=('ze','oh','od','ne','am','ca');M1b=('p1','p2')
S2=('k2','v2a','v2b','mr','de');S3=('l3','w3','n3','u3a','u3b')
S5=('z5','r5a','r5b','d6','d2');S6=('z6','t6','lo6',*SEG,'pr0','pr1','pr2')
nul=lambda *g:{x:{'videt':0} for q in g for x in q};jed=lambda *g:{x:{'videt':1} for q in g for x in q}
K={'prvky':{**PL,
 'ze':{'typ':'zeme','pos':[0,0],'r':RR,'lon':LON,'lat':LAT,'barva':VO,'pevnina':ZEM,'videt':0,'vrstva':1},
 'oh':cr(OH),'od':cr(OD,.11),'ne':cr(NE,.1),'am':cr(AM,.15),'ca':cr(CA,.12,CE),
 'p1':pr(OH+OD[1:],.085,'#d8efff',postup=.02),'p2':pr(CA+NE[1:]+AM[4:],.095,'#ffb3bd',postup=.02,vrstva=4.5),
 'k2':mn(kop,ZEM,2),'v2a':mn([[16.3,-.62],[17.95,-.62],[17.95,-1.2],[16.3,-1.2]],VO,1),'v2b':mn([[22.0,-.62],[23.7,-.62],[23.7,-1.2],[22.0,-1.2]],VO,1),
 'mr':{'typ':'mrak','pos':[20,2.35],'m':1.05,'barva':'#dfe6f5','videt':0,'vrstva':4,'vznaseni':.05},'de':{'typ':'kapka','pos':[20,1.72],'m':.32,'kopie':[[-2.2,.1],[-.75,-.3],[.75,.1],[2.2,-.3]],'videt':0,'vrstva':3,'vznaseni':.05},
 'ka2':{'typ':'kapka','pos':[19.5,1.45],'m':.4,'kopie':[[0,0],[1.45,1.4],[2.9,2.8]],'videt':0,'vrstva':3},'kb2':{'typ':'kapka','pos':[20.5,1.45],'m':.4,'kopie':[[0,0],[-1.45,1.4],[-2.9,2.8]],'videt':0,'vrstva':3},
 'l3':mn(rez(-.12,-.25),ZEM,3),'w3':mn(hla(-.62,38.75,-.8),VO,2),'n3':mn([[41.0,-1.2],[43.6,-1.2],[43.6,-2.2],[41.0,-2.2]],VO,2),'t3':pr(stok(-.02,-.2),.13,MO,postup=0,vrstva=5),
 'u3a':{**stro,'pos':[36.75,.42],'m':.9},'u3b':{**stro,'pos':[43.4,-.95],'m':.9},
 'z5':{'typ':'pozadi','barva':'#bfe3b4','videt':0,'vrstva':0},'r5a':cr([[83.6,.75],[81.2,.6],[79.4,.95],[76.4,1.2]],1.0,VO,vrstva=1),'r5b':cr([[80.5,.55],[80.0,-.4],[79.6,-1.3],[79.3,-4.6]],.62,VO,vrstva=1),
 'd6':{'typ':'kapka','pos':[81.6,.55],'m':.42,'kopie':KAP6,'videt':0,'vrstva':3,'vznaseni':.05},'d2':{'typ':'kapka','pos':[81.1,.55],'m':.42,'kopie':[[0,.55],[0,-.55]],'videt':0,'vrstva':3,'vznaseni':.05},
 'z6':{'typ':'pozadi','barva':'#bfe3b4','videt':0,'vrstva':0},**SEG,**{f'pr{i}':pr(b,.12,'#4a3226',vrstva=2.5,rychlost=.35) for i,b in enumerate(PRI)},
 't6':{**stro,'pos':[97.5,.75],'m':.7,'kopie':[[0,0],[.95,.75,.9],[3.3,.95],[4.2,1.6,.9],[6.7,1.0],[.4,-3.6],[1.7,-3.9,1.1],[3.0,-3.5],[6.6,-4.6]]},'lo6':{'typ':'kanoe','dily':kanoe,'pos':[99.4,-.02],'m':.3,'videt':0,'vrstva':4,'vznaseni':.03,'kolebani':3}},
 'uvod':{'kamera':[0,.35,5.9,5.0]},
 'kroky':[
 {'zmeny':{**nul(PLK),**jed(M1,M1b)},'hybatko':{'co':t('Pusť vodu','Let the water run'),'zmeny':{'p1':{'postup':1},'p2':{'postup':1}},'tempo':3.5},'kamera':[0,.1,5.9,5.0]},
 {'zmeny':{**nul(M1,M1b),**jed(S2)},'hybatko':{'co':t('Spusť déšť','Make it rain'),'zmeny':{'ka2':{'videt':1,'pos':[17.75,-.35]},'kb2':{'videt':1,'pos':[22.25,-.35]}},'tempo':2.4},'kamera':[20,.62,6.6,5.3]},
 {'zmeny':{**nul(S2,('ka2','kb2')),**jed(S3)},'hybatko':{'co':t('Zvedni hladinu','Raise the water'),'zmeny':{'w3':{'body':hla(.12,39.95,-.05)},'t3':{'videt':1,'postup':1}},'tempo':2.6},'kamera':[40,-.35,6.8,5.0]},
 {'zmeny':{'l3':{'body':rez(-.75,-1.0)},'w3':{'body':hla(-.45,39.9,-.6)},'t3':{'videt':1,'postup':1,'body':stok(-.58,-.85),'tl':.12}},'hybatko':{'co':t('Nech ji hloubit','Let it dig'),'zmeny':{'l3':{'body':rez(-1.15,-1.4)},'w3':{'body':hla(-.45,40.1,-.9)},'n3':{'body':[[40.2,-1.2],[43.6,-1.2],[43.6,-2.2],[40.2,-2.2]]},'t3':{'body':stok(-.92,-1.15),'tl':.21}},'tempo':2.8},'kamera':[40,-.35,6.8,5.0]},
 {'zmeny':{**nul(S3,('t3',)),**jed(S5)},'hybatko':{'co':t('Rozděl vodu','Split the water'),'zmeny':{'d6':{'pos':[77.35,1.0]},'d2':{'pos':[79.5,-1.7]}},'tempo':2.4},'kamera':[80,-.25,6.4,5.2]},
 {'zmeny':{**nul(S5),**jed(S6)},'kamera':[100,0,6.2,4.9]}],
 'popisky':[
 P([-.35,.95],'Orinoko','Orinoco',0,0),P([1.15,-1.75],'Amazonka','Amazon',0,0),P([-2.15,.42],'Casiquiare','Casiquiare',0,0),
 P([20,.5],'rozvodí','divide',1,1),P([17.1,-1.5],'jedna řeka','one river',1,1),P([22.9,-1.5],'druhá řeka','other river',1,1),
 P([37.7,-1.75],'Orinoko','Orinoco',2,3),P([42.45,-2.15],'Rio Negro','Rio Negro',2,3),P([40.0,.55],'nízké rozvodí','low divide',2,2,jen=0),P([40.2,.75],'povodeň','flood',2,2,jen=1),P([40.4,-.1],'koryto','channel',3,3),
 P([82.4,1.75],'horní Orinoko','upper Orinoco',4,4),P([80.95,-1.75],'Casiquiare','Casiquiare',4,4),P([77.5,2.0],'dál k moři','on to the sea',4,4),
 P([97.75,-.7],'začátek','start',5,5),P([102.3,-1.5],'konec','end',5,5),P([100.2,2.15],'přítok z pralesa','forest stream',5,5)]}
# pokus: pekáč s pískem
pek=[["obdelnik",'#aab3c7',-2.7,-1.25,5.4,.3,.08],["obdelnik",'#aab3c7',-2.75,-1.25,.24,1.75,.06],["obdelnik",'#aab3c7',2.51,-1.25,.24,1.75,.06]]
def pis(c,h,h2): return [[c-2.5,.15],[c-2.1,.05],[c-1.7,-.6],[c-.8,-.6],[c-.35,h],[c+.2,h],[c+.7,h2],[c+1.0,-.8],[c+1.9,-.8],[c+2.2,-.15],[c+2.5,-.05],[c+2.5,-1.05],[c-2.5,-1.05]]
dzb=[["hladky",VO,[[-.5,-.6],[.5,-.6],[.55,.5],[-.55,.5]]],["cara",IN,[[.52,.35],[.9,.25],[.85,-.3],[.5,-.4]],.09],["tvar",VO,[[-.52,.5],[-.85,.62],[-.5,.25]]]]
PK={'prvky':{'pe':{'typ':'pekac','dily':pek,'pos':[0,-.25],'kopie':[[0,0],[20,0],[40,0]],'vrstva':1},
 'p1':mn([[x,y-.25] for x,y in pis(0,.0,-.1)],'#ecd08f',3,videt=1),'p2':mn([[x,y-.25] for x,y in pis(20,.0,-.1)],'#ecd08f',3,videt=1),'p3':mn([[x,y-.25] for x,y in pis(40,.0,-.1)],'#ecd08f',3,videt=1),
 'lp':{'typ':'lopatka','dily':[["cara",CE,[[0,.3],[0,1.0]],.16],["hladky",MO,[[-.25,.35],[.25,.35],[.2,-.3],[0,-.5],[-.2,-.3]]]],'pos':[-1.25,.35],'rot':12,'vznaseni':.1,'kolebani':5,'vrstva':4},
 'v2':mn([[17.6,-.75],[19.55,-.75],[19.55,-1.2],[17.6,-1.2]],VO,2,videt=1),'dz':{'typ':'dzban','dily':dzb,'pos':[19.65,1.25],'rot':38,'kolebani':2,'vrstva':4},'pd':pr([[19.0,1.05],[18.85,.4],[18.8,-.55]],.13,MO,videt=1),
 'v3':mn([[37.6,-.1],[39.75,-.1],[40.0,-.35],[40.0,-1.2],[37.6,-1.2]],VO,2,videt=1),'n3':mn([[40.6,-.85],[42.3,-.85],[42.3,-1.2],[40.6,-1.2]],VO,2,videt=1),'st':pr([[39.5,-.14],[40.2,-.17],[40.7,-.35],[41.1,-.8]],.12,MO,videt=1,vrstva=5)},
 'uvod':{'kamera':[0,0,5.9,3.8]},'kroky':[{'kamera':[0,0,5.9,3.8]},{'hybatko':{'co':t('Přilévej','Pour'),'zmeny':{'v2':{'body':[[17.6,-.35],[19.8,-.35],[19.8,-1.2],[17.6,-1.2]]}},'tempo':2.4},'kamera':[20,.2,5.9,3.8]},{'hybatko':{'co':t('Počkej chvíli','Wait a moment'),'zmeny':{'p3':{'body':[[x,y-.25] for x,y in pis(40,-.35,-.5)]},'v3':{'body':[[37.6,-.42],[39.95,-.42],[40.2,-.65],[40.2,-1.2],[37.6,-1.2]]},'st':{'body':[[39.6,-.48],[40.2,-.53],[40.7,-.72],[41.1,-.95]],'tl':.17}},'tempo':2.4},'kamera':[40,0,5.9,3.8]}],
 'popisky':[P([-.05,.45],'nízká hráz','low ridge',0,0),P([1.45,.45],'mokrý písek','wet sand',0,0),P([21.3,.35],'lij pomalu','pour slowly',1,1),P([40.3,.55],'voda přetéká','water spills over',2,2)]}
# obrázky k textu
o1={'kamera':[0,.35,6.6,4.3],'prvky':plavba(),'popisky':[]}
OBL=B((3.15,-65.9),(4.3,-65.7),(4.2,-64.3),(3.4,-63.3),(2.2,-63.4),(2.2,-64.8));cx,cy=[sum(q[i] for q in OBL)/6 for i in(0,1)]
def vis(d): return {**d,'videt':1}
o2={'kamera':[round(cx-.25,2),round(cy,2),3.3,2.15],'kraj':1,'prvky':{'ze':vis(K['prvky']['ze']),'ob':mn(OBL,'#ffb59e',2,videt=1,hladky=1),'oh':vis(cr(OH,.05,vrstva=3)),'od':vis(cr(OD,.05,vrstva=3)),'ne':vis(cr(NE,.05,vrstva=3)),'ca':vis(pr(CA,.055,CE,tempo=.6))},'popisky':[PO([round(cx+.1,2),round(cy+.42,2)],'asi půl Česka','twice the size of Wales')]}
cedule=[["obdelnik",'#a5713f',-.1,-1.6,.2,3.1,.03],["tvar",'#ffe6a8',[[.2,.65],[.2,1.2],[-1.3,1.2],[-1.65,.92],[-1.3,.65]]],["tvar",'#ffe6a8',[[-.2,-.05],[-.2,.5],[1.3,.5],[1.65,.22],[1.3,-.05]]]]
o3={'kamera':[0,0,6.6,4.3],'prvky':{'pz':{'typ':'pozadi','barva':'#e6f5e2','vrstva':0},'sm':{'typ':'smrk','pos':[-2.5,.35],'m':.95,'kopie':[[0,0],[.75,.2,.85],[4.3,.15],[5.05,-.05,1.15]],'kolebani':1,'vrstva':1},
 'r0':{**cr([[0,2.4],[.1,1.2],[0,.1],[0,-.45]],.5,VO),'videt':1,'vrstva':.8},'r1':{**cr([[0,-.4],[-1.0,-1.1],[-3.6,-1.5]],.42,VO),'videt':1,'vrstva':.8},'r2':{**cr([[0,-.4],[1.0,-1.1],[3.6,-1.5]],.42,VO),'videt':1,'vrstva':.8},
 'q1':pr([[-.3,-.62],[-1.1,-1.13],[-3.3,-1.47]],.09,MO,videt=1),'q2':pr([[.3,-.62],[1.1,-1.13],[3.3,-1.47]],.09,MO,videt=1),'ce':{'typ':'cedule','dily':cedule,'pos':[0,.4],'m':1.2,'vrstva':3}},
 'popisky':[PO([-.78,1.5],'5 600 km','5,600 km'),PO([.78,.67],'2 200 km','2,200 km'),PO([-2.35,-1.9],'k Atlantiku','to the Atlantic'),PO([2.35,-1.9],'k Pacifiku','to the Pacific')]}
L={'id':'casiquiare','datum':'2027-01-07','styl':'skicak','znak':{'typ':'jmeno','dily':[["krivka",MO,[[.9,.6],[.2,.35],[-.9,.6]],.26],["krivka",MO,[[.2,.35],[.05,-.2],[.15,-.85]],.2]]},'obor':t('Země a zeměpis','Earth and geography'),'stitky':ST('historie','příroda'),
'barvy':{'pozadi':'#062b2f','pozadi2':'#0f5a4e','akcent':'#7fe0b0'},
'titul':t('Řeka, která prý nemohla existovat','The river they said could not exist'),
'uvod':t('V květnu 1800 pluli Alexander von Humboldt a Aimé Bonpland deset dní po řece Casiquiare. Slavný zeměpisec Buache přitom tvrdil, že nic takového není.','In May 1800 Alexander von Humboldt and Aimé Bonpland spent ten days on the river Casiquiare. The famous geographer Buache had insisted that no such thing was there.'),
'zahada':{'otazka':t('Dvě velké řeky dělí vyvýšené místo. Jak se voda z Orinoka dostala k Amazonce?','High ground separates two great rivers. How did water from the Orinoco reach the Amazon?'),
'moznosti':[{'t':t('Při povodních přetekla nízkou rovinu','It spilled over a low plain in floods')},
{'t':t('Lidé tam vykopali kanál pro lodě','People dug a canal there for ships'),'proc':t('Casiquiare se někdy říká kanál, vznikla ale sama. Místní lidé o ní věděli už před příchodem Španělů.','The Casiquiare is sometimes called a canal, but it formed by itself. Local people knew it before the Spanish came.')},
{'t':t('Teče jeskyní pod vysokými horami','It runs through a cave under high mountains'),'proc':t('Hory tam nejsou, byly jen na mapách. Řeka teče celou cestu pod širým nebem.','There are no mountains there, only on old maps. The river runs in the open all the way.')},
{'t':t('Amazonka ji přitáhla svou velikostí','The huge Amazon pulled it in'),'proc':t('Velikost řeky vodu nepřitahuje. Rozhoduje jen to, kudy vede cesta z kopce.','The size of a river does not pull water. Only the way downhill matters.')},
{'t':t('Moře tlačí Orinoko zpátky do země','The sea pushes the Orinoco back inland'),'proc':t('Místo, kde se řeka dělí, je od moře přes tisíc kilometrů. Tak daleko příliv nedosáhne.','The place where the river splits is far inland. The tide does not reach that far.')},
{'t':t('Voda tam teče do kopce','Water flows uphill there'),'proc':t('Voda teče vždycky z kopce. Od Orinoka k Rio Negro klesne koryto asi o 21 metrů.','Water always flows downhill. From the Orinoco to the Rio Negro the channel drops about 21 metres.')}],
'odpoved':t('Obě řeky tu dělí jen nízká rovina. Voda ji při povodních nejspíš přetekla a časem si v ní vyhloubila koryto.','Only a low plain separates the two rivers here. Water most likely spilled over it in floods and in time cut a channel.')},
'kratce':[t('Casiquiare odvádí asi čtvrtinu vody horního Orinoka do povodí Amazonky.','The Casiquiare carries about a quarter of the upper Orinoco’s water into the Amazon basin.'),
t('Voda nejspíš při povodních přetekla nízké rozvodí a vyhloubila si koryto.','Water most likely spilled over a low divide in floods and cut itself a channel.'),
t('Podle studie z roku 2018 Amazonka časem získá celý horní tok Orinoka.','A 2018 study says the Amazon will in time take over the whole upper Orinoco.')],
'nakres':{'kresba':K,'kroky':[
{'popis':t('Na jihu Venezuely se z Orinoka odděluje Casiquiare. Přes Rio Negro doteče do Amazonky.','In southern Venezuela the Casiquiare splits off from the Orinoco. Through the Rio Negro it reaches the Amazon.'),'lenoch':t('Orinoko se dělí: část vody teče až do Amazonky.','The Orinoco splits: some of its water flows to the Amazon.')},
{'popis':t('Tak to obvykle není. Mezi řekami bývá rozvodí (vyvýšené místo) a déšť z každé strany teče do jiné řeky.','That is unusual. Between rivers there is normally a divide (high ground), and rain on each side runs to a different river.'),'lenoch':t('Řeky obvykle dělí kopec. Každá strana má svou vodu.','Rivers are normally separated by a hill. Each side keeps its own water.')},
{'popis':t('Tady je rozvodí skoro rovné. Když se Orinoko rozvodnilo, voda ho nejspíš přetekla.','Here the divide is almost flat. When the Orinoco flooded, water most likely spilled over it.'),'lenoch':t('Tady je mezi nimi rovina. Při povodni ji voda přetekla.','Here there is a plain. In a flood, water spilled across it.')},
{'popis':t('Voda si vyhloubila koryto, které už nevysychá. K Rio Negro je víc než dvakrát větší spád, a tak hloubí dál.','The water cut a channel that no longer dries out. The way to the Rio Negro is more than twice as steep, so it keeps digging.'),'lenoch':t('Voda si vyhloubila koryto a teče jím pořád.','The water cut a channel and has kept flowing.')},
{'popis':t('Z osmi kapek horního Orinoka odtečou tudy zhruba dvě. Podíl se během roku mění.','Of eight drops of the upper Orinoco, about two leave this way. The share changes during the year.'),'lenoch':t('Tudy odtéká asi čtvrtina vody horního Orinoka.','About a quarter of the upper Orinoco leaves this way.')},
{'popis':t('Casiquiare cestou změní barvu. Přítoky do ní přinášejí tmavou kyselou vodu ze zbytků rostlin.','The Casiquiare changes colour on the way. Side streams bring dark, acidic water from decaying plants.'),'lenoch':t('Cestou řeka ztmavne, přítoky nosí vodu z pralesa.','The river darkens as forest streams join it.')}]},
'text':[
{'h':t('Hory jen na papíře','Mountains on paper only'),'p':[t('Buache věřil, že velké řeky vždycky dělí hory. Nakreslil je proto i sem a spojení řek označil za „zeměpisnou zrůdnost“.','Buache believed that mountains always separate great rivers. So he drew some here too, and called the link between the rivers a “geographical monstrosity”.'),
t('Jezuita Manuel Román přitom o spojení podal zprávu už v roce 1744. Vědci to ale úplně uznali, až když tudy proplul Humboldt.','Yet the Jesuit Manuel Román had reported the link back in 1744. Scientists fully accepted it only once Humboldt had travelled the river.')],'obr':o1},
{'h':t('Z malé řeky velká','A small river grows big'),'p':[t('Cesta měří 356 kilometrů a řeka na ní několikrát zesílí. V září 2000 to změřila výprava vědců.','The journey is 356 kilometres long and the river grows several times over. A team of scientists measured it in September 2000.')],
 'graf':{'typ':'slo','nadpis':t('Kolik vody proteče za sekundu','Water flowing past every second'),'casti':[{'t':t('Začátek','Start'),'p':t('720 m³','720 m³'),'k':13.2,'barva':'#d3b27c'},{'t':t('Konec','End'),'p':t('5 438 m³','5,438 m³'),'k':100,'barva':'#6f4a30'}]}},
{'h':t('Orinoko prohrává','The Orinoco is losing'),'p':[t('Orinoko si za odbočkou zanáší dno bahnem a pískem, a tak teče pomaleji. Podle studie z roku 2018 proto Amazonka jednou získá celý jeho horní tok. Kdy to bude, nikdo neví.','Past the fork, mud and sand build up on the Orinoco’s bed and slow it down. So, says a 2018 study, the Amazon will one day take over its whole upper part. Nobody knows when.')],'obr':o2}],
'priklad':{'h':t('Potok do dvou oceánů','A creek to two oceans'),'p':[t('Malý potok ve Wyomingu v USA se rozdělí přímo na rozvodí. Jedno rameno skončí v Atlantiku, druhé v Pacifiku. Na stromě tam visí dřevěná cedule se vzdálenostmi.','A small creek in Wyoming, USA, splits right on the divide. One branch ends in the Atlantic, the other in the Pacific. A wooden sign on a tree gives the distances.')],'obr':o3},
'pohled':[t('Čísla se liší podle toho, kdo a kdy měřil. Jiná práce uvádí 12 procent vody v suchu a 20 procent za povodní. Někteří geologové navíc nevidí hlavní příčinu v povodních, ale v pohybech zemské kůry.','The numbers depend on who measured and when. Another work gives 12 percent of the water in dry times and 20 percent in floods. And some geologists see the main cause not in floods but in movements of the Earth’s crust.')],
'otazky':[
{'q':t('Prší přesně na hřeben mezi dvěma řekami. Kam voda poteče?','Rain falls right on the ridge between two rivers. Where will it go?'),'a':[t('Část k jedné, část ke druhé','Some to one, some to the other'),t('Všechna k té větší z obou řek','All of it to the bigger river'),t('Všechna k té, která teče rychleji','All of it to the faster river')],'proc':t('Voda teče z kopce. Na každé straně hřebene vede dolů k jiné řece.','Water flows downhill. Each side of the ridge leads down to a different river.')},
{'q':t('Dvě louže dělí nízký hrbolek. Kdy se spojí?','A low bump separates two puddles. When will they join?'),'a':[t('Až voda vystoupí nad hrbolek','When the water rises above the bump'),t('Až bude jedna mnohem větší','When one is much bigger'),t('Až se voda v obou stejně ohřeje','When the water in both is equally warm')],'proc':t('Stačí, aby hladina převýšila nejnižší místo mezi nimi. Tak nejspíš začala i Casiquiare.','The surface only has to rise above the lowest point between them. That is probably how the Casiquiare began.')},
{'q':t('Proč Buache nakreslil mezi řeky hory?','Why did Buache draw mountains between the rivers?'),'a':[t('Vyžadovala to jeho vlastní teorie','His own theory required them'),t('Viděl je při plavbě pralesem','He saw them on a jungle voyage'),t('Chtěl zatajit cestu ke zlatu','He wanted to hide a route to gold')],'proc':t('Kreslil podle pravidla, ne podle měření. Krajina se ale pravidlem neřídila.','He drew by a rule, not by measurement. The land did not follow the rule.')},
{'q':t('Čím si Amazonka vodu Orinoka postupně bere?','What lets the Amazon slowly take the Orinoco’s water?'),'a':[t('Cesta k ní vede z většího kopce','The way to it is steeper'),t('Je větší, a tak vodu přitahuje','It is bigger, so it pulls water in'),t('V jejím povodí víc prší','More rain falls in its basin')],'proc':t('Na strmější cestě teče voda rychleji a víc hloubí koryto. Tím si otevírá cestu pro další vodu.','On a steeper path water runs faster and digs more. That opens the way for even more water.')},
{'q':t('Čaj zhnědne, když v něm leží lístky. Která část lekce je tomu podobná?','Tea turns brown while leaves sit in it. Which part of the lesson is similar?'),'a':[t('Tmavnutí vody z pralesa','Forest water turning dark'),t('Zanášení dna bahnem a pískem','The bed filling with mud and sand'),t('Přetékání vody přes rovinu','Water spilling across the plain')],'proc':t('Ze zbytků rostlin se do vody uvolňují tmavé látky. Voda v přítocích je proto hnědá jako čaj.','Dark substances seep into the water from plant remains. That makes the side streams brown like tea.')}],
'badej':{'zkus':t('V pekáči udělej z mokrého písku dva důlky a mezi nimi nízkou hráz. Do jednoho pomalu lij vodu a sleduj, jak přeteče a prohloubí si cestu.','In a baking tray, make two hollows in wet sand with a low ridge between them. Slowly pour water into one and watch it spill over and deepen its path.'),
'postup':[t('V pekáči vytvoř z mokrého písku dva důlky a mezi nimi nízkou hráz.','In a baking tray, shape wet sand into two hollows with a low ridge between them.'),t('Do jednoho důlku pomalu lij vodu.','Slowly pour water into one hollow.'),t('Sleduj, kde voda přeteče a jak si cestu prohloubí.','Watch where the water spills over and how it deepens its path.')],'kresba':PK,
'ptej':[{'q':t('Dělí se nějaká řeka i v Evropě?','Does any river split like this in Europe?'),'hledej':t('bifurkace řeky Hase Německo Melle','river Hase bifurcation Germany Melle')},{'q':t('Proč se černá a světlá voda u Manausu nemísí?','Why do dark and pale water not mix near Manaus?'),'hledej':t('soutok Rio Negro a Solimões Manaus proč se nemísí','meeting of waters Manaus Rio Negro Solimões why not mix')},{'q':t('Jak jedna řeka ukradne vodu druhé?','How does one river steal another’s water?'),'hledej':t('říční pirátství načepování řeky','river capture stream piracy explained')}],
'temata':[{'t':t('Klepáč','Triple divide'),'proc':t('Z kterého českého kopce teče voda do tří moří?','Where does one mountain feed three seas?'),'hledej':t('Klepáč Králický Sněžník rozvodí tří moří','triple divide peak three oceans')},{'t':t('Alexander von Humboldt','Alexander von Humboldt'),'proc':t('Proč je po něm pojmenováno tolik míst?','Why are so many places named after him?'),'hledej':t('Alexander von Humboldt cesta do Jižní Ameriky','Alexander von Humboldt journey South America')},{'t':t('Řeky přesměrované ledovcem','Rivers rerouted by ice'),'proc':t('Jak mohla řeka v Kanadě zmizet během pár dní?','How could a river in Canada vanish within days?'),'hledej':t('řeka Slims Yukon zmizela 2016 ledovec Kaskawulsh','Slims River Yukon vanished 2016 Kaskawulsh glacier')}]},
'dal':{'videa':[{'nazev':'The Rio Casiquiare, the river that flowed both ways','url':'https://www.youtube.com/watch?v=5yA1SSgzVCo','jazyk':'en','kanal':'América Latina Story','delka':'6:05','proc':t('Příběh řeky v šesti minutách.','The story of the river in six minutes.')},{'nazev':'The Strange River That Connects the Amazon and the Orinoco','url':'https://www.youtube.com/watch?v=eZ0Nguat5G4','jazyk':'en','kanal':'MapTold','delka':'8:01','proc':t('Totéž na mapách.','The same on maps.')}],
'cteni':[{'nazev':'Casiquiare Canal (Encyclopedia.com)','url':EN,'jazyk':'en','proc':t('Krátké heslo o řece a mapách.','A short entry on the river and its maps.')},{'nazev':'Amazon River pirating water from neighboring Rio Orinoco (Phys.org)','url':PH,'jazyk':'en','proc':t('O studii z roku 2018.','About the 2018 study.')},{'nazev':'Two Ocean Pass (USGS)','url':US,'jazyk':'en','proc':t('Potok ve Wyomingu, s mapou a fotkou.','The creek in Wyoming, with a map and photo.')},{'nazev':'Casiquiare: měření z roku 2000 (Water, MDPI)','url':MD,'jazyk':'en','proc':t('Celá studie se všemi čísly.','The full study with all the numbers.')}]},
'fakta':[{'tvrzeni':a,'zdroj':b,'citace':c} for a,b,c in(
('Délka 356,4 km, spád asi 21 m',MD,'the elevation difference is about 21 m'),
('Odvádí 20 až 30 procent horního Orinoka, průměr 1970 až 1975 asi 25 procent, během roku se mění',MD,'taking a significant proportion of flow (20% to 30%)'),
('Průtok 720 m³/s na začátku (10. 9. 2000) a 5 438 m³/s u ústí (11. 9. 2000)',MD,''),
('Voda se mění ze světlé na tmavou a kyselou, přítoky přinášejí rozpuštěné organické látky',MD,''),
('Manuel Román spojení zaznamenal v roce 1744',MD,'registered the existence of a connection between the Orinoco'),
('Humboldt a Bonpland tu pluli v květnu 1800 a spor ukončili',MD,'navigated the Casiquiare Channel on 10 May 1800'),
('Humboldtova mapa toku byla vydána v roce 1812',MD,''),
('Buache odvodil pohoří mezi řekami ze své teorie a spojení nazval zeměpisnou zrůdností; Humboldt tu strávil deset dní',GE,'a geographical monstrosity'),
('Povodně nejspíš prolomily rozvodí a eroze z ramene udělala stálý tok',PH,'the Casiquiare branch eventually became a perennial channel'),
('Terén směrem ke Casiquiare je víc než dvakrát strmější',PH,'is more than twice as steep as the flat valley'),
('Orinoko se zanáší a teče pomaleji',PH,'due to build-up of sediments in its streambed'),
('Amazonka časem převezme 40 000 km² horního Orinoka (Česko má 78 871 km²); studie Stokes, Goldberg, Perron 2018',PH,"40,000 square kilometers of the Orinoco's headwaters"),
('Stálé přirozené spojení obou řek',EN,'permanent, natural link'),
('Potok North Two Ocean Creek: 3 488 mil k Atlantiku (5 613 km), 1 353 mil k Pacifiku (2 177 km)',US,'3,488 miles to the Atlantic Ocean and 1,353 miles to the Pacific Ocean'),
('Jiný údaj: 12 procent za nízké vody, 20 procent za povodní',TF,''),
('Grohmann a kol. přičítají odklonění řeky pohybům zemské kůry',MD,'')) ]}
uloz(L)
