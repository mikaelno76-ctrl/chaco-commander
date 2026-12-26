/* Fälttåget – allt tal i spelet utom närstriden (Elite Melee har egna röster i ljud/roster).
   Den här filen är manuset: spelet visar texterna (och översättningen) och spelar upp ljud/tal/<id>.mp3
   om filen finns. tts/exportera.js gör om den till tts/manus.json och docs/tal/MANUS.md, och
   tts/gor_tal.py skickar manuset till Gemini TTS.
   Rollfigurerna talar spanska med svensk text. Berättaren talar svenska. */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {};
FT.TAL = {
  roller: {
    berattare: { namn: 'Berättaren', rost: 'Gacrux', stil: 'in Swedish, as a calm, warm and serious documentary storyteller, unhurried' },
    meza: { namn: 'Jefe de la Escuadra (kommendör Meza)', rost: 'Iapetus', stil: 'in a polite, precise and slightly anxious tone, as a formal 1860s Paraguayan naval officer, Paraguayan Spanish accent' },
    general: { namn: 'Comandante en Jefe (generalen från López stab)', rost: 'Algenib', stil: 'in a dry, sardonic and blunt tone, unhurried and amused, Paraguayan Spanish accent' },
    utkik: { namn: 'Utkiken', rost: 'Puck', stil: 'shouting urgently from a ship mast at night, Paraguayan Spanish accent' },
    lots: { namn: 'Lotsen', rost: 'Achird', stil: 'calling out calmly but clearly, Paraguayan Spanish accent' },
    kanonjar: { namn: 'Kanonjären', rost: 'Fenrir', stil: 'shouting a sharp command over cannon noise, Paraguayan Spanish accent' },
    matros: { namn: 'Matrosen', rost: 'Zubenelgenubi', stil: 'shouting in alarm, out of breath, Paraguayan Spanish accent' },
    eldare: { namn: 'Eldaren', rost: 'Umbriel', stil: 'defensive and a little cheeky, like a stoker caught doing something wrong, Paraguayan Spanish accent' },
    bud: { namn: 'Budbäraren', rost: 'Sadachbia', stil: 'in Swedish, out of breath and urgent, like a military messenger reporting to his commander' }
  },
  rader: [
    // ── Introt (utkast) ──
    { id: 'intro_01', scen: 'Introt', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Det fanns en gång en klass vid de stora floderna. Där fanns två som alltid hade bestämt. De slogs om platsen längst bak, och de andra fick välja sida.' },
    { id: 'intro_02', scen: 'Introt', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Längst in, där floden smalnar, satt en tredje. Han pratade inte mycket. Han byggde i stället: ett eget litet tåg, en egen tråd att skicka bud längs, en egen smedja där järnet glödde. Han lånade aldrig en krona av någon.' },
    { id: 'intro_03', scen: 'Introt', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Han blev stark. Han blev beundrad. Och någonstans på vägen började han tro att också han borde få bestämma.' },
    { id: 'intro_04', scen: 'Introt', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'En dag tog han det han ansåg var hans. De två vid fönstret skulle aldrig kunna enas, tänkte han. De hade ju hatat varandra i alla år.' },
    { id: 'intro_05', scen: 'Introt', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Men det finns ett lim som är starkare än vänskap. Det är rädslan för den som blir för stark.' },
    { id: 'intro_06', scen: 'Introt', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Det som började som ett bråk i en klass blev fem år av krig. Ingen var helt utan skuld. Och ingen kom därifrån som de gick in, han längst in minst av alla.' },
    { id: 'intro_07', scen: 'Introt', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, like a tale told by the fireside: warm, slow and slightly melancholic', text: 'Det här är ingen berättelse om hjältar och skurkar. Det är en berättelse om vad det kostar när ingen backar.' },

    // ── Riachuelo del 1: maskinrummet ──
    { id: 'maskin_eldare', scen: 'Maskinrummet', roll: 'eldare', sprak: 'es', text: '¡Si está apenas húmeda, maquinista!', sv: 'Den är bara lite fuktig, maquinista!' },
    { id: 'maskin_framme', scen: 'Maskinrummet', roll: 'meza', sprak: 'es', text: 'Buen trabajo ahí abajo, maquinista. Llegamos a tiempo.', sv: 'Bra jobbat där nere, maskinist. Vi är framme i tid.' },

    // ── Riachuelo del 2: samtalet på bryggan (skrivet av Gemini) ──
    { id: 'resa_samtal_01', scen: 'Bryggan på Tacuarí', roll: 'meza', sprak: 'es', forfattare: 'Gemini', stil: 'politely, precisely and a little anxiously, as a formal by-the-book 1860s Paraguayan naval officer, Paraguayan Spanish accent',
      text: 'Perdone que interrumpa sus reflexiones estratégicas, mi General, pero he revisado los márgenes de seguridad antes de la curva del río. Según mis cálculos, esto representa un riesgo inaceptable para nuestros buques. Si intentamos cruzar todos juntos en semejante oscuridad, la probabilidad de una colisión es demasiado elevada. Mi más firme recomendación es ordenar alto total a las máquinas de toda la escuadra. Luego haremos avanzar un vapor a la vez, con calma y método, mientras los demás aguardan inmóviles su turno. Tomará su tiempo, por supuesto, pero al menos podré responder de que cada casco llegará sin un solo rasguño.',
      sv: 'Förlåt att jag avbryter era strategiska funderingar, min general, men jag har gått igenom säkerhetsmarginalerna inför kröken. Enligt mina beräkningar är det här en oacceptabel risk för våra fartyg. Om vi försöker ta oss igenom alla på en gång i ett sådant mörker är risken för en kollision alldeles för stor. Min bestämda rekommendation är stopp i maskin för hela eskadern. Sedan låter vi en ångare i taget gå fram, lugnt och metodiskt, medan de andra ligger stilla och väntar på sin tur. Det tar sin tid, förstås, men då kan jag åtminstone lova att varje skrov kommer fram utan en enda repa.' },
    { id: 'resa_samtal_02', scen: 'Bryggan på Tacuarí', roll: 'general', sprak: 'es', forfattare: 'Gemini', regi_es: 'Respira hondo, contempla las aguas oscuras y esboza una sonrisa ladina', regi: 'Andas djupt, blickar ut över det mörka vattnet och ler ett slugt leende', stil: 'after a deep breath, with a sly smile; dry, sardonic, blunt and unhurried, a seasoned general amused by naivety, Paraguayan Spanish accent',
      text: '¿Alto total a las máquinas? ¿Un vapor a la vez? ¡Válgame Dios! Admiro su entusiasmo por el orden y la buena crianza, se lo aseguro. Suena a un plan espléndido para un paseo dominical en una laguna de patos. Lamentablemente, caballero, tenemos un pequeño inconveniente con su cálculo de escritorio, y es que los brasileños y los porteños no están aquí para repartir medallas a la navegación prudente. Las orillas bullen de sus partidas de sabotaje en este preciso instante. Tienen baterías ocultas entre los juncos y nadadores con cargas explosivas que no desean otra cosa que ver uno de sus preciosos buques aparcado en mitad de la corriente.',
      sv: 'Stopp i maskin? En ångare i taget? Milde himmel! Jag beundrar er iver för ordning och god uppfostran, det försäkrar jag. Det låter som en lysande plan för en söndagspromenad vid en ankdamm. Tyvärr, min herre, har vi ett litet problem med er skrivbordskalkyl, och det är att brasilianarna och porteñerna inte är här för att dela ut medaljer för försiktig navigering. Stränderna myllrar av deras sabotagepatruller i detta nu. De har dolda batterier i vassen och simmare med sprängladdningar som inte önskar något hellre än att se ett av era dyrbara fartyg parkerat mitt i strömmen.' },
    { id: 'resa_samtal_03', scen: 'Bryggan på Tacuarí', roll: 'meza', sprak: 'es', forfattare: 'Gemini', stil: 'hesitant and a little exasperated but still formal and polite, Paraguayan Spanish accent',
      text: '¿Y si tan solo avanzáramos a la marcha más lenta posible? Comprendo, ¡caramba!, la necesidad de no ser un blanco inmóvil, mas un avance cauteloso reduce el peligro de encallar o embestirnos entre nosotros. Sería harto lamentable que nos hundiéramos solos antes siquiera de avistar al enemigo.',
      sv: 'Och om vi bara gick fram i lägsta möjliga fart? Jag förstår, caramba, att vi inte får bli ett stillastående mål, men en försiktig framfart minskar risken att gå på grund eller ramma varandra. Det vore mycket beklagligt om vi sänkte oss själva innan vi ens fått syn på fienden.' },
    { id: 'resa_samtal_04', scen: 'Bryggan på Tacuarí', roll: 'general', sprak: 'es', forfattare: 'Gemini', regi_es: 'Niega con la cabeza con una sonrisa amarga y serena', regi: 'Skakar på huvudet med ett bittert och stilla leende', stil: 'shaking his head with a bitter, calm smile; cutting, blunt and slow, rising to stern authority at the end, Paraguayan Spanish accent',
      text: '¡Bah! Pues pruébelo usted si tanto se le antoja. Ordene a sus maquinistas que se arrastren a dos nudos y observe lo que ocurre. El primer cañonazo desde la costa fallará por cincuenta varas. El siguiente caerá un poco más cerca. Y antes de que alcance usted a murmurar la palabra "prudencia", ya habrán ajustado la puntería y reducido sus finos vapores a leña humeante. Esto no es un maldito ejercicio de salón, comandante. Olvídese de esperar su turno. Si quiere conservar sus barcos en una pieza, más le vale mantener el vapor a presión, se crucen los rumbos o no. De lo contrario, nos tocará volver nadando hasta Asunción.',
      sv: 'Bah! Pröva det då, om ni så gärna vill. Beordra era maskinister att krypa fram i två knop och se vad som händer. Det första kanonskottet från stranden missar med femtio varas. Nästa landar lite närmare. Och innan ni hunnit mumla ordet försiktighet har de justerat siktet och gjort era fina ångare till rykande ved. Det här är ingen förbaskad salongsövning, kommendörn. Glöm att vänta på er tur. Vill ni behålla era fartyg hela gör ni bäst i att hålla ångtrycket uppe, vare sig kurserna korsas eller inte. Annars får vi simma hem till Asunción.' },

    // ── Riachuelo del 2: rop under resan ──
    { id: 'resa_kanon', scen: 'Resan nerför floden', roll: 'utkik', sprak: 'es', text: '¡Cañonazo desde la orilla! ¡Nos están apuntando!', sv: 'Kanonskott från stranden! De siktar på oss!' },
    { id: 'resa_tyst', scen: 'Resan nerför floden', roll: 'utkik', sprak: 'es', text: 'Se callaron. Ya no nos alcanzan.', sv: 'De har tystnat. De når oss inte längre.' },
    { id: 'resa_vand', scen: 'Resan nerför floden', roll: 'lots', sprak: 'es', text: 'Punto de viraje a la vista, comandante.', sv: 'Vändpunkten i sikte, kommendör.' },
    { id: 'resa_grund', scen: 'Resan nerför floden', roll: 'matros', sprak: 'es', text: '¡Encallamos! ¡Estamos sobre el banco de arena!', sv: 'Vi har gått på grund! Vi sitter på sandbanken!' },
    { id: 'resa_krock', scen: 'Resan nerför floden', roll: 'matros', sprak: 'es', text: '¡Nos embistieron! ¡Revisen el casco!', sv: 'De törnade mot oss! Se över skrovet!' },

    // ── Riachuelo del 3: rop i sjöslaget ──
    { id: 'sjo_anfall', scen: 'Sjöslaget', roll: 'meza', sprak: 'es', text: '¡Adelante, muchachos! ¡Antes de que levanten presión!', sv: 'Framåt, pojkar! Innan de hinner få upp ångan!' },
    { id: 'sjo_eld', scen: 'Sjöslaget', roll: 'kanonjar', sprak: 'es', text: '¡Fuego!', sv: 'Eld!' },
    { id: 'sjo_aentring', scen: 'Sjöslaget', roll: 'kanonjar', sprak: 'es', text: '¡Garfios! ¡Al abordaje!', sv: 'Änterhakar! Äntra!' },
    { id: 'sjo_erovrad', scen: 'Sjöslaget', roll: 'matros', sprak: 'es', text: '¡El barco es nuestro! ¡Arríen su bandera!', sv: 'Skeppet är vårt! Hala deras flagga!' },
    { id: 'sjo_traff', scen: 'Sjöslaget', roll: 'matros', sprak: 'es', text: '¡Nos han dado, comandante!', sv: 'Vi är träffade, kommendör!' },
    { id: 'sjo_barroso', scen: 'Sjöslaget', roll: 'utkik', sprak: 'es', text: '¡El Amazonas viene a toda máquina! ¡Quiere embestirnos!', sv: 'Amazonas kommer i full fart! Han vill ramma oss!' },
    { id: 'sjo_loss', scen: 'Sjöslaget', roll: 'utkik', sprak: 'es', text: '¡El brasileño leva anclas!', sv: 'Brasilianaren lättar ankar!' },
    { id: 'sjo_sjunker', scen: 'Sjöslaget', roll: 'matros', sprak: 'es', text: '¡Se hunde! ¡A los botes!', sv: 'Hon sjunker! Till båtarna!' },
    { id: 'sjo_grund', scen: 'Sjöslaget', roll: 'matros', sprak: 'es', text: '¡Encallamos, comandante!', sv: 'Vi har gått på grund, kommendör!' },
    { id: 'sjo_slut', scen: 'Sjöslaget', roll: 'meza', sprak: 'es', text: 'Se acabó. Recojan a los heridos, de los dos lados.', sv: 'Det är över. Ta hand om de sårade, på båda sidor.' },

    // ── Sluten (utkast) ──
    { id: 'slut_militar', scen: 'Slutet: den militära segern', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, quietly and heavily, with sorrow held back',
      text: 'De hissade den vita flaggan en grå morgon. Kanonerna tystnade en efter en, som om de skämdes. Du hade gjort det som alla sa var omöjligt. Du slog tillbaka, och du slog hårdare än de någonsin hade slagit dig. Och det fungerade. Det är det svåraste att säga. Det fungerade. I byarna längs floden står husen kvar, men det är tyst i dem. Pojken längst in i klassrummet sitter nu på tronen han ville ha. Ingen mobbar honom längre. Ingen sitter bredvid honom heller. Var det här det bästa som kunde hända? Det är du som vet hur många som inte kom hem.' },
    { id: 'slut_diplomati', scen: 'Slutet: den diplomatiska segern', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, warm and hopeful, swelling slowly towards the end',
      text: 'Det började med ett brev som kom för sent till Lima. Det slutade med att en hel kontinent lyssnade. Vi är små, sa du, men vi är många. Först skrattade de. Sedan slutade de skratta. Den morgonen stod den paraguayanska armén ensam på slätten mot en mycket större. Och så, över kullen: Bolivias fanor. Perus. Chiles. Ecuadors. Ingen avlossade ett skott. En brasiliansk general sänkte långsamt sin värja, som en man som plötsligt förstår att rummet är fullt. Pojken längst in i klassrummet hade inte blivit starkare. Han hade slutat vara ensam. Och de två vid fönstret satte sig ner.' },
    { id: 'slut_demokrati', scen: 'Slutet: demokratin', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, poetic and tender, almost a whisper at the end',
      text: 'Det svåraste slaget utkämpades inte på någon flod. Det utkämpades i ett palats, med ord, mot en man som trodde att landet var han själv. Du vann inte över honom. Du vann över dem som stod runt honom. Vakten som sänkte geväret. Officeren som lade ner sin värja. Tjänaren som öppnade fönstret. Den som vågar förändra sig själv inifrån gör något modigare än den som besegrar en fiende. Han besegrar sina egna demoner. Folket röstade för fred, och kriget tog slut, inte för att någon vann det, utan för att ingen längre ville föra det. I klassrummet ställdes bänkarna i en ring.' },
    { id: 'slut_historia', scen: 'Slutet: som det verkligen gick', roll: 'berattare', sprak: 'sv', utkast: true, stil: 'in Swedish, sober, slow and sorrowful',
      text: 'Det tog fem år. Det slutade vid Cerro Corá i norr, den första mars artonhundrasjuttio. Paraguay förlorade en stor del av sitt folk. Hur stor del grälar historikerna fortfarande om, men ingen grälar om att det var för många. Länder byggs upp igen, men det tog generationer. Pojken längst in i klassrummet blev en berättelse. Vissa berättar den som en hjältesaga, andra som en varning. Kanske är den båda. Det här var hur det faktiskt gick. Du har sett att det kunde ha gått annorlunda.' }
  ]
};
// Geminis anteckningar om 1860-talets språk, visas under samtalet på bryggan
FT.TAL.ordlista = [
  ['¡Válgame Dios!', 'Milde himmel. Så uttryckte en högre officer chockad misstro utan att tappa värdigheten.'],
  ['Cálculo de escritorio', 'Skrivbordskalkyl. En elak pik på den tiden: du räknar på papper i stället för att förstå verkligheten i fält.'],
  ['¡Caramba!', 'Låter tecknat i dag, men på 1860-talet var det ett spydigt och lite opassande utrop från en marinofficer.'],
  ['Los porteños', 'Folket från Buenos Aires, och i förlängningen argentinarna.'],
  ['Cincuenta varas', 'Femtio varas. Det gamla spanska längdmåttet vara är ungefär 84 centimeter.'],
  ['Un maldito ejercicio de salón', 'En förbaskad salongsövning. Maldito var starkt ur munnen på en hög chef, och salongsövning var den värsta förolämpningen mot en militär.']
];
FT.TAL.rad = function (id) { for (var i = 0; i < FT.TAL.rader.length; i++) if (FT.TAL.rader[i].id === id) return FT.TAL.rader[i]; return null; };
FT.TAL.scen = function (namn) { return FT.TAL.rader.filter(function (r) { return r.scen === namn; }); };
if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
