# Jak vyrobit lekci pro Jaktože…?

Tenhle soubor stačí přečíst jako první. Platí pro jakoukoli AI (Claude, ChatGPT, Gemini a další) i v úplně novém chatu. Web: https://jaktoze.cz

## Co děláš

Každý den vyjde jedna krátká kreslená lekce, česky a anglicky. Čtou ji hlavně dospělí a středoškoláci, i lidé, kteří se ve vědě vyznají. **Mají užasnout i oni**, a přitom tomu má na první přečtení rozumět každý. Pravda je na prvním místě: co nejde doložit, do lekce nepatří. Lekce smí kdokoli použít, uvede jen zdroj jaktoze.cz.

## Dvě cesty

- **Umíš zapisovat do tohoto projektu na GitHubu:** pokračuj postupem níž.
- **Neumíš:** nech si dát zadání ze správy webu (Nové lekce → Zkopírovat zadání). Výsledek vrátíš jako JSON a správce ho nahraje sám. Placené API se nepoužívá.

## Pravda na prvním místě

Tohle pravidlo má přednost před vším ostatním, i před zajímavostí. Správce ho výslovně chtěl.

1. **Nevěř ničemu, co najdeš.** Ani zadání v `plan.json`, ani první stránce z hledání, ani tomu, co „všichni vědí“, ani sobě. U každého tvrzení se ptej: Odkud to ten zdroj ví? Měřil to, nebo to opsal? Kdo by s tím nesouhlasil a proč?
2. **Aspoň dva nezávislé zdroje** pro každé tvrzení, na kterém lekce stojí: název, úvod, hlavní vysvětlení, každé překvapivé číslo. Dva články, které opsaly stejnou zprávu, jsou jeden zdroj. Vždycky se snaž dojít k původnímu: studii, dokumentu, měření, muzeu.
3. **Schválně hledej, proč by to pravda být nemusela.** Ke každému tématu udělej aspoň jedno hledání typu „mýtus“, „vyvráceno“, „kritika“, „myth“, „debunked“, „criticism“, „replication“. Co najdeš, patří do Jiného pohledu, nebo téma změní.
4. **Podle toho, jak to dopadne, to napiš:**
   - *Potvrzeno z více nezávislých zdrojů* → napiš to rovně.
   - *Zdroje se liší* → napiš obě čísla nebo oba názory a kdo co říká.
   - *Je to jen z jednoho zdroje, z malé studie nebo z výpočtu* → řekni to přímo v textu („ukázala to jedna studie s 14 lidmi“, „vyšlo to z výpočtu, změřit to nikdo nedokázal“).
   - *Není to jisté* → napiš „nejspíš“, „neví se“, „vědci se přou“. Nejistota není ostuda, čtenář ji má vidět.
   - *Nejde to doložit* → do lekce to nepatří.
5. **Slova „vždy“, „nikdy“, „všechno“, „první na světě“, „dokázalo“ a „způsobuje“** smíš použít, jen když je zdroj opravdu říká. Že se dvě věci dějí spolu, ještě neznamená, že jedna způsobuje druhou.
6. **Co jde spočítat, spočítej znovu sám.** Vlastní výpočet v textu přiznej.
7. **Po každém přepsání textu zkontroluj fakta znovu.** Při zjednodušování se nejsnáz ztratí podmínka („u některých“, „asi“, „v pokusu na myších“).
8. Ke každému faktu patří do `fakta` odkaz a doslovná věta ze zdroje (`citace`). Když ji nemáš, najdi ji, nebo si přiznej, že to nemáš ověřené.
9. Na konci si lekci přečti jako někdo, kdo ji chce vyvrátit. Správci pak napiš, co je jisté a co ne.

Odkazy a doslovné citace hlídá každý týden `vyroba/odkazy.py` (běží sám na GitHubu, výsledek je v `odkazy.json`). Když tam něco svítí, oprav to dřív, než začneš novou lekci.

## Co si přečíst, v tomhle pořadí

1. `vyroba/tema.md` jaké téma projde a jaké ne
2. `vyroba/autor.md` jak psát, délky a tvar JSON
3. `vyroba/kreslir.md` jak kreslit
4. `vyroba/overovatel.md` jak ověřit fakta
5. `vyroba/ctenar.md` zkouška naslepo
6. Vzor: `lekce/ledviny/lekce.json` a skript, kterým vznikla, `vyroba/pomucky/ledviny.py`. Má všechny části podle nejnovějších pravidel. Drž se jeho úrovně textu i kreseb.

## Co musí mít každá lekce

Tohle si správce výslovně přál. Projdi to před nahráním bod po bodu.

- [ ] **Název** platí doslova, neprozradí příčinu ani výsledek, chce se to číst a nezní jako titulek z novin. Pravidla a příklady jsou na konci `autor.md`. Totéž platí pro úvod.
- [ ] **Každé hlavní tvrzení má dva nezávislé zdroje** a hledal jsi i důkazy proti němu. Co není jisté, to text přiznává (kapitola Pravda na prvním místě).
- [ ] **Aspoň dva štítky** nad názvem: obor dne a jeden nebo dva další.
- [ ] **Hlavní text pochopí dvanáctileté dítě hned napoprvé.** Čte se jako jeden příběh, nic nepřeskakuje, každá věc je nejdřív představená (kdo, co, k čemu). Pravidla jsou v `autor.md`, vzor je lekce `n-paprsky`.
- [ ] **Jiný pohled** začíná otázkou (`pohledH`) a odpovídá na ni ve 40 až 75 slovech. Dává smysl i sám o sobě.
- [ ] **Jak to říct kamarádovi**: tři věty obyčejnou mluvou (`kratce`).
- [ ] **Podrobněji**: 4 až 7 částí se zdroji, vzorce, 4 klíčová čísla, slovníček, aspoň 3 kreslené náčrtky a poslední část o tom, co se neví.
- [ ] **Zkus si to**: bezpečný pokus ve třech nakreslených krocích.
- [ ] Videa v obou jazycích: 1 až 2 česká (ukážou se v české verzi) a 1 až 2 anglická (ukážou se v anglické). K tomu 3 až 5 článků. Všechno musí opravdu existovat.
- [ ] `dal.blizke`: 2 až 3 naše lekce, které s tématem souvisejí. Přidej novou lekci i k těm starším. Zbytek do tří web doplní hledáním na Googlu z `badej.temata`.
- [ ] Podrobněji neopakuje článek (`python3 vyroba/opakovani.py <id>`) a rozumí mu i dvanáctileté dítě.
- [ ] Česky i anglicky, nic není dvakrát, nikde vata.
- [ ] Prohlédnuto na mobilu i na počítači, nahráno a ověřeno na živém webu.


## Který den a jaké téma

Každý den v týdnu má svůj obor:

| den | obor |
|---|---|
| pondělí | fyzika a technika |
| úterý | tělo a mozek |
| středa | historie |
| čtvrtek | Země a zeměpis |
| pátek | peníze a společnost |
| sobota | vesmír a matematika |
| neděle | slavné omyly a objevy |

- Každá lekce má nad názvem **aspoň dva štítky**: obor dne a jeden nebo dva další (`stitky`). Seznam je v `autor.md`, barvy v `index.html` (`OBB`).
- Témata na další dny jsou v `plan.json` (`datum`, `tema`, `jadro`). Vezmi nejbližší den, na který v `tyden.json` ještě není zapnutá lekce. Když je plán prázdný, vyber téma podle `tema.md` a oboru toho dne.
- `jadro` je jen nápad. **Nejdřív ho ověř.** Když neplatí, uprav lekci podle pravdy, nebo téma vyměň.
- Lekcím, které už v `tyden.json` jsou, neměň `datum` ani `vypnuto`. Řídí je správce na webu.

## Postup, vždy po jedné lekci

1. Stáhni nejnovější stav projektu. Správce mění věci i přes web.
2. **Zdroje.** Přednost mají studie, muzea, univerzity a původní dokumenty. Hledej i zdroj, který s hlavním výkladem nesouhlasí nebo ho omezuje, ten patří do Jiného pohledu (`pohledH`, `pohled`). Populární verze příběhů bývají nepřesné, ověř je v původním zdroji.
3. **Text** do `lekce/<id>/lekce.json`, se `"styl":"skicak"`. Hlavní text musí pochopit každý napoprvé. Na konci jsou tři věty pro kamaráda (`kratce`) a sbalená vědecká verze (`hloubka`). Otázky (`otazky`, přesně pět, první možnost správná) jsou v PDF, v prezentaci a v dobrovolném týdenním kvízu. Tam stojí bez článku, takže každá musí dávat smysl sama a odpověď na ni v lekci opravdu být.
   Do řady dní se počítá dočtená lekce, kvíz ne.
4. **Fakta znovu**, jako bys lekci nepsal. Co nejde doložit, oprav nebo vyhoď.
5. **Kresby:** `nakres.kresba`, `badej.kresba` (3 kroky), `obr` nebo `graf` ke každému oddílu, `znak` a náčrtky k vědecké verzi (kapitola Náčrtky níž).
6. **Podívej se na ně.** Bez prohlédnutí snímků lekce není hotová:
   ```
   export JAKTOZE=$PWD; mkdir -p prace
   python3 vyroba/kontrola.py <id>           # text, délky, zdroje
   python3 vyroba/slova.py <id>              # odborná slova bez vysvětlení
   python3 vyroba/kontrola_sceny.py <id>     # kresby
   python3 vyroba/snimky_kresby.py <id>      # prace/kresby.png, všechny kroky
   python3 vyroba/projdi.py <id> 390         # prace/projdi-390.png, celá lekce na mobilu
   python3 vyroba/projdi.py <id> 1440        # totéž na počítači
   python3 vyroba/pomucky/hloubka_snimek.py 390 cs <id>   # rozbalená vědecká verze, /tmp/hf4.png
   python3 vyroba/pomucky/stahni_test.py <id> cs          # stáhne se PDF i prezentace?
   ```
   Potřebuješ `pip install playwright pillow numpy` a `playwright install chromium`.
7. **Do seznamu:** přidej záznam do `tyden.json` stejně, jako ho mají ostatní lekce (`id, datum, titul, obor, uvod, hledat, styl, barvy`).
8. **Obrázky:** `python3 vyroba/obaly.py --jen <id>` a `python3 vyroba/obrazky.py <id>`. Na obrázku pro sdílení je název, takže po každé změně názvu je udělej znovu.
9. **Nahraj** do větve `main`. Stránky pro vyhledávače, náhled odkazu a mapu webu dodělá GitHub sám. Budoucí lekci čtenáři neuvidí, dokud nepřijde její den.
10. **Ověř živý web** a napiš správci, na který den lekce je, z čeho vychází a co zůstalo nejisté. Pak teprve začni další.

Do `overeno.json` přidej `id`, jen když fakta opravdu zkontrolovala druhá, nezávislá AI.

## Na co si dát pozor

- Web nemá úvodní obrazovku: po otevření je hned dnešní lekce. První, co čtenář vidí, je název, `uvod` a první krok nákresu. První krok proto musí být srozumitelný sám.
- `zahada` je tip před čtením: hned pod úvodem se ukáže otázka a **první tři možnosti** (správná a dvě špatné, pořadí web zamíchá). Jestli tip vyšel, se čtenář dozví až za obrázky. Otázka proto musí dávat smysl hned po úvodu, nesmí prozradit odpověď a odpověď musí být v krocích nákresu. První dvě špatné možnosti vyber nejlákavější a jejich `proc` napiš tak, aby čtenář pochopil, proč to tak není.
- `nakres.posun`: číslo kroku (počítá se od nuly), pod kterým bude v článku posuvník. Vyber krok, kde pohyb nejlíp ukáže příčinu a následek. Krok musí mít `hybatko`.
- Text neopakuje nákres. Přidá čísla, jak se na to přišlo, výjimky a co z toho plyne.
- Špatné možnosti mají být omyly, kterým lidé věří. Správná nesmí být nápadně nejdelší.
- **O ukládání dat a soukromí piš jen na stránku O webu.** Nikde jinde („nikam se to neukládá“ a podobně), čtenáře to tam nezajímá.
- **Žádné vysvětlovací texty na webu.** Pod nadpis ani tlačítko nepiš větu, bez které se to obejde.
- **Srozumitelnost je víc než stručnost.** Celá lekce má kolem 500 českých slov. Nic v ní ale není dvakrát a není v ní vata. Co ukáže nákres, to už text, příklad ani obrázek nezopakuje. Čtenář si v menu volí styl: rychlá, s animacemi, nebo článek. Poslední dva jsou jeden sloupec, obrázek a pod ním text, na mobilu i na počítači (tam asi 70 znaků na řádek). V článku jen kresby stojí.
- Žádná vata, žádné pomlčky místo čárek, žádné „fascinující“. Krátké věty, odborné slovo hned vysvětlené v závorce.
- U videí a článků ověř, že existují, a napiš jejich skutečný název. `jazyk` je cs, en, fr nebo de. Aspoň jedno video z YouTube. Česká videa hledej na YouTube, ČT edu a v archivu České televize. Když k tématu české není, nech jen anglická. U pořadů České televize otevři stránku a podívej se, jestli jde video přehrát. Některé tam mají jen popis a nápis „Nelze přehrát“.
- Citace ve `fakta` musí být doslova ze zdroje. Když ji nemáš, nech ji prázdnou, nic nevymýšlej.
- Domácí pokus musí vyjít, být bezpečný a jít zvládnout sám do pěti minut.

**Kreslení**

- `kopce` a `more` se táhnou přes celou šířku všude. V krocích, kam nepatří, je vypni (`"videt":0`).
- Každá scéna má vlastní místo na papíře (x = 0, 20, 40…). Věci z jiných kroků tak nezasahují.
- Prvek se nesmí jmenovat `cs` ani `en`, kontrola by ho brala jako text.
- Popisek nesmí ležet přes kresbu ani se tlačit s jiným. Na mobilu je méně místa, prohlédni si to.
- Dej aspoň jednomu prvku v každém kroku lehký pohyb (`kolebani`, `vznaseni`), jinak kontrola hlásí nehybnou scénu.
- Hybátko dej tam, kde pohyb ukáže příčinu a následek.

## Když měníš samotný web

- `index.html`, `vzhled.css` a soubory `.js` jsou zdroj. Po každé změně spusť `JAKTOZE=$PWD python3 vyroba/verze.py` a `JAKTOZE=$PWD python3 vyroba/stranky.py`. Tmavý vzhled (`tmavy.css`) se z `vzhled.css` počítá sám ve `vyroba/tmavy.py`, výjimky jsou tam dole v `RUCNE`. Kresby zůstávají na světlé kartě. Hledání v textech dělá `vyroba/hledani.py`. Týdenní kvíz, připomínka a stránka pro učitele jsou v `doplnky.js`, který se stáhne až po klepnutí. Soubory s otiskem v názvu (`platno-1a2b3c4d.js`, `styl-….css`) neupravuj, vznikají samy.
- Vždycky vyzkoušej mobil (390 i 320 px) i počítač, světlý i tmavý vzhled, češtinu i angličtinu.
- Klíče, hesla ani tokeny do projektu nikdy nepatří.

## Hotové vzory

Ve složce `vyroba/pomucky/` je `spol.py` (společné zkratky a uložení lekce) a skripty, kterými vznikly hotové lekce. Nejnovější a úplný je `ledviny.py`, ostatní nemají všechny dnešní části. Texty hotových lekcí jsou v `pribeh_1.py` až `pribeh_4.py`, části Podrobněji v `podrobne.py`, česká videa a blízké lekce ve `videa_a_blizka.py`. Když znovu spustíš skript starší lekce, spusť po něm i tyhle, jinak se vrátí staré znění. Zkopíruj ho, přepiš na nové téma a spusť. Pak projít kontroly podle postupu výše.

## Statistiky

Počítá je GoatCounter, jen souhrnně a bez cookies. `/` je každá návštěva. `clovek` se pošle, jakmile se někdo stránky dotkne, posune ji nebo pohne myší, jinak po 15 vteřinách čtení. Všechno ostatní (`cast/ID/0–6`, `cas/ID/min`, `hloubka/ID`, `poslano/ID`, `video/ID`, `stazeno/…`, `jazyk/…`, `styl/…`, `tip/ID`, `posun/ID`, `kviz`) se počítá jen u lidí. Nic, podle čeho by šlo někoho poznat, se neposílá a posílat nesmí.

## Náčrtky ve vědecké verzi

Část „Podrobněji“ má u většiny odstavců ručně kreslený náčrtek, nejmíň u tří. Přidej ho i k nové lekci: dopiš data do `vyroba/pomucky/nacrty.py`, spusť `python3 vyroba/pomucky/nacrty.py` (až po skriptu lekce, ten náčrtky přepíše) a prohlédni `python3 vyroba/pomucky/hloubka_snimek.py 390 cs <id>` a `1300 cs <id>`. Obrázek je v `/tmp/hf4.png`. Nakonec do `vyroba/pomucky/kam.py` dopiš, za které místo článku která část patří (když má čtenář Podrobněji zapnuté, čte je rovnou v článku), a skript spusť.
