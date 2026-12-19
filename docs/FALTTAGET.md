# Fälttåget – slagen i Panzer General-stil

`falttag.html` är den nya slagmodulen. Den gamla (`slag.html`, `js/slag/`) ligger kvar orörd tills den här ersätter den.

Förebilden är Panzer General: man väljer inte fritt var man slåss, utan spelar verkliga slag i tur och ordning. Vinner man stort där historien förlorade öppnas hypotetiska följdslag som aldrig ägde rum.

## Läget just nu (december 2026)

Spelbart: **Estero Bellaco** (2 maj 1866), **Första Tuyutí** (24 maj 1866), **Curupayty** (22 september 1866) och det hypotetiska **Driv dem i floden** (Paso de la Patria, öppnas av lysande seger vid Tuyutí).

Fälttågsskärmen visar hela trädet: 27 historiska slag från Fort Coimbra 1864 till Cerro Corá 1870 och 16 hypotetiska grenar. De som inte är byggda är märkta "byggs senare".

## Marschen (logistik)

Första marschen är det hypotetiska **Ilmarschen mot Paysandú**: 10 000 man ska 620 km från Posadas till Colón, mittemot det belägrade Paysandú, innan staden faller den 2 januari 1865. Den öppnas från noden i fälttågsträdet.

En dag går till så här:

1. **Morgon:** väder (regn gör vägarna tunga och floderna höga) och ibland en händelse med val, till exempel mässlingsutbrott, Correntino-ryttare, en estanciero med boskap, värmebölja, kärror i leran, Urquizas sändebud och bud från Paysandú.
2. **Order:** takt (vila, lugn, normal, forcerad), om de sjuka ska lämnas i ett lasarett, om rytteriet ska furagera.
3. **Kväll:** läger, bivack vid vägen eller nattmarsch.
4. **Lägret:** på en karta 12 × 8 rutor placerar spelaren förläggningar, lasarett, kök, latriner, vattenplats, boskapsfålla och vakter. Flodens riktning, vinden och varifrån ryttarna kommer syns på kartan. "Fältskärens magkänsla" visar ungefärliga risker medan man placerar, och förklaringen kommer i rapporten nästa morgon.
5. **Natten:** nya sjuka (feber, mässling, dysenteri), tillfrisknande, döda, vila, räder, mat och desertering.

Det som räknas vid målet är stridsvärdet: friska × (1 − trötthet/200) × (0,55 + moral/220).

### Vad lägret avgör

- **Feber:** tält vid träsk, vatten eller skog får mygg. På höjder blåser de bort.
- **Mässling:** sprids där folk trängs, alltså tältblock tätt ihop, ett enda kök för alla och inget avskilt lasarett. De som har haft sjukdomen blir immuna.
- **Dysenteri:** latriner eller boskap uppströms vattenplatsen, latrin nära köket, ingen latrin alls, ingen ved att koka vattnet med.
- **Vila:** lång väg till vattnet, tält på strandängen när det regnar, stank från latrinen med vinden.
- **Säkerhet:** vaktposter mot väster, där ryttarna kommer ifrån. En vakt på en höjd ser dubbelt så långt. Fållan nära tält eller vakter.
- **Bete:** fållan på öppet fält med vatten nära.

### Balans (datorn spelar, 12 marscher var)

| Strategi | Resultat |
|---|---|
| Forcerat och nattmarsch varje dag | Kolonnen löses upp |
| Normal takt och bivack varje natt | Mässling och dysenteri tar kolonnen |
| Lugn takt och vilodag var fjärde dag | För sent |
| Normal takt och bra läger | Oftast för sent, men stark: taktisk seger |
| Avvägd takt, bra läger, lämnar sjuka vid behov | Lysande, seger eller taktisk |

Pågående marsch sparas som frö plus lista av beslut och spelas upp igen när sidan öppnas.

Filer: `ft_marsch.js` (regler), `ft_marsch_ui.js` (skärmarna).

## Filerna (`js/falttag/`)

| Fil | Innehåll |
|---|---|
| `ft_regler.js` | Reglerna. Ren logik utan skärm, går att köra i Node |
| `ft_ai.js` | Datorns motståndare |
| `ft_scen.js` | Slagen (`FT.SCEN`) och fälttågsträdet (`FT.KAMPANJ`) |
| `ft_karta.js` | Målar slagfältet |
| `ft_enheter.js` | Ritar förbanden och flaggorna |
| `ft_ljud.js` | Ljud, syntetiserat (inga ljudfiler) |
| `ft_ui.js` | Skärmarna, kameran, pekstyrningen, animationerna |

## Reglerna

- Sexkantsrutor. Varje förband har styrka 1–10, ammunition, erfarenhet (guldprickar) och skans (hur nedgrävt det är).
- Ett drag och ett anfall per tur, i valfri ordning. Artilleri får flytta eller skjuta, inte båda. Raketer får göra båda.
- **Zon:** den som går in bredvid en fiende måste stanna.
- **Dimma:** man ser bara så långt förbanden ser. Förband i tät skog syns först på en rutas håll och kan ligga i bakhåll.
- **Strid:** varje styrkepoäng skjuter. Anfallsvärde mot försvarsvärde avgör chansen att träffa. Initiativet avgör vem som skjuter först, och den som förlorar folk först skjuter tillbaka med färre.
- **Distanseld** (kanoner, raketer, fartyg) får ingen svarseld. Den dödar få nedgrävda men trycker ner dem resten av turen. Nedtryckta skjuter inte tillbaka. Därför: skjut först, storma sedan.
- **Understödseld:** ett batteri intill en vän som anfalls skjuter på anfallaren först.
- **Skans:** växer en nivå per tur man står still, och rivs ner en nivå av varje anfall.
- **Omfattning:** fler egna förband runt samma fiende ger anfallsbonus.
- **Reträtt:** den som blir helt nedtryckt eller förlorar tungt viker en ruta. Finns ingen väg ut ger förbandet sig. Paraguayaner ger sig inte, de står kvar och tar en extra förlust.
- **Terräng:** träsk och vad tar hela draget och ger sämre strid. Skyttegrav och skans ger starkt skydd. Kavalleri får bonus mot oskyddat fotfolk på öppet fält och avdrag mot skyttegrav, skog och träsk.
- **Underhåll:** "Fyll på" ger ammunition, "Förstärk" köper styrka för prestige. Prestige får man för erövrade mål och utslagna fiender.
- **Segergrader:** lysande seger, seger, taktisk seger, nederlag. Vad som krävs står i varje slags uppdrag.
- **Kärnförband:** Batallón 40 och Acá Carayá tar med sig sin erfarenhet till nästa slag.
- **Svårighet:** lätt (fienden börjar svagare, du får mer prestige), normal, svår (fienden börjar med erfarenhet).

### Skillnaden mellan sidorna

Paraguays infanteri har flintlås (sämre i regn) men är starkast i närstrid och ger sig aldrig. De allierade har räfflade gevär, bättre initiativ och framför allt bättre artilleri: de räfflade batterierna når tre rutor. Pansarskeppen tål allt utom de tunga batterierna.

## Så läggs ett nytt slag till

Allt står i `ft_scen.js`. Ett slag är ett objekt i `FT.SCEN` med karta (en textrad per rutrad, en bokstav per ruta), vägar, mål, förband, förstärkningar, AI-hållning och segervillkor. Terrängbokstäverna står överst i `ft_regler.js`. Lägg sedan slagets id i `FT.KAMPANJ` så syns det i trädet.

Förbandsnummer och uppställningar är ungefärliga. Kartorna följer geografin i stora drag, inte meter för meter.

## Balanstest

Reglerna och AI:n kör utan skärm, så hundratals slag kan provspelas på några sekunder med datorn på båda sidor. Senaste körningen (40 slag var, normal nivå, en enkel dator som spelar Paraguay):

| Slag | Lysande | Seger | Taktisk | Nederlag |
|---|---|---|---|---|
| Estero Bellaco | 5 | 15 | 12 | 8 |
| Första Tuyutí | 0 | 4 | 9 | 27 |
| Curupayty | 0 | 31 | 9 | 0 |
| Driv dem i floden | 1 | 12 | 24 | 3 |

Datorn spelar Paraguay sämre än en människa, så siffrorna är en nedre gräns. Tuyutí är avsiktligt svårt.

## Inte gjort än

- Resten av slagen i trädet.
- Koppling till storkartan (resurser, teknik, diplomati) och till elituppdragen (deras belöning ska bli en bonus här).
- Köp av nya förband mellan slagen.
- Sparat pågående slag (stänger man sidan börjar slaget om).
- Flodslag med ramning och äntring (behövs för Riachuelo).
