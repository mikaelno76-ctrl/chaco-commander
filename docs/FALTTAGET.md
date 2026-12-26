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

### Forskning: Fältmedicin och försörjning

En ny gren i `js/data/data_teknologi.js` (kategori `field_medicine`). Varje teknologi har `effects.march`, som marschen läser ur spelets sparade `unlockedTechs` när en marsch startar:

| Teknologi | Verkan i marschen |
|---|---|
| Lägerhygien & latrindisciplin (Nightingale, Krimkriget) | Mindre dysenteri, även vid bivack |
| Kokat vatten & sandfilter (John Snow 1854) | Mindre dysenteri, en latrin uppströms skadar hälften så mycket |
| Karantän & isolering | Mindre mässling, lasarettet isolerar bättre |
| Fältlasarett & ambulanskärror (Larrey) | Vårdarna räcker till fler, färre sjuka dör på kärrorna |
| Charqui: soltorkat saltkött | Mindre boskap går åt, mer mat från start |
| Apelsiner, mandioka & chipa (James Lind 1753) | Färre dödsfall, mindre svält, bättre moral |
| Guaraníernas läkeörter | Snabbare tillfrisknande från feber och dysenteri, bättre moral |
| Torkeldar | Torkställningarna gör mer nytta |

Kininets beskrivning är rättad: det hjälper mot malaria, inte mot dysenteri eller kolera.

### Verkstaden: torkställningen

`ft_tork.js` (fysik) och `ft_tork_ui.js` (skärmen). Spelaren drar ut klykor, grenar, långa grenar, tacuara och caraguatárep, surrar knutpunkter och slår ner fötter i marken. Sedan hängs blöt tvätt (2,6 kg per plagg) på alla nästan vågräta stänger minst 70 cm upp, och efter en stund kommer en vindby.

- Stänger tar böjmoment och knäcks om spannet är för långt för lasten.
- Osurrade knutpunkter glider isär. En slå som ligger i en klyka håller bättre.
- Fötter som står löst på marken håller emot med friktion, så A-ramar står men ensamma stolpar välter. En nedslagen stolpe står upprätt tills den belastas för hårt i sidled.
- Rep tar bara drag, och när tvätten hängs på drar det ihop stolparna.

Betyget (0–100) bygger på om ställningen håller, hur många plagg den bär, hur högt de hänger och hur mycket den svajar. Byggtiden räknas också: över 30 minuter för ett kompani kostar sömn. Ritningen sparas och används i varje läger, där spelaren placerar upp till två torkställningar. Kläderna blir blöta efter regn, träsk och vadställen. Finns det då ingen torkställning ger det mer feber och sämre vila.

### Kajmanjakt

`ft_jakt.js`. Vissa kvällar vid träsk och floder erbjuds nattjakt på yacaré. Tre roller måste samarbeta:

1. **Facklan:** spelaren drar för att hålla ljuset i kajmanens ögon tills den ligger stilla.
2. **Lazon:** kastas när ringen är som minst, och bara om facklan fortfarande lyser på kajmanen.
3. **Dragkampen och fisgan:** repet ska hållas spänt men inte för hårt. Fisgan träffar bara när kajmanen bryter ytan och repet är spänt. Två träffar ger fångst.

Varje kajman ger lite kött och moral. Ett bett ger en man med sårfeber. Sammanfattningen efter jakten visar hur väl de tre rollerna samarbetade.

Pågående marsch sparas som frö plus lista av beslut och spelas upp igen när sidan öppnas.

Filer: `ft_marsch.js` (regler), `ft_marsch_ui.js` (skärmarna).

## Riachuelo, del 1: Maskinrummet på Yberá

`ft_maskin.js` (regler) och `ft_maskin_ui.js` (skärmen). Noden Riachuelo i fälttågsträdet.

I verkligheten gick Yberás maskin sönder vid Nuatá-pytá, två legua från Humaitá, natten mot den 11 juni 1865. Timmar gick förlorade, flottan kom fram i dagsljus och elden öppnades 9.25. Här är spelaren maskinist på Yberá.

- **Läroläget:** genomskärning av pannan, eldstaden, matarpumpen, cylindern med glidventil och packbox, korshuvudet med glidbanorna, vevstaken, veven och skovelhjulet. Varje del har en förklaring, och det finns ljudprov för varje fel.
- **Natten:** åtta fel kommer i slumpad ordning, ungefär ett var 16:e speltidsminut (en speltidsminut är 1,5 sekunder). Spelaren lyssnar, zoomar in på rätt del, ser vad som är fel och väljer åtgärd. Fel åtgärd kostar tid.

| Fel | Hörs | Åtgärd |
|---|---|---|
| Torra glidbanor | Gnissel två gånger per varv, från maskinsidan | Olja glidbanorna |
| Torrt vevlager | Gnissel en gång per varv, längst till höger | Fyll smörjkoppen |
| Blöt ved | Fräsande knaster från eldstaden | Ved från torra lådan |
| Läckande packbox | Pys vid cylindern | Dra åt packboxen |
| Läckande fläns | Pys högt upp till vänster | Dra åt flänsen |
| Extra vikt på säkerhetsventilen | Inget, tills pannan knakar | Ta bort vikten |
| Matarpumpen stannad | Pumpens klick tystnar | Rensa backventilen |
| Lös kil i vevlagret | Dunk en gång per varv | Stoppa och slå fast kilen |

Ljuden syntetiseras och har riktning i stereo (pannan till vänster, veven till höger). Ljudtexter kan slås på.

Om felen lämnas utan åtgärd skär lager ihop, en vevtapp går av, pannan torrkokar eller sprängs av övertryck, eller så går Meza vidare utan Yberá efter 75 minuters försening. Ankomsttiden ger överraskningen till del 2 (själva slaget, som inte är byggt än): senast 05.00 full, senast 06.00 god, senast 07.15 liten, senare ingen. Den sparas i `localStorage` som `falttag_riachuelo_maskin`.

Datorspelare som reagerar efter 3 minuter får lysande. Efter 12 minuter blir det oftast seger, och den som ignorerar felen förlorar alltid.

## Riachuelo, del 2: Resan nerför floden

`ft_resa.js` (regler) och `ft_resa_ui.js` (skärmen). Startas från Riachuelo-noden (knappen Del 2) eller från resultatet i maskinrummet.

Före första kröken utspelas ett samtal på Tacuarís brygga. Kommendör Meza vill stoppa och ta ett fartyg i taget. En överste från López stab (påhittad för spelet) förbjuder det, eftersom fiendens fältkanoner i buskarna skjuter på fartyg som står still eller går sakta.

Krökarna, från flack till slingrig. Lätt har 3 krökar, Normal 5 och Svår 6:

| Krök | Nivåer | Det svåra |
|---|---|---|
| Nedanför Humaitá | alla | Flack krök. Stränderna är säkra (inga kanoner). |
| Den snäva kröken | Normal, Svår | Hästskokrök, för snäv för innerkurvan |
| Slingorna vid Curuzú | alla | Meander med vändpunkt och sandrev på insidan |
| Tres Bocas | Normal, Svår | Paranás sidoström trycker fartygen mot andra stranden |
| Sandbankarna vid Cerrito | Svår | Rännor mellan två bankar |
| Dimman vid Corrientes | alla | Gryning och dimma, vändpunkt, sandrev |

- **Linjerna:** varje fartyg har två ringar att dra i sidled. Linjen begränsas av fartygets minsta svängradie (1,9 skrovlängder, 15 procent mer med pråm på släp), av stränderna och av sandbankarna. Start och utgång är bestämda, så linjerna korsar alltid varandra.
- **Vändpunkter:** i slingorna lägger man bara första halvan av linjen före start. När ett fartyg närmar sig vändpunkten stannar spelet, och man lägger andra halvan med två nya ringar. De andra fartygens fortsättning är fortfarande obestämd och visas grå. Linjerna går parallellt med floden genom vändpunkten, så andra halvan ändrar aldrig den första.
- **Telegrafen:** Sakta, Halv eller Full. Stopp och Back syns men är spärrade. Farten följer ordern trögt (tidskonstant 30 s plus tonnaget/20, 40 procent trögare med pråm). Nålen under knapparna visar den verkliga farten.
- **Kanonerna i buskarna:** 1–3 dolda batterier per krök (inga i första kröken). Ett fartyg som har gått på Sakta under 56 procent av full fart i 8 sekunder blir måltavla inom 430 m. Var åttonde sekund kommer ett skott. Batteriet siktar dit fartyget är på väg, och missen krymper till 60 procent för varje skott (ungefär 70, 42, 25, 15 m …) tills kulan träffar. En träff ger 0,10–0,18 i skada på skovelhjul, kanoner eller roder. Beordras fartyget upp till Halv eller Full växer missen i stället, och efter 9 sekunder ger batteriet upp.
- **Strömmen och styrfarten:** fart över grund = fart genom vattnet + strömmen. Under ungefär 1 m/s genom vattnet kan fartyget inte styra och glider med vattnet mot ytterstranden i krökarna.
- **Pråmarna (chatas)** dras i en lina. När ångaren saktar in fortsätter pråmen med strömmen och kan törna mot sitt eget fartyg.
- **Krockar:** en klockren krock (stängningsfart minst 1,6 m/s, eller bogen rakt in i sidan på ett annat fartyg med minst 0,9 m/s) stoppar anfallet, och kröken körs om. Lättare krockar skadar skovelhjulet (fart), rodret (manöver) eller kanonerna (eldkraft), beroende på var på skrovet smällen tar. Pråmar kan sjunka. Grundstötningar ger skador och några sekunders stillastående.
- **Svårighet:** fler krökar och fler fartyg samtidigt (2–3 på Lätt, upp till 5 på Svår), fler pråmar och kanoner, och mindre förvarning. Lätt visar skuggor för alla fartyg, Normal för det valda fartyget och Svår nästan inga.
- **Tiden:** varje krök har en lotstid. Hela sträckan väger lika mycket oavsett antal krökar: varje spelsekund efter lotstiden kostar 4 × 4/antal krökar sekunder i ankomsttid, och en snabb krök vinner upp till 2 minuter. Ankomsten från maskinrummet plus förseningen ger överraskningen till del 3. Om Yberá klarade maskinrummet är hon med, annars går åtta ångare.

Resultatet sparas i `localStorage` som `falttag_riachuelo_resa` (skador per fartyg, pråmarnas skick, ankomst och överraskning) och ska användas av del 3, själva slaget.

Datorspelare (`test/resa/sim2.js` i arbetsmappen):
- Alla på Halv: klockren krock i ungefär 1–6 av 10 krökar, beroende på krök.
- Alla på Sakta: hundratals kanonträffar.
- En kompetent spelare, som saktar in den som ligger efter till Sakta en kort stund och annars kör Full: klarar alla krökar på alla nivåer utan klockren krock och oftast utan skador.

## Riachuelo, del 3: Sjöslaget

`ft_sjoslag.js` (regler), `ft_sjoslag_ai.js` (AI-amiralen) och `ft_sjoslag_ui.js` (skärmen). Startas från Riachuelo-noden (knappen Del 3) eller från resultatet av resan. Riachuelos medalj i fälttåget kommer bara från sjöslaget. Äldre sparningar där maskinrummet satte medaljen tas bort.

**Kartan:** Paraná vid bäcken Riachuelo. Den brasilianska eskadern ligger för ankar längs östra stranden, med lägret på stranden. En ö ligger mitt i floden, och en sandbank nära udden där paraguayanska strandtrupper har 22 kanoner. Strömmen delar sig runt ön och sandbanken.

**Läget kommer från del 1 och 2:**

| Överraskning | Brasilianarna |
|---|---|
| 3 (före 05.00) | 28 % av besättningen ombord, kalla pannor, lättar ankar efter ungefär 8 minuter |
| 2 | 50 %, ungefär 5 minuter |
| 1 | 80 %, ungefär 2,5 minuter |
| 0 (som 1865) | Fullt bemannade, dagsljus och dimma |

Besättningarna ror ut från lägret under slaget. Skador på fartygen och förlorade pråmar följer med från resan, och Yberá är med om hon klarade maskinrummet. Utan sparade resultat börjar slaget med överraskning 1.

**Tacuarí** styrs av spelaren med roder (reglage och pilar), telegraf (alla lägen) och två bredsidesknappar. Bågen för varje bredsida är 700 m lång och ±41° från tvärs. Den lyser grön när det finns mål i den, och knappen visar laddningen. Inom 40 m från ett brasilianskt fartyg, vid högst 3,2 m/s relativ fart, dyker knappen Äntra upp.

**Skytte:** varje kanon skjuter en kula. Kulan siktas dit målet är på väg, med en spridning som växer med avståndet, mörker, dimma, egen fart, skadade kanoner och (för brasilianarna) halv besättning. En träff gör 0,009·√kaliber i skada, mer på små fartyg, och tar på kanonerna (förskepp), skovelhjulet (midskepps) eller rodret (akter). Ibland slår en kula igenom pannan. Laddtiden är 32 s, längre med skadade kanoner eller liten besättning. Pråmarna och strandtrupperna skjuter själva.

**Ramning:** skadan växer med kvadraten på stängningsfarten och med massan. Bogen in i en sida ger mest skada. Smällar mellan egna fartyg gör 30 procent av skadan.

**Äntring:** änterhakarna håller ihop fartygen, och äntringstrupperna kämpar mot besättningen. Ett erövrat fartyg hissar Paraguays flagga.

**Brasilianarna:** de skjuter från ankarplatsen tills pannorna har ånga och besättningen räcker. Sedan går de ut och slåss med bredsidor. Barroso på Amazonas börjar ramma efter några minuter, eller när ett eget fartyg gått förlorat. Jequitinhonha kan felnavigera och gå på grund för gott, som i verkligheten. Under 40 procent av styrkan drar eskadern sig tillbaka nedströms.

**Flottan:** sju doktriner. Äntra de ankrade är López plan. De andra är Linje efter Tacuarí, Skjut på avstånd, Skydda pråmarna, Fritt anfall, Dra er tillbaka och AI-amiral. Det finns fem kaptenstyper per fartyg, från Fegis till Hänsynslös. De påverkar avstånd, när kaptenen drar sig tillbaka och om han rammar och äntrar.

**AI-amiralen:** spelaren skriver eller pratar in order på fri svenska. Ungefär var 15:e sekund under slaget får en språkmodell en lägesrapport i JSON, med kartbeskrivning, alla fartyg, skador och pråmar. Den svarar med order per fartyg (beteende, mål, fart), korta kaptensvar som visas i pratbubblor och en kommentar. Spelet utför orderna med samma fysik som allt annat.
- I claude.ai frågar sidan Claude direkt, utan nyckel. Förmågan `sample` måste vara deklarerad för artefakten.
- Annars används en egen nyckel: Anthropic, OpenAI, Google Gemini, xAI, Azure OpenAI eller en OpenAI-kompatibel adress. Nyckeln sparas i `localStorage` som `falttag_sjo_ai`.
- Röst: claude.ai:s diktering, annars webbläsarens taligenkänning (sv-SE).

**Resultat:** poäng = 2 per sänkt, 3 per erövrat, 1,5 per brasilianskt fartyg som sitter fast på grund och 0,5 per flytt. Det minus 2 per förlorad paraguayansk ångare och 0,4 per pråm, och minus 3 om Tacuarí går förlorad (då slutar slaget). Lysande vid minst 8, seger vid minst 3, taktisk vid minst −1, annars nederlag. Slaget varar högst 22 minuter speltid och sparas som `falttag_riachuelo_slag`.

Datorspelare (`test/sjo/sim.js` i arbetsmappen): med Äntra de ankrade blir det lysande seger vid full överraskning och oftast seger eller taktiskt vid överraskning 0. Linje efter Tacuarí är farligast för de egna fartygen.

## Tal och röster

Allt tal i fälttåget utom närstriden (Elite Melee har egna röster i `ljud/roster/`) finns samlat i ett manus: [docs/tal/MANUS.md](tal/MANUS.md). Rollfigurerna talar spanska och spelet visar svensk text. Berättaren (genomgångar, efterord, introt och sluten) och budbäraren (förstärkningar i slagen) talar svenska.

- **Källan** är `js/falttag/ft_tal_data.js` (repliker, roller, röster och regi) plus slagens egna texter (`hist`, `efter`, `forst_trupper`). Samtalet på bryggan i del 2 är skrivet av Gemini och står ord för ord som Gemini skrev det, med svensk översättning.
- **`node tts/exportera.js`** samlar allt till `tts/manus.json` och `docs/tal/MANUS.md`.
- **`tts/gor_tal.py`** gör ljudfilerna med Gemini TTS (`gemini-3.8-flash-tts`) och skriver `ljud/tal/<id>.mp3` och `ljud/tal/manifest.json`. Sättet `direkt` skickar regin med varje replik. Sättet `batch` kostar hälften men saknar regi, och faller tillbaka på `direkt` om batchen inte går. Bara ändrade repliker görs om.
- **GitHub Actions:** arbetsflödet *Röster med Gemini TTS* (`.github/workflows/roster.yml`) kör båda stegen och sparar ljudet i repot. Det behöver en Actions-secret som heter `GEMINI_API_KEY`.
- **I spelet** spelar `ft_tal.js` upp en replik bara om den står i manifestet, så allt fungerar som förut tills ljudet finns. Genomgångar och efterord läses upp automatiskt och har en knapp för att tysta eller spela igen. Samtalet på bryggan har textval (svenska, spanska, båda) och markerar den som talar. Rop hörs vid kanoneld, grundstötning, krock och vändpunkt i del 2 och vid eld, träff, äntring, erövring, grundstötning och Barrosos ramning i del 3.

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
| `ft_marsch.js`, `ft_marsch_ui.js` | Logistikmarschen och lägret |
| `ft_tork.js`, `ft_tork_ui.js` | Verkstaden för torkställningar |
| `ft_jakt.js` | Kajmanjakten |
| `ft_maskin.js`, `ft_maskin_ui.js` | Riachuelo del 1: maskinrummet på Yberá |
| `ft_resa.js`, `ft_resa_ui.js` | Riachuelo del 2: resan nerför floden |
| `ft_sjoslag.js`, `ft_sjoslag_ai.js`, `ft_sjoslag_ui.js` | Riachuelo del 3: sjöslaget och AI-amiralen |
| `ft_tal_data.js`, `ft_tal.js` | Allt tal: manuset och uppspelningen av ljudfilerna i `ljud/tal/` |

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
