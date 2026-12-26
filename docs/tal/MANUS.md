# Fälttåget 1864–1870: allt tal i spelet

Det här manuset samlar varje replik och all berättarröst i fälttåget, utom närstriden (Elite Melee), som redan har egna röster i `ljud/roster/`. Filen skapas av `node tts/exportera.js` och ska inte redigeras för hand. Ändra i stället texten i källan som står vid varje replik och kör skriptet igen.

Rollfigurerna talar spanska, och spelet visar den svenska översättningen som text. Berättaren och budbäraren talar svenska.

**Omfång:** 62 repliker, 10 848 tecken, ungefär 13 minuter tal. Repliker märkta *utkast* hör till delar som inte är byggda än (introt och sluten).

## Röster

| Roll | Röst i Gemini | Hur rösten ska låta |
|---|---|---|
| Berättaren | Gacrux | in Swedish, as a calm, warm and serious documentary storyteller, unhurried |
| Jefe de la Escuadra (kommendör Meza) | Iapetus | in a polite, precise and slightly anxious tone, as a formal 1860s Paraguayan naval officer, Paraguayan Spanish accent |
| Comandante en Jefe (generalen från López stab) | Algenib | in a dry, sardonic and blunt tone, unhurried and amused, Paraguayan Spanish accent |
| Utkiken | Puck | shouting urgently from a ship mast at night, Paraguayan Spanish accent |
| Lotsen | Achird | calling out calmly but clearly, Paraguayan Spanish accent |
| Kanonjären | Fenrir | shouting a sharp command over cannon noise, Paraguayan Spanish accent |
| Matrosen | Zubenelgenubi | shouting in alarm, out of breath, Paraguayan Spanish accent |
| Eldaren | Umbriel | defensive and a little cheeky, like a stoker caught doing something wrong, Paraguayan Spanish accent |
| Budbäraren | Sadachbia | in Swedish, out of breath and urgent, like a military messenger reporting to his commander |

## Så gör du rösterna

1. Skaffa en API-nyckel för Gemini i Google AI Studio.
2. På GitHub, i repot chaco-commander: **Settings → Secrets and variables → Actions → New repository secret**. Namn: `GEMINI_API_KEY`, värde: nyckeln.
3. Gå till fliken **Actions**, välj **Röster med Gemini TTS** och tryck **Run workflow**. Pröva gärna först med två repliker i rutan "Bara dessa id", till exempel `resa_samtal_01,resa_samtal_02`.
4. När körningen är klar ligger ljudfilerna i `ljud/tal/`, och spelet börjar använda dem direkt.

Skriptet gör bara om repliker vars text, röst eller stil har ändrats sedan förra gången.

## Introt

**Berättaren** *(utkast)* · `intro_01`

> Det fanns en gång en klass vid de stora floderna. Där fanns två som alltid hade bestämt. De slogs om platsen längst bak, och de andra fick välja sida.

**Berättaren** *(utkast)* · `intro_02`

> Längst in, där floden smalnar, satt en tredje. Han pratade inte mycket. Han byggde i stället: ett eget litet tåg, en egen tråd att skicka bud längs, en egen smedja där järnet glödde. Han lånade aldrig en krona av någon.

**Berättaren** *(utkast)* · `intro_03`

> Han blev stark. Han blev beundrad. Och någonstans på vägen började han tro att också han borde få bestämma.

**Berättaren** *(utkast)* · `intro_04`

> En dag tog han det han ansåg var hans. De två vid fönstret skulle aldrig kunna enas, tänkte han. De hade ju hatat varandra i alla år.

**Berättaren** *(utkast)* · `intro_05`

> Men det finns ett lim som är starkare än vänskap. Det är rädslan för den som blir för stark.

**Berättaren** *(utkast)* · `intro_06`

> Det som började som ett bråk i en klass blev fem år av krig. Ingen var helt utan skuld. Och ingen kom därifrån som de gick in, han längst in minst av alla.

**Berättaren** *(utkast)* · `intro_07`

> Det här är ingen berättelse om hjältar och skurkar. Det är en berättelse om vad det kostar när ingen backar.

## Maskinrummet

**Eldaren** · `maskin_eldare`

> ¡Si está apenas húmeda, maquinista!
>
> *Den är bara lite fuktig, maquinista!*

**Jefe de la Escuadra (kommendör Meza)** · `maskin_framme`

> Buen trabajo ahí abajo, maquinista. Llegamos a tiempo.
>
> *Bra jobbat där nere, maskinist. Vi är framme i tid.*

## Bryggan på Tacuarí

**Jefe de la Escuadra (kommendör Meza)** *(skriven av Gemini)* · `resa_samtal_01`

> Perdone que interrumpa sus reflexiones estratégicas, mi General, pero he revisado los márgenes de seguridad antes de la curva del río. Según mis cálculos, esto representa un riesgo inaceptable para nuestros buques. Si intentamos cruzar todos juntos en semejante oscuridad, la probabilidad de una colisión es demasiado elevada. Mi más firme recomendación es ordenar alto total a las máquinas de toda la escuadra. Luego haremos avanzar un vapor a la vez, con calma y método, mientras los demás aguardan inmóviles su turno. Tomará su tiempo, por supuesto, pero al menos podré responder de que cada casco llegará sin un solo rasguño.
>
> *Förlåt att jag avbryter era strategiska funderingar, min general, men jag har gått igenom säkerhetsmarginalerna inför kröken. Enligt mina beräkningar är det här en oacceptabel risk för våra fartyg. Om vi försöker ta oss igenom alla på en gång i ett sådant mörker är risken för en kollision alldeles för stor. Min bestämda rekommendation är stopp i maskin för hela eskadern. Sedan låter vi en ångare i taget gå fram, lugnt och metodiskt, medan de andra ligger stilla och väntar på sin tur. Det tar sin tid, förstås, men då kan jag åtminstone lova att varje skrov kommer fram utan en enda repa.*

**Comandante en Jefe (generalen från López stab)** *(skriven av Gemini)* · `resa_samtal_02`

*(Respira hondo, contempla las aguas oscuras y esboza una sonrisa ladina)*

> ¿Alto total a las máquinas? ¿Un vapor a la vez? ¡Válgame Dios! Admiro su entusiasmo por el orden y la buena crianza, se lo aseguro. Suena a un plan espléndido para un paseo dominical en una laguna de patos. Lamentablemente, caballero, tenemos un pequeño inconveniente con su cálculo de escritorio, y es que los brasileños y los porteños no están aquí para repartir medallas a la navegación prudente. Las orillas bullen de sus partidas de sabotaje en este preciso instante. Tienen baterías ocultas entre los juncos y nadadores con cargas explosivas que no desean otra cosa que ver uno de sus preciosos buques aparcado en mitad de la corriente.
>
> *Stopp i maskin? En ångare i taget? Milde himmel! Jag beundrar er iver för ordning och god uppfostran, det försäkrar jag. Det låter som en lysande plan för en söndagspromenad vid en ankdamm. Tyvärr, min herre, har vi ett litet problem med er skrivbordskalkyl, och det är att brasilianarna och porteñerna inte är här för att dela ut medaljer för försiktig navigering. Stränderna myllrar av deras sabotagepatruller i detta nu. De har dolda batterier i vassen och simmare med sprängladdningar som inte önskar något hellre än att se ett av era dyrbara fartyg parkerat mitt i strömmen.*

**Jefe de la Escuadra (kommendör Meza)** *(skriven av Gemini)* · `resa_samtal_03`

> ¿Y si tan solo avanzáramos a la marcha más lenta posible? Comprendo, ¡caramba!, la necesidad de no ser un blanco inmóvil, mas un avance cauteloso reduce el peligro de encallar o embestirnos entre nosotros. Sería harto lamentable que nos hundiéramos solos antes siquiera de avistar al enemigo.
>
> *Och om vi bara gick fram i lägsta möjliga fart? Jag förstår, caramba, att vi inte får bli ett stillastående mål, men en försiktig framfart minskar risken att gå på grund eller ramma varandra. Det vore mycket beklagligt om vi sänkte oss själva innan vi ens fått syn på fienden.*

**Comandante en Jefe (generalen från López stab)** *(skriven av Gemini)* · `resa_samtal_04`

*(Niega con la cabeza con una sonrisa amarga y serena)*

> ¡Bah! Pues pruébelo usted si tanto se le antoja. Ordene a sus maquinistas que se arrastren a dos nudos y observe lo que ocurre. El primer cañonazo desde la costa fallará por cincuenta varas. El siguiente caerá un poco más cerca. Y antes de que alcance usted a murmurar la palabra "prudencia", ya habrán ajustado la puntería y reducido sus finos vapores a leña humeante. Esto no es un maldito ejercicio de salón, comandante. Olvídese de esperar su turno. Si quiere conservar sus barcos en una pieza, más le vale mantener el vapor a presión, se crucen los rumbos o no. De lo contrario, nos tocará volver nadando hasta Asunción.
>
> *Bah! Pröva det då, om ni så gärna vill. Beordra era maskinister att krypa fram i två knop och se vad som händer. Det första kanonskottet från stranden missar med femtio varas. Nästa landar lite närmare. Och innan ni hunnit mumla ordet försiktighet har de justerat siktet och gjort era fina ångare till rykande ved. Det här är ingen förbaskad salongsövning, kommendörn. Glöm att vänta på er tur. Vill ni behålla era fartyg hela gör ni bäst i att hålla ångtrycket uppe, vare sig kurserna korsas eller inte. Annars får vi simma hem till Asunción.*

## Resan nerför floden

**Utkiken** · `resa_kanon`

> ¡Cañonazo desde la orilla! ¡Nos están apuntando!
>
> *Kanonskott från stranden! De siktar på oss!*

**Utkiken** · `resa_tyst`

> Se callaron. Ya no nos alcanzan.
>
> *De har tystnat. De når oss inte längre.*

**Lotsen** · `resa_vand`

> Punto de viraje a la vista, comandante.
>
> *Vändpunkten i sikte, kommendör.*

**Matrosen** · `resa_grund`

> ¡Encallamos! ¡Estamos sobre el banco de arena!
>
> *Vi har gått på grund! Vi sitter på sandbanken!*

**Matrosen** · `resa_krock`

> ¡Nos embistieron! ¡Revisen el casco!
>
> *De törnade mot oss! Se över skrovet!*

## Sjöslaget

**Jefe de la Escuadra (kommendör Meza)** · `sjo_anfall`

> ¡Adelante, muchachos! ¡Antes de que levanten presión!
>
> *Framåt, pojkar! Innan de hinner få upp ångan!*

**Kanonjären** · `sjo_eld`

> ¡Fuego!
>
> *Eld!*

**Kanonjären** · `sjo_aentring`

> ¡Garfios! ¡Al abordaje!
>
> *Änterhakar! Äntra!*

**Matrosen** · `sjo_erovrad`

> ¡El barco es nuestro! ¡Arríen su bandera!
>
> *Skeppet är vårt! Hala deras flagga!*

**Matrosen** · `sjo_traff`

> ¡Nos han dado, comandante!
>
> *Vi är träffade, kommendör!*

**Utkiken** · `sjo_barroso`

> ¡El Amazonas viene a toda máquina! ¡Quiere embestirnos!
>
> *Amazonas kommer i full fart! Han vill ramma oss!*

**Utkiken** · `sjo_loss`

> ¡El brasileño leva anclas!
>
> *Brasilianaren lättar ankar!*

**Matrosen** · `sjo_sjunker`

> ¡Se hunde! ¡A los botes!
>
> *Hon sjunker! Till båtarna!*

**Matrosen** · `sjo_grund`

> ¡Encallamos, comandante!
>
> *Vi har gått på grund, kommendör!*

**Jefe de la Escuadra (kommendör Meza)** · `sjo_slut`

> Se acabó. Recojan a los heridos, de los dos lados.
>
> *Det är över. Ta hand om de sårade, på båda sidor.*

## Slutet: den militära segern

**Berättaren** *(utkast)* · `slut_militar`

> De hissade den vita flaggan en grå morgon. Kanonerna tystnade en efter en, som om de skämdes. Du hade gjort det som alla sa var omöjligt. Du slog tillbaka, och du slog hårdare än de någonsin hade slagit dig. Och det fungerade. Det är det svåraste att säga. Det fungerade. I byarna längs floden står husen kvar, men det är tyst i dem. Pojken längst in i klassrummet sitter nu på tronen han ville ha. Ingen mobbar honom längre. Ingen sitter bredvid honom heller. Var det här det bästa som kunde hända? Det är du som vet hur många som inte kom hem.

## Slutet: den diplomatiska segern

**Berättaren** *(utkast)* · `slut_diplomati`

> Det började med ett brev som kom för sent till Lima. Det slutade med att en hel kontinent lyssnade. Vi är små, sa du, men vi är många. Först skrattade de. Sedan slutade de skratta. Den morgonen stod den paraguayanska armén ensam på slätten mot en mycket större. Och så, över kullen: Bolivias fanor. Perus. Chiles. Ecuadors. Ingen avlossade ett skott. En brasiliansk general sänkte långsamt sin värja, som en man som plötsligt förstår att rummet är fullt. Pojken längst in i klassrummet hade inte blivit starkare. Han hade slutat vara ensam. Och de två vid fönstret satte sig ner.

## Slutet: demokratin

**Berättaren** *(utkast)* · `slut_demokrati`

> Det svåraste slaget utkämpades inte på någon flod. Det utkämpades i ett palats, med ord, mot en man som trodde att landet var han själv. Du vann inte över honom. Du vann över dem som stod runt honom. Vakten som sänkte geväret. Officeren som lade ner sin värja. Tjänaren som öppnade fönstret. Den som vågar förändra sig själv inifrån gör något modigare än den som besegrar en fiende. Han besegrar sina egna demoner. Folket röstade för fred, och kriget tog slut, inte för att någon vann det, utan för att ingen längre ville föra det. I klassrummet ställdes bänkarna i en ring.

## Slutet: som det verkligen gick

**Berättaren** *(utkast)* · `slut_historia`

> Det tog fem år. Det slutade vid Cerro Corá i norr, den första mars artonhundrasjuttio. Paraguay förlorade en stor del av sitt folk. Hur stor del grälar historikerna fortfarande om, men ingen grälar om att det var för många. Länder byggs upp igen, men det tog generationer. Pojken längst in i klassrummet blev en berättelse. Vissa berättar den som en hjältesaga, andra som en varning. Kanske är den båda. Det här var hur det faktiskt gick. Du har sett att det kunde ha gått annorlunda.

## Slaget: Estero Bellaco

**Berättaren** · `brief_bellaco` · genomgången

> De allierade har just gått över Paraná, och general Flores förtrupp ligger i läger på träskets södra kant. Vid middagstid bröt överste Díaz fram genom passen och överrumplade den. Fyra kanoner och flera vagnar med moderna vapen togs. Men Díaz förföljde för långt, Osórios brasilianare hann fram, och paraguayanerna pressades tillbaka med svåra förluster.

**Budbäraren** · `forst_bellaco_3` · tur 3

> Osórios brasilianare kommer upp söderifrån!

**Budbäraren** · `forst_bellaco_5` · tur 5

> Argentinska kolonner syns i sydost!

**Berättaren** · `efter_bellaco_lysande` · efter slaget, lysande seger

> Kanonerna, vagnarna och fanorna är över passen innan Osório hinner fram, och divisionen är nästan oskadd. Det här är slaget Díaz borde ha utkämpat.

**Berättaren** · `efter_bellaco_seger` · efter slaget, seger

> Lägret och batteriet är plundrade och divisionen är hemma. Bytet är detsamma som i verkligheten, men det kostade mindre.

**Berättaren** · `efter_bellaco_taktisk` · efter slaget, taktisk seger

> Bytet kom hem, men till ett högt pris. Ungefär så gick det på riktigt: ett djärvt överfall som kostade mer än det gav.

**Berättaren** · `efter_bellaco_nederlag` · efter slaget, nederlag

> För mycket av divisionen blev kvar söder om träsket. Bytet var inte värt det.

## Slaget: Första Tuyutí

**Berättaren** · `brief_tuyuti` · genomgången

> López kastade nästan hela armén mot det allierade lägret vid Tuyutí. Kolonnerna skulle slå till samtidigt från flera håll, men Barrios kom fram utmattad och försenad genom Sauceskogen, och signalraketen gick först strax före tolv. Anfallen maldes ner ett i taget, inte minst framför Mallets räfflade kanoner. Det blev Sydamerikas största fältslag.

**Budbäraren** · `forst_tuyuti_3` · tur 3

> Barrios kolonn bryter fram ur Sauceskogen i väster!

**Berättaren** · `efter_tuyuti_lysande` · efter slaget, lysande seger

> Den allierade armén är bruten. Det som i verkligheten blev Paraguays katastrof har blivit dess största seger, och resterna flyr mot Paraná och flottans kanoner.

**Berättaren** · `efter_tuyuti_seger` · efter slaget, seger

> Lägret är genombrutet på flera ställen och de allierade måste dra sig tillbaka för att ordna om sig. Paraguay har köpt sig månader, och armén finns kvar.

**Berättaren** · `efter_tuyuti_taktisk` · efter slaget, taktisk seger

> Två mål tagna, och armén finns kvar. Det är redan långt bättre än det som faktiskt hände, då tusentals paraguayaner blev liggande framför kanonerna.

**Berättaren** · `efter_tuyuti_nederlag` · efter slaget, nederlag

> Kolonnerna maldes ner en i taget, precis som den 24 maj 1866. Paraguays bästa armé finns inte längre.

## Slaget: Curupayty

**Berättaren** · `brief_curupayty` · genomgången

> Omkring 20 000 brasilianare och argentinare stormade general Díaz skyttegravar, sedan flottans pansarskepp hade beskjutit dem hela morgonen. Bakom vallarna stod 5 000 man och 49 kanoner. Anfallet bröt samman i leran framför graven: de allierade förlorade över 4 000 man, Paraguay 92. Det var Paraguays största seger i kriget.

**Budbäraren** · `forst_curupayty_4` · tur 4

> Andra vågen går fram ur lägret vid Curuzú!

**Berättaren** · `efter_curupayty_lysande` · efter slaget, lysande seger

> Inte en flagga förlorad. De allierade kolonnerna ligger kvar i leran framför graven, precis som den 22 september 1866.

**Berättaren** · `efter_curupayty_seger` · efter slaget, seger

> Linjen sviktade på ett ställe men höll. De allierade drar sig tillbaka mot Curuzú.

**Berättaren** · `efter_curupayty_taktisk` · efter slaget, taktisk seger

> Curupayty håller, men bara nätt och jämnt, och till ett pris som den verkliga segern aldrig kostade.

**Berättaren** · `efter_curupayty_nederlag` · efter slaget, nederlag

> Linjen är genombruten och vägen till Humaitá ligger öppen. I verkligheten höll Díaz den med 92 mans förlust.

## Slaget: Driv dem i floden

**Berättaren** · `brief_h_patria` · genomgången

> I verkligheten slutade Tuyutí i katastrof för Paraguay. Men om kolonnerna hade slagit till samtidigt och den allierade armén hade brutits? Då hade resterna trängts ihop mot Paraná vid landstigningsplatsen, med flottans kanoner som enda skydd.

**Berättaren** · `efter_h_patria_lysande` · efter slaget, lysande seger

> Den allierade armén finns inte längre på paraguayansk mark. Flottan ligger kvar på floden, men den har ingen armé att bära.

**Berättaren** · `efter_h_patria_seger` · efter slaget, seger

> Landstigningsplatsen är tagen. Det som finns kvar av armén har räddats över till Corrientes under flottans kanoner.

**Berättaren** · `efter_h_patria_taktisk` · efter slaget, taktisk seger

> Brohuvudet har krympt till en remsa under flottans kanoner. De allierade sitter kvar, men de kan inte röra sig.

**Berättaren** · `efter_h_patria_nederlag` · efter slaget, nederlag

> Brohuvudet höll. Flottans kanoner och de hastigt grävda vallarna räckte, och de allierade får tid att hämta sig.

## Slaget: Ilmarschen mot Paysandú

**Berättaren** · `brief_h_paysandu` · genomgången

> Paraguays bundsförvanter i Uruguay var Blancos, partiet som satt i Montevideo. Brasilien gick in för att hjälpa Flores Colorados, och från början av december 1864 belägrades Paysandú, som general Leandro Gómez försvarade. I verkligheten skickade López armén norrut mot Mato Grosso, och Paysandú föll den 2 januari 1865. Först i maj 1865, när kriget i Uruguay redan var förlorat, marscherade Estigarribias kolonn ner längs Uruguayfloden. Den gav upp vid Uruguaiana när all mat utom socker var slut. Här går kolonnen söderut direkt.

**Berättaren** · `efter_h_paysandu_lysande` · efter slaget, lysande seger

> Kolonnen kommer fram i tid, frisk och stridsduglig. Flores belägrare får Paraguays armé i ryggen och Leandro Gómez kan bryta ut. I verkligheten föll Paysandú den 2 januari 1865, och ingen kom.

**Berättaren** · `efter_h_paysandu_seger` · efter slaget, seger

> Kolonnen kommer fram i tid, trött men stridsduglig. Det räcker för att belägringen ska hävas, åtminstone för en tid.

**Berättaren** · `efter_h_paysandu_taktisk` · efter slaget, taktisk seger

> Kolonnen når Colón, men det är en sliten armé som står vid floden. Den kan hota belägrarna, inte slå dem.

**Berättaren** · `efter_h_paysandu_nederlag` · efter slaget, nederlag

> Kolonnen kom inte fram i tid eller i ett skick att slåss. Det var så det gick för Estigarribia ett halvår senare: sjukdomar, hunger och till sist kapitulation vid Uruguaiana.

## Slaget: Riachuelo: maskinrummet och resan

**Berättaren** · `brief_riachuelo` · genomgången

> Den brasilianska flottan ligger för ankar vid Riachuelo nedanför Corrientes, och besättningarna sover i land. López plan är att Meza ska gå nedför floden i mörkret med nio ångare och sju chatas på släp och äntra fartygen före gryningen. I verkligheten gick Yberás maskin sönder vid Nuatá-pytá, två legua från Humaitá. Timmar gick förlorade, och flottan kom fram i fullt dagsljus. Elden öppnades 9.25, överraskningen var borta och slaget förlorat.

## Ord från 1860-talet

Geminis anteckningar om uttrycken i samtalet på bryggan:

- **¡Válgame Dios!**: Milde himmel. Så uttryckte en högre officer chockad misstro utan att tappa värdigheten.
- **Cálculo de escritorio**: Skrivbordskalkyl. En elak pik på den tiden: du räknar på papper i stället för att förstå verkligheten i fält.
- **¡Caramba!**: Låter tecknat i dag, men på 1860-talet var det ett spydigt och lite opassande utrop från en marinofficer.
- **Los porteños**: Folket från Buenos Aires, och i förlängningen argentinarna.
- **Cincuenta varas**: Femtio varas. Det gamla spanska längdmåttet vara är ungefär 84 centimeter.
- **Un maldito ejercicio de salón**: En förbaskad salongsövning. Maldito var starkt ur munnen på en hög chef, och salongsövning var den värsta förolämpningen mot en militär.
