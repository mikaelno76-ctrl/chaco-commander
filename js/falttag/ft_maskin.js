/* Fälttåget – maskinrummet på Yberá, natten mot den 11 juni 1865.
   Ren logik utan DOM (körs även i Node). Tid räknas i speltid: minuter efter klockan 02.00.
   Spelaren hör och ser fel uppstå och åtgärdar dem i rätt del av maskinen.
   Resultatet (ankomsttiden) avgör överraskningen i slaget vid Riachuelo. */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {}, MK = FT.Maskin = {};
function klamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function rng(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

MK.MOMENT = {
  nod: 'riachuelo', id: 'maskin', namn: 'Riachuelo: maskinrummet och resan', datum: 'natten mot 11 juni 1865', plats: 'Paranáfloden mellan Humaitá och Corrientes',
  befal: 'lopez', befalNamn: 'Kommendör Pedro Ignacio Meza, ombord på Tacuarí',
  hist: 'Den brasilianska flottan ligger för ankar vid Riachuelo nedanför Corrientes, och besättningarna sover i land. López plan är att Meza ska gå nedför floden i mörkret med nio ångare och sju chatas på släp och äntra fartygen före gryningen. I verkligheten gick Yberás maskin sönder vid Nuatá-pytá, två legua från Humaitá. Timmar gick förlorade, och flottan kom fram i fullt dagsljus. Elden öppnades 9.25, överraskningen var borta och slaget förlorat.',
  uppdrag: 'Du är maskinist på Yberá. Håll maskinen igång hela natten, så att flottan inte behöver vänta på er. Lyssna efter gnissel, knaster, pysande och knackningar, håll ett öga på manometern och vattenståndsglaset, och åtgärda felen i rätt del av maskinen. Är ni framme senast 05.00 är överraskningen fullständig.',
  tips: 'Momentet har tre delar. Del 1 är maskinrummet på Yberá, del 2 resan nerför floden där du styr flottan genom krökarna, och del 3 själva slaget (byggs härnäst). Börja i läroläget i maskinrummet: tryck på delarna och lyssna på ljudproven. Med hörlurar hör du varifrån ljuden kommer. Det farligaste felet är det som inte låter.'
};
MK.STRACKA = 150;           // fullfart hela vägen = framme 04.30
MK.START = 120;             // klockan 02.00 i minuter efter midnatt
MK.LAMNAS = 75;             // så många minuters försening innan Meza går vidare utan Yberá
MK.GRADER = [[180, 'lysande'], [240, 'seger'], [315, 'taktisk']];   // ankomst senast 05.00, 06.00, 07.15

// Maskinens delar (zoner). Texterna är spelets lilla lärobok.
MK.ZON = {
  eld: { namn: 'Eldstaden och vedlårarna', text: 'Här eldar eldarna med ved, som i Paraguay var vanligare än kol. Torr ved från lårarna ger jämn, het eld. Blöt ved fräser och knastrar, ger rök i stället för värme, och trycket sjunker. Spjället reglerar draget.' },
  panna: { namn: 'Pannan, manometern och säkerhetsventilen', text: 'Pannan är en järnlåda med vatten som kokar till ånga. Manometern visar trycket, och det röda strecket är gränsen. Säkerhetsventilen är en hävstång med en vikt: när trycket blir för högt lyfts den och ångan blåser ut. Lägger någon på extra vikt för att få mer fart kan pannan sprängas. Vattenståndsglaset visar hur mycket vatten som finns kvar. Torrkokar pannan glöder plåtarna, och då kan den explodera.' },
  pump: { namn: 'Matarpumpen', text: 'Pumpen trycker in nytt vatten i pannan i takt med maskinen. Den klickar jämnt hela tiden. Tystnar den är det farligt, för då sjunker vattnet i pannan utan att något hörs.' },
  cyl: { namn: 'Cylindern och packboxen', text: 'Ångan leds via glidventilen omväxlande in på var sida om kolven, som trycks fram och tillbaka. Där kolvstången går ut ur cylindern sitter packboxen, en mutter med hampa och talg som tätar. Är den lös pyser ångan ut, och trycket räcker inte.' },
  glid: { namn: 'Korshuvudet och glidbanorna', text: 'Korshuvudet glider fram och tillbaka mellan glidbanorna och styr kolvstången rakt. Det måste oljas. Torra glidbanor gnisslar två gånger per varv, en gång i varje vändläge, och blir heta.' },
  vev: { namn: 'Vevstaken, veven och skovelhjulet', text: 'Vevstaken gör om fram-och-tillbaka till rundgång. Veven vrider axeln till skovelhjulen. Vevlagret oljas från en smörjkopp. Torrt lager gnisslar en gång per varv och kan skära ihop. En lös kil i lagret knackar en gång per varv, och till slut kan vevtappen gå av.' }
};
MK.ATGARD = {
  torrved: { zon: 'eld', namn: 'Ved från den torra lådan', tid: 1 },
  merved: { zon: 'eld', namn: 'Elda hårdare', tid: 1 },
  spjall: { zon: 'eld', namn: 'Stäng spjället (svagare eld)', tid: 0.5 },
  vikt: { zon: 'panna', namn: 'Ta bort extravikten från ventilen', tid: 1 },
  ventil: { zon: 'panna', namn: 'Lyft ventilen och blås av ånga', tid: 0.5 },
  flans: { zon: 'panna', namn: 'Dra åt flänsen på ångröret', tid: 3 },
  pump: { zon: 'pump', namn: 'Rensa backventilen, starta pumpen', tid: 3 },
  packbox: { zon: 'cyl', namn: 'Dra åt packboxen, ny hampa och talg', tid: 2 },
  talg: { zon: 'cyl', namn: 'Smörj cylindern med talg', tid: 1 },
  oljaglid: { zon: 'glid', namn: 'Olja glidbanorna', tid: 1 },
  oljavev: { zon: 'vev', namn: 'Fyll smörjkoppen på vevlagret', tid: 1 },
  kil: { zon: 'vev', namn: 'Stoppa och slå fast kilen', tid: 4, stopp: true }
};
MK.FEL = {
  torr_glid: { zon: 'glid', ljud: 'Gnissel, två gånger per varv, från maskinsidan', fix: 'oljaglid' },
  torr_vev: { zon: 'vev', ljud: 'Gnissel, en gång per varv, längst bort till höger', fix: 'oljavev' },
  blot_ved: { zon: 'eld', ljud: 'Fräsande knaster från eldstaden', fix: 'torrved' },
  lacka_pack: { zon: 'cyl', ljud: 'Pysande ånga vid cylindern', fix: 'packbox' },
  lacka_flans: { zon: 'panna', ljud: 'Pysande ånga högt upp, vid ångröret', fix: 'flans' },
  extravikt: { zon: 'panna', ljud: 'Inget att höra, förrän pannan börjar knaka', fix: 'vikt' },
  pump: { zon: 'pump', ljud: 'Pumpens klickande har tystnat', fix: 'pump' },
  knack: { zon: 'vev', ljud: 'Dunkande knack, en gång per varv, till höger', fix: 'kil' }
};

MK.nytt = function (o) {
  o = o || {};
  var r = rng(o.seed == null ? (Date.now() & 0xffffff) : o.seed), niva = o.niva == null ? 1 : o.niva;
  var lista = ['torr_glid', 'blot_ved', 'lacka_pack', 'pump', 'torr_vev', 'extravikt', 'knack', 'lacka_flans'];
  if (niva === 0) lista = ['torr_glid', 'blot_ved', 'lacka_pack', 'pump', 'torr_vev', 'extravikt'];
  for (var i = lista.length - 1; i > 1; i--) { var j = 2 + Math.floor(r() * (i - 1)); var x = lista[i]; lista[i] = lista[j]; lista[j] = x; }
  var gap = niva === 2 ? 12 : niva === 0 ? 21 : 16, t = 8, schema = [];
  lista.forEach(function (id) { schema.push({ t: t + Math.round(r() * 4), id: id }); t += gap - 3 + Math.round(r() * 6); });
  return { niva: niva, t: 0, km: 0, P: 1.8, W: 72, fel: {}, schema: schema, torr: { glid: 0.05, vev: 0.05 }, lacka: { pack: 0, flans: 0 }, pset: 2.1, pumpOK: true, blot: false,
    knack: 0, stopp: 0, totalStopp: 0, upptagen: 0, pagaende: null, spjall: false, hard: 0, ventil: false, skada: 0, fart: 0, logg: [], over: null, r: r,
    stat: { fel: 0, ratt: 0, fel_atgard: 0, sekunderTillFix: [] } };
};
MK.klocka = function (min) { var m = Math.round(MK.START + min), h = Math.floor(m / 60) % 24; return (h < 10 ? '0' : '') + h + '.' + (m % 60 < 10 ? '0' : '') + (m % 60); };
MK.eta = function (S) { var v = Math.max(0.05, S.fart); return S.t + (MK.STRACKA - S.km) / v; };
MK.forsening = function (S) { return S.t - S.km; };

function logg(S, typ, text) { S.logg.push({ t: S.t, typ: typ, text: text }); }
function starta(S, id) {
  S.fel[id] = { t0: S.t }; S.stat.fel++;
  if (id === 'torr_glid' || id === 'torr_vev') S.torr[id === 'torr_glid' ? 'glid' : 'vev'] = Math.max(S.torr[id === 'torr_glid' ? 'glid' : 'vev'], 0.36);
  if (id === 'blot_ved') S.blot = true;
  if (id === 'lacka_pack') S.lacka.pack = 1;
  if (id === 'lacka_flans') S.lacka.flans = 1;
  if (id === 'extravikt') { S.pset = 3.4; S.hard = 9999; }
  if (id === 'pump') S.pumpOK = false;
  if (id === 'knack') S.knack = 0.01;
}
function losa(S, id) {
  var f = S.fel[id]; if (!f) return;
  S.stat.ratt++; S.stat.sekunderTillFix.push(S.t - f.t0); delete S.fel[id];
}

MK.steg = function (S, dt) {
  if (S.over) return;
  S.t += dt;
  while (S.schema.length && S.schema[0].t <= S.t) starta(S, S.schema.shift().id);
  // pågående arbete
  if (S.pagaende) { S.pagaende.kvar -= dt; if (S.pagaende.kvar <= 0) { var p = S.pagaende; S.pagaende = null; utfor(S, p.id); } }
  // smörjning
  S.torr.glid = Math.min(1.05, S.torr.glid + dt * (S.fel.torr_glid ? 0.04 : 0.0022));
  S.torr.vev = Math.min(1.05, S.torr.vev + dt * (S.fel.torr_vev ? 0.04 : 0.0022));
  ['glid', 'vev'].forEach(function (k) {
    if (S.torr[k] >= 1) { S.stopp = Math.max(S.stopp, 10); S.torr[k] = 0.75; logg(S, 'ont', (k === 'glid' ? 'Korshuvudet' : 'Vevlagret') + ' skar ihop av värmen. Maskinen måste stå och svalna.'); }
  });
  if (S.knack > 0) { S.knack += dt / 30; if (S.knack >= 1) { S.knack = 0; delete S.fel.knack; S.stopp = Math.max(S.stopp, 28); logg(S, 'ont', 'Vevtappen gick av! Det tar en halvtimme att byta den med reservdelen.'); } }
  // eld, tryck, vatten
  var gar = S.stopp <= 0 && !(S.pagaende && MK.ATGARD[S.pagaende.id].stopp);
  if (S.stopp > 0) { S.stopp = Math.max(0, S.stopp - dt); S.totalStopp += dt; }
  var heat = (S.blot ? 0.4 : 1) * (S.spjall ? 0.45 : 1) * (S.hard > 0 ? 1.35 : 1);
  if (S.hard > 0) S.hard -= dt;
  var anv = gar ? 1 : 0.15;
  S.P += dt * (0.09 * heat - 0.062 * anv - 0.09 * (S.lacka.pack + S.lacka.flans));
  S.ventil = false;
  if (S.P > S.pset) { S.P = S.pset; S.ventil = true; }
  if (S.P < 0.2) S.P = 0.2;
  var avd = 1.6 * heat * (0.5 + 0.5 * anv);
  S.W += dt * ((S.pumpOK ? avd + klamp((72 - S.W) * 0.2, -1.5, 1.5) : 0) - avd);
  S.W = klamp(S.W, 0, 100);
  if (S.W < 20) S.skada += dt * (20 - S.W) / 20 * 0.04;
  if (S.W < 5 || S.skada >= 1) { S.over = { typ: 'explosion', orsak: 'torr', t: S.t }; logg(S, 'ont', 'Pannan kokade torr. Plåtarna glödde, och när vattnet till slut kom tillbaka exploderade den.'); return; }
  if (S.P >= 3.05) { S.over = { typ: 'explosion', orsak: 'tryck', t: S.t }; logg(S, 'ont', 'Trycket blev för högt. Pannan sprängdes.'); return; }
  // fart och sträcka
  var f = gar ? klamp((S.P - 0.9) / 0.9, 0, 1) : 0;
  f *= Math.max(0.2, 1 - 0.8 * Math.max(0, S.torr.glid - 0.45) - 0.8 * Math.max(0, S.torr.vev - 0.45));
  if (S.knack > 0) f *= 0.92;
  if (S.pagaende && (S.pagaende.id === 'packbox' || S.pagaende.id === 'flans')) f *= 0.5;
  S.fart = f; S.km += f * dt;
  if (S.km >= MK.STRACKA) {
    var g = 'nederlag'; for (var i = 0; i < MK.GRADER.length; i++) if (S.t <= MK.GRADER[i][0]) { g = MK.GRADER[i][1]; break; }
    S.over = { typ: 'framme', grad: g, t: S.t };
  } else if (MK.forsening(S) > MK.LAMNAS) { S.over = { typ: 'lamnad', grad: 'nederlag', t: S.t }; logg(S, 'ont', 'Kommendör Meza väntar inte längre. Flottan fortsätter utan Yberá, precis som i verkligheten.'); }
};

// Vad syns och hörs just nu (för ljud och ljudtexter)
MK.ljud = function (S) {
  var gar = S.fart > 0.02;
  return {
    gnisselGlid: gar ? klamp((S.torr.glid - 0.33) * 2.2, 0, 1) : 0, gnisselVev: gar ? klamp((S.torr.vev - 0.33) * 2.2, 0, 1) : 0,
    knaster: S.blot ? 1 : 0.12, pysPack: S.lacka.pack, pysFlans: S.lacka.flans, knack: gar && S.knack > 0 ? 0.5 + S.knack * 0.5 : 0,
    pump: S.pumpOK && S.fart > 0.02, ventil: S.ventil, knarr: S.P > 2.35 ? klamp((S.P - 2.35) / 0.6, 0, 1) : 0, koka: S.W < 25 ? 1 : 0, fart: S.fart
  };
};
// Vad maskinisten ser när han tittar på en zon
MK.titta = function (S, zon) {
  var r = [];
  if (zon === 'eld') {
    r.push(S.blot ? ['-', 'Eldaren tar veden från den blöta lådan vid slagvattnet. Den fräser och ryker, och lågorna är röda och låga. "Den är bara lite fuktig, maquinista!"'] : ['+', 'Elden brinner gult och jämnt. Eldaren tar torr ved från den täckta lådan.']);
    if (S.spjall) r.push(['', 'Spjället är stängt. Elden är svag.']);
  } else if (zon === 'panna') {
    r.push(['', 'Manometern visar ' + S.P.toFixed(2).replace('.', ',') + ' atmosfärer. Röda strecket går vid 2,5.']);
    r.push(S.pset > 2.5 ? ['-', 'Någon har hängt en säck med kättingar på säkerhetsventilens hävstång! Ventilen kan inte lyfta.'] : ['+', 'Säkerhetsventilens vikt sitter där den ska.']);
    r.push(S.W < 35 ? ['-', 'Vattenståndsglaset visar bara ' + Math.round(S.W) + ' procent. Vattnet sjunker!'] : ['+', 'Vattenståndsglaset visar ' + Math.round(S.W) + ' procent.']);
    r.push(S.lacka.flans ? ['-', 'Det sprutar ånga ur flänsen på ångröret. Bultarna har lossnat av skakningarna.'] : ['+', 'Ångröret är tätt.']);
  } else if (zon === 'pump') {
    r.push(S.pumpOK ? ['+', 'Pumpkolven går upp och ner, och backventilen klickar i takt.'] : ['-', 'Pumpkolven står still. Backventilen har fastnat av slam från flodvattnet.']);
  } else if (zon === 'cyl') {
    r.push(S.lacka.pack ? ['-', 'Ånga pyser ut runt kolvstången vid packboxen. Hampan har torkat och krympt.'] : ['+', 'Packboxen är tät. Kolvstången glänser av talg.']);
  } else if (zon === 'glid') {
    r.push(S.torr.glid > 0.33 ? ['-', 'Glidbanorna är matta och heta. Det luktar bränd olja.'] : ['+', 'Glidbanorna är blanka av olja.']);
  } else if (zon === 'vev') {
    r.push(S.torr.vev > 0.33 ? ['-', 'Smörjkoppen på vevlagret är tom, och lagret är hett.'] : ['+', 'Smörjkoppen är full och lagret är svalt.']);
    r.push(S.knack > 0 ? ['-', 'Lagret hoppar till varje varv. Kilen har lossnat.'] : ['+', 'Veven går mjukt.']);
  }
  return r;
};

MK.kan = function (S) { return !S.over && !S.pagaende; };
MK.atgard = function (S, id) {
  if (!MK.kan(S)) return null;
  var a = MK.ATGARD[id]; S.pagaende = { id: id, kvar: a.tid, tot: a.tid };
  return a;
};
function utfor(S, id) {
  var behov = false, text = '';
  switch (id) {
    case 'torrved': if (S.blot) { S.blot = false; losa(S, 'blot_ved'); behov = true; text = 'Eldaren får order att bara ta från den torra lådan. Elden tar sig.'; } else text = 'Eldaren tar redan torr ved.'; break;
    case 'merved': S.hard = 15; text = 'Eldarna lägger på mer ved. Elden brinner hårt en stund.'; behov = true; break;
    case 'spjall': S.spjall = !S.spjall; text = S.spjall ? 'Spjället stängs. Elden blir svagare.' : 'Spjället öppnas igen.'; behov = true; break;
    case 'vikt': if (S.pset > 2.5) { S.pset = 2.1; S.hard = 0; losa(S, 'extravikt'); behov = true; text = 'Du lyfter bort säcken med kättingar. "Vi ville bara gå fortare, maquinista." Ventilen fungerar igen.'; } else text = 'Det finns ingen extravikt på ventilen.'; break;
    case 'ventil': S.P = Math.max(0.6, S.P - 0.3); text = 'Ventilen lyfts. Ångan dånar ut genom röret, och trycket faller.'; behov = true; break;
    case 'flans': if (S.lacka.flans) { S.lacka.flans = 0; losa(S, 'lacka_flans'); behov = true; text = 'Bultarna i flänsen dras åt. Ångröret är tätt igen.'; } else text = 'Flänsen var redan tät.'; break;
    case 'pump': if (!S.pumpOK) { S.pumpOK = true; losa(S, 'pump'); behov = true; text = 'Backventilen rensas från slam. Pumpen klickar igen, och vattnet stiger i glaset.'; } else text = 'Pumpen gick redan som den skulle.'; break;
    case 'packbox': if (S.lacka.pack) { S.lacka.pack = 0; losa(S, 'lacka_pack'); behov = true; text = 'Ny hampa doppad i talg läggs i packboxen och muttern dras åt. Det slutar pysa.'; } else text = 'Packboxen var redan tät.'; break;
    case 'talg': text = 'Cylindern smörjs med talg. Det skadar inte, men det var inte det som var fel.'; break;
    case 'oljaglid': if (S.torr.glid > 0.35 || S.fel.torr_glid) behov = true; if (S.fel.torr_glid) losa(S, 'torr_glid'); S.torr.glid = 0; text = behov ? 'Glidbanorna oljas. Gnisslet tystnar.' : 'Glidbanorna var redan oljade.'; break;
    case 'oljavev': if (S.torr.vev > 0.35 || S.fel.torr_vev) behov = true; if (S.fel.torr_vev) losa(S, 'torr_vev'); S.torr.vev = 0; text = behov ? 'Smörjkoppen fylls. Lagret går tyst igen.' : 'Smörjkoppen var redan full.'; break;
    case 'kil': if (S.knack > 0) { S.knack = 0; losa(S, 'knack'); behov = true; text = 'Maskinen stoppas en stund medan kilen slås fast. Knackandet är borta.'; } else { S.totalStopp += 4; text = 'Kilen satt fast. Fyra minuter i onödan.'; } break;
  }
  if (!behov && id !== 'talg') S.stat.fel_atgard++;
  if (id === 'talg') S.stat.fel_atgard++;
  logg(S, behov ? 'bra' : 'onodig', text);
}
MK.betyg = function (S) {
  var o = S.over; if (!o) return null;
  var g = o.grad || 'nederlag', ank = o.typ === 'framme' ? MK.klocka(o.t) : null;
  var overr = o.typ !== 'framme' ? 0 : o.t <= 180 ? 3 : o.t <= 240 ? 2 : o.t <= 315 ? 1 : 0;
  return { grad: g, ankomst: ank, overraskning: overr, stat: S.stat, typ: o.typ, orsak: o.orsak };
};

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
