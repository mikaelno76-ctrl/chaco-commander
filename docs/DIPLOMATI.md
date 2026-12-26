# Diplomatin – provbiten Peru

`diplomati_peru.html` är ett prov på hur diplomatin kan fungera i hela spelet. Ett land (Peru), ett eget
besök och ett sändebud. Går att spela fristående och nås från Peru-kortet i `diplomati.html`.

## Tanken
Det finns inget förgrenat dialogträd. Ministern har ett **dolt sinnelag** med tre värden: tillit, nytta
(vad Peru vinner på saken) och sårad stolthet. AI:n gör två saker: den läser vad spelaren menar och den
skriver repliken i rollen. **Reglerna avgör vad som händer.** AI:n får veta i förväg om svaret är ja eller nej
och kan därför inte skänka bort en allians, hur fint någon än ber.

| Fil | Vad |
|---|---|
| `dp_data.js` | Personer, argument med deras verkan, färdiga repliker, sändebud, förklaringar efteråt |
| `dp_regler.js` | Reglerna. Ren logik, går att köra i Node |
| `dp_ord.js` | Enkel ordtolkning när AI saknas eller svarar trasigt |
| `dp_ai.js` | Instruktionerna till AI:n och kontrollen av det som kommer tillbaka |
| `dp_figur.js`, `figur_pacheco.js`, `dp_rum.js` | Figuren, minspelet, rummet och penselfiltret |
| `dp_ui.js` | Skärmarna |

## Eget besök
Tre audienser med fyra repliker var. Spelaren skriver fritt, eller väljer bland fyra förslag där minst ett är en
fälla. Inga mätare visas: man läser av ansiktet. Efteråt visas vilka meningar som bar och vilka som skadade.

- **Medling** kräver ungefär fyra bra repliker.
- **Protest** kräver att någon har talat öppet om Corrientes och Mato Grosso, plus nytta för Peru.
- **Allians** kräver nästan felfritt spel och att kolet och Spanien har kommit på tal.

## Sändebud
Spelaren skriver ett instruktionsbrev. Det som inte står där fyller sändebudet i med sitt eget temperament:
Evaristo överdriver, Benigno gör exakt det som står, Mercedes stryker det hon tycker är dumt. Rapporten är
skriven av sändebudet och kan försköna. Limas eget brev är sanningen. Sedan visas brevet med markeringar.

## I kampanjen
Resultatet räknas från och med maj 1866 i kampanjen, eftersom Callao måste ha hänt. Före dess är det provspel.
Eget besök kostar tre drag. Ett sändebud är borta i tre drag, och utfallet läggs på när det kommer hem
(`beskickningar` i `js/state.js`).

## Historia och påhitt
Belagt: spanska flottans bombning av Valparaíso (31 mars 1866) och striden vid Callao (2 maj 1866), alliansen
Peru, Chile, Ecuador och Bolivia, och Perus protest den 9 juli 1866, undertecknad av Toribio Pacheco
(https://history.state.gov/historicaldocuments/frus1866p2/d475). Uppgiften om kol från Argentina till Spanien
kommer från https://en.wikipedia.org/wiki/Chincha_Islands_War och är inte kontrollerad mot en andra källa.
Påhittat: Pachecos utseende, repliker och vänskap med Gálvez, samt de tre sändebuden.

## Lägga till ett land
Nya personer i `dp_data.js` (sinnelag, argument, repliker), en ny figur i `verktyg/diplomati/skulptera.js` och
instruktionen i `dp_ai.js`. Reglerna i `dp_regler.js` är desamma. I dag är Peru inskrivet direkt i data- och
AI-filerna, så det första nästa land kräver är att det flyttas ut till en egen fil per land.

## Prov
`node test/diplomati/sim.js` (balans), `node test/diplomati/ord.js` (ordtolkning),
`node test/diplomati/spela.js` (hela sidan i webbläsare, kräver Playwright).
