# náčrtky do vědecké verze lekcí. Čísla jen z textu a vzorců té lekce.
import json,math,random
I='#1b2559';V=(__import__('os').environ.get('JAKTOZE') or __import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))))+'/lekce/'
Y,M,C,O,F,Z,S='#ffd21f','#5ab8ff','#ff6b78','#ff9d3c','#a98bf0','#5fcb6d','#dfe5f2'
T=lambda s:{'cs':s.split('|')[0],'en':s.split('|')[1]} if isinstance(s,str) and '|' in s else s
def P(*d,**k): return {'typ':'p','d':[[T(a),T(b),c,e] for a,b,c,e in d],**k}
def Vs(*d,**k): return {'typ':'v','d':[[T(a),T(b),c,e] for a,b,c,e in d],**{q:T(w) for q,w in k.items()}}
def Te(*d): return {'typ':'t','d':[[n,k,c,T(s)] for n,k,c,s in d]}
def Os(*d): return {'typ':'o','d':[[T(a),T(b)] for a,b in d]}
def Re(*d): return {'typ':'s','d':[T(a) for a in d]}
def Kr(*d): return {'typ':'r','d':[T(a) for a in d]}
def B(h,*d): return {'typ':'b','h':h,'d':[[(T(q) if o[0]=='t' else q) for q in o] for o in d]}
def fn(f,a,b,n=44): return [[round(a+(b-a)*i/n,3),round(f(a+(b-a)*i/n),4)] for i in range(n+1)]
def K(x,y,c,z=(),xt=(),yt=(),**k): return {'typ':'k','x':x,'y':y,'c':[{'b':b,'barva':e} for b,e in c],'z':[[T(q) for q in o] for o in z],'xt':[[a,T(s)] for a,s in xt],'yt':[[a,T(s)] for a,s in yt],**{q:T(w) for q,w in k.items()}}
si,co,pi=math.sin,math.cos,math.pi
def obl(cx,cy,r,a,b,n=30): return [[round(cx+r*co(math.radians(a+(b-a)*i/n)),1),round(cy-r*si(math.radians(a+(b-a)*i/n)),1)] for i in range(n+1)]
def bloudi(sd):
    R=random.Random(sd);b=[[70,110]]
    for _ in range(150):
        u=R.uniform(0,2*pi);b.append([b[-1][0]+14*co(u),b[-1][1]+14*si(u)])
    return b
for sd in range(1,3000):
    bl=bloudi(sd);xs=[q[0] for q in bl];ys=[q[1] for q in bl]
    if min(xs)>14 and max(xs)<345 and min(ys)>38 and max(ys)<185 and bl[-1][0]>290: break
bl=[[round(a,1),round(b,1)] for a,b in bl]
def krychle(x,y,a,k,k2,k3): # x,y levý dolní roh čela
    d=a*.38;return [['m',[[x,y],[x+a,y],[x+a,y-a],[x,y-a]],k],['m',[[x,y-a],[x+a,y-a],[x+a+d,y-a-d],[x+d,y-a-d]],k2],['m',[[x+a,y],[x+a,y-a],[x+a+d,y-a-d],[x+a+d,y-d]],k3]]
gs=lambda y,A,c=180,w=48:[[x,round(y-A*math.exp(-((x-c)/w)**2),1)] for x in range(0,361,8)]
vlna=lambda y,a,b,A=3:[[x,round(y+A*si(x/14),1)] for x in range(a,b+1,5)]
hv=lambda x,y,r=6:['e',x,y,r,r,Y,1.6]
N={
'priliv':{0:K([.8,1.6],[0,2],[(fn(lambda d:d**-3,.8,1.6),M)],[(1,1,'dnes|today',C,12,-12,'start')],[(.8,'0,8|0.8'),(1,'1'),(1.2,'1,2|1.2'),(1.4,'1,4|1.4'),(1.6,'1,6|1.6')],[(1,'1×'),(2,'2×')],oy='síla přílivu|tidal force',ox='vzdálenost Měsíce|distance of the Moon'),
 1:Vs(('k Měsíci|facing the Moon','+36 cm',36,M),('kolmo|at right angles','−18 cm',-18,M),('naproti|opposite side','+36 cm',36,M),h=110),
 2:P(('Tolik by bylo potřeba|Speed needed','450 m/s',450,C),('Vlna v moři hlubokém 4 km|Wave in a 4 km deep sea','198 m/s',198,M)),
 3:K([0,24],[-1.4,1.7],[(fn(lambda x:co(4*pi*x/24),0,24,60),Y),(fn(lambda x:-.85*co(4*pi*x/24),0,24,60),M)],[(12,1,'tah Měsíce|Moon’s pull',None),(5,.85,'hladina|water level',None)],[(0,'0 h'),(12,'12 h'),(24,'24 h')]),
 4:P(('Kraj oceánu|Edge of the ocean','0,9 m|0.9 m',.9,M),('Ústí řek|River mouths','13,6 m|13.6 m',13.6,M)),
 5:K([0,48],[-1.7,2],[(fn(lambda x:.8*co(4*pi*(x-6)/24)+.42*co(2*pi*(x-6)/24),0,48,90),M)],[(6,1.22,'vyšší|higher',None),(18,.38,'nižší|lower',None),(30,1.22,'vyšší|higher',None),(42,.38,'nižší|lower',None)],[(0,'0 h'),(24,'24 h'),(48,'48 h')])},
'slepa-skvrna':{0:B(218,['l',[[36,186],[352,186]]],['l',[[36,180],[36,192]]],['l',[[305,180],[305,192]]],['t',36,212,'0°','middle'],['t',305,212,'15–16°','middle'],['e',305,96,43,61,'#d5ecff'],['l',[[52,96],[250,96]],'#8f9ac0',2,1],['e',36,96,7,7,C],['t',26,72,'sem se díváš|you look here','start',1],['t',305,22,'slepá skvrna|blind spot','middle',1],['t',305,101,'5° × 7°','middle']),
 1:B(212,['t',88,16,'člověk|human','middle',1],['t',268,16,'chobotnice|octopus','middle',1],['s',88,28,88,56,O,4],['s',268,28,268,56,O,4],['r',20,64,136,40,Y],['t',88,90,'nervová vlákna|nerve fibres','middle'],['r',20,104,136,60,M],['t',88,139,'tyčinky a čípky|rods and cones','middle'],['r',200,64,136,60,M],['t',268,99,'světločivé buňky|light cells','middle'],['r',200,124,136,40,Y],['t',268,150,'nervová vlákna|nerve fibres','middle'],['t',178,200,'světlo přichází shora|light comes from above','middle',0,'#4b5583']),
 3:Te((82,20,F,'20 z 82 buněk reagovalo|20 of 82 cells responded')),
 4:B(150,['m',[[128,30],[202,30],[202,120],[128,120]],C],['m',[[202,30],[232,30],[232,120],[202,120]],M],['e',62,75,7,7,I],['t',20,52,'sem se díváš|you look here','start'],['t',165,81,'3/4','middle',1],['t',246,81,'zbytek|the rest','start'],['t',180,144,'slepá skvrna|blind spot','middle',1])},
'vasa':{0:B(216,['m',[[48,66],[312,66],[290,136],[232,186],[128,186],[70,136]],'#e8b77d'],['l',vlna(126,4,356),M,4],['l',[[180,30],[180,186]],'#8f9ac0',2,1],['e',180,48,8,8,M],['t',196,53,'metacentrum|metacentre','start',1],['e',180,98,8,8,C],['t',196,103,'těžiště|centre of gravity','start',1],['l',[[160,50],[150,50],[150,96],[160,96]]],['t',142,78,'GM','end',1],['t',180,210,'čím větší GM, tím stabilnější|the bigger GM, the more stable','middle',0,'#4b5583']),
 1:K([11,14],[.6,1.7],[(fn(lambda b:(b/12)**3,11,14),M)],[(12,1,'100 %|100%',I,10,18,'start'),(13,1.271,'127 %|127%',C,-12,-10,'end')],[(11,'11 m'),(12,'12 m'),(13,'13 m'),(14,'14 m')],oy='šířka³|width³',ox='šířka lodi|width of the ship'),
 3:P(('Celá loď|Whole ship','1 200 t|1,200 t',1200,M),('Kameny na dně|Stones at the bottom','120 t',120,S),('Děla|Guns','60 t',60,C))},
'pouste':{0:B(212,['r',4,176,352,14,'#f0d48a'],['s',60,164,60,56,C,4],['s',76,42,284,42,O,4],['s',300,56,300,164,O,4],['s',284,158,78,158,M,4],['t',60,206,'rovník|equator','middle',1],['t',300,206,'30°','middle',1],['t',180,30,'12–15 km','middle',1],['t',72,112,'vlhký stoupá|moist air rises','start'],['t',290,112,'suchý klesá|dry air sinks','end']),
 1:K([0,50],[0,5.6],[([[30,0],[0,5]],M),([[0,5],[49,0]],O)],[(15,2.5,'−6 °C/km',None,-10,12,'end'),(24.5,2.5,'+9,8 °C/km|+9.8 °C/km',None,12,-6,'start'),(30,0,'',M),(49,0,'',O)],[(0,'0 °C'),(30,'30 °C'),(49,'49 °C')],[(0,'0 km'),(5,'5 km')],ox='příklad: nahoru a zase dolů|example: up and down again'),
 2:P(('Bez ztrát, výpočet|No losses, calculated','134 m/s',134,S),('Skutečný proud u Japonska|Real stream near Japan','70 m/s',70,M)),
 4:B(196,['r',4,146,150,36,M],['m',[[154,182],[154,146],[210,132],[290,112],[356,104],[356,182]],'#f0d48a'],['t',79,170,'studené moře|cold sea','middle'],['r',4,96,150,50,'#d5ecff'],['t',79,126,'studený vzduch|cold air','middle'],['l',[[4,92],[230,92]],C,4],['t',240,88,'800 m','start',1],['t',110,62,'teplý vzduch|warm air','middle'],['s',30,22,30,76,O,4],['t',110,82,'dál mrak neprojde|clouds stop here' if 0 else '','middle']),
 5:K([0,40],[0,280],[(fn(lambda d:465.1*si(math.radians(d))**2/co(math.radians(d)),0,40),O)],[(30,134.3,'134 m/s',C,-12,-10,'end')],[(0,'0°'),(10,'10°'),(20,'20°'),(30,'30°'),(40,'40°')],[(100,'100'),(200,'200')],oy='m/s',ox='zeměpisná šířka|latitude')},
'kontejner':{0:P(('Běžná: 12,5 dne moře, 8,5 přístav|Ordinary: 12.5 days sea, 8.5 port','21',[12.5,8.5],[M,C]),('Kontejnerová: 12 moře, 2 přístav|Container: 12 sea, 2 port','14',[12,2],[M,C])),
 1:P(('Manipulace s nákladem|Handling the cargo','69 %|69%',69,C),('Všechno ostatní|Everything else','31 %|31%',31,M),max=100),
 2:P(('1965','1,7 t/h|1.7 t/h',1.7,M),('1970/71','30 t/h',30,M)),
 3:P(('McLean','33 stop|33 feet',33,O),('Matson','24 stop|24 feet',24,M)),
 5:Te((157,122,Z,'122 ze 157 zemí do roku 1983|122 of 157 countries by 1983'))},
'tma':{0:B(216,['e',34,100,16,11,'#fff'],['e',36,100,5,5,I],['l',[[52,96],[330,22]],'#8f9ac0',2,1],['l',[[52,104],[330,178]],'#8f9ac0',2,1],['l',obl(34,100,130,-15,15),M,4],['l',obl(34,100,290,-15,15),F,4],hv(152,100,9),hv(312,46),hv(326,82),hv(326,118),hv(312,154),['t',150,24,'blíž: 1 hvězda|near: 1 star','middle',1],['t',180,208,'2× dál: 4 hvězdy, každá 4× slabší|2× further: 4 stars, each 4× dimmer','middle',1]),
 3:Os(('380 000 let po začátku|380,000 years after the start','záření má asi 3 000 K|the radiation is at about 3,000 K'),('dnes|today','záření má 2,7 K|the radiation is at 2.7 K')),
 5:Os(('1610','Kepler: tma svědčí o konečném vesmíru|Kepler: darkness means a finite universe'),('začátek 18. st.|early 18th c.','Halley: vrstvy hvězd|Halley: shells of stars'),('1901','Kelvin: světlo ještě nedoletělo|Kelvin: the light has not arrived yet'),('1964','Harrison: hvězdy nesvítí věčně|Harrison: stars do not shine forever'))},
'vredy':{0:Re('močovina|urea','amoniak|ammonia','hlen zřídne|mucus thins','bakterie pluje|bacterium swims'),
 1:Te((100,58,C,'Bakterii mělo 58 ze 100|58 of 100 had the bacterium'),(13,13,C,'S vředem na dvanáctníku všech 13|With a duodenal ulcer, all 13')),
 2:P(('Dvanáctník, po léčbě|Duodenum, treated','12,9 %|12.9%',12.9,Z),('Dvanáctník, bez léčby|Duodenum, untreated','64,4 %|64.4%',64.4,C),('Žaludek, po léčbě|Stomach, treated','16,3 %|16.3%',16.3,Z),('Žaludek, bez léčby|Stomach, untreated','52,4 %|52.4%',52.4,C),max=100),
 3:P(('Vrátil se: bez bakterie|Came back: bacterium gone','21 %|21%',21,Z),('Vrátil se: s bakterií|Came back: bacterium still there','84 %|84%',84,C),max=100),
 5:P(('Nejméně stresovaní|Least stressed','0,4 %|0.4%',.4,M),('Nejvíc stresovaní|Most stressed','1,2 %|1.2%',1.2,O))},
'letadlo':{0:B(176,['l',obl(180,190,130,155,25),M,7],['s',278,104,298,132,M,5],['t',180,22,'vyšší tlak|higher pressure','middle',1],['s',180,30,180,54,C,4],['t',180,118,'nižší tlak|lower pressure','middle',1],['l',[[180,190-22],[180,130]],'#8f9ac0',2,1],['t',188,156,'r','start',1]),
 2:P(('Potřebná síla|Force needed','100 %|100%',100,M),('Z delší cesty nejvýš|From the longer path, at most','16 %|16%',16,C),max=100),
 3:K([0,22],[0,1.5],[(fn(lambda x:.1+.095*x if x<10 else 1.05+.095*(x-10)-.0095*(x-10)**2 if x<15 else 1.2875-.25*(1-co(pi*(x-15)/7)),0,22,66),M)],[(15,1.2875,'proud se odtrhne|the flow separates',C,-2,-14)],[(0,'0°'),(5,'5°'),(10,'10°'),(15,'15°'),(20,'20°')],oy='vztlak|lift',ox='úhel náběhu|angle of attack'),
 5:P(('Normální let|Normal flight','5°',5,M),('Na zádech|Upside down','13°',13,O))},
'vterinovka':{0:P(('Skutečná sekunda|A real second','1 000 ms|1,000 ms',1000,S),('Stačilo po skoku 22°|Enough after a 22° jump','880 ms',880,M),('Stačilo po skoku 55°|Enough after a 55° jump','811 ms',811,F)),
 1:Os(('Oči skočí, číslice stojí|Eyes jump, digit stays','klam vznikne|the illusion appears'),('Číslice během skoku uhne|Digit shifts during the jump','klam zmizí, když si toho všimneš|gone if you notice'),('Oči stojí, číslice přijede|Eyes still, digit moves in','klam nevznikne|no illusion')),
 5:B(150,['l',[[10,72],[350,72]]],['e',120,72,8,8,M],['e',240,72,8,8,O],['t',120,112,'skok očí|eye jump','middle',1],['t',240,112,'tón|tone','middle',1],['s',112,56,74,36,M,3.5],['s',248,56,286,36,O,3.5],['t',74,24,'pocit: dřív|felt earlier','middle'],['t',286,24,'pocit: později|felt later','middle'],['t',180,144,'čas|time','middle',0,'#4b5583'])},
'hackeri':{1:Os(('Paříž|Paris','odtud zpráva vyjde|the message sets out'),('Tours','ředitel chyby maže, falešný znak jde až za něj|the director deletes errors, the false sign goes in after him'),('Poitiers, Angoulême','jen inspektoři bez slovníku|only inspectors with no codebook'),('Bordeaux','znak dojde celou cestu|the sign arrives')),
 3:P(('Hned|At once','1 500 franků|1,500 francs',1500,O),('Každý měsíc|Every month','150 franků|150 francs',150,O)),
 4:Te((5,2,Z,'2 z 5 obžalovaných osvobozeni|2 of 5 accused acquitted'))},
'dira-v-oceanu':{0:Vs(('nejvyšší místo|highest place','+85 m',85,O),('u Indie|near India','−106 m',-106,M),h=140),
 1:B(204,['r',160,14,40,24,S],['r',112,18,44,14,M],['r',204,18,44,14,M],['l',gs(131,-44,w=62),M,6],['l',[[4,128],[356,128]],'#8f9ac0',2,1],['s',172,46,172,164,C,3.5],['s',188,164,188,46,C,3.5],['t',204,100,'tam a zpět|there and back','start',1],['t',262,172,'−106 m','start',1],['t',180,200,'o 0,7 mikrosekundy déle|0.7 microseconds longer','middle',0,'#4b5583']),
 2:B(170,['m',[[4,164],*gs(148,74,w=44)[1:-1],[356,164]],'#c9a27a'],['l',gs(46,17,w=60),M,6],['t',180,16,'o pár metrů výš|a few metres higher','middle',1],['t',180,128,'hora|mountain','middle',1]),
 3:Te((19,6,M,'6 z 19 simulací vyšlo|6 of 19 simulations worked')),
 5:P(('Shoda výpočtu se skutečností|Calculation matches reality','80 %|80%',[80,20],[Z,'#fff']),max=100)},
'bez-bank':{0:P(('Roční výkon ekonomiky|Yearly output of the economy','1×',1,S),('Neproplacené šeky|Uncleared cheques','skoro 3×|almost 3×',2.9,O)),
 1:P(('A dluží B 100, B dluží A 90|A owes B 100, B owes A 90','190',[100,90],[O,M]),('Po vyrovnání stačí poslat|After clearing, just send','10',10,Z)),
 2:P(('Obchody|Shops','12 000|12,000',12,M),('Hospody|Pubs','11 000|11,000',11,O)),
 3:P(('Britské libry předtím|British pounds before','5 mil.|5 million',5,Z),('Britské libry potom|British pounds after','40 mil.|40 million',40,Z))},
'slunce-kompost':{0:P(('Střed Slunce|Centre of the Sun','276,5 W/m³|276.5 W/m³',276.5,O),('Okraj jádra|Edge of the core','6,9 W/m³|6.9 W/m³',6.9,O)),
 1:K([1,4],[0,66],[(fn(lambda r:r**3,1,4),O),(fn(lambda r:r**2,1,4),M)],[(4,64,'objem: 64×|volume: 64×',O,-14,8,'end'),(4,16,'povrch: 16×|surface: 16×',M,-14,-14,'end')],[(1,'1×'),(2,'2×'),(3,'3×'),(4,'4×')],ox='poloměr|radius'),
 2:P(('Člověk|A person','1 430 W/m³|1,430 W/m³',1430,M),('Střed Slunce|Centre of the Sun','276,5 W/m³|276.5 W/m³',276.5,O)),
 3:B(214,['l',bl,O,2.6],['e',60,120,9,9,Y],['e',bl[-1][0],bl[-1][1],9,9,C],['t',12,20,'150 náhodných kroků|150 random steps','start',1],['t',180,210,'tak bloudí světlo z jádra|this is how light wanders out','middle',0,'#4b5583']),
 4:Kr('fúze zesílí|fusion speeds up','jádro se ohřeje|the core heats up','roztáhne se|it expands','fúze zeslábne|fusion slows down'),
 5:P(('Střed Slunce|Centre of the Sun','15 mil. °C|15 million °C',15,Y),('Reaktor ITER|The ITER reactor','150 mil. °C|150 million °C',150,C))},
'n-paprsky':{0:P(('Hodnotitel neví, kdo dostal lék|Rater does not know who got the drug','100 %|100%',100,M),('Hodnotitel to ví|Rater knows','168 %|168%',[100,68],[M,C])),
 1:Vs(*[(str(i),'1 z 1 024|1 in 1,024' if 0 else '',math.comb(10,i),C if i==10 else M) for i in range(11)],h=130,ox='správných odpovědí z deseti při hádání|right answers out of ten when guessing'),
 4:Os(('22. 9. 1904|22 Sep 1904','Wood píše dopis|Wood writes his letter'),('o týden později|a week later','vyjde v Nature|it appears in Nature'),('1926','Blondlot paprskům pořád věří|Blondlot still believes in the rays'))},
'tkanicky':{0:Kr('dopad stlačí uzel|a landing squeezes the knot','tření klesne|friction drops','konce táhnou víc|the ends pull harder','uzel se povolí|the knot loosens'),
 1:Te((15,8,C,'Pevný uzel povolil v 8 z 15|The strong knot failed in 8 of 15')),
 2:B(176,['t',88,18,'pevná mašle|strong bow','middle',1],['t',268,18,'slabá mašle|weak bow','middle',1],['r',18,34,140,54,'#e4f1ff'],['r',18,88,140,54,'#ffe9d6'],['r',198,34,140,54,'#e4f1ff'],['r',198,88,140,54,'#e4f1ff'],['s',50,61,126,61,M,5],['s',126,115,50,115,O,5],['s',230,61,306,61,M,5],['s',230,115,306,115,M,5],['t',88,168,'opačně|opposite ways','middle'],['t',268,168,'stejně|the same way','middle'])},
'bunky-v-mame':{0:Te((8,6,O,'6 z 8 žen, studie 1996|6 of 8 women, 1996 study')),
 2:Te((59,37,O,'37 z 59 mozků, studie 2012|37 of 59 brains, 2012 study')),
 3:P(('Z plodu nejvýš|From the fetus, at most','6 %|6%',[6,94],[O,'#ffdbe4']),max=100),
 4:Re('babička|grandmother','máma|mother','dítě|child')},
'led-do-indie':{1:B(206,*krychle(30,166,52,'#cfeaff','#e8f6ff','#9fd2f7'),*krychle(170,166,104,'#cfeaff','#e8f6ff','#9fd2f7'),['t',62,192,'hrana 1|edge 1','middle',1],['t',236,192,'hrana 2|edge 2','middle',1],['t',222,106,'povrch 4×|surface 4×','middle',1],['t',222,130,'objem 8×|volume 8×','middle',1]),
 3:P(('Místní led|Local ice','4 pence',4,O),('Americký led|American ice','1,5 pence|1.5 pence',1.5,M)),
 4:P(('1833','100 t',100,M),('1847','skoro 3 000 t|almost 3,000 t',2950,M))},
'casiquiare':{1:B(190,['m',[[4,186],[4,60],[130,60],[356,84],[356,186]],'#a9dca4'],['l',[[4,56],[130,56]],M,8],['s',130,56,346,78,M,8],['t',250,48,'Orinoko|Orinoco','middle',1],['m',[[150,62],[250,70],[340,80],[340,88],[150,68]],'#d3b27c'],['t',298,114,'bahno a písek|mud and sand','middle'],['s',130,60,236,172,C,5],['t',140,130,'strmější|steeper','end',1],['t',140,151,'k Rio Negro|to the Rio Negro','end']),
 2:P(('Šířka na začátku|Width at the start','88 m',88,M),('Šířka na konci|Width at the end','320 m',320,M)),
 3:P(('Amazonka získala už dřív|The Amazon gained earlier','250 000 km²|250,000 km²',250,Z),('Ještě získá od Orinoka|Still to come from the Orinoco','40 000 km²|40,000 km²',40,O)),
 4:P(('Nejméně|Lowest','127 m³/s',127,M),('Nejvíc|Highest','720 m³/s',720,M))},
'ledviny':{0:K([0,200],[0,1.05],[(fn(lambda n:1-.98**n,0,200),F)],[(10,.183,'10 dárců: 18 %|10 donors: 18%',C,14,8,'start'),(100,.867,'100 dárců: 87 %|100 donors: 87%',C,10,22,'start')],[(0,'0'),(100,'100'),(200,'200')],[(.5,'50 %|50%'),(1,'100 %|100%')],ox='náhodných dárců|random donors'),
 1:Kr('Eva chce, co má Petr|Eva wants what Petr has','Petr chce, co má Jana|Petr wants what Jana has','Jana chce, co má Ivo|Jana wants what Ivo has','Ivo chce, co má Eva|Ivo wants what Eva has'),
 2:P(('2 dvojice|2 pairs','4 sály|4 rooms',4,M),('3 dvojice|3 pairs','6 sálů|6 rooms',6,M),('10 dvojic|10 pairs','20 sálů|20 rooms',20,C)),
 4:P(('Nalezené shody|Matches found','2 246|2,246',2246,S),('Transplantace|Transplants','172',172,Z))}}
def vic(n,p=5/9): return sum(math.comb(n,k)*p**k*(1-p)**(n-k) for k in range(n//2+1,n+1))/(1 if n%2 else 1)
N['spenat']={0:Re('Článek|Article','Odkaz na zdroj|Reference','Text, který to neříká|A text that does not say it'),
 1:Os(('kolem 1850|around 1850','Moleschott píše, že je špenát plný železa|Moleschott writes that spinach is full of iron'),('1872','Boussingault naměří mnohem méně|Boussingault finds far less'),('1892','Bunge: starší čísla jsou asi 16krát vyšší|Bunge: the older numbers are about 16 times too high'),('1932','Pepek mluví o vitaminu A|Popeye talks about vitamin A')),
 2:P(('100 g čerstvého|100 g of fresh','2,6 mg|2.6 mg',10,Z),('100 g sušeného|100 g of dried','asi 26 mg|about 26 mg',100,O)),
 4:Os(('1972','Bender: „možná“ posunutá čárka|Bender: “may” be a misplaced point'),('1981','Hamblin: bez zdroje a už bez „možná“|Hamblin: no source and no “may”'),('2010','Sutton hledá, Hamblin omyl přizná|Sutton searches, Hamblin admits it'))}
N['slepozrak']={0:P(('Trefa náhodou|Right by chance','50 %|50%',50,S),('DB na slepé straně|DB on his blind side','87 %|87%',87,Z)),
 1:Re('Oko|Eye','Mezistanice uvnitř mozku|Relay station inside the brain','Oblast, která pozná pohyb|Area that recognises motion'),
 3:Os(('1973','Weiskrantz vymyslí slovo pro přednášku|Weiskrantz makes up the word for a talk'),('1974','Slovo vyjde tiskem|The word appears in print'),('2008','Zpráva o pacientovi TN|The report on patient TN'))}
N['trubka']={0:K([0,1],[0,2.1],[([[.5,2],[.6,1.67],[.7,1.43],[.8,1.25],[.9,1.11],[1,1]],M),([[0,0],[1,1]],C)],[(.5,2,'bez tření|no rubbing',M,12,4,'start'),(.5,.5,'stejné otáčky|same turns',C,12,16,'start')],[(0,'střed|middle'),(1,'stěna|wall')],[(1,'1×'),(2,'2×')],ox='kde vzduch krouží|where the air circles'),
 1:P(('Studený ztratil|Cold air lost','13,6|13.6',13.6,M),('Horký získal|Hot air gained','11,2|11.2',11.2,C)),
 2:P(('Co rozepnutí dovoluje|What expanding allows','40 dílů|40 parts',40,S),('Co stojí rozdělení|What splitting costs','1 díl|1 part',1,C)),
 4:Os(('1928 až 1931|1928 to 1931','Ranque si všimne horka a zimy|Ranque notices the hot and the cold'),('1933','Mluví o tom před fyziky|He tells physicists about it'),('1947','Hilsch vydá článek a trubka se proslaví|Hilsch publishes and the tube becomes known'))}
N['zima']={0:P(('Leden|January','147,1 mil. km|147.1m km',147.1,Z),('Červenec|July','152,1 mil. km|152.1m km',152.1,M)),
 1:P(('Konec června|Late June','100 %',100,Z),('Konec prosince|Late December','32 %',32,M)),
 2:Os(('2021','2. ledna|2 January'),('2023','4. ledna|4 January'),('2027','3. ledna|3 January')),
 3:Os(('1246','Nejblíž v den zimního slunovratu|Closest on the winter solstice'),('2027','3. ledna|3 January'),('6430','Až v březnu|Not until March'))}
N['vznaseni']={0:P(('Váha letadla|Weight of the plane','575 t',575,M),('Kolik by zvedly motory|What the engines could lift','127 t',127,O)),
 2:P(('Rotor široký 10 m|Rotor 10 m wide','2,2 kW|2.2 kW',2.2,Z),('Rotor široký 1 m|Rotor 1 m wide','22 kW',22,C)),
 3:P(('Studený vzduch|Cold air','1,2 kg|1.2 kg',1.2,M),('Horký vzduch|Hot air','0,95 kg|0.95 kg',.95,O),('Helium|Helium','0,17 kg|0.17 kg',.17,Y))}
N['stopa']={0:P(('Bavorsko|Bavaria','0',0,Z),('Ostatní místa|Other places','40',40,O)),
 1:Re('tyčinka|swab','čištění|cleaning','bakterie pryč|bacteria gone','DNA zůstala|DNA still there'),
 2:Re('nepoužitá tyčinka|unused swab','zkouška|test','má vyjít nic|should show nothing')}
N['karty']={0:Os(('3!','6'),('5!','120'),('10!','3 628 800|3,628,800'),('52!','68 číslic|68 digits')),
 1:Re('sekundy od vzniku vesmíru|seconds since the universe began','krát osm miliard lidí|times eight billion people','28 číslic|28 digits'),
 2:P(('Běžní lidé|Most people','3 až 4|3 to 4',3.5,M),('Je potřeba|Needed','7',7,Z))}
N['krysy']={0:Re('1 pár krys|1 pair of rats','35 až 70 mláďat za rok|35 to 70 young a year'),
 1:P(('Začátek 1902|Early 1902','1 cent',1,M),('Po stávkách|After strikes','2 centy|2 cents',2,Z),('1904','4 centy|4 cents',4,O)),
 2:Re('míň krys|fewer rats','ocásky|tails','peníze za ocásky|money for tails','víc krys|more rats')}
N['nyos']={0:P(('U hladiny|At the surface','1×',1,M),('U dna|At the bottom','20×',20,O)),
 1:Re('voda ode dna|deep water','bublinky|bubbles','lehčí voda|lighter water','stoupá sama|rises by itself'),
 3:P(('Nejnižší odhad|Lowest estimate','0,1 mil. t',.1,M),('Nejvyšší odhad|Highest estimate','1,6 mil. t',1.6,O))}
N['vek']={0:Re('letošní rok|this year','minus rok narození|minus birth year','plus 1|plus 1'),
 1:P(('Po korejsku|The Korean way','30',30,O),('Podle roku|By the year','29',29,M),('Po našem|Our way','28',28,Z)),
 2:Os(('1902','První japonský zákon|Japan’s first law'),('1950','Druhý japonský zákon|Japan’s second law'),('2023','Jižní Korea|South Korea'))}
N['dny']={0:Re('11 minut za rok|11 minutes a year','128 let|128 years','celý den|a whole day'),
 1:Re('Praha: pondělí 6.|Prague: Monday 6','úterý 17.|Tuesday 17','středa 18.|Wednesday 18'),
 4:Os(('říjen 1582|October 1582','Řím|Rome'),('leden 1584|January 1584','Čechy|Bohemia'),('1584','Morava, měsíc je sporný|Moravia, month disputed'),('září 1752|September 1752','Británie|Britain'))}
N['agloe']={1:Re('Skutečné silnice|Real roads','Jedno místo navíc|One extra place','Daleko od všeho|Far from everything'),
 2:Kr('Kreslíř si vymyslí jméno|A mapmaker makes up a name','Podnik si ho vezme z mapy|A business takes it from the map','Úřad si podnik zapíše|An office writes the business down','Druhá mapa ho má od úřadu|The second map has it from the office'),
 5:Os(('20. nebo 30. léta|1920s or 1930s','Agloe se objeví na mapě|Agloe appears on a map'),('1930','Firma koupí chatu a pojmenuje ji Agloe|A company buys a lodge and names it Agloe'),('2002','Kartograf vypráví o obchodu|A mapmaker tells of the store'),('2014','Agloe zmizí z map Googlu|Agloe vanishes from Google Maps'))}
N['hulky']={0:P(('1 000 liber|1,000 pounds','dlaň|palm',9,O),('100 liber|100 pounds','palec|thumb',2.5,O),('20 liber|20 pounds','malíček|little finger',1.6,O),('1 libra|1 pound','zrnko ječmene|barley grain',.4,O)),
 1:Re('Celá hůlka|Whole stick','Zářezy podle částky|Notches for the amount','Rozštípnutí|Splitting','Delší: kdo zaplatil. Kratší: pokladna|Longer: the payer. Shorter: the treasury'),
 2:Os(('1789','Čtrnáct architektů varuje|Fourteen architects warn'),('1828','Varuje i Soane|Soane warns as well'),('1834','Palác shoří|The palace burns down')),
 3:Re('Suché dřevo hoří prudce|Dry wood burns fiercely','Komín se rozpálí|The flue overheats','Měď se roztaví|The copper melts','Oheň je pod podlahou|The fire is under the floor')}
N['kostky']={0:P(('Devítka porazí|The nine beats','3 ze 3|3 of 3',3,C),('Pětka porazí|The five beats','2 ze 3|2 of 3',2,C),('Jednička porazí|The one beats','0 ze 3|0 of 3',0,C)),
 2:Kr('4 4 4 4 0 0','3 3 3 3 3 3','6 6 2 2 2 2','5 5 5 1 1 1'),
 3:P(('Modré : červené|Blue : red','42 : 37',[42,2,37],[M,'#fff',C]),('Zelené : modré|Green : blue','44 : 33',[44,4,33],[Z,'#fff',M]),('Červené : zelené|Red : green','42 : 37',[42,2,37],[C,'#fff',Z])),
 4:K([0,300],[.5,1.03],[([[n,round(vic(n),4)] for n in range(1,301,6)],O)],[(9,vic(9),'9 kol: 63 %|9 rounds: 63%',C,14,14,'start'),(100,vic(101),'100 kol: 85 %|100 rounds: 85%',C,12,20,'start'),(300,vic(299),'',C)],[(1,'1'),(100,'100'),(200,'200'),(300,'300')],[(.5,'50 %|50%'),(1,'100 %|100%')],ox='počet kol|number of rounds')}
def vloz(id):
    f=f'{V}{id}/lekce.json';d=json.load(open(f))
    for i,o in enumerate(d['hloubka']): o.pop('nacrt',None);(o.update(nacrt=N[id][i]) if i in N.get(id,{}) else None)
    s=json.dumps(d,ensure_ascii=False,indent=1);open(f,'w').write(s)
if __name__=='__main__':
    for id in N: vloz(id)
    print(sum(len(v) for v in N.values()),'náčrtků')
