# Paraguay 1864 – Tredubbelalliansens krig (chaco-commander)

Strategispel där du leder Paraguay: storkarta, diplomati, slag, teknik/industri,
elitsoldater och elituppdrag med närstrid (Sangre, Barro y Caña).

## Starta spelet
Öppna `storkarta.html` (eller `index.html`, som skickar dig dit).

## Sidorna (ligger i rotmappen)
| Fil | Vad |
|---|---|
| `storkarta.html` | Storkartan – navet som länkar till allt annat |
| `diplomati.html` | Diplomati |
| `diplomati_peru.html` | **Lima 1866** – provbit av den nya diplomatin: res själv till utrikesminister Pacheco eller skicka ett sändebud med instruktionsbrev. Se `docs/DIPLOMATI.md` |
| `falttag.html` | **Fälttåget** – de nya slagen i Panzer General-stil: historiska slag i tur och ordning, hypotetiska följdslag. Se `docs/FALTTAGET.md` |
| `slag.html` | Slagscener (den äldre versionen, finns kvar tills Fälttåget ersätter den) |
| `teknologi_industri.html` | Teknik, industri och jordbruk |
| `elitsoldater_trupper.html` | Armérulla och specialsoldater |
| `elituppdrag.html` | Elituppdrag i 3D – bakhåll startar närstriden |
| `test_arena.html` | Testar närstriden fristående, utan resten av spelet (dator, med debugknappar) |
| `arkad.html` | **Arkadläget** – närstriden som eget mobilspel: 18+-varning, välj kämpe och bana, helskärm och pekknappar. Tänkt för taxikunder via QR-kod. Pissscenen spelas alltid (på sista soldaten), och allt prat är på svenska |

## Mappar
| Mapp | Innehåll |
|---|---|
| `js/state.js` | Kampanjens gemensamma speltillstånd |
| `js/data/` | Trupper, teknologi, industri/jordbruk |
| `js/diplomati/` | Diplomatin: personer och repliker, regler, ordtolkning, AI, audiensrummet i 3D och skärmarna |
| `js/ai_kalla.js` | Gemensam väg till Claude i claude.ai, eller till en egen nyckel |
| `verktyg/diplomati/` | Skulpterar figurerna och målar porträtten (körs på dator, behövs inte för att spela) |
| `test/diplomati/` | Provkörningar av diplomatin |
| `js/falttag/` | Fälttåget: regler, AI, slagen, kartmålare, förband, ljud och gränssnitt |
| `js/slag/` | Slagscenernas data, geografi och grafik (äldre versionen) |
| `js/texturer/` | Berg-, djungel- och stadstexturer |
| `js/uppdrag/` | Elituppdragens världsmotor, fiender, artefakter, vapen och soldatgrupp |
| `js/narstrid/` | Närstriden (17 filer + `arkad_lage.js` och `arkad_roster.js`, som bara arkadläget använder). **`ladda_narstrid.js` är enda stället med laddordningen** |
| `js/lib/` | three.js r128 (lokal kopia, används av arkadläget) |
| `portraits/`, `assets/`, `maps/` | Bilder: porträtt, kartan `assets/karta1864.jpg` och slagkartorna i `maps/` |
| `docs/` | Anteckningar om närstriden. `ROSTMANUS_arkad.md` = repliker att spela in för arkadläget |
| `ljud/roster/` | Inspelade svenska repliker till arkadläget (mp3, filnamn enligt röstmanuset) |
| `arkiv/` | Gamla versioner som inte längre används (behålls ifall något ska plockas tillbaka) |

## Närstriden är nu en del av spelet
`elituppdrag.html`, `test_arena.html` och `arkad.html` laddar alla `js/narstrid/ladda_narstrid.js`,
så det är exakt samma stridskod i spelet och i testarenan.
Ska en ny stridsfil in: lägg den i listan i `ladda_narstrid.js`.

## Grafiken (december 2026)
Tre filer laddas sist och ger 3D-striden ett nytt utseende i alla tre sidorna:
- `elite_melee_3d_figurer.js` – kämparna: riktiga kroppar med ansikten, hår och uniformer efter porträtten,
  conquistadoren som skelett med morionhjälm, Pombero och Lobizón med päls, ny gore-rekvisita.
- `elite_melee_3d_miljo.js` – miljön: katakomber med benhus och facklor, pampas i blodröd skymning,
  ljus med skuggor, blod som lägger sig i pölar, köttbitar, benflisor, blod på kameran,
  och en kvalitetsregulator som sänker upplösning/skuggor om mobilen inte hinner med.
- `elite_melee_expertportratt.js` – målade porträtt av Dr. Claude och Prof. Gemini som blinkar och pratar.

Den gamla grafiken finns kvar i koden: tas de tre filerna bort ur `ladda_narstrid.js` ser allt ut som förut.

## Rörelserna (december 2026)

`js/narstrid/elite_melee_rorelse.js` styr hur kämparna rör sig under striden, i både 2D och 3D. Varje anfall är en liten film med nyckelbilder som är låst till stridens faser, så slaget landar exakt när skadan räknas: förväntan (kroppen laddar bakåt), snärt, träffögonblicket fryst vid hitstop, efterföljning och återhämtning. Höften flyttas och sjunker medan fötterna står kvar (benen räknas fram med IK), fötterna tar riktiga steg när man går eller knuffas, och träffarna har egna reaktioner (huvudet knycks bakåt, kroppen viker sig, snurrar runt, lyfts av en uppercut). Mellansekvenserna använder fortfarande de gamla poserna i `elite_melee_animation.js`.

- **Slag-kedja** (tryck igen inom 0,9 s): rak vänster → rallarsving → armbåge (varannan gång i ansiktet, varannan i magen) → uppercut eller skallning.
- **Spark**: framspark, och tätt efter varandra en rundspark. Står man nära (under ~142 px) blir det ett knä i magen.
- **Gómez och Villalba** sätter knät i skrevet i stället. Mot den odöda conquistadoren händer ingenting (KLONK), hon slår knät mot bäckenbenet, och Dr. Claude och Prof. Gemini kommenterar (högst tre gånger per omgång).
- Nya repliker för knät står sist i `docs/ROSTMANUS_arkad.md`.

### Pomberos rökpaus och hjältarnas personligheter (december 2026)
- **Revbenen knäcks** av med ett torrt KNAK. Pombero håller kvar sin halva och gör något olika med den varje gång: slänger den över axeln, lägger den nonchalant åt sidan, petar sig i tänderna med den, knäcker den i två till, eller använder den som pekpinne.
- **Rökpausen:** mitt i obduktionen reser han sig, knäpper ryggen, tänder en kubansk cigarr, är dryg mot liket, förklarar livets mening och sätter sig sedan ner igen. Efter pausen hittar han en strumpa och en gummianka.
- **Röst och bild håller ihop:** i arkaden väntar scenen in en inspelad replik som fortfarande spelas.
- **Personligheter** (`js/narstrid/elite_melee_personligheter.js`): Bloom sparkar en helkroppssvängande rundspark. Arandú kastar en andeförbannelse (Grepp på avstånd). Rojas drar en gammal pistol på avstånd eller kastar sand på nära håll (Grepp). Takeda blåser eld med sake (Grepp på avstånd). Gómez och Villalba vrålar och hamrar på fienden när Furia är full. Specialdragen har laddningstid.

## Röster och undertexter i arkaden (december 2026)

Karaktärerna pratar **spanska** (paraguayanskt *vos*), **El Pombero guaraní** och **Sensei Takeda japanska**. Allt de säger visas som stor, osensurerad svensk undertext längst ned (`js/narstrid/arkad_roster.js`). Dr. Claude och Prof. Gemini pratar svenska i sin egen ruta. Tills det finns inspelningar läser telefonens talsyntes upp replikerna; manuset med filnamn finns i `docs/ROSTMANUS_arkad.md`. De gamla svenska karaktärsinspelningarna ligger i `ljud/roster/svenska_karaktarer/`.

**Villalba och El Pombero** (`js/narstrid/elite_melee_villalba.js`): spelar man Villalba får Pombero-scenen ett eget slut. Hon drabbas av en oemotståndlig åtrå och bekänner den i fyra repliker med mörk baryton, han ber henne hjälpa till att leta efter spriten i stället, Prof. Gemini är tacksam för nobben, och striden börjar med att hon flyger på honom med ett flygande knä. Gómez och de manliga hjältarna får scenen som förut.

## Saknas fortfarande (koden hänvisar dit men filerna är inte uppladdade)
- Fiendebilder i `portraits/enemies/` och helkroppsbilder i `portraits/*_fullbody/`
  (används bara av de arkiverade gamla närstridsfilerna)

## Arkadläget: kortare uppmarsch, skräckgreppet och Relationspiloten
- Arkaden kör 2 soldater och sedan 2 zombiekonquistadorer (storspelet har kvar 6 + 3).
- När zombien reser sig ur mörkret bakom den sista soldaten visas en närbild: blåslaget, skräckslaget ansikte, ett skelettansikte som lyfter sig över axeln och en handskbeklädd benhand som sluter sig om ansiktet (`elite_melee_arkad_forbattring.js`).
- El Pombero läser Isabels brev och berättar att de träffades genom Relationspiloten (https://relationspiloten.pages.dev/). Därefter kan spelaren kopiera adressen, mejla den till sig själv, öppna den eller tacka nej.

## Arkadläget: capoeira, jiu-jitsu och röntgen
- Brasilianska soldater gingar i takt med berimbau och trumma (ljudet görs live i `elite_melee_arkad_fortsattning.js`) och slåss med martelo, meia-lua, au-spark och rasteira.
- Sparkar en hjältinna en soldat i skrevet en andra gång på samma fiende fäller han henne, slår armbågen i hennes ansikte (-22 HP) och hon får ett kort stunt.
- Röntgenbilderna är större och ritar riktiga skelettdelar: skalle, underkäke, revben, ryggrad, buk, bäcken, näsa och knä. De som utlöses av vanliga slag visas högst en gång per spelomgång.

### Arkad: avrättningar per hjälte
Egna slutscener (bara arkadläget, vanliga soldater): Rojas – specialstyrkans fältkanon avfyras på nära håll; Takeda – iaido; Arandú – andejaguaren Yaguareté; Bloom – spark genom tegelvägg; Gómez – jättespruta. Villalba behåller halshuggningen. Capoeiristerna får även en klappande publik. Fil: `js/narstrid/elite_melee_arkad_final.js`. Nya röstrader: `fin_*` i `arkad_roster.js` (TTS-reserv tills inspelningar finns).
