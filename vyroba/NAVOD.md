# Jak vyrobit lekci pro Jaktože…?

Tenhle soubor stačí přečíst jako první. Platí pro jakoukoli AI (Claude, ChatGPT, Gemini a další) i v úplně novém chatu. Web: https://jaktoze.cz

## Co děláš

Každý den vyjde jedna krátká kreslená lekce, česky a anglicky. Čtou ji hlavně dospělí a středoškoláci, i lidé, kteří se ve vědě vyznají. **Mají užasnout i oni**, a přitom tomu má na první přečtení rozumět každý. Pravda je na prvním místě: co nejde doložit, do lekce nepatří. Lekce smí kdokoli použít, uvede jen zdroj jaktoze.cz.

## V kostce

1. Podívej se do `odkazy.json`, jestli nesvítí chyba ve starší lekci. Když ano, oprav nejdřív ji.
2. Vezmi nejbližší volný den z `plan.json`.
3. Hledej zdroje, i takové, které téma **vyvracejí**. Teprve pak piš.
4. Zkopíruj `vyroba/pomucky/trubka.py` jako `<id>.py`, přepiš ho a spusť `bash vyroba/postav.sh <id>`.
5. Prohlédni snímky na mobilu i na počítači, česky i anglicky.
6. Nahraj, počkej, až GitHub web zveřejní, a otevři lekci na živém webu.
7. Napiš správci krátce a česky, co je jisté, co ne a co se nepovedlo. Pak teprve další lekce.

Podrobnosti ke každému bodu jsou níž.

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
8. **Otevři zdroj a přečti si ho.** Úryvek z vyhledávání nestačí, často chybí podmínka nebo druhá půlka věty.
9. **Pozor na výrobce, prodejce a Wikipedii.** Číslo od toho, kdo věc prodává, označ v textu jako jeho („výrobce uvádí“) a zkus ho přepočítat. Wikipedie je dobrá na hledání, hlavní tvrzení ale musí podepřít i někdo jiný.
10. Ke každému faktu patří do `fakta` odkaz a doslovná věta ze zdroje (`citace`). Když ji nemáš, najdi ji, nebo si přiznej, že to nemáš ověřené.
11. Na konci si lekci přečti jako někdo, kdo ji chce vyvrátit. Správci pak napiš, co je jisté a co ne.

**Jak to dopadlo v praxi:**

- *Trubka (11. ledna):* Wikipedie píše, že je jev plně vysvětlený. Vědecké přehledy píšou, že shoda není. Lekce proto říká „podle nejběžnějšího vysvětlení“ a v Jiném pohledu ukáže obě strany.
- *Špenát (10. ledna):* známé vysvětlení s desetinnou čárkou všichni opisovali, ale nikdo ho nedoložil. Lekce je právě o tom.
- *Vasa:* psali jsme, že plula dvacet minut. Muzeum své stránky přepsalo a uvádí „sotva půl hodiny“. Změnil se text i název. Zdroje se mění, proto se kontrolují pořád.

Odkazy a doslovné citace hlídá každé pondělí `vyroba/odkazy.py` (běží sám na GitHubu, výsledek je v `odkazy.json`). Co s výsledkem:

- `nejde`: stránka neexistuje. Najdi novou adresu nebo jiný zdroj.
- `blok`: stránka roboty nepouští. Otevři ji v prohlížeči.
- `nenalezeno`: věta ve zdroji není. Buď ji stránka přepsala (pak porovnej nové znění s lekcí), nebo se PDF špatně čte. Opravy zapiš do `vyroba/pomucky/opravy_zdroju.py`, ať je další spuštění skriptu lekce nesmaže.

### Mluv za nás, za jaktoze.cz

Správci se moc líbí, když lekce otevřeně řekne, co jsme sami našli a co ne. Pokračuj v tom v každé lekci, hlavně v části „Co se neví“.

- Piš v první osobě množného čísla: „Další důkaz jsme nenašli.“ „Původní mapu jsme sami neviděli.“ „Tenhle výpočet je náš.“
- Musí to být pravda. „Nenašli jsme“ napiš jen o tom, co jsi opravdu hledal, a „neviděli jsme“ o tom, co znáš jen z druhé ruky.
- Stačí jedna nebo dvě věty na lekci. Čtenář má poznat, že za webem někdo stojí a zdroje čte. Nemá to být omluva.

## Co si přečíst, v tomhle pořadí

1. `vyroba/tema.md` jaké téma projde a jaké ne
2. `vyroba/autor.md` jak psát, délky a tvar JSON
3. `vyroba/kreslir.md` jak kreslit
4. `vyroba/overovatel.md` jak ověřit fakta
5. `vyroba/ctenar.md` zkouška naslepo
6. Vzor: `lekce/trubka/lekce.json` a skript, kterým vznikla, `vyroba/pomucky/trubka.py`. Má všechny části podle nejnovějších pravidel. Drž se jeho úrovně textu i kreseb. Druhý dobrý vzor je `spenat.py`.

## Co musí mít každá lekce

Tohle si správce výslovně přál. Projdi to před nahráním bod po bodu.

- [ ] **Název** platí doslova, neprozradí příčinu ani výsledek, chce se to číst a nezní jako titulek z novin. Pravidla a příklady jsou na konci `autor.md`. Totéž platí pro úvod.
- [ ] **Z úvodu je hned jasné, co je na věci divného** a co se bude řešit (kapitola Ať je hned jasné, o co jde).
- [ ] **Každé hlavní tvrzení má dva nezávislé zdroje** a hledal jsi i důkazy proti němu. Co není jisté, to text přiznává (kapitola Pravda na prvním místě).
- [ ] **Aspoň dva štítky** nad názvem: obor dne a jeden nebo dva další.
- [ ] **Hlavní text pochopí dvanáctileté dítě hned napoprvé.** Čte se jako jeden příběh, nic nepřeskakuje, každá věc je nejdřív představená (kdo, co, k čemu). Pravidla jsou v `autor.md`, vzor je lekce `n-paprsky`.
- [ ] **Jiný pohled** začíná otázkou (`pohledH`) a odpovídá na ni ve 40 až 75 slovech. Dává smysl i sám o sobě.
- [ ] **Jak to říct kamarádovi**: tři věty obyčejnou mluvou (`kratce`).
- [ ] **Podrobněji**: 4 až 7 částí se zdroji, vzorce, 4 klíčová čísla, slovníček, aspoň 3 kreslené náčrtky a poslední část o tom, co se neví.
- [ ] **Zkus si to**: bezpečný pokus ve třech nakreslených krocích.
- [ ] Videa v obou jazycích: 1 až 2 česká (ukážou se v české verzi) a 1 až 2 anglická (ukážou se v anglické). Když české opravdu není, nech jen anglická a řekni to správci. K tomu 3 až 5 článků, aspoň jeden česky, pokud existuje. Všechno musí opravdu existovat.
- [ ] `dal.blizke`: 2 až 3 naše lekce, které s tématem souvisejí. Přidej novou lekci i k těm starším. Zbytek do tří web doplní hledáním na Googlu z `badej.temata`.
- [ ] Podrobněji neopakuje článek (`python3 vyroba/opakovani.py <id>`) a rozumí mu i dvanáctileté dítě.
- [ ] Česky i anglicky, nic není dvakrát, nikde vata. Angličtinu si celou přečti, název má anglicky nejvýš 8 slov.
- [ ] Prohlédnuto na mobilu i na počítači, nahráno a ověřeno na živém webu.


## Ať je hned jasné, o co jde

Správce četl lekci o řece Casiquiare a celou dobu nevěděl, jaký problém se řeší. To se nesmí opakovat.

- **Úvod řekne, co je na tom divného.** Nejdřív jak to bývá normálně, potom co je tady jinak, a nakonec jednoduchá otázka. Špatně: „Buache tvrdil, že řeka nemůže existovat. Humboldt po ní plul.“ Dobře: „Řeky se obvykle slévají. Tahle to má obráceně. Jak to, že tam teče?“
- Jména lidí a letopočty nepatří na začátek, pokud bez nich příběh jde pochopit.
- Každý krok odpovídá na otázku, kterou v čtenáři nechal ten předchozí. Přečti si jen úvod a šest kroků. Pozná z nich někdo cizí, co je záhada a jak dopadla?
- V článku se kresba sama dokreslí do konečné podoby a tlačítka v něm nejsou. Nepiš proto „můžeš přidat“ nebo „klepni“.

**Test „a co?“ udělej už při výběru tématu, ne až u textu.** Řekni téma jednou větou někomu, koho obor nezajímá. Lekci o řece, která teče do dvou povodí, správce odmítl slovy „řeky se slévají, a co?“. Místo ní vznikla lekce o městě, které někdo schválně nakreslil do mapy, i když neexistuje. Funguje záhada s lidmi, úmyslem nebo pastí. Pouhá zvláštnost nestačí.

## Skutečné fotky

Někdy je skutečná fotka lepší než kresba: když jde o barvu, krajinu, zvíře nebo věc, které by kreslené nikdo nevěřil. Stačí jedna nebo dvě na lekci, zbytek zůstává kreslený.

- Jen fotky, které smíme použít: vlastní dílo státu (NASA, NOAA, USGS), volné dílo, CC0, CC BY nebo CC BY-SA. Licenci si přečti přímo na stránce s fotkou. Když tam není, fotku nepoužívej. Nikdy fotky z Googlu, z novin ani takové, na kterých jde poznat soukromou osobu.
- Musí ukazovat přesně to, o čem se píše, ne něco podobného.
- Dobrý zdroj jsou studie, ze kterých lekce čerpá (časopisy MDPI, PLOS a další mají u článku licenci CC BY), a Wikimedia Commons.
- Ulož je jako `lekce/<id>/foto-neco.jpg`, poměr stran 4 : 3, šířka asi 1100 bodů, do 250 kB.
- Do kroku nákresu nebo do oddílu textu přidej `foto`. Ukáže se místo kresby:

```json
"foto": {"kusy": [{"src": "foto-zacatek.jpg", "t": {"cs": "popisek", "en": "caption"}, "alt": {"cs": "co je na fotce vidět", "en": "what the photo shows"}}],
 "autor": {"cs": "Foto: Jméno, rok, oříznuto.", "en": "Photo: Name, year, cropped."}, "zdroj": "https://…", "licence": ["CC BY 4.0", "https://creativecommons.org/licenses/by/4.0/"]}
```

- Kresbu v kroku nech. Použije se v PDF, v prezentaci a na obálce.
- Vzor je lekce `casiquiare`, krok 6.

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

Drž se toho co nejvíc, ale nemusí to platit na 100 %. Když je silné téma vázané na datum, může mít přednost. Tyhle obory vidí správce i v kalendáři nad dny (`OBD` a krátké názvy `OBK` ve `spravce.js`), takže při změně uprav obojí.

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
   export JAKTOZE=$PWD
   bash vyroba/postav.sh <id>                # postaví lekci a spustí kontroly textu, slov, opakování i kreseb
   python3 vyroba/snimky_kresby.py <id>      # prace/kresby.png, všechny kroky
   python3 vyroba/projdi.py <id> 390         # prace/projdi-390.png, celá lekce na mobilu
   python3 vyroba/projdi.py <id> 1440        # totéž na počítači
   python3 vyroba/pomucky/hloubka_snimek.py 390 cs <id>   # rozbalená vědecká verze, /tmp/hf4.png
   python3 vyroba/pomucky/stahni_test.py <id> cs          # stáhne se PDF i prezentace? totéž s en
   python3 vyroba/audit.py <id>                           # co přetéká nebo leží přes sebe, mobil i počítač
   ```
   Kontrola nic nehlásí? I tak si snímky opravdu prohlédni. Nepozná špatně umístěný popisek, uříznutou věc ani obrázek, který neodpovídá větě.
   Potřebuješ `pip install playwright pillow numpy` a `playwright install chromium`.
7. **Do seznamu** `tyden.json` lekci zapíše její skript sám (`uloz(L)`). Když skript nepoužíváš, přidej záznam stejný, jako mají ostatní (`id, datum, titul, obor, stitky, uvod, hledat, styl, barvy`). Změníš-li název nebo úvod, změň je na obou místech.
   Do `kam.py`, `nacrty.py` a `videa_a_blizka.py` (seznam `B`) dopiš řádek pro novou lekci a k příbuzným starším lekcím přidej odkaz na ni.
8. **Obrázky:** `python3 vyroba/obaly.py --jen <id>` a `python3 vyroba/obrazky.py <id>`. Na obrázku pro sdílení je název, takže po každé změně názvu je udělej znovu.
9. **Nahraj** do větve `main`. Počkej, až na GitHubu doběhne „pages build and deployment“, teprve pak je lekce venku. Stránky pro vyhledávače, náhled odkazu a mapu webu dodělá GitHub sám. Budoucí lekci čtenáři neuvidí, dokud nepřijde její den.
10. **Ověř živý web** a napiš správci, na který den lekce je, z čeho vychází a co zůstalo nejisté. Pak teprve začni další.

Do `overeno.json` přidej `id`, jen když fakta opravdu zkontrolovala druhá, nezávislá AI.
Když lekci znovu projde proti zdrojům tatáž AI, která ji psala, druhá kontrola to není. Oprav, co najdeš, ale do `overeno.json` nic nepiš.

## Správa a odškrtávání

- Správce si zkontrolované lekce odškrtává sám, ve správě nebo políčkem na konci článku. Ukládá se to do `kontroly.json` v projektu. **Nikdy ho neměň ani nevyplňuj za něj.**
- `otisky.json` (dělá ho `vyroba/otisky.py` při nahrání) hlídá, jestli se český text od jeho kontroly změnil. Když ano, správa mu to ukáže. Výpočet musí být stejný jako `otisk()` ve `spravce.js`.
- „Fakta čekají na druhou kontrolu“ ve správě znamená, že lekce není v `overeno.json`.
- Po každé změně správy spusť `python3 vyroba/zkus_spravu.py svetly` a `tmavy`.
- Lekci, která správce nebaví, nemaž. Dej jí v `tyden.json` `"vypnuto": true` a na ten den vyrob jinou.

## Na co si dát pozor

- Web nemá úvodní obrazovku: po otevření je hned dnešní lekce. První, co čtenář vidí, je název, `uvod` a první krok nákresu. První krok proto musí být srozumitelný sám.
- `zahada` (otázka „Co myslíš?“) se na webu čtenáři neukazuje. Je jen v PDF, v prezentaci a na stránce pro vyhledávače. V lekci samotné se na ni neodkazuj.
- **Co správce nechce, nevracej to:** tip před čtením, posuvník pod obrázkem, čtení nahlas a výzvy, ať čtenáři posílají vlastní otázky (nechce pořád spravovat e-mail).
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

Ve složce `vyroba/pomucky/` je `spol.py` (společné zkratky a uložení lekce) a skripty hotových lekcí.

- **Kopíruj `trubka.py`** (nejnovější) nebo `spenat.py`. Mají všechno, co má dnešní lekce.
- **Skripty ostatních lekcí nespouštěj.** Vrátily by staré znění, některé nemají ani dnešní části. Starší lekci oprav přímo v jejím `lekce.json`.
- Opravy, které mají přežít další spuštění skriptu, patří do `opravy_zdroju.py`. Texty hotových lekcí jsou v `pribeh_1.py` až `pribeh_4.py`, části Podrobněji v `podrobne.py`, česká videa a blízké lekce ve `videa_a_blizka.py`.

## Statistiky

Počítá je GoatCounter, jen souhrnně a bez cookies. `/` je každá návštěva. `clovek` se pošle, jakmile se někdo stránky dotkne, posune ji nebo pohne myší, jinak po 15 vteřinách čtení. Všechno ostatní (`cast/ID/0–6`, `cas/ID/min`, `hloubka/ID`, `poslano/ID`, `video/ID`, `stazeno/…`, `jazyk/…`, `styl/…`, `kviz`) se počítá jen u lidí. Nic, podle čeho by šlo někoho poznat, se neposílá a posílat nesmí.

## Náčrtky ve vědecké verzi

Část „Podrobněji“ má u většiny odstavců ručně kreslený náčrtek, nejmíň u tří. Přidej ho i k nové lekci: dopiš data do `vyroba/pomucky/nacrty.py`, spusť `python3 vyroba/pomucky/nacrty.py` (až po skriptu lekce, ten náčrtky přepíše) a prohlédni `python3 vyroba/pomucky/hloubka_snimek.py 390 cs <id>` a `1300 cs <id>`. Obrázek je v `/tmp/hf4.png`. Nakonec do `vyroba/pomucky/kam.py` dopiš, za které místo článku která část patří (když má čtenář Podrobněji zapnuté, čte je rovnou v článku), a skript spusť.
