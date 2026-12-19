/* Fälttåget – marschen och lägret. Ren logik utan DOM, så att den går att provspela i Node.
   En dag: morgon (väder, kanske en händelse) → order (takt, de sjuka, furagering) → marsch →
   kväll (läger, bivack eller nattmarsch) → natt (sjukdom, vila, räder, mat) → nästa morgon.
   Lägret planeras på en liten rutkarta: förläggningar, lasarett, kök, latriner, vattenplats,
   boskapsfålla och vaktposter. M.bedom räknar ut vad placeringen betyder. */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {}, M = FT.M = {};

function klamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function rng(seed) {
  var s = seed >>> 0;
  return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
M.rng = rng;
var MANAD = ['januari', 'februari', 'mars', 'april', 'maj', 'juni', 'juli', 'augusti', 'september', 'oktober', 'november', 'december'];

// ── Landskapen längs vägen ──
M.ZON = {
  misiones: { namn: 'Röd jord och skogsbryn', fart: 0.95, mygg: 1.0, regn: 0.30, bete: 1.0, ved: 1.2, trott: 1, hot: 0.5 },
  malezal: { namn: 'Malezales, blöta gräsmarker och träsk', fart: 0.76, mygg: 1.5, regn: 0.36, bete: 0.85, ved: 0.6, trott: 5, hot: 1.5 },
  campo: { namn: 'Öppna campos längs Uruguayfloden', fart: 1.06, mygg: 0.9, regn: 0.26, bete: 1.25, ved: 0.7, trott: 0, hot: 2 },
  entrerios: { namn: 'Entre Ríos kullar och ñandubayskog', fart: 1.0, mygg: 0.85, regn: 0.25, bete: 1.15, ved: 1.1, trott: 1, hot: 1 }
};
M.TAKT = {
  vila: { namn: 'Vilodag', km: 0, trott: -8, text: 'Ingen marsch. Kläder torkas, sår läggs om.' },
  lugn: { namn: 'Lugn', km: 15, trott: 5, text: 'Långa raster, ingen marsch i middagshettan.' },
  normal: { namn: 'Normal', km: 22, trott: 12, text: 'En vanlig marschdag.' },
  forcerad: { namn: 'Forcerad', km: 30, trott: 22, text: 'Från gryning till mörker. Folk faller ifrån.' }
};
M.SAKER = {
  forl: { namn: 'Förläggning', kort: 'Tält', text: 'Tälten för en bataljonsgrupp, omkring 2 000 man. Alla måste få plats.' },
  laz: { namn: 'Lasarett', kort: 'Lasarett', max: 1, text: 'De sjuka läggs här och sköts av vårdarna. Ju längre från tälten, desto mindre smitta.' },
  kok: { namn: 'Kök', kort: 'Kök', max: 4, text: 'Grytor och slakt. Ett kök för alla sparar arbete, men hela armén trängs vid samma grytor.' },
  lat: { namn: 'Latrin', kort: 'Latrin', max: 3, text: 'Diken att gå på. Utan latriner går soldaterna där de står.' },
  vat: { namn: 'Vattenplats', kort: 'Vatten', max: 1, text: 'Där vattnet hämtas. Måste ligga vid floden eller bäcken.' },
  fal: { namn: 'Boskapsfålla', kort: 'Boskap', max: 1, text: 'Slaktboskapen. Behöver bete och vatten, och lockar till sig ryttare.' },
  vakt: { namn: 'Vaktpost', kort: 'Vakt', max: 3, text: 'Ser 2 rutor åt alla håll, 4 från en höjd.' },
  tork: { namn: 'Torkställning', kort: 'Tork', max: 2, text: 'Byggs efter din ritning. Bäst nära ett kök, där elden värmer och vinden för bort röken.' }
};
M.TERR = {
  '.': { namn: 'Öppet fält' }, 'l': { namn: 'Höjd' }, 'm': { namn: 'Skog' }, 'e': { namn: 'Träsk' },
  's': { namn: 'Strandäng, låg och blöt' }, '~': { namn: 'Vatten' }
};

// ── Teknologier från forskningsträdet (data_teknologi.js, effects.march) ──
var MULT = { dysRisk: 1, bivackDys: 1, massRisk: 1, vardKap: 1, marschDodSjuka: 1, atFaktor: 1, dodsFaktor: 1, hungerFaktor: 1, feberRisk: 1, torkFaktor: 1 };
M.tekEffekter = function (lista, katalog) {
  var T = { uppstromsHalv: false, isoleringBonus: 0, startBoskap: 0, moralNatt: 0, feberTillfrisk: 0, dysTillfrisk: 0, namn: [] }, k;
  for (k in MULT) T[k] = 1;
  (lista || []).forEach(function (id) {
    var t = katalog && katalog[id], e = t && t.effects && t.effects.march; if (!e) return;
    T.namn.push(t.name);
    for (k in e) { if (k in MULT) T[k] *= e[k]; else if (typeof e[k] === 'boolean') T[k] = T[k] || e[k]; else T[k] = (T[k] || 0) + e[k]; }
  });
  return T;
};

// ── Scenariot ──
M.SCEN = {};
M.SCEN.paysandu = {
  id: 'paysandu', nod: 'h_paysandu', namn: 'Ilmarschen mot Paysandú', datum: 'december 1864 (hypotetiskt)', plats: 'Corrientes och Entre Ríos',
  befal: 'lopez', befalNamn: 'Order från marskalk Francisco Solano López', hyp: true,
  kort: 'En kolonn på 10 000 man ska genom Corrientes träsk och Entre Ríos till Paysandú innan staden faller. Logistik, läger och sjukdomar.',
  hist: 'Paraguays bundsförvanter i Uruguay var Blancos, partiet som satt i Montevideo. Brasilien gick in för att hjälpa Flores Colorados, och från början av december 1864 belägrades Paysandú, som general Leandro Gómez försvarade. I verkligheten skickade López armén norrut mot Mato Grosso, och Paysandú föll den 2 januari 1865. Först i maj 1865, när kriget i Uruguay redan var förlorat, marscherade Estigarribias kolonn ner längs Uruguayfloden. Den gav upp vid Uruguaiana när all mat utom socker var slut. Här går kolonnen söderut direkt.',
  uppdrag: 'För kolonnen 620 km från Posadas till Colón vid Uruguayfloden, mittemot Paysandú, innan staden faller efter 37 dagar, den 2 januari 1865. Det som räknas är inte hur många som kommer fram, utan hur många som kan slåss när de kommer fram: friska, utvilade och vid gott mod.',
  tips: 'Varje kväll väljer du mellan läger, bivack och nattmarsch. I lägret avgör placeringen mer än du tror: var vattnet hämtas, var latrinerna grävs, hur tätt tälten står och var de sjuka ligger. Ingen talar om varför förrän nästa morgon.',
  frist: 37, start: [1864, 10, 27],
  man: { friska: 9300, feber: 220, massling: 320, dys: 160 }, immun: 0.3, vardare: 40, boskap: 1800, yerba: 24, silver: 3, moral: 72, trott: 8, hot: 8,
  rutt: [
    { km: 0, namn: 'Posadas', zon: 'misiones' },
    { km: 62, namn: 'Arroyo Chimiray', flod: true },
    { km: 140, namn: 'Santo Tomé', zon: 'malezal' },
    { km: 190, namn: 'Río Aguapey', flod: true },
    { km: 285, namn: 'Río Miriñay', flod: true },
    { km: 300, namn: 'Paso de los Libres', zon: 'campo' },
    { km: 390, namn: 'Monte Caseros' },
    { km: 415, namn: 'Arroyo Mocoretá', flod: true, zon: 'entrerios', urquiza: true },
    { km: 520, namn: 'Concordia' },
    { km: 620, namn: 'Colón', mal: true }],
  grans: { lysande: 6800, seger: 5400, taktisk: 3800 },
  efter: {
    lysande: 'Kolonnen kommer fram i tid, frisk och stridsduglig. Flores belägrare får Paraguays armé i ryggen och Leandro Gómez kan bryta ut. I verkligheten föll Paysandú den 2 januari 1865, och ingen kom.',
    seger: 'Kolonnen kommer fram i tid, trött men stridsduglig. Det räcker för att belägringen ska hävas, åtminstone för en tid.',
    taktisk: 'Kolonnen når Colón, men det är en sliten armé som står vid floden. Den kan hota belägrarna, inte slå dem.',
    nederlag: 'Kolonnen kom inte fram i tid eller i ett skick att slåss. Det var så det gick för Estigarribia ett halvår senare: sjukdomar, hunger och till sist kapitulation vid Uruguaiana.' }
};

// ── Hjälpfunktioner ──
M.sjuka = function (S) { return S.feber + S.massling + S.dys; };
M.totalt = function (S) { return S.friska + M.sjuka(S); };
M.zonKey = function (S) { var z = 'misiones'; S.sc.rutt.forEach(function (w) { if (w.zon && w.km <= S.km) z = w.zon; }); return z; };
M.zon = function (S) { return M.ZON[M.zonKey(S)]; };
M.malKm = function (S) { return S.sc.rutt[S.sc.rutt.length - 1].km; };
M.datum = function (S, dag) { var d = new Date(Date.UTC(S.sc.start[0], S.sc.start[1], S.sc.start[2] + (dag == null ? S.dag : dag) - 1)); return d.getUTCDate() + ' ' + MANAD[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
M.nastaHinder = function (S) {   // nästa flod som inte är korsad, eller målet
  var r = S.sc.rutt;
  for (var i = 0; i < r.length; i++) if ((r[i].flod && !S.korsat[r[i].namn] && r[i].km >= S.km) || r[i].mal) return r[i];
  return r[r.length - 1];
};
M.nastaOrt = function (S) { var r = S.sc.rutt; for (var i = 0; i < r.length; i++) if (r[i].km > S.km + 0.5) return r[i]; return r[r.length - 1]; };
M.blockKrav = function (S) { return klamp(Math.ceil(S.friska / 2000), 1, 5); };
M.stridsvarde = function (S) { return Math.round(S.friska * (1 - S.trott / 200) * (0.55 + S.moral / 220)); };
M.lamnaKrav = function (S) { return Math.max(1, Math.ceil(M.sjuka(S) / 90)); };
function dodaSjuka(S, n) {
  var sj = M.sjuka(S); if (!sj || n <= 0) return 0; n = Math.min(n, sj);
  var f = Math.round(n * S.feber / sj), m = Math.round(n * S.massling / sj), d = n - f - m;
  if (d > S.dys) { d = S.dys; } f = Math.min(f, S.feber); m = Math.min(m, S.massling);
  S.feber -= f; S.massling -= m; S.dys -= d; S.doda += f + m + d; return f + m + d;
}
function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

M.nytt = function (id, seed, niva, tek) {
  var sc = M.SCEN[id], m = sc.man; niva = niva == null ? 1 : niva; tek = tek || M.tekEffekter([]);
  seed = seed == null ? (Date.now() & 0xffffff) : seed;
  return { sc: sc, id: id, seed: seed, niva: niva, frist: sc.frist + (niva === 0 ? 3 : niva === 2 ? -2 : 0), dag: 1, km: 0, fas: 'morgon', friska: m.friska, feber: m.feber, massling: m.massling, dys: m.dys,
    immuna: Math.round(m.friska * sc.immun), vardare: sc.vardare, boskap: sc.boskap + (tek.startBoskap || 0), yerba: sc.yerba, T: tek, torkQ: 0, torkTid: 0, blot: false, silver: sc.silver,
    moral: sc.moral, trott: sc.trott, hot: sc.hot, regn: false, flodNiva: 0, korsat: {}, vidFlod: null, framme: false, dagFramme: 0,
    lamnade: 0, doda: 0, desert: 0, hunger: false, flaggor: {}, idag: {}, handelse: null, dagFaktor: 1, vilade: false, over: null,
    start: m.friska + m.feber + m.massling + m.dys, rnd: rng(seed), sett: {}, layout: null, senaste: null, historik: [] };
};

// ═════════ Morgon och händelser ═════════
M.morgon = function (S) {
  var z = M.zon(S), r = S.rnd;
  var igar = S.regn;
  S.regn = r() < z.regn + (igar ? 0.15 : 0);
  if (S.regn) S.flodNiva = Math.min(3, S.flodNiva + (r() < 0.65 ? 1 : 0));
  else if (r() < 0.5) S.flodNiva = Math.max(0, S.flodNiva - 1);
  S.dagFaktor = 1; S.idag = {}; S.handelse = null; S.blot = false;
  if (S.vidFlod) S.handelse = flodHandelse(S);
  else {
    var mojliga = M.HAND.filter(function (h) { return !(S.sett[h.id] && (h.engang || S.dag - S.sett[h.id] < (h.paus || 4))) && h.villkor(S); });
    var tvingad = mojliga.filter(function (h) { return h.tvingad; })[0];
    if (tvingad) S.handelse = tvingad;
    else if (mojliga.length && r() < 0.5) {
      var sum = 0; mojliga.forEach(function (h) { sum += h.vikt || 1; });
      var x = r() * sum; for (var i = 0; i < mojliga.length; i++) { x -= mojliga[i].vikt || 1; if (x <= 0) { S.handelse = mojliga[i]; break; } }
    }
    if (S.handelse) S.sett[S.handelse.id] = S.dag;
  }
  S.fas = S.handelse ? 'handelse' : 'order';
};
M.handelseText = function (S) { var h = S.handelse; return typeof h.text === 'function' ? h.text(S) : h.text; };
M.valj = function (S, i) {
  var h = S.handelse, v = h.val[i]; if (!v || (v.kan && !v.kan(S))) return null;
  var rad = v.gor(S) || [];
  S.handelse = null; S.fas = S.idag.ingenMarsch ? 'kvall' : 'order';
  return rad;
};

function flodHandelse(S) {
  var f = S.vidFlod, niva = S.flodNiva, hogt = niva >= 2;
  return { id: 'flod', titel: f.namn + (hogt ? ' har svämmat över' : ''),
    text: hogt ? 'Regnet har fått floden att stiga. Vattnet går brett och brunt, och vadstället syns inte. Kolonnen måste över, med kärror, kanoner, sjuka och 1 500 djur.'
      : 'Floden går lugnt. Vid vadstället når vattnet soldaterna till bröstet. Kolonnen måste över, med kärror, kanoner, sjuka och boskap.',
    val: hogt ? [
      { text: 'Vänta en dag på att vattnet sjunker', info: 'Ingen marsch i dag, men folket vilar.', gor: function (S2) { S2.idag.ingenMarsch = true; S2.vilade = true; S2.flodNiva = Math.max(0, S2.flodNiva - 1); return [['', 'Kolonnen väntar vid ' + f.namn + '. Vattnet sjunker långsamt.']]; } },
      { text: 'Bygg pelotas av oxhudar', info: 'Båtar av färska hudar. Tar dagen, kostar boskap, men ingen drunknar.', gor: function (S2) { var b = 50 + Math.round(S2.rnd() * 30); S2.boskap = Math.max(0, S2.boskap - b); S2.trott = klamp(S2.trott + 8, 0, 100); kors(S2); S2.idag.ingenMarsch = true; return [['+', 'Pelotas byggs av ' + b + ' slaktade oxars hudar. Kolonnen kommer över ' + f.namn + ' utan förluster, men dagen är slut.']]; } },
      { text: 'Simma över med hästar och boskap', info: 'Går fort. Folk och djur drunknar i strömmen.', gor: function (S2) { S2.idag.vadade = true; var d = Math.round((25 + S2.rnd() * 45) * S2.flodNiva), b = Math.round(S2.boskap * (0.06 + 0.03 * S2.flodNiva)); S2.friska -= d; S2.doda += d; S2.boskap -= b; S2.trott = klamp(S2.trott + 10, 0, 100); S2.moral = klamp(S2.moral - 4, 0, 100); kors(S2); S2.dagFaktor = 0.5; return [['-', 'Kolonnen kastar sig i ' + f.namn + '. ' + d + ' man och ' + b + ' djur drunknar. Resten är över före middag.']]; } }
    ] : [
      { text: 'Vada över vid passet', info: 'Halva dagen går åt. Alla blir blöta.', gor: function (S2) { S2.idag.vadade = true; S2.trott = klamp(S2.trott + 4, 0, 100); kors(S2); S2.dagFaktor = 0.5; return [['', 'Kolonnen vadar över ' + f.namn + '. Halva dagen går åt.']]; } },
      { text: 'Bygg pelotas och sätt över i lugn och ro', info: 'Tar hela dagen, men kärrorna och de sjuka hålls torra.', gor: function (S2) { var b = 40 + Math.round(S2.rnd() * 20); S2.boskap = Math.max(0, S2.boskap - b); kors(S2); S2.idag.ingenMarsch = true; S2.vilade = true; return [['+', 'Kolonnen sätter över ' + f.namn + ' på hudbåtar. Allt kommer torrt över, och folket får en lugn dag.']]; } }
    ] };
}
function kors(S) { S.korsat[S.vidFlod.namn] = true; S.vidFlod = null; }

// Händelser. villkor(S) avgör om den kan dyka upp, vikt hur ofta.
M.HAND = [
  { id: 'massling', vikt: 3, paus: 6, villkor: function (S) { return S.massling > M.totalt(S) * 0.045; }, titel: 'Mässlingen sprider sig',
    text: function (S) { return 'Fältskären rapporterar ' + S.massling + ' fall av mässling. Rekryterna från landsbygden har aldrig haft den, och den går från tält till tält. De sjuka marscherar med feber och utslag, och de som dör är oftast de som blir blöta och utmattade.'; },
    val: [
      { text: 'Inrätta ett karantänläger här', info: 'De mässlingssjuka lämnas kvar med vårdare. Smittan försvinner ur kolonnen.', gor: function (S) { var n = S.massling, v = Math.min(S.vardare - 2, Math.max(1, Math.ceil(n / 90))); S.vardare -= v; S.lamnade += n; S.massling = 0; S.moral = klamp(S.moral - 4, 0, 100); return [['+', n + ' mässlingssjuka stannar i ett karantänläger med ' + v + ' vårdare. Kolonnen går vidare utan smittan.']]; } },
      { text: 'Låt de sjuka gå sist, skilda från de andra', info: 'Mindre smitta i natt, men kolonnen går långsammare i dag.', gor: function (S) { S.idag.isolera = true; S.dagFaktor *= 0.9; return [['', 'De sjuka går sist i en egen kolonn, med egna kärror och egna eldar.']]; } },
      { text: 'Fortsätt som vanligt', info: 'Ingen tid förloras.', gor: function () { return [['', 'Kolonnen marscherar som vanligt. Mässlingen följer med.']]; } }] },
  { id: 'caceres', vikt: 3, paus: 5, villkor: function (S) { return S.hot > 22 && M.zonKey(S) !== 'entrerios'; }, titel: 'Ryttare skuggar kolonnen',
    text: 'Correntino-milis under Nicanor Cáceres rider längs kolonnens flank. De anfaller inte i dagsljus, men de räknar tält och boskap. I natt kommer de tillbaka.',
    val: [
      { text: 'Skicka rytteriet efter dem', info: 'Kan skingra dem för en tid. Kan också sluta i ett bakhåll.', gor: function (S) { S.trott = klamp(S.trott + 3, 0, 100); if (S.rnd() < 0.6) { S.hot = klamp(S.hot - 22, 0, 100); return [['+', 'Rytteriet jagar Correntinos långt ut på campon. De kommer inte tillbaka på några dagar.']]; } var d = 30 + Math.round(S.rnd() * 50); S.friska -= d; S.doda += d; S.hot = klamp(S.hot - 6, 0, 100); S.moral = klamp(S.moral - 3, 0, 100); return [['-', 'Rytteriet förföljer för långt och rider rakt in i ett bakhåll vid ett vad. ' + d + ' man kommer inte tillbaka.']]; } },
      { text: 'Dubbla vakterna i natt', info: 'Säkrare natt, sämre sömn.', gor: function (S) { S.idag.dubbelvakt = true; return [['', 'Dubbla vakter beordras för natten.']]; } },
      { text: 'Ignorera dem', info: 'Ingen kostnad nu.', gor: function () { return [['', 'Kolonnen bryr sig inte om ryttarna.']]; } }] },
  { id: 'estanciero', vikt: 2, paus: 5, villkor: function (S) { var z = M.zonKey(S); return z === 'campo' || z === 'misiones' || (z === 'entrerios' && S.flaggor.urquiza === 'lofte'); }, titel: 'En estanciero vid vägen',
    text: 'En godsägare rider fram med sina peones. Han har 600 djur på bete och vill inte ha bråk. Han säger att han gärna säljer, men att han har vänner bland Correntino-milisen.',
    val: [
      { text: 'Köp 300 djur med silver', info: 'Kostar en kista silver.', kan: function (S) { return S.silver > 0; }, gor: function (S) { S.silver--; S.boskap += 300; S.hot = klamp(S.hot - 4, 0, 100); return [['+', 'Affären görs upp med handslag. 300 djur och en bättre stämning i trakten.']]; } },
      { text: 'Rekvirera hela hjorden', info: 'Gratis och mycket kött, men hela trakten vänder sig mot er.', gor: function (S) { S.boskap += 600; S.hot = klamp(S.hot + 20, 0, 100); if (S.flaggor.urquiza === 'lofte' && M.zonKey(S) === 'entrerios') { S.flaggor.urquiza = 'brutet'; S.hot = klamp(S.hot + 20, 0, 100); return [['-', 'Hjorden tas. Urquizas folk ser det, och löftet till Entre Ríos är brutet.']]; } return [['', 'Hjorden drivs in i kolonnen. Godsägaren rider därifrån utan ett ord.']]; } },
      { text: 'Avböj', info: '', gor: function () { return [['', 'Godsägaren rider vidare.']]; } }] },
  { id: 'hetta', vikt: 2, paus: 4, villkor: function (S) { return !S.regn && S.dag > 6; }, titel: 'Värmebölja',
    text: 'Solen står rakt över kolonnen redan vid tiotiden. Det är över 35 grader i skuggan, och någon skugga finns inte på campon. Vattnet i fältflaskorna är varmt.',
    val: [
      { text: 'Marschera i gryning och skymning, vila mitt på dagen', info: 'Kortare dagsmarsch, men ingen ytterligare trötthet.', gor: function (S) { S.dagFaktor *= 0.8; return [['', 'Kolonnen ligger i skuggan av kärrorna från elva till fyra.']]; } },
      { text: 'Marschera som vanligt', info: 'Full dagsmarsch. Solsting och utmattning.', gor: function (S) { S.idag.hetta = true; return [['', 'Kolonnen går vidare i hettan.']]; } }] },
  { id: 'desertorer', vikt: 3, paus: 6, villkor: function (S) { return S.moral < 50; }, titel: 'Desertörer',
    text: 'I gryningen saknas ett trettiotal man vid uppropet. Några har setts gå norrut mot Paraguay. Fler pratar om att följa efter.',
    val: [
      { text: 'Hårda straff för den som fångas', info: 'Färre deserterar de närmaste dagarna. Stämningen sjunker.', gor: function (S) { S.flaggor.harda = S.dag + 6; S.moral = klamp(S.moral - 4, 0, 100); return [['', 'Tre infångade desertörer straffas inför bataljonerna.']]; } },
      { text: 'Extra ransoner och mate åt alla', info: 'Kostar boskap och yerba, höjer stämningen.', gor: function (S) { S.boskap = Math.max(0, S.boskap - 60); S.yerba = Math.max(0, S.yerba - 2); S.moral = klamp(S.moral + 10, 0, 100); return [['+', 'Dubbel köttranson och mate till alla. Sången hörs igen vid lägereldarna.']]; } },
      { text: 'Låt dem gå', info: 'Ingen kostnad. Fler kan följa.', gor: function (S) { var d = 20 + Math.round(S.rnd() * 40); S.friska -= d; S.desert += d; return [['-', 'Ingen förföljs. ' + d + ' man till försvinner under dagen.']]; } }] },
  { id: 'karror', vikt: 3, paus: 5, villkor: function (S) { return M.zonKey(S) === 'malezal' && (S.regn || S.flodNiva > 0); }, titel: 'Kärrorna har kört fast',
    text: 'Oxkärrorna har sjunkit till navet i leran. På dem ligger ammunitionen, yerban, fältskärens kistor och de sjuka som inte kan gå.',
    val: [
      { text: 'Dra loss dem, hur lång tid det än tar', info: 'Kolonnen kommer kort i dag.', gor: function (S) { S.dagFaktor *= 0.55; S.trott = klamp(S.trott + 3, 0, 100); return [['', 'Hela förmiddagen går åt till att dra kärrorna ur leran.']]; } },
      { text: 'Lämna de tyngsta kärrorna', info: 'Kolonnen kommer fram, men yerba och sjukvårdsförråd blir kvar.', gor: function (S) { S.yerba = Math.max(0, S.yerba - 5); S.vardare = Math.max(4, S.vardare - 4); return [['-', 'Tre kärror med yerba och fältskärens förråd lämnas i leran.']]; } }] },
  { id: 'yerbabat', vikt: 2, paus: 8, villkor: function (S) { return S.yerba <= 8 && M.zonKey(S) !== 'malezal'; }, titel: 'En kanot från floden',
    text: 'En kanot från Paraguays flodpatrull lägger till vid stranden. Det kommer en last med yerba och salt längre ner i kväll, om kolonnen väntar vid floden.',
    val: [
      { text: 'Vänta på lasten', info: 'Halv dagsmarsch.', gor: function (S) { S.dagFaktor *= 0.5; S.yerba += 14; S.moral = klamp(S.moral + 4, 0, 100); return [['+', 'Lasten kommer fram i skymningen: yerba och salt för två veckor.']]; } },
      { text: 'Gå vidare', info: '', gor: function () { return [['', 'Kolonnen väntar inte.']]; } }] },
  { id: 'urquiza', tvingad: true, engang: true, villkor: function (S) { return M.zonKey(S) === 'entrerios'; }, titel: 'Urquizas sändebud',
    text: 'En officer från general Justo José de Urquiza, Entre Ríos mäktigaste man, rider in i lägret. Urquiza har inget till övers för Mitre i Buenos Aires, och han har sympatier för Blancos. Men det är hans provins, hans boskap och hans gauchos.',
    val: [
      { text: 'Lova att inte röra en enda ko i Entre Ríos', info: 'Ingen milis i provinsen. Ingen furagering heller, och bryter ni löftet blir det värre än någonsin.', gor: function (S) { S.flaggor.urquiza = 'lofte'; S.hot = klamp(S.hot - 30, 0, 100); return [['+', 'Sändebudet rider tillbaka med kolonnens löfte. Entre Ríos milis håller sig borta.']]; } },
      { text: 'Svara att armén tar vad den behöver', info: 'Fritt fram att furagera. Provinsen vänder sig mot er.', gor: function (S) { S.flaggor.urquiza = 'nej'; S.hot = klamp(S.hot + 25, 0, 100); return [['-', 'Sändebudet rider därifrån. Samma kväll syns ryttare på kullarna.']]; } }] },
  { id: 'bud1', engang: true, tvingad: true, villkor: function (S) { return S.dag >= 12; }, titel: 'Bud från Paysandú',
    text: function (S) { return 'En budbärare har tagit sig genom de brasilianska linjerna. General Leandro Gómez håller ut, men den brasilianska flottan beskjuter staden från floden och Flores ryttare har stängt landvägarna. Paysandú klarar sig enligt budet till omkring ' + M.datum(S, S.frist) + '.'; },
    val: [{ text: 'Vidare', info: '', gor: function () { return []; } }] },
  { id: 'bud2', engang: true, tvingad: true, villkor: function (S) { return S.dag >= 25; }, titel: 'Nytt bud från Paysandú',
    text: function (S) { var kvar = S.frist - S.dag; return 'Staden brinner på flera ställen. Gómez har låtit hälsa att han inte ger upp, men ammunitionen tar slut. Det är ' + kvar + ' dagar kvar, och ' + Math.round(M.malKm(S) - S.km) + ' km till Colón.'; },
    val: [{ text: 'Vidare', info: '', gor: function () { return []; } }] }
];

// ═════════ Marschen ═════════
M.forhands = function (S, o) {
  var z = M.zon(S), t = M.TAKT[o.takt], sj = o.lamna ? 0 : M.sjuka(S) / Math.max(1, M.totalt(S));
  if (S.idag.ingenMarsch) return { km: 0, trott: 0, stopp: null };
  var km = t.km * z.fart * (S.regn ? 0.8 : 1) * (1 - 0.6 * sj) * (S.trott > 70 ? 0.85 : 1) * S.dagFaktor;
  var h = M.nastaHinder(S), stopp = null;
  if (S.km + km >= h.km) { km = Math.max(0, h.km - S.km); stopp = h; }
  var tr = t.trott;
  if (o.takt !== 'vila') tr += z.trott + (S.regn ? 4 : 0) + (S.hunger ? 5 : 0) + sj * 40 + (S.idag.hetta ? 9 : 0) + (o.furage ? 2 : 0);
  return { km: Math.round(km), trott: Math.round(tr), stopp: stopp };
};
M.marschera = function (S, o) {
  var rad = [], z = M.zon(S), r = S.rnd, f = M.forhands(S, o), n;
  if (o.lamna && M.sjuka(S) > 0) {
    n = M.sjuka(S); var v = Math.min(Math.max(0, S.vardare - 4), M.lamnaKrav(S));
    S.vardare -= v; S.lamnade += n; S.feber = S.massling = S.dys = 0; S.moral = klamp(S.moral - 5, 0, 100);
    rad.push(['', n + ' sjuka lämnas i ett provisoriskt lasarett med ' + v + ' vårdare. De är borta för det här fälttåget.']);
  }
  if (!S.idag.ingenMarsch) {
    S.km += f.km; S.trott = klamp(S.trott + f.trott, 0, 100);
    if (o.takt === 'vila') { S.vilade = true; rad.push(['+', 'Kolonnen vilar. Kläder torkas, sår läggs om, hovar och fötter ses över.']); }
    else rad.push(['', 'Kolonnen marscherade ' + f.km + ' km' + (S.regn ? ' i regnet' : '') + '.']);
    if (o.takt !== 'vila' && !o.lamna) {
      var d = dodaSjuka(S, Math.round((S.massling * 0.007 + S.dys * 0.007 + S.feber * 0.002) * (o.takt === 'forcerad' ? 1.7 : 1) * S.T.marschDodSjuka));
      if (d) rad.push(['-', d + ' av de sjuka på kärrorna dog under marschen.']);
    }
    if (o.takt === 'forcerad' || S.trott > 65) {
      var e = Math.round(S.friska * Math.max(0, S.trott - 50) / 3500 * (o.takt === 'forcerad' ? 1.5 : 1));
      if (e > 0) { S.friska -= e; S.desert += e; rad.push(['-', e + ' man föll ifrån längs vägen och kom aldrig ikapp.']); }
    }
    if (S.idag.hetta && o.takt !== 'vila') { var h = 10 + Math.round(r() * 30); S.friska -= h; S.doda += h; rad.push(['-', h + ' man dog av solsting.']); }
  }
  if (o.furage) {
    if (S.flaggor.urquiza === 'lofte' && M.zonKey(S) === 'entrerios') {
      S.flaggor.urquiza = 'brutet'; S.hot = klamp(S.hot + 45, 0, 100);
      rad.push(['-', 'Rytteriet driver in Urquizas boskap. Löftet är brutet, och hela Entre Ríos vet det före kvällen.']);
    }
    var b = Math.round((60 + r() * 110) * z.bete); S.boskap += b; S.hot = klamp(S.hot + 7, 0, 100); S.trott = klamp(S.trott + 2, 0, 100);
    rad.push(['+', 'Rytteriet kom tillbaka med ' + b + ' djur. Bönderna i trakten glömmer inte vem som tog dem.']);
  }
  if (f.stopp && S.km >= f.stopp.km - 0.01) {
    if (f.stopp.mal) { S.framme = true; S.dagFramme = S.dag; rad.push(['+', 'Kolonnen når ' + f.stopp.namn + '. På andra sidan floden syns röken från Paysandú.']); }
    else if (f.stopp.flod) { S.vidFlod = f.stopp; rad.push(['', 'Kolonnen står vid ' + f.stopp.namn + '. I morgon måste den över.']); }
  }
  S.blot = S.regn || (M.zonKey(S) === 'malezal' && o.takt !== 'vila') || !!S.idag.vadade;
  S.hot = klamp(S.hot + 1.2 + z.hot, 0, 100);
  S.fas = 'kvall';
  return rad;
};

// ═════════ Lägerkartan ═════════
M.karta = function (S) {
  var key = Math.round(S.km);
  if (S._karta && S._karta.key === key) return S._karta;
  var zk = M.zonKey(S), r = rng(S.seed * 31 + key * 7919 + 17), W = 12, H = 8, t = [], i, x, y, k;
  for (i = 0; i < W * H; i++) t.push('.');
  function get(a, b) { return (a < 0 || b < 0 || a >= W || b >= H) ? null : t[b * W + a]; }
  function set(a, b, c) { if (a >= 0 && b >= 0 && a < W && b < H) t[b * W + a] = c; }
  function narVatten(a, b, d) { for (var yy = b - d; yy <= b + d; yy++) for (var xx = a - d; xx <= a + d; xx++) if (get(xx, yy) === '~') return true; return false; }
  var horis = zk === 'misiones' || (zk === 'malezal' && r() < 0.35), flode, ph = r() * 6;
  if (horis) { var y0 = 2 + Math.floor(r() * 4); for (x = 0; x < W; x++) set(x, Math.round(y0 + Math.sin(x * 0.55 + ph) * 1.1), '~'); flode = [1, 0]; }
  else { for (y = 0; y < H; y++) { var xx0 = W - 2 + Math.round(Math.sin(y * 0.5 + ph) * 0.7); for (x = xx0; x < W; x++) set(x, y, '~'); } flode = [0, 1]; }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (get(x, y) === '.' && narVatten(x, y, 1)) set(x, y, 's');
  function klump(c, n, ok) {
    for (var f = 0; f < 40; f++) {
      var sx = Math.floor(r() * W), sy = Math.floor(r() * H); if (!ok(sx, sy)) continue;
      var lista = [[sx, sy]]; set(sx, sy, c);
      for (var g = 1; g < n; g++) { var p = lista[Math.floor(r() * lista.length)], nx = p[0] + Math.floor(r() * 3) - 1, ny = p[1] + Math.floor(r() * 3) - 1; if (ok(nx, ny)) { set(nx, ny, c); lista.push([nx, ny]); } }
      return;
    }
  }
  var nE = { misiones: 1, malezal: 4, campo: 1, entrerios: 1 }[zk] + (r() < 0.5 ? 1 : 0);
  for (k = 0; k < nE; k++) klump('e', 2 + Math.floor(r() * 3), function (a, b) { var c = get(a, b); return (c === '.' || c === 's') && narVatten(a, b, 3); });
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (get(x, y) === 's' && r() < 0.28) set(x, y, 'm');
  var nM = { misiones: 3, malezal: 1, campo: 1, entrerios: 3 }[zk];
  for (k = 0; k < nM; k++) klump('m', 2 + Math.floor(r() * 4), function (a, b) { return get(a, b) === '.'; });
  var nL = zk === 'malezal' ? 1 : 2;
  for (k = 0; k < nL; k++) klump('l', 3 + Math.floor(r() * 3), function (a, b) { return get(a, b) === '.' && !narVatten(a, b, 2); });
  var vindar = [[-1, 1, 'nordost'], [0, 1, 'norr'], [-1, 0, 'öster'], [1, 1, 'nordväst']], v = vindar[Math.floor(r() * (zk === 'campo' ? 3 : 4))];
  S._karta = { key: key, W: W, H: H, t: t, flode: flode, vind: [v[0], v[1]], vindNamn: v[2] };
  return S._karta;
};

// ═════════ Bedömning av ett läger ═════════
// L = [{typ, x, y}]. Returnerar risker (lägre är bättre) och kvaliteter (högre är bättre) samt förklaringar.
M.bedom = function (S, K, L) {
  var W = K.W, z = M.zon(S), rad = [], i, j;
  function T(x, y) { return (x < 0 || y < 0 || x >= W || y >= K.H) ? null : K.t[y * W + x]; }
  function d(a, b) { return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)); }
  function narTerr(p, c, n) { for (var yy = p.y - n; yy <= p.y + n; yy++) for (var xx = p.x - n; xx <= p.x + n; xx++) if (T(xx, yy) === c) return true; return false; }
  function avstTerr(p, c) { for (var n = 0; n < 12; n++) if (narTerr(p, c, n)) return n; return 12; }
  function av(typ) { return L.filter(function (s) { return s.typ === typ; }); }
  function min(lista, p) { var m = 99; lista.forEach(function (q) { m = Math.min(m, d(p, q)); }); return m; }
  var forl = av('forl'), kok = av('kok'), lat = av('lat'), vat = av('vat')[0], laz = av('laz')[0], fal = av('fal')[0], vakt = av('vakt');
  function bra(t) { rad.push(['+', t]); } function dalig(t) { rad.push(['-', t]); }
  var nForl = Math.max(1, forl.length);

  // 1. Feber: mygg vid träsk, vatten, skog. Höjder är bäst.
  var fb = 0, vidTrask = 0, paHojd = 0, iSkog = 0, paStrand = 0;
  forl.forEach(function (p) {
    var x = 0, c = T(p.x, p.y);
    if (narTerr(p, 'e', 1)) { x += 0.45; vidTrask++; }
    if (narTerr(p, '~', 1)) x += 0.22;
    if (c === 's') { x += 0.12; paStrand++; }
    if (c === 'm' || narTerr(p, 'm', 0)) { x += 0.18; iSkog++; }
    if (c === 'l') { x -= 0.35; paHojd++; }
    fb += Math.max(-0.2, x);
  });
  var feber = Math.max(0.25, (0.45 + fb / nForl) * z.mygg * (S.regn ? 1.25 : 1));
  if (vidTrask) dalig(vidTrask + ' av förläggningarna låg vid träsket. Myggen kom i skymningen, och med dem febern.');
  if (paHojd >= nForl / 2) bra('Tälten på höjden: vinden höll myggen borta.');
  else if (!vidTrask && !paStrand) bra('Tälten låg torrt, en bit från vattnet och träsket.');

  // 2. Mässling: trängsel, gemensamma grytor och isolering av de sjuka.
  var gr = 0; forl.forEach(function (p) { forl.forEach(function (q) { if (p !== q && d(p, q) <= 1) gr++; }); });
  var trang = gr / nForl, matTrang = Math.max(0, forl.length / Math.max(1, kok.length) - 1) / 4, iso = 0;
  if (laz) { var dl = min(forl, laz); iso = dl >= 4 ? 0.85 : dl === 3 ? 0.7 : dl === 2 ? 0.45 : 0.15; iso = Math.min(0.95, iso + S.T.isoleringBonus); }
  var mass = (0.45 + trang * 0.28 + matTrang * 0.9 + (kok.length ? 0 : 0.4)) * (1 - iso * 0.6) * (S.idag.isolera ? 0.7 : 1);
  if (trang >= 2.5) dalig('Tälten stod tätt i ett enda block. Mässlingen gick från tält till tält.');
  else if (trang <= 1) bra('Bataljonerna låg utspridda. Smittan hade svårt att ta sig mellan dem.');
  if (!kok.length) dalig('Inga kök: var och en grillade sitt kött där han stod, och ingen kokade vattnet.');
  else if (matTrang >= 0.75) dalig('Hela armén köade vid samma grytor, sjuka och friska om vartannat.');
  else if (kok.length >= Math.ceil(forl.length / 2)) bra('Bataljonerna lagade sin mat vid egna kök.');
  if (!laz) dalig('Inget lasarett: de sjuka låg bland de friska.');
  else if (iso >= 0.7) bra('Lasarettet låg avskilt från tälten.');
  else if (iso <= 0.15) dalig('Lasarettet låg vägg i vägg med förläggningen. Det skyddade ingen.');

  // 3. Dysenteri: latriner, vattnet, veden.
  var dys = 0.45;
  if (!lat.length) { dys += 1.0; dalig('Inga latriner: soldaterna gick där de stod, och regnet spred det överallt.'); }
  else {
    if (lat.some(function (p) { return min(forl, p) <= 0 || min(forl, p) === 1; })) { dys += 0.25; dalig('En latrin låg tätt intill tälten.'); }
    if (kok.length && lat.some(function (p) { return min(kok, p) <= 2; })) { dys += 0.55; dalig('Latrinen låg nära köket. Flugorna flög mellan dem.'); }
    if (S.regn && lat.some(function (p) { return narTerr(p, '~', 1); })) { dys += 0.3; dalig('Regnet sköljde ut latrinen vid stranden i vattnet.'); }
  }
  var vatOk = false;
  if (!vat) { dys += 0.5; dalig('Ingen vattenplats: man drack ur närmaste pöl.'); }
  else {
    var vidFlod = narTerr(vat, '~', 1);
    if (!vidFlod) { dys += 0.6; dalig('Vattenplatsen låg inte vid strömmande vatten.'); }
    var upp = function (p, nara) {   // ligger p uppströms vattenplatsen, så att det rinner dit?
      if (!narTerr(p, '~', 2)) return false;
      var dx = vat.x - p.x, dy = vat.y - p.y, proj = dx * K.flode[0] + dy * K.flode[1];
      return (proj > 0 && d(p, vat) <= 7) || d(p, vat) <= nara;
    };
    var latUpp = lat.filter(function (p) { return upp(p, 2); }).length, falUpp = fal && upp(fal, 1);
    if (latUpp) { dys += S.T.uppstromsHalv ? 0.45 : 0.9; dalig('Latrinen låg uppströms vattenplatsen. Allt rann rakt ner till vattnet man drack.'); }
    if (falUpp) { dys += 0.35; dalig('Boskapen trampade i vattnet uppströms vattenplatsen.'); }
    if (vidFlod && !latUpp && !falUpp) { vatOk = true; bra('Vattnet hämtades uppströms allt annat.'); }
    if (narTerr(vat, 'e', 1)) { dys += 0.15; dalig('Vattenplatsen låg intill träsket.'); }
  }
  var vedNara = kok.filter(function (p) { return narTerr(p, 'm', 2); }).length;
  if (kok.length && vedNara === kok.length) { dys -= 0.15 * z.ved; bra('Skogen låg nära köken. Det fanns ved att koka vattnet.'); }
  else if (kok.length && !vedNara) { dys += 0.2; dalig('Långt till skogen: veden räckte inte för att koka vattnet.'); }
  dys = Math.max(0.2, dys);

  // 4. Vila: vägen till vattnet, översvämning, lukt, arbete.
  var vila = 1, dv = 0;
  forl.forEach(function (p) { dv += vat ? d(p, vat) : avstTerr(p, '~') + 2; });
  dv /= nForl;
  if (dv > 4) { vila -= Math.min(0.3, (dv - 4) * 0.06); dalig('Lång väg till vattnet. Vattenbärarna fick gå hela kvällen.'); }
  if (paStrand && S.regn) { vila -= 0.3 * paStrand / nForl + 0.1; feber *= 1.15; dalig('Regnet: tälten på strandängen stod i vatten.'); }
  var iTrask = forl.filter(function (p) { return T(p.x, p.y) === 'e'; }).length;
  if (iTrask) { vila -= 0.35 * iTrask / nForl; feber *= 1.2; dalig('Tält mitt i träsket. Ingen sov torrt.'); }
  if (paHojd) vila += 0.05;
  if (kok.length > 2) vila -= 0.03 * (kok.length - 2);
  var luktar = function (p) { var cx = 0, cy = 0; forl.forEach(function (q) { cx += q.x; cy += q.y; }); cx /= nForl; cy /= nForl; return (cx - p.x) * K.vind[0] + (cy - p.y) * K.vind[1] > 0.5 && min(forl, p) <= 3; };
  if (lat.some(luktar)) { vila -= 0.06; dalig('Vinden bar stanken från latrinen rakt över lägret.'); }
  if (S.idag.dubbelvakt) vila -= 0.08;
  vila = klamp(vila, 0.2, 1.05);

  // 5. Säkerhet: ryttarna kommer från väster.
  var tackt = 0, rader = 0, skog = iSkog / nForl;
  for (j = 0; j < K.H; j++) {
    var ser = vakt.some(function (p) { var n = T(p.x, p.y) === 'l' ? 4 : 2; return Math.abs(p.y - j) <= n && p.x <= n + 1; });
    rader++; if (ser) tackt++;
  }
  var sak = 0.25 + 0.6 * tackt / rader + 0.15 * skog + (S.idag.dubbelvakt ? 0.2 : 0);
  var falUtsatt = !!fal && min(forl.concat(vakt), fal) > 2;
  if (!vakt.length) dalig('Inga vaktposter mot väster, där ryttarna kom ifrån.');
  else if (tackt / rader >= 0.75) bra('Vaktposterna såg hela västra sidan.');
  if (falUtsatt) dalig('Boskapsfållan låg långt från tält och vakter.');
  sak = klamp(sak, 0.1, 1);

  // 6. Torkställningar och blöta kläder
  var tork = av('tork');
  if (S.blot) {
    if (!tork.length || !S.torkQ) { feber += 0.12; vila -= 0.08; dalig('Kläderna var blöta efter dagens marsch, och ingen hade någonstans att torka dem. Samma blöta kläder på i morgon.'); }
    else {
      var vidEld = kok.length && tork.some(function (p) { return min(kok, p) <= 1; }), q = S.torkQ * S.T.torkFaktor * (tork.length >= 2 ? 1 : 0.7) * (vidEld ? 1.25 : 1);
      if (S.regn && !vidEld) q *= 0.4;
      q = Math.min(1.3, q);
      feber -= 0.12 * q; vila += 0.06 * q;
      if (S.torkQ < 0.35) dalig('Torkställningarna rasade under natten, och tvätten hamnade i leran.');
      else if (q >= 0.8) bra('Torkställningarna vid elden: soldaterna fick torra kläder till morgonen.');
      else if (S.regn && !vidEld) dalig('Det regnade, och torkställningarna stod långt från elden. Kläderna torkade aldrig.');
      else bra('Torkställningarna gjorde sitt, även om allt inte hann torka.');
      if (S.torkTid > 30) { vila -= Math.min(0.15, (S.torkTid - 30) * 0.004); dalig('Torkställningarna tog lång tid att bygga. Soldaterna kom sent i säng.'); }
    }
  }
  feber = Math.max(0.15, feber * S.T.feberRisk); mass *= S.T.massRisk; dys *= S.T.dysRisk; vila = klamp(vila, 0.2, 1.1);

  // 7. Bete
  var bete = 0.45;
  if (fal) {
    var c = T(fal.x, fal.y);
    bete = { '.': 1, 'l': 0.9, 's': 0.85, 'm': 0.45, 'e': 0.3 }[c] || 0.5;
    if (avstTerr(fal, '~') > 3) { bete -= 0.25; dalig('Boskapen hade långt till vattnet.'); }
    if (bete >= 0.8 && !falUtsatt) bra('Boskapen fick gott bete och vatten.');
  } else dalig('Ingen fålla: boskapen strövade fritt under natten.');
  bete = klamp(bete * z.bete, 0.1, 1.1);

  return { feber: feber, mass: mass, dys: dys, vila: vila, sak: sak, bete: bete, laz: !!laz, falUtsatt: !fal || falUtsatt, vatOk: vatOk, rader: rad };
};
M.BIVACK = function (S) {
  var z = M.zon(S);
  return { feber: (0.8 * z.mygg * (S.regn ? 1.3 : 1) + (S.blot ? 0.12 : 0)) * S.T.feberRisk, mass: 1.05 * (S.idag.isolera ? 0.7 : 1) * S.T.massRisk, dys: 1.3 * S.T.bivackDys * S.T.dysRisk, vila: 0.62 - (S.regn ? 0.12 : 0), sak: 0.35 + (S.idag.dubbelvakt ? 0.2 : 0), bete: 0.5 * z.bete, laz: false, falUtsatt: true,
    rader: [['-', 'Bivack längs vägen: ingen ordning på vatten, latriner eller de sjuka. Men ingen behövde gräva något heller.']] };
};
M.NATTMARSCH = function (S) {
  return { feber: 0.55, mass: 0.6, dys: 0.75, vila: 0, sak: 0.8, bete: 0.3, laz: false, falUtsatt: false,
    rader: [['', 'Kolonnen marscherade vidare i mörkret. Ingen sov, men ingen hann bli sjuk av lägret heller.']] };
};
M.nattKm = function (S) {
  var z = M.zon(S), km = 11 * z.fart * (S.regn ? 0.75 : 1), h = M.nastaHinder(S);
  if (S.framme || S.vidFlod) return 0;
  return Math.round(Math.min(km, Math.max(0, h.km - S.km)));
};

// ═════════ Natten ═════════
M.natt = function (S, val, L) {
  var r = S.rnd, z = M.zon(S), B, rad = [], T = S.T, hung = S.hunger ? 1 + 0.5 * T.hungerFaktor : 1;
  if (val === 'lager') B = M.bedom(S, M.karta(S), L || []);
  else if (val === 'bivack') B = M.BIVACK(S);
  else B = M.NATTMARSCH(S);
  rad = rad.concat(B.rader);
  if (val === 'lager') S.layout = { key: M.karta(S).key, L: (L || []).map(function (s) { return { typ: s.typ, x: s.x, y: s.y }; }) };
  if (val === 'nattmarsch') {
    var nk = M.nattKm(S); S.km += nk; rad.push(['', 'Nattmarschen gav ' + nk + ' km till.']);
    var h = M.nastaHinder(S);
    if (S.km >= h.km - 0.01) { if (h.mal) { S.framme = true; S.dagFramme = S.dag; } else if (h.flod) S.vidFlod = h; }
  }
  // vila
  var dt = val === 'nattmarsch' ? 15 : -(val === 'lager' ? 20 : 12) * B.vila - (S.vilade ? 14 : 0);
  S.trott = klamp(S.trott + dt, 0, 100);
  var tf = S.trott > 75 ? 1.4 : 1;
  // nya sjuka
  var tot = Math.max(1, M.totalt(S)), mottagl = Math.max(0, S.friska - S.immuna);
  var nyF = Math.round(S.friska * 0.0042 * B.feber * tf * (0.7 + r() * 0.6));
  var nyM = Math.round(mottagl * (S.massling / tot) * 0.7 * B.mass * tf * (0.7 + r() * 0.6));
  var nyD = Math.round(S.friska * 0.004 * B.dys * hung * tf * (0.7 + r() * 0.6));
  nyM = Math.min(nyM, mottagl); var summa = nyF + nyM + nyD;
  if (summa > S.friska) { var k = S.friska / summa; nyF = Math.floor(nyF * k); nyM = Math.floor(nyM * k); nyD = Math.floor(nyD * k); }
  S.friska -= nyF + nyM + nyD; S.feber += nyF; S.massling += nyM; S.dys += nyD;
  // vård, tillfrisknande, död
  var sj = M.sjuka(S), kap = S.vardare * 30 * T.vardKap * (val === 'lager' ? (B.laz ? 1 : 0.4) : val === 'bivack' ? 0.3 : 0), c = sj ? Math.min(1, kap / sj) : 1;
  var rf = val === 'nattmarsch' ? 0.35 : 1;
  var reF = Math.round(S.feber * (0.09 + 0.1 * c + T.feberTillfrisk) * rf), reM = Math.round(S.massling * (0.08 + 0.06 * c) * rf), reD = Math.round(S.dys * (0.06 + 0.08 * c + T.dysTillfrisk) * (B.dys < 0.6 ? 1.25 : 1) * rf);
  var blot = S.regn && !(val === 'lager' && B.laz), df = (val === 'nattmarsch' ? 1.4 : 1) * T.dodsFaktor;
  var dF = Math.round(S.feber * 0.004 * hung * df), dM = Math.round(S.massling * 0.016 * (1 - 0.55 * c) * (blot ? 1.4 : 1) * hung * df), dD = Math.round(S.dys * 0.013 * (1 - 0.5 * c) * hung * df);
  reF = Math.min(reF, S.feber - dF); reM = Math.min(reM, S.massling - dM); reD = Math.min(reD, S.dys - dD);
  S.feber -= reF + dF; S.massling -= reM + dM; S.dys -= reD + dD; S.friska += reF + reM + reD; S.immuna += reM;
  var doda = dF + dM + dD; S.doda += doda;
  // räd
  var chans = S.hot / 100 * 0.45 * (1 - B.sak);
  if (r() < chans) {
    var bf = B.falUtsatt ? Math.round(90 + r() * 170) : Math.round(10 + r() * 40), dr = Math.round(5 + r() * 25);
    S.boskap = Math.max(0, S.boskap - bf); S.friska -= dr; S.doda += dr; doda += dr; S.moral = klamp(S.moral - 4, 0, 100);
    rad.push(['-', 'Correntino-ryttare red in i lägret i mörkret. ' + dr + ' man dödades och ' + bf + ' djur drevs bort.']);
  } else if (S.hot > 35 && B.sak >= 0.7) rad.push(['+', 'Ryttare syntes på kullarna i månskenet, men vakterna höll dem borta.']);
  // mat
  var at = Math.ceil(M.totalt(S) / 160 * T.atFaktor), strov = Math.round(S.boskap * 0.016 * Math.max(0, 1 - B.bete));
  S.boskap = Math.max(0, S.boskap - at - strov);
  if (strov >= 15) rad.push(['-', strov + ' djur gick vilse under natten.']);
  var varHungrig = S.hunger; S.hunger = S.boskap <= 0;
  if (S.hunger) rad.push(['-', 'Boskapen är slut. Soldaterna äter apelsiner från träden och tuggar på läderremmar.']);
  else if (varHungrig) rad.push(['+', 'Det finns kött igen.']);
  S.yerba = Math.max(0, S.yerba - 1);
  // moral och desertering
  var dm = 0;
  if (val === 'lager' && B.vila > 0.8) dm += 1;
  if (val !== 'nattmarsch') dm += T.moralNatt;
  if (S.trott > 50) dm -= 1;
  if (S.yerba === 0) { dm -= 3; if (r() < 0.4) rad.push(['-', 'Yerban är slut. Utan mate är det tyst vid eldarna.']); }
  if (S.hunger) dm -= 8;
  if (S.trott > 80) dm -= 3;
  dm -= doda / 50;
  S.moral = klamp(S.moral + dm, 0, 100);
  var harda = S.flaggor.harda && S.flaggor.harda >= S.dag ? 0.5 : 1;
  var des = Math.round(S.friska * (Math.max(0, 45 - S.moral) / 2500 + Math.max(0, S.trott - 82) / 3000) * harda);
  if (des > 0) { S.friska -= des; S.desert += des; rad.push(['-', des + ' man deserterade i mörkret.']); }
  S.immuna = Math.min(S.immuna, S.friska);
  S.senaste = { val: val, nyF: nyF, nyM: nyM, nyD: nyD, frisk: reF + reM + reD, doda: doda, des: des, at: at + strov, B: B };
  S.historik.push({ dag: S.dag, km: Math.round(S.km), friska: S.friska, sjuka: M.sjuka(S), trott: Math.round(S.trott), moral: Math.round(S.moral), val: val });
  S.dag++; S.vilade = false;
  if (S.framme) M.avsluta(S, 'framme');
  else if (S.friska < 2500) M.avsluta(S, 'upplost');
  else if (S.dag > S.frist + 4) M.avsluta(S, 'sent');
  else S.fas = 'morgon';
  return rad;
};

// Ritningen till torkställningen: kvalitet 0–1 och byggtid i minuter (från verkstaden).
M.ritning = function (S, q, tid) { S.torkQ = klamp(q, 0, 1); S.torkTid = tid; };

// Kajmanjakt: erbjuds vissa kvällar vid träsk och floder. Utfallet kommer från minispelet.
function hash2(a, b) { var h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 13; h = Math.imul(h, 0x27d4eb2f); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
M.jaktMojlig = function (S) {
  if (S.fas !== 'kvall' || S.idag.jagat || S.framme) return false;
  if (S.senJakt && S.dag - S.senJakt < 3) return false;
  var z = M.zonKey(S); if (!(z === 'malezal' || S.vidFlod || z === 'campo')) return false;
  return hash2(S.seed, S.dag) < (z === 'malezal' ? 0.5 : 0.3);
};
M.jakt = function (S, res) {
  var n = res.fangst || 0, sk = Math.min(res.skadade || 0, S.friska), rad = [];
  S.idag.jagat = true; S.senJakt = S.dag;
  S.boskap += n * 3; S.moral = klamp(S.moral + Math.min(8, n * 2) - (sk ? 2 : 0) - (n ? 0 : 1), 0, 100);
  S.friska -= sk; S.feber += sk; S.trott = klamp(S.trott + 1, 0, 100);
  if (n) rad.push(['+', n + (n === 1 ? ' kajman' : ' kajmaner') + ' drogs upp ur lagunen. Svansköttet räcker till en fest för ett kompani, och hela lägret pratar om jakten.']);
  else rad.push(['', 'Jaktlaget kom tillbaka med tomma händer och leriga till midjan.']);
  if (sk) rad.push(['-', sk + (sk === 1 ? ' man blev biten' : ' man blev bitna') + ' och ligger med sårfeber.']);
  return rad;
};

M.avsluta = function (S, orsak) {
  var sv = M.stridsvarde(S), g = S.sc.grans, grad;
  if (orsak === 'upplost' || orsak === 'sent') grad = 'nederlag';
  else if (S.dagFramme > S.frist) grad = sv >= g.seger ? 'taktisk' : 'nederlag';
  else grad = sv >= g.lysande ? 'lysande' : sv >= g.seger ? 'seger' : sv >= g.taktisk ? 'taktisk' : 'nederlag';
  S.over = { grad: grad, orsak: orsak, stridsvarde: sv, sen: S.framme && S.dagFramme > S.frist };
  S.fas = 'slut';
};

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
