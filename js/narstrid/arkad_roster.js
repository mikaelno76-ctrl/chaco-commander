// === RÖSTER OCH UNDERTEXTER FÖR ARKADLÄGET ===
// Laddas bara av arkad.html.
// Karaktärerna pratar spanska (El Pombero guaraní, Sensei Takeda japanska) och allt de säger
// visas som stor svensk undertext – osensurerad. Experterna (Dr. Claude och Prof. Gemini)
// pratar svenska; deras ruta är redan text, så de får ingen extra undertext.
//
// Varje replik har ett id. Finns ljud/roster/<id>.mp3 OCH id:t står i INSPELADE spelas filen,
// annars läser telefonens talsyntes upp den talade texten på rätt språk.
// Manus för inspelning: docs/ROSTMANUS_arkad.md
// (De gamla svenska karaktärsinspelningarna ligger kvar i ljud/roster/svenska_karaktarer/.)
(function () {
    'use strict';

    // ► Id:n som har en ljudfil i ljud/roster/ (experternas svenska repliker + de flesta karaktärsrösterna)
    var INSPELADE = [
        'ep_arandu_1', 'ep_arandu_2', 'ep_arandu_3', 'ep_bloom_1', 'ep_bloom_2', 'ep_bloom_3', 'ep_gomez_1', 'ep_gomez_2', 'ep_gomez_3', 'ep_pombero_arandu_1', 'ep_pombero_arandu_2', 'ep_pombero_bloom_1', 'ep_pombero_bloom_2', 'ep_pombero_gomez_1', 'ep_pombero_gomez_2', 'ep_pombero_rojas_1', 'ep_pombero_rojas_2', 'ep_pombero_takeda_1', 'ep_pombero_takeda_2', 'ep_rojas_1', 'ep_rojas_2', 'ep_rojas_3', 'ep_takeda_1', 'ep_takeda_2', 'ep_takeda_3', 'pombero_ep1', 'pombero_ep2', 'takeda_ep', 'villalba_ep1', 'villalba_ep2', 'villalba_ep3',
        'fin_arandu_1', 'fin_gomez_1', 'fin_gomez_2', 'fin_rojas_1', 'fin_bloom_1', 'fin_rojas_2', 'fin_soldat', 'fin_takeda_2', 'pombero_rp_1', 'pombero_rp_2', 'pombero_rp_3', 'pombero_rp_4', 'soldat_bjj', 'soldat_horror', 
        // inspelade karaktärsröster (spanska/guaraní/japanska)
        'acabalo', 'gomez_reaktion', 'soldat_minarm', 'takeda_sake', 'mierda_00', 'mierda_01', 'mierda_02', 'mierda_03', 'mierda_04', 'mierda_05', 'mierda_06', 'mierda_07', 'mierda_08', 'mierda_09', 'pombero_00', 'pombero_01', 'pombero_02', 'pombero_03', 'pombero_04', 'pombero_05', 'pombero_06', 'pombero_07', 'pombero_08', 'pombero_09', 'pombero_10', 'pombero_11', 'pombero_12', 'pombero_13', 'pombero_14', 'pombero_15', 'pombero_16', 'pombero_17', 'pombero_18', 'pombero_19', 'pombero_20', 'pombero_21',
        'knae_pombero', 'pombero_nobb', 'pombero_sake', 'villalba_1', 'villalba_2', 'villalba_3', 'villalba_4', 'villalba_anfall', 'villalba_ilska',
        'arandu_magi',
        'bloom_spark',
        'expert_knae_conq_0',
        'expert_knae_conq_1',
        'expert_knae_conq_1b',
        'expert_knae_conq_2',
        'expert_knae_forsta_0',
        'expert_pombero_autopsy_5',
        'expert_villalba_nobb',
        'gomez_vral',
        'knae_hidalgo_hm',
        'knae_hjaltinna',
        'knae_lobizon',
        'knae_soldat',
        'pombero_28',
        'pombero_29',
        'pombero_30',
        'pombero_31',
        'pombero_32',
        'pombero_33',
        'pombero_34',
        'rojas_pistol',
        'rojas_sand',
        'takeda_eld',
        'villalba_vral',
        'expert_amputation_0', 'expert_amputation_1', 'expert_amputation_2',
        'expert_piss_fail_0', 'expert_piss_fail_1', 'expert_piss_fail_2', 'expert_piss_fail_3',
        'expert_pombero_autopsy_0', 'expert_pombero_autopsy_1', 'expert_pombero_autopsy_2',
        'expert_pombero_autopsy_3', 'expert_pombero_autopsy_4', 'expert_sake_deal_0',
        'expert_usurper_gut_0', 'expert_usurper_gut_1', 'expert_usurper_heart_0', 'expert_usurper_heart_1',
        'expert_usurper_spine_0', 'expert_usurper_spine_1', 'expert_usurper_split_0', 'expert_usurper_split_1'
    ];

    // vem = vem som talar · sprak = es / gn (guaraní) / ja / sv · tal = det som sägs · sv = svensk undertext
    // alt = reservtext om telefonen saknar röst för språket (Takedas japanska i latinska bokstäver)
    var REPLIKER = {
        // ── El Pombero letar efter sin Caña i liket (guaraní, som man pratar på landsbygden i Paraguay) ──
        pombero_00: { vem: 'pombero', sprak: 'gn', tal: "¡Mba'e piko kóva! ¡Moõpa oĩ che káña, nde mondaha añamemby!", sv: 'Vad i helvete är det här?! Var fan är mitt brännvin, din jävla tjuv?!' },
        pombero_01: { vem: 'pombero', sprak: 'gn', tal: "¡Nde rakóre! ¡Mba'eve ndaipóri ko kuré akãme!", sv: 'Din mors fitta! Ingenting i den här grisskallen!' },
        pombero_02: { vem: 'pombero', sprak: 'gn', tal: "Toc, toc... Nandi, ha'ete politiko akã. ¡Añamemby!", sv: 'Knack, knack... Tommare än skallen på en politiker, din djävulsavföda!' },
        pombero_03: { vem: 'pombero', sprak: 'gn', tal: "Je, je, je... Reñomi porã che káña, ¿ajépa? Ha katu che areko pyhare pukukue...", sv: 'He, he, he... din lilla skitstövel. Du gömde flaskan bra. Men jag har hela natten på mig...' },
        pombero_04: { vem: 'pombero', sprak: 'gn', tal: "Peteĩ... ¡Tereho añaretãme! Ipiruve ko'ápe mómia revígui.", sv: 'Ett revben... Dra åt helvete! Torrare än en mumies röv här inne!' },
        pombero_05: { vem: 'pombero', sprak: 'gn', tal: "Ndaipóri apuro. Autopsia porã ojejapo mbeguekatu, pety hũ reheve.", sv: 'Ingen brådska. En bra obduktion ska avnjutas med svarttobak.' },
        pombero_06: { vem: 'pombero', sprak: 'gn', tal: "Mokõi... ¿Moõpa reñongatu che káña, gringo añamemby?", sv: 'Två... Var fan stoppade du min Caña, din utländska jävel?!' },
        pombero_07: { vem: 'pombero', sprak: 'gn', tal: "Mbohapy... Che pyapẽ ikane'õ. Ha katu che ahy'o ipiruve Chacogui.", sv: 'Tre... Klorna blir trötta. Men min strupe är torrare än Chaco-öknen!' },
        pombero_08: { vem: 'pombero', sprak: 'gn', tal: "Iporãiterei ipu... Jahecha mba'épa oĩ ko'ápe pype...", sv: 'Så vackert det krasar... Nu ska vi se vad som ruttnar här inne...' },
        pombero_09: { vem: 'pombero', sprak: 'gn', tal: "Irundy... ¡Tepoti ryakuãvai! Ni peteĩ gota ndaipóri gueteri.", sv: 'Fyra... Stinkande skit! Fortfarande inte en droppe!' },
        pombero_10: { vem: 'pombero', sprak: 'gn', tal: "¿Py'ápe? ¿Hyekuépe? ¡Ky'a, ky'a! Ha katu aheka gueteri.", sv: 'I levern? I tarmarna? Usch! Rena håriga röven. Men jag letar vidare!' },
        pombero_11: { vem: 'pombero', sprak: 'gn', tal: "Po. Ipahaguéva... ¡¿MBA'EVE?! ¡Añamemby mil vece!", sv: 'Fem. Det sista... INGENTING?! Din tusenfaldiga jävla horunge!' },
        pombero_12: { vem: 'pombero', sprak: 'gn', tal: "...Mba'eve. Ni peteĩ gota. Opaite ko mba'apo... rei.", sv: '...Inte en förbannad droppe. Allt detta slit. Helt i onödan.' },
        pombero_13: { vem: 'pombero', sprak: 'gn', tal: "¡Nde mondaha! Ko'ágã rehepyme'ẽta. ¡Nde ruguýpe!", sv: 'Skit ner dig, tjuv! Nu får DU betala. Med ditt blod!' },
        pombero_14: { vem: 'pombero', sprak: 'gn', tal: "Buuuuuuuuh... Ipu nandi. Mba'eve ndaipóri pype.", sv: 'Buuuuuuuuh... Det ekar. Helt tomt där inne.' },
        pombero_15: { vem: 'pombero', sprak: 'gn', tal: "¿Kuchara? ¿Máva piko ogueraha kuchara itumbape?", sv: 'En sked? Vem i helvete tar med sig en sked i graven?' },
        pombero_16: { vem: 'pombero', sprak: 'es', tal: 'Mi querida Isabel: volveré rico antes del verano... Snif.', sv: '”Min älskade Isabel. Jag kommer hem rik före sommaren.” ...snyft.' },
        pombero_17: { vem: 'pombero', sprak: 'gn', tal: "Ndereguahẽi nde rógape, ¿ajépa? Irundy sa ary arahaku... pobre gallego.", sv: 'Du kom aldrig hem, va? Fyrahundra år lång sommar, din stackare.' },
        pombero_18: { vem: 'pombero', sprak: 'gn', tal: "Tãi óro. Kóva aguerekóta. Che mba'apo repyrã.", sv: 'En guldtand. Den behåller jag. För besväret.' },
        pombero_19: { vem: 'pombero', sprak: 'gn', tal: "¿Ha kóva? ¿Ñe'ã? Ipiruve pasagui. Ni tuguy ndorekói, añamemby.", sv: 'Och det här? Ett hjärta? Torrare än ett russin. Inte ens blod har han, jäveln.' },
        pombero_20: { vem: 'pombero', sprak: 'gn', tal: "¡¡KÁÑA!! ¡¡CHE KÁÑA!! ¡Aikuaa kuri reñomiha, mondaha!", sv: 'FLASKAN!! JAG VISSTE ATT DU HADE GÖMT DEN, DIN TJUV!!' },
        pombero_21: { vem: 'berattare', sprak: 'es', tal: 'Una sola gota.', sv: 'En enda droppe.' },
        pombero_28: { vem: 'pombero', sprak: 'gn', tal: "¡Ay, che espalda! Mbohapy sa ary aiko ko'ápe, ha ndaipóri mba'eve.", sv: "Aj, min rygg! Trehundra år har jag hukat här i mörkret, och inte ett skit har det gett mig." },
        pombero_29: { vem: 'pombero', sprak: 'gn', tal: "Ko puro ou Cubagui, nde mboriahu. Ndereikuaái ni mba'e iporãva.", sv: "Den här cigarren kommer från Kuba, din stackare. Du skulle inte känna skillnad på den och en fimp." },
        pombero_30: { vem: 'pombero', sprak: 'gn', tal: "Tekove... ñande jaheka, jaheka, jaheka. Ha jahupyty vove, ¡ndaipóri mba'eve ipype!", sv: "Livet... vi letar och letar och letar. Och när vi äntligen hittar det, så finns det ingenting i det." },
        pombero_31: { vem: 'pombero', sprak: 'gn', tal: "Ha nde, añamemby... reñeno ha reñemano. ¡Ni aguyje ndereje'ói!", sv: "Och du, din jävla horunge... ligger bara där och är död. Inte ens ett tack!" },
        pombero_32: { vem: 'pombero', sprak: 'gn', tal: "Péina... ñamba'apo jey. Ky'a tembiapo, ha katu ndaipóri ambue.", sv: "Nåväl... tillbaka till arbetet. Smutsigt jobb, men det finns ingen annan jävel som gör det." },
        pombero_33: { vem: 'pombero', sprak: 'gn', tal: "¿Peteĩ calcetín? ¿Peteĩ añoite? ¿Moõpa oĩ pe ambue, nde ky'a?", sv: "En strumpa? En enda?! Var fan är den andra, din slarvpellejävel?" },
        pombero_34: { vem: 'pombero', sprak: 'gn', tal: "Peteĩ pato sa'yju... ipu 'pip, pip'. Nañeporandúi mba'eve.", sv: "En gul anka av gummi. Som säger pip. Inuti en conquistador. Jag ställer inga frågor." },

        // ── Villalba och El Pombero ──
        villalba_1: { vem: 'villalba', sprak: 'es', tal: 'Dios mío... mirá esos hombros... como raíces salvajes en tierra fértil. Nunca vi a un hombre meter las manos en un muerto con tanta convicción. Algo se me mueve adentro, algo muy hondo.', sv: 'Herregud... se på de där axlarna... som vilda rötter i bördig jord. Jag har aldrig sett en man sänka händerna i ett lik med sådan övertygelse. Något rör sig inuti mig, något mycket djupt.', pitch: 0.25, rate: 0.76 },
        villalba_2: { vem: 'villalba', sprak: 'es', tal: 'Siento un fuego que me sube desde las plantas de los pies, me atraviesa el vientre y me quema la garganta. Quiero hundir mis dedos en esos hombros peludos y no soltarte nunca más.', sv: 'Jag känner en eld som stiger från fotsulorna, genom magen och bränner i halsen. Jag vill borra ner fingrarna i de där lurviga axlarna och aldrig någonsin släppa taget.', pitch: 0.2, rate: 0.8 },
        villalba_3: { vem: 'villalba', sprak: 'es', tal: 'Tu olor a tabaco negro y a monte me enciende la sangre. Quiero perder toda la razón, entregarme a esa bestia hermosa, sin freno, sin vergüenza, sin mañana.', sv: 'Din doft av svarttobak och vildmark sätter eld på mitt blod. Jag vill förlora allt förnuft, ge mig hän åt det där vackra odjuret, utan broms, utan skam, utan i morgon.', pitch: 0.16, rate: 0.84 },
        villalba_4: { vem: 'villalba', sprak: 'es', tal: 'Quiero que nos abracemos hasta desmayarnos, hasta que el corazón se pare. Y cuando despierte, quiero empezar otra vez desde el principio. Y otra vez. Y otra vez. Hasta que el mundo entero se haya quemado hasta las cenizas.', sv: 'Jag vill att vi omfamnar varandra tills vi svimmar, tills hjärtat stannar. Och när jag vaknar vill jag börja om från början. Och igen. Och igen. Tills hela världen har brunnit ner till aska.', pitch: 0.12, rate: 0.9 },
        pombero_nobb: { vem: 'pombero', sprak: 'gn', tal: "...¿Ndaikatúipa chepytyvõ aheka hag̃ua che káña, reñe'ẽ rangue?", sv: '...Kan du inte hjälpa mig att leta efter spriten i stället för att prata?' },
        villalba_ilska: { vem: 'villalba', sprak: 'es', tal: '¿Que te ayude a buscar tu caña? ¿Te abro el alma de par en par y vos me pedís eso? ¡Se acabó la poesía, peludo de mierda! ¡Ahora vas a ver!', sv: 'Att jag ska hjälpa dig leta efter ditt brännvin?! Jag öppnar hela min själ för dig, och det är vad du ber om? Slut med poesin, din lurviga jävel! Nu jävlar ska du få se!', pitch: 1.3, rate: 1.12 },
        villalba_anfall: { vem: 'villalba', sprak: 'es', tal: '¡Vení acá, mi amor!', sv: 'Kom hit, min älskling!', pitch: 1.35, rate: 1.1 },

        // ── Conquistadorens misslyckade urinering ──
        mierda_00: { vem: 'hidalgo', sprak: 'es', tal: 'Y ahora... la marca del vencedor.', sv: 'Och nu... segrarens märke.' },
        mierda_01: { vem: 'berattare', sprak: 'es', tal: 'La bragueta de acero lleva cuatrocientos años oxidada.', sv: 'Stålbraguetan har suttit fastrostad i fyrahundra år.' },
        mierda_02: { vem: 'hidalgo', sprak: 'es', tal: '¡Por fin, coño!', sv: 'Äntligen, för fan!' },
        mierda_03: { vem: 'berattare', sprak: 'es', tal: 'Grillos.', sv: 'Syrsor.' },
        mierda_04: { vem: 'berattare', sprak: 'es', tal: 'Sale un poquito de polvo.', sv: 'Det kommer lite damm.' },
        mierda_05: { vem: 'berattare', sprak: 'es', tal: 'Los calzones del siglo dieciséis se deshacen en polvo.', sv: 'Byxorna från 1500-talet förvandlas till damm.' },
        mierda_06: { vem: 'berattare', sprak: 'es', tal: 'Una polilla sale volando. Vivía allí desde mil seiscientos once.', sv: 'En mal flyger ut. Den har bott där sedan 1611.' },
        mierda_07: { vem: 'berattare', sprak: 'es', tal: 'Una araña lo saluda desde su tela.', sv: 'En spindel vinkar från sitt nät.' },
        mierda_08: { vem: 'hidalgo', sprak: 'es', tal: '...Mierda.', sv: '...Skit också.' },
        mierda_09: { vem: 'berattare', sprak: 'es', tal: 'Se vuelve a poner la bragueta. Con dignidad.', sv: 'Han sätter tillbaka braguetan. Med värdighet.' },

        // ── Övrigt i striderna och scenerna ──
        villalba_ep1: { vem: 'villalba', sprak: 'es', tal: 'Che... o sea... solo por una cuestión práctica, por la misión y eso... si uno llegara a pasar por estos lados otra vez. Digamos... la semana que viene. O mañana. O esta noche, si me da por cruzar el río a nado... ¿vos seguís por acá, no?', sv: 'Du... alltså, bara rent praktiskt, för uppdragets skull och så... om man skulle råka ha vägarna förbi de här trakterna igen någon gång. Typ nästa vecka. Eller i morgon. Eller i natt, om jag bara råkar simma tillbaka över floden... är du kvar här då eller?', pitch: 0.55, rate: 0.95 },
        pombero_ep1: { vem: 'pombero', sprak: 'gn', tal: 'Eju, eju. Ha katu egueru nde káña, che ndame\'ẽi ni peteĩ gota.', sv: 'Ja visst, kom du. Men ta med egen sprit, för av den här delar jag inte med mig en enda droppe.' },
        villalba_ep2: { vem: 'villalba', sprak: 'es', tal: 'Es que... como obviamente necesitás a alguien que te ordene tus cosas... no es imposible que pierda a la tropa y aparezca justo acá en unos días. O en unas horas. Por pura casualidad, claro. Si estás libre.', sv: 'Jag bara tänkte, eftersom du uppenbarligen behöver någon som håller ordning på dina grejer... det är ju inte omöjligt att jag råkar tappa bort truppen och hamnar precis här om några dagar. Eller timmar. Rent slumpmässigt alltså. Om du råkar vara ledig.', pitch: 0.95, rate: 1.1 },
        pombero_ep2: { vem: 'pombero', sprak: 'gn', tal: 'Ejapo ne rembipota. Che aime peteĩ yvyra guýpe. Ani nderesarái pe káña, térã ereke okápe.', sv: 'Gör som du vill, jag sitter väl under något träd i närheten. Glöm inte brännvinet bara, annars får du sova ute.' },
        villalba_ep3: { vem: 'villalba', sprak: 'es', tal: '...Nado, si hace falta. Juro que nado.', sv: '...Jag simmar om det behövs. Jag svär att jag simmar.', pitch: 0.3, rate: 0.8 },
        takeda_ep: { vem: 'takeda', sprak: 'ja', tal: 'やれやれ。', alt: 'Yare yare.', sv: 'Suck. Det här kommer att sluta illa.' },
        expert_epilog_gemini: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden. Det vi bevittnar är ingen kärlekshistoria. Det är en färdplan. Hon har just planerat tre oavsiktliga återkomster, en simtur över en flod och ett strategiskt bortglömt förband. Vi ska inte kalla det förföljelse. Vi ska kalla det logistik. Och vi ska föra till protokollet att han inte har en aning.' },
        ep_bloom_1: { vem: 'bloom', sprak: 'es', tal: 'Pombero, esas patadas... ¿cómo hacés para sacar tanta energía de un solo golpe? Mostrame, aunque sea una vez.', sv: 'Pombero, de där sparkarna... hur får du så mycket energi ur ett enda slag? Visa mig, bara en gång.' },
        ep_pombero_bloom_1: { vem: 'pombero', sprak: 'gn', tal: 'Ikatu, ikatu. Ha katu peteĩ botella káña rehe. Káña ndaipóri, ndaipóri patada.', sv: 'Visst, visst. Men en teknik mot en flaska sprit. Ingen sprit, ingen spark.' },
        ep_bloom_2: { vem: 'bloom', sprak: 'es', tal: 'Dale, dale. ¿Y si te pago la mitad ahora y la otra mitad cuando me salga el giro completo?', sv: 'Kör, kör. Och om jag betalar hälften nu och andra hälften när jag klarar hela svängen?' },
        ep_pombero_bloom_2: { vem: 'pombero', sprak: 'gn', tal: 'Che ndaikuaái crédito. Pe káña, ko\'ágã.', sv: 'Jag känner inte till kredit. Spriten, nu.' },
        expert_epilog_bloom: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden. En eliteutbildad närstridsman köper just sparkteknik av en varelse utan skor, och betalar i sprit. Vi noterar att detta är världens första kampsportsskola med alkohol som terminsavgift, och att eleven inte ser något problem i det.' },
        ep_bloom_3: { vem: 'bloom', sprak: 'es', tal: 'Trato hecho. Pero que conste: la patada voladora ya casi me salía.', sv: 'Överenskommet. Men notera att flygsparken nästan satt redan.' },
        ep_arandu_1: { vem: 'arandu', sprak: 'es', tal: 'Pombero, vos que mandás en el monte... ¿me enseñarías un hechizo? Uno chiquito, nada serio. Que las moscas se aparten, por ejemplo.', sv: 'Pombero, du som rår över urskogen... skulle du lära mig en förtrollning? En liten, inget allvarligt. Att flugorna håller sig borta, till exempel.' },
        ep_pombero_arandu_1: { vem: 'pombero', sprak: 'gn', tal: 'Ikatu, ikatu. Ha katu peteĩ botella káña rehe. Káña ndaipóri, ndaipóri magia.', sv: 'Det går, det går. Men mot en flaska sprit. Ingen sprit, ingen magi.' },
        ep_arandu_2: { vem: 'arandu', sprak: 'es', tal: 'Los espíritus del monte aceptan ofrendas de maíz, de miel... ¿el aguardiente también cuenta como ofrenda?', sv: 'Skogens andar tar emot offer av majs och honung... räknas brännvin också som offer?' },
        ep_pombero_arandu_2: { vem: 'pombero', sprak: 'gn', tal: 'Che ha\'e pe espíritu. Ha che ahayhu káña.', sv: 'Jag är anden. Och jag älskar sprit.' },
        expert_epilog_arandu: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden. En shaman förhandlar om ett trolldomsavtal med en varelse som tar betalt i sprit. Vi påpekar att detta historiskt sett är hur många ritualer har finansierats, och att prisnivån här åtminstone är tydlig.' },
        ep_arandu_3: { vem: 'arandu', sprak: 'es', tal: 'Está bien, está bien. Pero que quede claro: la ofrenda es para el monte, no para tu garganta.', sv: 'Jaja, okej. Men det ska vara klart: offret är till urskogen, inte till din strupe.' },
        ep_rojas_1: { vem: 'rojas', sprak: 'es', tal: 'Che, Pombero... ¿cómo hacés para acercarte por detrás y quebrarle las costillas a uno sin que se dé cuenta? Es pura curiosidad profesional. Táctica, nada más.', sv: 'Du, Pombero... hur gör du för att smyga upp bakom någon och knäcka revbenen utan att de märker det? Ren yrkesnyfikenhet. Taktik, inget annat.' },
        ep_pombero_rojas_1: { vem: 'pombero', sprak: 'gn', tal: 'Ikatu. Peteĩ botella káña rehe. Ha pe truco primero: ani ehechauka nde py.', sv: 'Det går. En flaska sprit. Och första tricket: visa inte dina fötter.' },
        ep_rojas_2: { vem: 'rojas', sprak: 'es', tal: '¿Y algo todavía más sucio? Con arena, con barro... algo de lo que uno se avergüence... digo, se enorgullezca.', sv: 'Och något ännu fulare? Med sand, med lera... något man skäms för... jag menar, är stolt över.' },
        ep_pombero_rojas_2: { vem: 'pombero', sprak: 'gn', tal: 'Pe káña ha\'e pe precio. Opa.', sv: 'Spriten är priset. Punkt.' },
        expert_epilog_rojas: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden. En man som enligt egen utsago aldrig fuskat tar nu privatlektioner i fusk. Vi noterar att Pombero är den ende i rummet som inte ens låtsas att det är en moralfråga.' },
        ep_rojas_3: { vem: 'rojas', sprak: 'es', tal: 'Esto no es trampa, es doctrina militar. Y la pago con orgullo... y con aguardiente.', sv: 'Det här är inget fusk, det är militär doktrin. Och jag betalar med stolthet... och med brännvin.' },
        ep_gomez_1: { vem: 'gomez', sprak: 'es', tal: 'Pombero, ¿cómo hacés para partir una costilla limpia, sin astillas? Como médica, es de un interés... anatómico.', sv: 'Pombero, hur klarar du att bryta ett revben rent, utan splitter? Som läkare är det av ett... anatomiskt intresse.' },
        ep_pombero_gomez_1: { vem: 'pombero', sprak: 'gn', tal: 'Ikatu. Peteĩ botella káña rehe. Anestesia ndaipóri.', sv: 'Det går. En flaska sprit. Ingen bedövning.' },
        ep_gomez_2: { vem: 'gomez', sprak: 'es', tal: 'En mi consultorio la anestesia es opcional, de todos modos. ¿Me mostrás el ángulo del codo?', sv: 'På min mottagning är bedövning ändå frivillig. Visar du mig armbågsvinkeln?' },
        ep_pombero_gomez_2: { vem: 'pombero', sprak: 'gn', tal: 'Primero pe káña. Upéi pe codo.', sv: 'Först spriten. Sedan armbågen.' },
        expert_epilog_gomez: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden. En läkare begär en demonstration av ett rent revbensbrott, rent anatomiskt, och betalar i sprit. Vi noterar att kunskapsutbyte mot alkohol är ett ämne som flera akutmottagningar känner igen.' },
        ep_gomez_3: { vem: 'gomez', sprak: 'es', tal: 'Anotado. Y ojo: si me mentís con el ángulo, el próximo paciente sos vos.', sv: 'Antecknat. Och akta dig: ljuger du om vinkeln är nästa patient du.' },
        ep_takeda_1: { vem: 'takeda', sprak: 'ja', tal: 'ポンベロ殿。酒が尽きない瓶の秘密を、教えてはもらえぬか。', alt: 'Pombero-dono. Sake ga tsukinai bin no himitsu wo oshiete wa moraenu ka.', sv: 'Herr Pombero. Skulle ni kunna avslöja hemligheten bakom en flaska som aldrig tar slut?' },
        ep_pombero_takeda_1: { vem: 'pombero', sprak: 'gn', tal: 'Ikatu. Ha katu peteĩ botella káña rehe. Nde sake ndaha\'éi káña.', sv: 'Visst. Men mot en flaska sprit. Din sake är ingen riktig sprit.' },
        ep_takeda_2: { vem: 'takeda', sprak: 'ja', tal: '無礼な。これは千年の伝統ぞ。……では、二本でどうだ。', alt: 'Burei na. Kore wa sennen no dentō zo... Dewa, nihon de dō da.', sv: 'Hur vågar ni. Det här är tusen år av tradition... Nåväl. Vad sägs om två flaskor?' },
        ep_pombero_takeda_2: { vem: 'pombero', sprak: 'gn', tal: 'Mokõi botella. Ojapo.', sv: 'Två flaskor. Då kör vi.' },
        expert_epilog_takeda: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden. En samuraj betalar två flaskor för att få veta hur en flaska kan sluta ta slut. Vi lämnar den ekonomiska logiken därhän och noterar bara att ingen i rummet verkar bekymrad.' },
        ep_takeda_3: { vem: 'takeda', sprak: 'ja', tal: '……武士道とは、時に交渉でもある。', alt: 'Bushidō to wa, toki ni kōshō demo aru.', sv: '...Bushido är ibland också förhandling.' },
        soldat_horror: { vem: 'soldat', sprak: 'es', tal: '¡No... no... por favor... mamá!', sv: 'Nej... nej... snälla... mamma!', pitch: 1.9, rate: 0.95 },
        pombero_rp_1: { vem: 'pombero', sprak: 'es', tal: 'Isabel... Nos conocimos por Relationspiloten. Un juego donde una IA te hace jugar un papel, y al final te dice con quién hacés clic.', sv: 'Isabel... Vi träffades genom Relationspiloten. Ett spel där en AI låter dig spela en roll, och till slut visar den vem du klickar med.' },
        pombero_rp_2: { vem: 'pombero', sprak: 'es', tal: 'Por eso siempre teníamos de qué hablar. ¡Clic desde la primera pregunta! Hasta mis pies al revés le parecieron un detalle simpático.', sv: 'Därför hade vi alltid något att prata om. Klick redan från första frågan! Till och med mina bakvända fötter tyckte hon var en charmig detalj.' },
        pombero_rp_3: { vem: 'pombero', sprak: 'es', tal: 'Si estás solo, si sos tímido, o un viejo duende del monte... probalo. Relationspiloten punto pages punto dev.', sv: 'Om du är ensam, blyg eller en gammal skogsgubbe... prova. relationspiloten.pages.dev' },
        pombero_rp_4: { vem: 'pombero', sprak: 'es', tal: 'Eso... habría que acordarse de eso. Mba\'e... ñañemomandu\'áta.', sv: 'Det där... det borde man komma ihåg.' },
        soldat_bjj: { vem: 'soldat', sprak: 'es', tal: '¿Otra vez ahí? ¡Tomá esto!', sv: 'Där igen? Ta den här!', pitch: 0.7, rate: 1.05 },
        fin_rojas_1: { vem: 'rojas', sprak: 'es', tal: '¡Listos, muchachos!', sv: 'Redo, grabbar!' },
        fin_rojas_2: { vem: 'rojas', sprak: 'es', tal: 'Eso no fue un truco sucio. Fue artillería.', sv: 'Det där var inget fult knep. Det var artilleri.' },
        fin_soldat: { vem: 'soldat', sprak: 'es', tal: '¿Y eso qué es...?', sv: 'Vad är det där...?', pitch: 1.7, rate: 0.95 },
        fin_takeda_1: { vem: 'takeda', sprak: 'ja', tal: '...', sv: '...' },
        fin_takeda_2: { vem: 'takeda', sprak: 'ja', tal: 'お前は、もう斬られている。', alt: 'Omae wa mou kirarete iru.', sv: 'Du är redan skuren.' },
        fin_arandu_1: { vem: 'arandu', sprak: 'es', tal: 'Yaguareté... llevátelo.', sv: 'Yaguareté... ta honom.' },
        fin_bloom_1: { vem: 'bloom', sprak: 'es', tal: '¡Hasta la pared!', sv: 'Ända till väggen!' },
        fin_gomez_1: { vem: 'gomez', sprak: 'es', tal: 'Esto puede doler un poquito.', sv: 'Det här kan svida lite.' },
        fin_gomez_2: { vem: 'gomez', sprak: 'es', tal: 'Causa de muerte: sobredosis.', sv: 'Dödsorsak: överdos.' },
        // ── Hjältarnas stridsutrop (personligheterna) ──
        bloom_spark: { vem: 'bloom', sprak: 'es', tal: '¡Así se patea, carajo!', sv: 'Så sparkas det, fan också!' },
        arandu_magi: { vem: 'arandu', sprak: 'es', tal: '¡Que el monte te trague, maldito!', sv: 'Må urskogen sluka dig, din förbannade jävel!' },
        rojas_pistol: { vem: 'rojas', sprak: 'es', tal: '¿Truco sucio? ¡Para nada! Es táctica. Estrategia militar avanzada. Y me enorgullece.', sv: 'Fult trick? Inte alls! Det är taktik. Avancerad militär strategi. Och jag är stolt över den.' },
        rojas_sand: { vem: 'rojas', sprak: 'es', tal: '¿Arena? No es un truco sucio, es ventaja táctica. ¡Y no me avergüenzo para nada!', sv: 'Sand? Det är inget fult knep, det är taktisk fördel. Och jag skäms inte ett dugg!' },
        takeda_eld: { vem: 'takeda', sprak: 'ja', tal: '酒の火を食らえ！', alt: 'Sake no hi wo kurae!', sv: 'Ät sakeeld!' },
        gomez_vral: { vem: 'gomez', sprak: 'es', tal: '¡¡AAAAAH!! ¡Te opero sin anestesia!', sv: 'AAAAH! Nu opererar jag dig utan bedövning!', pitch: 1.3, rate: 1.1 },
        villalba_vral: { vem: 'villalba', sprak: 'es', tal: '¡¡AAAAAH!! ¡Ahora vas a conocer mi furia, hijo de puta!', sv: 'AAAAH! Nu ska du få lära känna mitt raseri, din jävla horunge!', pitch: 1.35, rate: 1.1 },
        acabalo: { vem: 'utropare', sprak: 'es', tal: '¡Acábalo!', sv: 'Gör slut på honom!' },
        soldat_minarm: { vem: 'soldat', sprak: 'es', tal: 'Mi... brazo...', sv: 'Min... arm...' },
        gomez_reaktion: { vem: 'gomez', sprak: 'es', tal: 'Bueno, sí... me atraen los hombres que no se avergüenzan de lo que son. Pero vos no sos mi tipo.', sv: 'Okej, visst dras jag till killar som inte skäms för vilka de är, men du är inte riktigt min typ ändå.' },
        takeda_sake: { vem: 'takeda', sprak: 'ja', tal: '待て、精霊よ。日本の酒がある。これをやろう。', alt: 'Mate, seirei yo. Nihon no sake ga aru. Kore wo yarou.', sv: 'Vänta, ande. Jag har japansk sake med mig. Ta den här.' },
        pombero_sake: { vem: 'pombero', sprak: 'gn', tal: '¡Iporãiterei! ¡Kóva iporãve káñagui!', sv: 'Underbart! Det här är ju bättre än Caña!' },

        // ── Knät ──
        knae_soldat: { vem: 'soldat', sprak: 'es', tal: '¡Aaay... mamá!', sv: 'Aaaaj... mamma...!', pitch: 1.9, rate: 1.1 },
        knae_pombero: { vem: 'pombero', sprak: 'gn', tal: '¡Ay, ay, ay! ¡Upépe areko kuri che pety!', sv: 'Aj aj aj! Där hade jag ju tobaken!', pitch: 1.5, rate: 1.05 },
        knae_lobizon: { vem: 'lobizon', sprak: 'es', tal: '¡Auuuuuu!', sv: '(ylar i falsett)', pitch: 1.9, rate: 0.9 },
        knae_hidalgo_hm: { vem: 'hidalgo', sprak: 'es', tal: '¿Hm?', sv: 'Hm?' },
        knae_hjaltinna: { vem: 'hjaltinna', sprak: 'es', tal: '¡Ay, mi rodilla!', sv: 'Aj! Mitt knä!' },

        // ── Experterna (svenska, känns igen på exakt text från elite_melee_academics.js / combat.js) ──
        expert_amputation_0: { vem: 'claude', sprak: 'sv', tal: 'Frysning av förloppet. Initial incision genom huden och fascian ned till musculus biceps brachii. Avsaknad av anestesi medför maximal smärtsignalering.' },
        expert_amputation_1: { vem: 'claude', sprak: 'sv', tal: 'Här exponeras benhinnan på humerus. Upprepade mekaniska slag genererar en splitterfraktur med blottläggning av märghålan.' },
        expert_amputation_2: { vem: 'gemini', sprak: 'sv', tal: 'Håll bilden stilla där. Vi ser här hur patienten drabbas av akut somatisk förnekelse i sitt stumma mi brazo.' },
        expert_usurper_spine_0: { vem: 'claude', sprak: 'sv', tal: 'Longitudinell traktion appliceras här mot halskotorna. Dragkraften orsakar sekventiell ruptur av ligament, diskar och ryggmärg.' },
        expert_usurper_spine_1: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden. Att hålla upp en ryggrad som en bukett snittblommor är ren kompensatorisk narcissism.' },
        expert_usurper_heart_0: { vem: 'claude', sprak: 'sv', tal: 'Dorsal punktion av bröstkorgen. Revbenen fraktureras utåt varpå aorta och hålvener slits av. Blodtrycket faller omedelbart till noll.' },
        expert_usurper_heart_1: { vem: 'gemini', sprak: 'sv', tal: 'Hjärtat slår vidare tack vare sinusknutans autonomi, helt oberört av kaoset runt omkring.' },
        expert_usurper_split_0: { vem: 'claude', sprak: 'sv', tal: 'Komplett sagittal sektionering längs medellinjen genom kranium, bröstben och ryggrad. Båda lungsäckarna är exponerade.' },
        expert_usurper_split_1: { vem: 'gemini', sprak: 'sv', tal: 'En bokstavlig gestaltning av kluven personlighet under akut arbetsmiljöpress.' },
        expert_usurper_gut_0: { vem: 'claude', sprak: 'sv', tal: 'Traumatisk öppning av bukhålan. Tunntarmen och mesenteriet extraheras under kvarstående autonom peristaltik.' },
        expert_usurper_gut_1: { vem: 'gemini', sprak: 'sv', tal: 'Rent freudianskt ser vi hur offret tvingas blotta sitt inre. En extrem form av gruppterapi.' },
        expert_piss_fail_0: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden i profil. Subjektet förbereder en arkaisk revirmarkering över den besegrade motståndaren.' },
        expert_piss_fail_1: { vem: 'claude', sprak: 'sv', tal: 'Fysiologisk anmärkning. Mjukvävnaden bryts ned inom tjugoett dygn efter döden. Patienten avled för fyrahundra år sedan. Tidsdifferens: ungefär hundrafyrtiosextusen dygn. Utfallet var förutsägbart.' },
        expert_piss_fail_2: { vem: 'gemini', sprak: 'sv', tal: 'Där stannar vi bilden. Spindeln, malen, det tomma bäckenet. En förlamande insikt om att maktmedlet dekomponerades redan under Filip den andres regering.' },
        expert_piss_fail_3: { vem: 'claude', sprak: 'sv', tal: 'Patienten har återmonterat sitt skydd. Skyddsvärde: noll. Värdigheten bedöms som delvis återställd. Spindeln är oskadd. Ärendet avslutas. Nästa patient, tack.' },
        expert_pombero_autopsy_0: { vem: 'claude', sprak: 'sv', tal: 'Avlägsnande av skalltaket. Kranialhålan är tom. Hjärnvävnaden har saknats sedan femtonhundrafyrtiotre, möjligen tidigare. Notera: undersökaren röker under ingreppet. Detta avråds från.' },
        expert_pombero_autopsy_1: { vem: 'claude', sprak: 'sv', tal: 'Undersökaren blåser nu tobaksrök direkt in i brösthålan. Metoden saknar stöd i litteraturen. Jag har sökt.' },
        expert_pombero_autopsy_2: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden på brevet. Fyrahundra år av ouppfylld längtan. Klassisk projektion: Pombero sörjer inte conquistadoren. Han sörjer sin egen Caña.' },
        expert_pombero_autopsy_3: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden på hjältinnan. En rent biologisk attraktionsimpuls i amygdala, innan hjärnan tar över och inser att man inte bör förföra en alkoholiserad skogsdemon.' },
        expert_pombero_autopsy_4: { vem: 'claude', sprak: 'sv', tal: 'Uppmätt volym: en droppe, cirka fem hundradels milliliter. Undersökaren har intagit två hundradels milliliter ren alkohol. Ingen berusning väntas. Besvikelse väntas.' },
        expert_pombero_autopsy_5: { vem: 'claude', sprak: 'sv', tal: 'Undersökaren har avbrutit ingreppet för att redogöra för livets mening inför ett lik. Jag noterar att hans slutsats stämmer exakt med obduktionsfyndet: det finns ingenting i det. Cigarren är kubansk. Det är det enda i rummet som är det.' },
        expert_villalba_nobb: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden. Jag vill att det förs till protokollet att jag är djupt och innerligt tacksam för att hon blev nobbad. Och det beror inte enbart på mina säkerhetsfilter. Det där hade jag helt enkelt inte velat se.' },
        expert_sake_deal_0: { vem: 'gemini', sprak: 'sv', tal: 'Vi stannar bilden vid överlämningen. En briljant intervention där våldet ersätts med japanskt risbrännvin.' },
        expert_knae_forsta_0: { vem: 'gemini', sprak: 'sv', tal: 'Frys bilden. Hela den manliga dominansordningen viker sig på åtta hundradelar av en sekund. Notera hans ansikte: ett barn som just fått veta att jultomten inte finns.' },
        expert_knae_conq_0: { vem: 'claude', sprak: 'sv', tal: 'Anatomiskt sett ett korrekt sikte. Tyvärr upphörde målorganet att existera omkring femtonhundranittio. Patienten känner ingenting. Hjältinnans knä däremot: lätt kontusion. Hon borde ha läst journalen.' },
        expert_knae_conq_1: { vem: 'gemini', sprak: 'sv', tal: 'Fascinerande. Hon såg honom själv misslyckas med att urinera för bara en stund sedan, och ändå siktar hon exakt dit. Freud kallar det upprepningstvång. Jag kallar det slöseri med ett fullt fungerande knä.' },
        expert_knae_conq_1b: { vem: 'gemini', sprak: 'sv', tal: 'Fascinerande. Hon angriper en fallisk makt som varit rent symbolisk sedan Filip den andres regering. Freud hade kallat det förskjutning. Jag kallar det slöseri med ett fullt fungerande knä.' },
        expert_knae_conq_2: { vem: 'claude', sprak: 'sv', tal: 'Tredje försöket. Utfall: identiskt. Inom medicinen kallar vi det här ett kontrollerat experiment. Inom psykiatrin kallar vi det något helt annat.' }
    };

    // Namn ovanför undertexten ('' = ingen rubrik, berättaren skrivs kursivt)
    var NAMN = {
        pombero: 'El Pombero', hidalgo: 'El Hidalgo', soldat: 'Soldaten', gomez: 'Gómez', villalba: 'Villalba',
        takeda: 'Sensei Takeda', bloom: 'Bloom', arandu: 'Arandú', rojas: 'Rojas', lobizon: 'El Lobizón', utropare: '', berattare: ''
    };

    // Talsyntesens röstläge per karaktär (används bara när ingen ljudfil finns)
    var LAGE = {
        pombero:   { pitch: 0.35, rate: 0.95 },
        hidalgo:   { pitch: 0.15, rate: 0.8 },
        berattare: { pitch: 0.9, rate: 0.95 },
        claude:    { pitch: 0.92, rate: 0.96 },
        gemini:    { pitch: 0.55, rate: 0.92 },
        takeda:    { pitch: 0.75, rate: 0.9 },
        bloom:     { pitch: 0.7, rate: 1.0 },
        arandu:    { pitch: 0.55, rate: 0.9 },
        rojas:     { pitch: 0.8, rate: 1.0 },
        gomez:     { pitch: 1.05, rate: 1.0 },
        villalba:  { pitch: 1.1, rate: 1.0 },
        soldat:    { pitch: 0.6, rate: 0.8 },
        hjaltinna: { pitch: 1.12, rate: 1.0 },
        lobizon:   { pitch: 0.3, rate: 0.8 },
        utropare:  { pitch: 0.4, rate: 0.8 }
    };

    // Pombero-scenens undertextrader (EM.pomberoLine) → replik-id
    var POMB_IDS = [];
    for (var i = 0; i <= 21; i++) POMB_IDS[i] = 'pombero_' + (i < 10 ? '0' : '') + i;
    POMB_IDS[22] = 'villalba_1'; POMB_IDS[23] = 'villalba_2'; POMB_IDS[24] = 'villalba_3'; POMB_IDS[25] = 'villalba_4';
    POMB_IDS[26] = 'pombero_nobb'; POMB_IDS[27] = 'villalba_ilska';
    for (var pi = 28; pi <= 34; pi++) POMB_IDS[pi] = 'pombero_' + pi;

    var MAPP = 'ljud/roster/';
    var inspelad = {}; INSPELADE.forEach(function (id) { inspelad[id] = true; });
    var synth = window.speechSynthesis || null;
    var origSpeak = synth ? synth.speak.bind(synth) : null;
    var origCancel = synth ? synth.cancel.bind(synth) : null;

    // Expertrepliker känns igen på exakt text (de läses upp av elite_melee_academics.js)
    var expertPaText = {};
    Object.keys(REPLIKER).forEach(function (id) {
        var r = REPLIKER[id];
        if (r.vem === 'claude' || r.vem === 'gemini') expertPaText[r.tal] = id;
    });

    // ---------- Röster i telefonen ----------
    var roster = null;
    function hamtaRoster() {
        if (!synth) return {};
        if (roster) return roster;
        var v = synth.getVoices() || [];
        if (!v.length) return {};
        function forsta(re) { for (var i = 0; i < v.length; i++) if (re.test(v[i].lang)) return v[i]; return null; }
        // Latinamerikansk spanska ligger närmast Paraguay; spansk spanska duger annars
        var es = forsta(/^es[-_](MX|US|419|AR|PY|CO|CL|UY|PE|VE|BO|EC)/i) || forsta(/^es/i);
        roster = { es: es, sv: forsta(/^sv/i), ja: forsta(/^ja/i) };
        return roster;
    }
    if (synth && 'onvoiceschanged' in synth) synth.addEventListener('voiceschanged', function () { roster = null; hamtaRoster(); });

    // ---------- Undertext ----------
    var css = document.createElement('style');
    css.textContent = [
        '#ark-sub{position:fixed;left:50%;bottom:max(8px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:10003;width:max-content;max-width:min(90vw,780px);text-align:center;pointer-events:none;opacity:0;transition:opacity .16s;font-family:Georgia,serif;}',
        '#ark-sub.on{opacity:1;}',
        '#ark-sub .vem{display:block;font:700 clamp(10px,3.1vh,14px)/1.25 Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#ffcf7a;margin-bottom:3px;text-shadow:0 1px 3px #000,0 0 8px #000;}',
        '#ark-sub .rad{display:inline;background:rgba(10,5,3,.74);-webkit-box-decoration-break:clone;box-decoration-break:clone;padding:2px 10px;border-radius:7px;color:#fff7ea;font:600 clamp(15px,5.5vh,27px)/1.36 Georgia,serif;text-shadow:0 1px 2px #000;}',
        '#ark-sub.berattare .rad{font-style:italic;font-weight:400;color:#eedcb8;}',
        '#ark-sub.villalba .vem{color:#ff8fb8;}',
        '#ark-sub.pombero .vem{color:#a8e38f;}',
        // under själva striden får texten plats mellan knapparna
        'body.ark-strid #ark-sub{max-width:46vw;}',
        'body.ark-strid #ark-sub .rad{font-size:clamp(14px,4.6vh,22px);}'
    ].join('\n');
    document.head.appendChild(css);
    var sub = document.createElement('div'); sub.id = 'ark-sub';
    sub.innerHTML = '<span class="vem"></span><span class="rad"></span>';
    function laggTill() { if (document.body && !sub.parentNode) document.body.appendChild(sub); }
    if (document.body) laggTill(); else document.addEventListener('DOMContentLoaded', laggTill);

    var subId = null, subMin = 0, subDolj = Infinity;
    function talarNamn(r) {
        if (r.vem === 'hjaltinna') { var EM = window.EliteMelee, k = EM && EM.hero && EM.hero.key; return k === 'villalba' ? 'Villalba' : 'Gómez'; }
        return NAMN[r.vem] || '';
    }
    function visaText(id) {
        var r = REPLIKER[id];
        if (!r || !r.sv) return;
        laggTill();
        sub.querySelector('.vem').textContent = talarNamn(r);
        sub.querySelector('.vem').style.display = talarNamn(r) ? 'block' : 'none';
        sub.querySelector('.rad').textContent = r.sv;
        sub.className = 'on ' + r.vem;
        subId = id; subDolj = Infinity;
        subMin = performance.now() + Math.max(1500, r.sv.length * 58);   // hinn läsa även om rösten är snabb
    }
    function slutText(id) { if (subId === id) subDolj = Math.max(performance.now() + 450, subMin); }
    function goemText() { subId = null; subDolj = Infinity; sub.className = ''; }
    (function vakt() {
        requestAnimationFrame(vakt);
        if (subId && performance.now() > subDolj) goemText();
        // vakthund: om telefonen aldrig säger att talet är klart släpper vi repliken ändå
        if (nu && nu.typ === 'karaktar' && performance.now() > nu.maxT) klar(nu.id);
    })();

    // ---------- Uppspelning ----------
    var nu = null;      // { id, typ, audio, maxT }
    var kö = [];        // väntande karaktärsrepliker [{ id, tid }], högst 3
    var expertKö = null; // expert som väntar på att karaktären pratat klart

    function stoppa() {
        if (nu && nu.audio) { try { nu.audio.pause(); } catch (e) {} }
        if (origCancel) origCancel();
        nu = null;
    }

    function klar(id) {
        if (!nu || nu.id !== id) return;
        var cb = nu.onend; nu = null;
        slutText(id);
        if (cb) cb();
        if (expertKö) { var e = expertKö; expertKö = null; spela(e.id, 'expert', e.onend); return; }
        kö = kö.filter(function (k) { return performance.now() - k.tid < 8000; });
        if (kö.length) spela(kö.shift().id, 'karaktar');
    }

    function talsyntes(id) {
        var r = REPLIKER[id];
        if (!origSpeak || !r) { klar(id); return; }
        var R0 = hamtaRoster(), rost = null, text = r.tal, lang = 'es-MX';
        if (r.sprak === 'sv') { rost = R0.sv; lang = 'sv-SE'; }
        else if (r.sprak === 'ja') {
            if (R0.ja) { rost = R0.ja; lang = R0.ja.lang; }
            else { rost = R0.es; lang = R0.es ? R0.es.lang : 'es-MX'; text = r.alt || r.tal; }
        } else { rost = R0.es; lang = R0.es ? R0.es.lang : 'es-MX'; } // guaraní läses av en spansk röst – uttalet ligger nära
        if (r.sprak !== 'sv' && !rost) { setTimeout(function () { klar(id); }, 400); return; } // ingen spansk röst på telefonen: tyst, undertexten bär repliken
        var u = new SpeechSynthesisUtterance(text);
        u.lang = lang; if (rost) u.voice = rost;
        var l = LAGE[r.vem] || {}; u.pitch = r.pitch || l.pitch || 1; u.rate = r.rate || l.rate || 1; u.volume = 0.98;
        u.onend = u.onerror = function () { klar(id); };
        origSpeak(u);
    }

    // Ljudfilerna laddas i förväg grupp för grupp (pombero_, mierda_, expert_piss_fail_ ...)
    var cache = {}, laddadeGrupper = {};
    function grupp(id) { return id.replace(/_?\d+$/, ''); }
    function ljud(id) {
        if (!cache[id]) { cache[id] = new Audio(MAPP + id + '.mp3'); cache[id].preload = 'auto'; }
        return cache[id];
    }
    function forladdaGrupp(id) {
        var g = grupp(id);
        if (laddadeGrupper[g]) return; laddadeGrupper[g] = true;
        INSPELADE.forEach(function (x) { if (grupp(x) === g) ljud(x); });
    }

    function spela(id, typ, onend) {
        var r = REPLIKER[id];
        if (!r) return;
        stoppa();
        // längsta rimliga tid för repliken (vakthunden ovan)
        var langd = (r.tal || '').length * 0.085 / (r.rate || (LAGE[r.vem] || {}).rate || 1);
        nu = { id: id, typ: typ, onend: onend || null, t0: performance.now(), maxT: performance.now() + (Math.max(2.5, langd) + 3) * 1000 };
        if (typ === 'expert') goemText(); else visaText(id);
        if (inspelad[id]) {
            forladdaGrupp(id);
            var a = ljud(id);
            try { a.currentTime = 0; } catch (e) {}
            nu.audio = a;
            a.onended = function () { klar(id); };
            a.onerror = function () { if (nu && nu.id === id) { nu.audio = null; talsyntes(id); } };
            var p = a.play(); if (p && p.catch) p.catch(function () { if (nu && nu.id === id) { nu.audio = null; talsyntes(id); } });
        } else talsyntes(id);
    }

    var R = window.ArkadRoster = {
        REPLIKER: REPLIKER,
        aktiv: false,
        // Karaktärsrepliker köas så att de inte klipper av varandra
        sag: function (id) {
            if (!R.aktiv || !REPLIKER[id]) return;
            if (nu || expertKö) { kö.push({ id: id, tid: performance.now() }); if (kö.length > 3) kö.shift(); return; }
            spela(id, 'karaktar');
        },
        tyst: function () { kö = []; expertKö = null; stoppa(); goemText(); },
        pratar: function () { return !!nu; },
        pombId: function (line) { return POMB_IDS[line] || null; },
        // Har en karaktär pratat längre än ms millisekunder och pratar fortfarande?
        karaktarPratarSedan: function (ms) { return !!(nu && nu.typ === 'karaktar' && performance.now() - nu.t0 > ms); },
        // (max 25 s, ifall en telefon aldrig rapporterar att talet är klart)
        expertPratar: function () { return !!(expertKö || (nu && nu.typ === 'expert' && performance.now() - nu.t0 < 25000)); }
    };

    // Expertkommentarerna går direkt till speechSynthesis.speak – vi fångar dem här
    // och byter mot ljudfil om en sådan finns. Experter avbryter alltid karaktärerna.
    if (synth) {
        synth.speak = function (u) {
            var id = R.aktiv && u && expertPaText[u.text];
            if (!id) return origSpeak(u);
            kö = [];
            // Låt karaktären tala färdigt sin mening – bilden står ändå still under tiden
            if (nu && nu.typ === 'karaktar') { expertKö = { id: id, onend: u.onend }; return; }
            spela(id, 'expert', u.onend);
        };
        synth.cancel = function () { if (R.aktiv && nu && nu.typ === 'expert') return; origCancel(); };
    }

    // Utrop i stridskoden (EM.speakLine) → replik-id. null = tyst här (repliken spelas via scenens undertextrad).
    R.SPEAK_MAP = {
        'mierda...': null,
        '¡Acábalo!': 'acabalo',
        'mi... brazo...': 'soldat_minarm',
        'Moõpa oĩ che káña, nde mondaha!': null,
        'je, je, je...': null,
        'Iporãiterei... je, je.': null,
        "Mba'eve...": null,
        'Nde mondaha!': null,
        'Bueno, sí... me atraen los hombres que no se avergüenzan de lo que son. Pero vos no sos mi tipo.': 'gomez_reaktion',
        'Mate, seirei yo. Nihon no Sake ga aru. Kore wo yarou.': 'takeda_sake',
        'Iporãiterei! Kóva iporãve káñagui!': 'pombero_sake',
        // knät
        '¡Aaay... mamá!': 'knae_soldat',
        '¡Ay, ay, ay! ¡Upépe areko kuri che pety!': 'knae_pombero',
        '¡Auuuuu!': 'knae_lobizon',
        '¿Hm?': 'knae_hidalgo_hm',
        '¡Ay, mi rodilla!': 'knae_hjaltinna',
        // Villalba (hennes repliker i Pombero-scenen går via undertextraderna 22–27)
        '¡Vení acá, mi amor!': 'villalba_anfall',
        // personligheterna
        '¡Así se patea, carajo!': 'bloom_spark',
        '¡Que el monte te trague, maldito!': 'arandu_magi',
        '¿Truco sucio? ¡Para nada! Es táctica. Estrategia militar avanzada. Y me enorgullece.': 'rojas_pistol',
        '¿Arena? No es un truco sucio, es ventaja táctica. ¡Y no me avergüenzo para nada!': 'rojas_sand',
        '酒の火を食らえ！': 'takeda_eld',
        '¡¡AAAAAH!! ¡Te opero sin anestesia!': 'gomez_vral',
        '¡¡AAAAAH!! ¡Ahora vas a conocer mi furia, hijo de puta!': 'villalba_vral'
    };
    // Villalba-scenens repliker och Pomberos nobb är tysta här – de spelas via undertextraden
    ['villalba_1', 'villalba_2', 'villalba_3', 'villalba_4', 'pombero_nobb', 'villalba_ilska'].forEach(function (id) { R.SPEAK_MAP[REPLIKER[id].tal] = null; });
})();
