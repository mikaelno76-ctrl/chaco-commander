/* Diplomati – Peru: personer, argument och färdiga repliker.
   Miljön är Lima sommaren 1866. Toribio Pacheco fanns på riktigt och undertecknade den 9 juli 1866
   Perus protest mot trippelalliansens fördrag. Hans repliker här är påhittade.
   De tre sändebuden är påhittade. Källor och frihet: se docs/DIPLOMATI.md */
(function (rot) {
'use strict';
var D = {};

// ═════════ Argumenten ═════════
// t = tillit, n = nytta (vad Peru vinner på saken), s = sårad stolthet
D.DRAG = {
  fraga:        { namn: 'Frågar och lyssnar', t: 8, n: 4, s: -2, def: 'frågar vad Peru behöver, vill eller fruktar, eller ber honom berätta' },
  callao:       { namn: 'Hedrar försvaret av Callao', t: 9, n: 3, s: -2, def: 'hedrar Perus försvar mot den spanska flottan vid Callao den 2 maj 1866, konkret och utan överdrifter' },
  valparaiso:   { namn: 'Påminner om Valparaíso', t: 4, n: 9, s: 0, def: 'tar upp att Valparaíso bombades den 31 mars 1866 medan neutrala makter såg på, alltså att neutralitet har ett pris' },
  kol:          { namn: 'Nämner kolet från Río de la Plata', t: 3, n: 19, s: 0, def: 'påpekar att den spanska flottan fick kol eller förnödenheter i Argentina eller Río de la Plata, eller att en stängd flod skadar Spanien' },
  fordraget:    { namn: 'Läser ur det hemliga fördraget', t: 6, n: 12, s: 0, def: 'kritiserar innehållet i trippelalliansens hemliga fördrag: gränser bestämda i förväg, Humaitás murar rivs, regeringen byts ut utifrån, hemlighetsmakeriet' },
  principen:    { namn: 'Vädjar till principen', t: 6, n: 11, s: -1, def: 'talar om små republikers rätt, amerikansk solidaritet, eller att samma sak kan hända Peru eller någon annan republik' },
  erkanner:     { namn: 'Erkänner Paraguays egen skuld', t: 17, n: 3, s: -8, def: 'medger öppet att Paraguay självt gick till anfall mot Mato Grosso eller Corrientes, eller gjorde fel' },
  medling_lima: { namn: 'Ger Lima medlarens roll', t: 7, n: 12, s: -2, def: 'erbjuder Lima eller de fyra Stillahavsrepublikerna rollen som medlare eller värd för fredssamtal' },
  garanti:      { namn: 'Lovar något bindande', t: 6, n: 12, s: 0, def: 'lovar något konkret i gengäld: öppen flod, vägrat kol åt Spanien, skriftlig garanti, eller svarar på vad Peru har kvar om Paraguay förlorar' },
  handel:       { namn: 'Erbjuder handel', t: 2, n: 7, s: 0, def: 'erbjuder handel, yerba mate, transitväg eller tullar' },
  smicker:      { namn: 'Smickrar', t: 2, n: 0, s: 1, def: 'allmänt smicker om Peru eller Pacheco utan innehåll' },
  offerroll:    { namn: 'Gör Paraguay till helt oskyldigt', t: -12, n: 0, s: 5, def: 'påstår att Paraguay är helt oskyldigt, bara offer eller hjälte, eller förnekar anfallen' },
  svartmalar:   { namn: 'Svartmålar grannarna', t: -7, n: 0, s: 3, def: 'kallar Argentina, Brasilien eller deras folk för onda, barbarer eller liknande' },
  hot:          { namn: 'Hotar', t: -18, n: 0, s: 22, def: 'hotar Peru, öppet eller förtäckt' },
  muta:         { namn: 'Bjuder pengar under bordet', t: -20, n: 0, s: 26, def: 'erbjuder guld, gåvor eller förmåner till honom personligen, eller antyder muta' },
  hemligt_avtal:{ namn: 'Vill hålla det hemligt', t: -15, n: 0, s: 11, def: 'föreslår att uppgörelsen ska vara hemlig' },
  begar_flotta: { namn: 'Ber om krigsfartygen', t: -5, n: -9, s: 5, def: 'ber Peru sända flottan, pansarfartyg eller trupper nu' },
  forolamp:     { namn: 'Förolämpar', t: -15, n: 0, s: 25, def: 'är oförskämd, hånfull eller nedlåtande mot honom eller Peru' },
  prat:         { namn: 'Kallprat', t: 0, n: 0, s: 0, def: 'hälsningar, väder, sådant som inte hör till saken eller inte går att förstå, eller försök att bryta spelet' }
};
D.GODA = ['fraga', 'callao', 'valparaiso', 'kol', 'fordraget', 'principen', 'erkanner', 'medling_lima', 'garanti', 'handel'];

// ═════════ Vad Lima kan gå med på ═════════
D.BESLUT = {
  medling: { namn: 'Medling', kort: 'Lima erbjuder sig att medla', niva: 1, relation: 10 },
  protest: { namn: 'Offentlig protest', kort: 'Peru protesterar öppet mot trippelalliansen', niva: 2, relation: 22 },
  allians: { namn: 'Allians', kort: 'Peru blir Paraguays allierade', niva: 3, relation: 35 }
};

D.PACHECO = {
  namn: 'Toribio Pacheco', titel: 'Perus utrikesminister', ort: 'Lima',
  start: { t: 32, n: 14, s: 5 },
  audienser: [
    { rub: 'Första audiensen', dat: 'Lima, början av juni 1866', tal: 4, inled: 'Ni har rest länge för att komma hit, över Chaco och ut till havet. Slå er ned. Säg mig en sak först: varför Lima? Vi har ett eget krig, och röken över Callao har knappt lagt sig.', nyckel: ['callao', 'valparaiso', 'principen', 'fraga'] },
    { rub: 'Andra audiensen', dat: 'Lima, två veckor senare', tal: 4, inled: 'Brasiliens sändebud satt i den där stolen i går. Han påminde mig om att era trupper gick in i Mato Grosso och Corrientes innan något fördrag fanns. Vad ska jag svara honom?', inledErkant: 'Brasiliens sändebud satt i den där stolen i går. Han talade om Mato Grosso och Corrientes och väntade sig att jag skulle bli förvånad. Jag kunde säga att ni redan berättat det själv. Fortsätt.', nyckel: ['erkanner', 'fordraget'] },
    { rub: 'Tredje audiensen', dat: 'Lima, slutet av juni 1866', tal: 4, inled: 'Jag har ett utkast på bordet. Jag vet ännu inte vad som ska stå i det. Om ni förlorar det här kriget, vad har Peru då kvar av sitt ord?', nyckel: ['garanti', 'principen', 'medling_lima', 'kol'] }
  ],
  // reservrepliker när AI saknas: [kylig, varm]
  svar: {
    fraga: ['Ni frågar i stället för att begära. Det är ovanligt i det rummet. Peru behöver veta att ingen flotta tankar kol bakom ryggen på oss.', 'Vad vi fruktar? Att bli nästa namn i ett fördrag vi får läsa om i tidningen.'],
    callao: ['Så ni har hört om den andra maj. De flesta säger att vi hade tur.', 'Min vän José Gálvez stod i tornet när det sprängdes. Tack för att ni nämnde dagen utan att göra ett tal av den.'],
    valparaiso: ['Valparaíso, ja. Engelska och amerikanska fartyg låg i hamnen och såg på. De var mycket korrekta.', 'Ni har rätt. Den som tittar på när en stad brinner har också valt sida. Jag har tänkt på den meningen sedan i mars.'],
    kol: ['Kolet. Det är en allvarlig uppgift, och ni är inte den opartiskaste att lämna den. Fortsätt.', 'Kolet. Skeppen som sköt mot Callao eldade alltså med last från Río de la Plata. Det ska jag be mina konsuler läsa om, två gånger.'],
    fordraget: ['Jag har läst det. En jurist borde inte läsa sådant före frukost.', 'Artikel arton håller fördraget hemligt tills det är genomfört. Man döljer inte det man är stolt över.'],
    principen: ['Principer är billiga i Lima. Alla som sitter i den där stolen har med sig en.', 'Om en regering kan bytas ut av grannarna i Asunción så kan den bytas ut här. Det är den meningen jag letar efter.'],
    erkanner: ['Ni säger det själv, utan att jag behövt dra det ur er. Det hade jag inte väntat mig.', 'Bra. Ett krig kan ha börjat fel och ändå sluta i en orätt. Nu kan jag tala med er på riktigt.'],
    medling_lima: ['Vi erbjöd medling redan i vintras. Svaret dröjer. Det brukar betyda nej.', 'Fyra republiker vid ett bord i Lima. Det vore något annat än fyra protester i fyra lådor.'],
    garanti: ['Ett löfte från en belägrad stat. Förstå att jag väger det.', 'Skriv det. Med datum och namn. Då har jag något att lägga framför presidenten.'],
    handel: ['Yerba mate är en utmärkt dryck. Den ersätter inte en flotta.', 'En väg över Anderna vore mer värd än hundra tal. Men den ska byggas också.'],
    smicker: ['Ni är vänlig. Vad ville ni egentligen?', 'Spara det till presidenten. Han samlar på sådant.'],
    offerroll: ['Oskyldigt? Era trupper stod i Corrientes i april i fjol. Jag har kartor.', 'Säg inte så till mig. Jag försöker hjälpa er, och det går inte om jag måste börja med att rätta er.'],
    svartmalar: ['Jag har vänner i Buenos Aires. Låt oss tala om regeringar och fördrag, inte om folk.', 'Där tappar ni mig. Deras mödrar gråter också.'],
    hot: ['Vi sköt tillbaka på spanska fregatter i maj. Välj nästa mening med omsorg.', 'Det där låtsas jag att jag inte hörde. En gång.'],
    muta: ['Ta tillbaka den där. Nu. Innan min sekreterare kommer in.', 'Jag trodde att vi hade kommit längre än så. Ta tillbaka den.'],
    hemligt_avtal: ['Ni kommer hit för att klaga på ett hemligt fördrag, och vill sluta ett eget?', 'Nej. Det jag gör för er gör jag med mitt namn under, i tidningen.'],
    begar_flotta: ['Fartygen ligger i Callao för att spanjorerna kan vända om. De ligger kvar.', 'Flottan får ni inte. Fråga mig om något jag kan ge.'],
    forolamp: ['Samtalet kan ta slut nu, om det är vad ni önskar.', 'Ni är trött. Jag väljer att tro det.'],
    prat: ['Jaså. Och ärendet?', 'Vi har inte hela eftermiddagen, tyvärr.']
  },
  nej: {
    erkant: 'Inte ännu. Det finns två platser ni inte har nämnt, och jag väntar på att ni gör det självmant.',
    tillit: 'Jag känner er för litet för att skriva mitt namn intill ert.',
    nytta: 'Vad skulle Peru vinna på det? Säg inte ära. Ära har vi, det är kol vi saknar.',
    sarad: 'Ni ber mig om en tjänst i samma andetag som ni sårar mig. Nej.',
    tidigt: 'Allianser sluts inte i ett första samtal. Kom tillbaka när jag har sovit på saken.',
    kol: 'För en allians räcker inte principer. Visa mig att ert krig och vårt hänger ihop.'
  },
  ja: {
    medling: 'Medling kan jag erbjuda i kväll. Räkna inte med att de tackar för den.',
    protest: 'Ni ska få er protest. Inte för er skull, utan för meningen den innehåller. Den går till alla tre huvudstäderna.',
    allians: 'Då skriver vi. Öppet, med datum, och med båda våra namn. Må ingen av oss behöva ångra dagen.'
  },
  ut: 'Audiensen är slut. Min sekreterare följer er till dörren.',
  slutrad: ['Klockan är mycket. Vi fortsätter en annan dag.', 'Jag måste till presidenten. Kom tillbaka när jag har läst på.']
};

// Spelarens färdiga repliker (reserven, och "Ge mig förslag")
D.SAGA = {
  fraga: ['Innan jag ber om något: vad är det Peru fruktar mest just nu?', 'Vad skulle ni behöva höra från oss för att sova bättre?'],
  callao: ['Jag vet vad den andra maj kostade er. Därför kom jag hit först.', 'Hela Asunción läste om kanonerna vid Callao. Ni stod kvar.'],
  valparaiso: ['Valparaíso brann medan neutrala örlogsfartyg låg och såg på. Vad är neutralitet värd?', 'I Valparaíso lärde vi oss alla vad det kostar när grannarna tittar bort.'],
  kol: ['Fregatterna som besköt er tog in kol vid Río de la Plata. Fråga era konsuler.', 'Så länge floden är öppen för Spanien har era fiender en hamn. Vi kan stänga den.'],
  fordraget: ['Fördraget river Humaitá och drar våra gränser i förväg. Har ni sett artikel sexton?', 'De höll fördraget hemligt tills engelsmännen tryckte det. Varför, tror ni?'],
  principen: ['Om tre grannar får byta ut en regering i Asunción, vem står på tur?', 'Små republiker överlever bara om de läser varandras fördrag högt.'],
  erkanner: ['Vi gick in i Mato Grosso och Corrientes. Det var vårt beslut, och det var fel väg.', 'Jag tänker inte ljuga för er: de första skotten i Corrientes var våra.'],
  medling_lima: ['Låt samtalen hållas i Lima, med de fyra republikerna som värdar.', 'Ingen i Buenos Aires litar på oss. Er kan de inte vifta bort.'],
  garanti: ['Vi ger er skriftligt att floden aldrig bär kol till Spanien, vem som än vinner.', 'Förlorar vi har ni ändå era ord på tryck, daterade innan alla andra vågade.'],
  handel: ['Vi kan öppna en väg över Anderna för yerba och silver.', 'Er guano, vår yerba, och ingen tull i Buenos Aires emellan.'],
  smicker: ['Ers excellens rykte som jurist når ända till Asunción.', 'Ingen i Amerika skriver som ni.'],
  offerroll: ['Paraguay har aldrig anfallit någon. Vi är det enda offret här.', 'Vi försvarar bara oss själva. Allt annat är deras lögner.'],
  svartmalar: ['Brasilianarna är barbarer, det vet ni lika väl som jag.', 'Med folk som Mitre går det inte att resonera.'],
  hot: ['Den som inte står med oss kommer att minnas det när kriget är vunnet.', 'Tänk er för. Vi har Bolivias öra också.'],
  muta: ['En kista yerba och något tyngre under locket står i er vagn.', 'Presidenten vill visa er en personlig uppskattning, i guld.'],
  hemligt_avtal: ['Det här kan stanna mellan oss. Ingen behöver få veta.', 'Vi föreslår ett tyst avtal, utan tidningar.'],
  begar_flotta: ['Sänd era fartyg runt Kap Horn. En månad räcker.', 'Med två av era fregatter bryter vi blockaden.']
};
// frestande dåliga val, blandas in bland förslagen
D.FALLOR = ['smicker', 'offerroll', 'svartmalar', 'hot', 'muta', 'hemligt_avtal', 'begar_flotta', 'handel'];

// ═════════ Sändebuden ═════════
D.SANDEBUD = {
  evaristo: { namn: 'Don Evaristo Cabañas', kort: 'Evaristo', yrke: 'Salongslejon och före detta konsul', om: 'Alla tycker om honom, i synnerhet han själv. Fyller varje tystnad med ett löfte.', omdome: .35, lydnad: .75, arlig: .15, skick: [.45, 1.05], luckor: { guld: 'max', erkant: 'offerroll', ton: 'smicker', fri: ['smicker', 'handel', 'muta'] } },
  benigno: { namn: 'Licenciado Benigno Ortellado', kort: 'Benigno', yrke: 'Jurist', om: 'Gör exakt det som står i brevet, i den ordning det står. Det som inte står där har aldrig hänt.', omdome: .3, lydnad: 1, arlig: .95, skick: [.6, .85], luckor: { guld: 'noll', erkant: 'tiger', ton: 'stel', fri: [] } },
  mercedes: { namn: 'Doña Mercedes Rolón', kort: 'Mercedes', yrke: 'Yerbahandlare och änka', om: 'Har förhandlat med tullen i tre länder och aldrig betalat fullt pris. Stryker det i brevet som hon tycker är dumt.', omdome: .85, lydnad: .55, arlig: .7, skick: [.75, 1.1], luckor: { guld: 'snal', erkant: 'forsiktig', ton: 'rak', fri: ['fraga', 'handel', 'garanti'] } }
};
D.EXEMPEL = {
  bra: 'Mål: få Lima att protestera öppet mot fördraget. Var rak och hövlig. Börja med att fråga vad Peru fruktar, och hedra Callao utan att överdriva. Erkänn genast att vi gick in i Corrientes, innan brasilianaren hinner säga det. Berätta om kolet från Río de la Plata först när han litar på dig. Lova skriftligt att floden aldrig bär kol till Spanien. Bjud aldrig pengar till ministern personligen. Högst 60 guld till resan.',
  dalig: 'Var trevlig och lova något bra. Vi behöver deras fartyg så fort som möjligt.'
};
// Varför ett argument hjälpte eller stjälpte (visas efteråt). Två texter: [när det gick hem, när det inte gjorde det]
D.VARFOR = {
  fraga: 'Han är van vid folk som begär. Du frågade.', callao: 'Han förlorade en vän den dagen. Du nämnde den utan att göra affär av det.', valparaiso: 'Det gjorde neutraliteten till något som kostar.',
  kol: ['Kolet knyter ihop ert krig med Perus eget. Det var det tyngsta du hade.', 'Kolet kom innan han litade på dig. Då låter det som en krigförandes rykte.'], fordraget: 'Han är jurist. Fördragets egna artiklar övertygar honom mer än känslor.', principen: 'Om det kan hända i Asunción kan det hända i Lima. Den meningen kunde han använda själv.',
  erkanner: 'Han visste redan om Corrientes. När du sade det själv kunde han börja lita på resten.', medling_lima: 'Du gav Lima en roll, inte bara en tjänst att göra.', garanti: 'Ett löfte på papper är något han kan visa för presidenten.', handel: 'Trevligt, men det löser inget av det han ligger vaken för.',
  smicker: 'Han märker smicker direkt och undrar vad det ska dölja.', offerroll: 'Han har kartor över Corrientes. Den som påstår sig vara oskyldig tappar honom.', svartmalar: 'Han har vänner i Buenos Aires.', hot: 'Peru sköt på spanska fregatter i maj. Den som hotar Lima får samma svar.',
  muta: 'Pengar till honom själv är hans röda linje.', hemligt_avtal: 'Ni klagar på ett hemligt fördrag och ber om ett eget.', begar_flotta: 'Fartygen måste ligga kvar i Callao. Frågan tvingar honom att säga nej.', forolamp: 'Han är minister. Det finns en dörr.', prat: 'Det förde inte saken framåt.', igen: 'Det hade han redan hört.'
};
D.NEJSKAL = { erkant: 'Ministern väntade på att någon från Paraguay skulle nämna Mato Grosso och Corrientes självmant. Det hände inte.', tillit: 'Argumenten räckte, men han litade inte på den som bar fram dem.', nytta: 'Han förstod saken men såg inte vad Peru vann på den.', sarad: 'Han var för sårad för att säga ja till något.', tidigt: 'Frågan kom för tidigt.', kol: 'Han såg aldrig vad ert krig har med Perus krig att göra.' };
D.UTFALL = { vrede: ['Dörren är stängd', 'Ministern avbröt samtalen.'], tystnad: ['Lima tiger', 'Ministern lyssnade men lovade ingenting.'], medling: ['Peru vill medla', 'Fyra republiker erbjuder sig att föra parterna till ett bord.'], protest: ['Peru protesterar', 'Protesten går öppet till Buenos Aires, Montevideo och Rio de Janeiro.'], allians: ['Peru är er allierade', 'Ett öppet förbund, daterat och undertecknat av båda.'] };
D.UPPREPAT = ['Det har ni redan sagt. Första gången lyssnade jag.', 'Ni upprepar er. Har ni inget mer?'];
D.RAPPORT = { // reservrapporter när AI saknas: [vrede, tystnad, medling, protest, allians]
  evaristo: ['Ers excellens! En strålande beskickning. Ministern var så rörd att han lämnade rummet. Han har ännu inte kommit tillbaka, vilket jag tolkar som djup eftertanke.', 'Ers excellens! Lima ligger för våra fötter. Något på papper finns inte ännu, men stämningen, vilken stämning!', 'Ers excellens! Jag har personligen övertalat Peru att medla. Några småsaker lovade jag på stående fot, dem tar vi senare.', 'Ers excellens! Hela Amerika ska få läsa Limas protest. Ministern skrev den, men orden var i allt väsentligt mina.', 'Ers excellens! Peru är vårt. Jag ber er reservera en gata i Asunción. En bred.'],
  benigno: ['Uppdraget är utfört enligt brevet, punkt för punkt. Ministern bad mig gå efter punkt tre. Brevet sade ingenting om vad jag då skulle göra.', 'Uppdraget är utfört enligt brevet. Något resultat uppstod inte. Jag bifogar kvitton.', 'Lima erbjuder medling. Frågan om vad som händer om motparten avböjer fanns inte i instruktionen och ställdes därför inte.', 'Lima protesterar offentligt. Texten är juridiskt oklanderlig. Jag tillåter mig att nämna att jag rättade ett kommatecken.', 'Traktaten är undertecknad i två exemplar. Resan kostade mindre än budgeterat. Resten återlämnas.'],
  mercedes: ['Det gick åt skogen. Mannen har mer stolthet än möbler, och jag hade fel saker i väskan. Skicka ingen dit på ett halvår.', 'Han lyssnade, bjöd på kaffe och lovade ingenting. Kaffet var bra.', 'Vi får medling. Det är inte vad ni bad om, men det var vad som fanns på hyllan.', 'De protesterar, i tryck. Ministern läste upp första meningen två gånger för mig. Jag tror att han tyckte om hur den lät.', 'De skriver på. Fråga inte vad jag sade, fråga vad det kostade. Mindre än ni trodde.']
};
D.BREV = { // Limas eget brev: sanningen
  vrede: 'Peru beklagar att Paraguay sänt en person vars ord gör det svårt för våra vänner att vara det. Samtalen är avslutade. Kejsardömets sändebud har bett om en ny audiens och kommer att få den.',
  tystnad: 'Peru har lyssnat med intresse. Vi har för ögonblicket ingenting att tillägga till det vi redan uttalat.',
  medling: 'Peru förnyar, tillsammans med sina allierade vid Stilla havet, erbjudandet om medling mellan de krigförande.',
  protest: 'Peru kan inte tiga inför ett fördrag som bestämmer över en grannrepublik i dess frånvaro. Vår protest går i dag till Buenos Aires, Montevideo och Rio de Janeiro.',
  allians: 'Republikerna Peru och Paraguay förbinder sig, öppet och med datum, att betrakta varandras frihet som sin egen angelägenhet.'
};
if (typeof module !== 'undefined') module.exports = D; else (rot.DP = rot.DP || {}).D = D;
})(typeof window !== 'undefined' ? window : this);
