# Jak vyrobit další lekci v chatu s Claudem

Uživatel do chatu vloží větu „Vyrob další lekci Jaktože“ (může přidat téma). Claude udělá všechno sám, bez API klíče:

1. Připojí projekt `jaktoze/jaktoze` se zápisem a přečte `vyroba/autor.md`, `kreslir.md`, `overovatel.md`, `ctenar.md`, `tema.md`.
2. Datum je v zadání. Když chybí, je to den po poslední nevypnuté lekci v `tyden.json`, nejdřív dnešek. Je-li ten den mezitím obsazený, vezmi další volný. Pořadí a vypnutí hotových lekcí mění správce na webu, takže existujícím záznamům v `tyden.json` datum ani `vypnuto` neměň. Když téma chybí, vybere ho podle `tema.md` a poctivě udělá zkoušku známosti: školní látka a běžné zajímavosti nesmí projít. Uživateli název tématu neprozradí, je to pro něj překvapení.
3. **Autor:** najde a přečte zdroje, napíše `lekce/<id>/lekce.json` se `"styl":"skicak"`. Kontrola: `JAKTOZE=$PWD python3 vyroba/kontrola.py <id> --text`.
4. **Ověřovatel:** projde každé tvrzení znovu proti zdrojům, jako by lekci nenapsal. Opraví nebo vypustí, co nejde doložit.
5. **Kreslíř:** doplní `nakres.kresba`, `badej.kresba`, `obr` nebo `graf` ke každému oddílu a `znak`. Snímky všech kroků si prohlédne a opraví. 3D jen výjimečně, když je opravdu lepší.
6. **Čtenář naslepo:** zkusí z obrázků a vět `lenoch` pochopit hlavní myšlenku jako člověk, který vědu nestudoval. Když to nejde, kresba se předělá. Podruhé čte jako vědec z jiného oboru: když by řekl „to znám“, téma se vymění.
7. Kontroly bez jediné chyby: `kontrola.py <id>`, `kontrola_sceny.py <id>`. Potom `obaly.py <id>`, `obrazky.py <id>` (obrázky pro vyhledávače a sdílení), id přidat do `overeno.json`, `banka.py` (všechno s `JAKTOZE=$PWD`, `mkdir -p prace`).
8. Spustí `python3 vyroba/verze.py`, nahraje do větve `main`, počká na zveřejnění a ověří živý web https://jaktoze.cz.
9. Uživateli napíše: na který den je lekce hotová, na kolik dní je zásoba a co zůstalo nejisté.

Když je v zadání víc lekcí, dělej je po jedné: hotovou nahraj a teprve pak začni další.

Stránky pro vyhledávače (`lekce/<id>/index.html`, `sitemap.xml`) vyrábí samo GitHub Actions v den vydání. Ručně je nedělej a budoucí lekce nikde nezveřejňuj.

Texty hotových lekcí může správce měnit na webu, proto před prací vždy stáhni nejnovější stav projektu a cizí úpravy nepřepisuj.

Lekce, která kontrolou neprojde, se nenahraje.
