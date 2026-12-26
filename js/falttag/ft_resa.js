/* Fälttåget – Riachuelo, del 2: Resan nerför floden.
   Reglerna utan DOM: flodkrökarna, fartygens linjer (begränsade av svängradien),
   maskintelegrafen med trög fart, strömmen och styrfarten, kollisioner och grundstötningar,
   skadorna som följer med till del 3 och tiden som avgör överraskningen.
   Enheter: meter, sekunder (speltid), m/s. Skärmen ligger i ft_resa_ui.js. */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {};
var R = FT.Resa = {};

function klamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
R.rng = rng;

R.MOMENT = {
  nod: 'riachuelo', del: 2,
  namn: 'Riachuelo, del 2: Resan nerför floden',
  datum: 'natten mot 11 juni 1865', plats: 'Paraguayfloden och Paraná',
  befal: 'lopez', befalNamn: 'Kommendör Pedro Ignacio Meza, ombord på Tacuarí',
  hist: 'Åtta ångare och sju kanonpråmar, chatas, gick ut från Humaitá i mörkret. Fartygen var ombyggda flodångare och två korvetter, alla med skovelhjul. De svängde trögt och svarade långsamt på maskinen, och nedströms bar strömmen dem framåt även med stoppad maskin. Flottan kom fram först efter soluppgången, i tät dimma.',
  uppdrag: 'Du för flottan genom fyra svåra krökar. Lägg varje fartygs linje innan ni kastar loss och styr farten med maskintelegrafen. En klockren krock mellan två fartyg stoppar anfallet. Lättare smällar ger skador som följer med in i slaget.',
  tips: 'Farten ändras trögt, så bestäm tidigt vem som ska gå före vid varje korsning. Nedströms måste ett fartyg gå fortare än strömmen för att kunna styra.'
};

R.ORD = ['Back', 'Stopp', 'Sakta', 'Halv', 'Full'];
R.ORD_V = [-0.38, 0, 0.38, 0.68, 1.0];
R.KLOCK = 1.6;           // m/s i stängningsfart: klockren krock var den än tar
R.KLOCK_SIDA = 0.9;      // bogen rakt in i sidan på ett annat fartyg räcker med mindre
R.TIDSSKALA = 3.5;         // speltidssekunder per verklig sekund
R.MIN_PER_SEK = 4 / 60;
R.MINORD = 2;            // Stopp och Back är spärrade: stillastående fartyg blir måltavlor  // försening i minuter per spelsekund efter lotsens tid (krökarna står för hela sträckan)
R.EXT = 640;             // osynlig rak sträcka uppströms där fartyg väntar
R.UT = 160;              // rak sträcka nedströms efter porten

R.FLOTTA = [
  { id: 'tacuari', namn: 'Tacuarí', typ: 'korvett', L: 56, B: 17, ton: 620, vmax: 4.6, farg: '#f2c94c', flagg: true },
  { id: 'paraguari', namn: 'Paraguarí', typ: 'korvett', L: 60, B: 18, ton: 730, vmax: 4.5, farg: '#ff7a59' },
  { id: 'ygurei', namn: 'Ygureí', typ: 'ångare', L: 58, B: 17, ton: 650, vmax: 4.5, farg: '#6fdc9a' },
  { id: 'olinda', namn: 'Marqués de Olinda', kort: 'Olinda', typ: 'ångare', L: 44, B: 14, ton: 300, vmax: 4.2, farg: '#5cc8f5' },
  { id: 'salto', namn: 'Salto Oriental', kort: 'Salto', typ: 'ångare', L: 44, B: 14, ton: 300, vmax: 4.0, farg: '#c39bff' },
  { id: 'jejui', namn: 'Jejuí', typ: 'ångare', L: 42, B: 13, ton: 300, vmax: 4.0, farg: '#ffa94d' },
  { id: 'ypora', namn: 'Yporá', typ: 'ångare', L: 44, B: 14, ton: 300, vmax: 4.1, farg: '#ff8fbf' },
  { id: 'pirabebe', namn: 'Pirabebé', typ: 'liten ångare', L: 32, B: 11, ton: 150, vmax: 4.0, farg: '#e3e3e3' },
  { id: 'ybera', namn: 'Yberá', typ: 'ångare', L: 44, B: 14, ton: 300, vmax: 4.0, farg: '#b6e35a' }
];
R.FL = {}; R.FLOTTA.forEach(function (f) { R.FL[f.id] = f; });
R.CHATA = { L: 20, B: 8, rep: 16 };

/* Krökarna. pts är mittlinjens stödpunkter (meter, y nedåt), w halva bredden vid varje stödpunkt.
   n och chator är antal fartyg och pråmar på släp för Lätt, Normal och Svår. */
R.KROKAR = [
  { id: 'nedanfor', namn: 'Nedanför Humaitá', tid: 2.25 * 60, ljus: 0, strom: 1.0, fastning: true, kanoner: [0, 0, 0],
    text: 'Fästningens lyktor försvinner bakom er. Kröken är flack och floden bred, och här nära Humaitá är stränderna säkra. Lär känna hur trögt fartygen svarar innan det blir svårare.',
    pts: [[0, 190], [200, 182], [400, 196], [580, 236], [760, 300]],
    w: [92, 92, 94, 96, 98],
    niva: [1, 1, 1], n: [2, 3, 3], chator: [0, 0, 1] },
  { id: 'snava', namn: 'Den snäva kröken', tid: 2.6 * 60, ljus: 0.03, strom: 1.0, kanoner: [1, 2, 2],
    text: 'Paraguayfloden slingrar sig söderut, och här vänder den nästan helt om. Kröken är för snäv för att de stora fartygen ska kunna ta innerkurvan, så linjerna måste korsa varandra.',
    pts: [[0, 70], [170, 70], [320, 78], [440, 115], [522, 190], [552, 285], [520, 375], [432, 432], [295, 452], [145, 455], [0, 455]],
    w: [84, 84, 84, 86, 90, 92, 90, 86, 84, 84, 84],
    niva: [0, 1, 1], n: [3, 3, 4], chator: [0, 0, 1] },
  { id: 'curuzu', namn: 'Slingorna vid Curuzú', tid: 2.95 * 60, ljus: 0.06, strom: 1.0, kanoner: [1, 2, 2], vand: 0.5,
    text: 'Floden slingrar sig fram och tillbaka. Här lägger du bara första halvan av linjen. När ett fartyg närmar sig vändpunkten får du lägga resten, men då vet du inte än vad de andra fartygen kommer att välja.',
    pts: [[0, 324], [75, 266], [150, 209], [225, 170], [300, 161], [375, 183], [450, 231], [525, 290], [600, 343], [675, 375], [750, 376], [825, 346], [900, 294]],
    w: [86, 86, 86, 86, 88, 88, 86, 86, 86, 88, 88, 86, 86],
    sandAuto: [{ u: 0.8, frac: 0.58, rx: 42, ry: 12 }],
    niva: [1, 1, 1], n: [3, 3, 4], chator: [0, 1, 1] },
  { id: 'tresbocas', namn: 'Tres Bocas', tid: 3.3 * 60, ljus: 0.1, strom: 1.0, kanoner: [1, 2, 2],
    text: 'Här möter Paraguayfloden Paraná. Paranás rödbruna vatten kommer in från sidan och trycker fartygen mot den bortre stranden. Långsamma fartyg ligger längre i sidoströmmen och driver mer.',
    pts: [[0, 110], [150, 115], [290, 150], [410, 220], [510, 305], [615, 375], [760, 405]],
    w: [80, 80, 82, 94, 112, 122, 126],
    bi: { pts: [[770, -40], [690, 55], [610, 150], [540, 235]], w: [108, 108, 100, 88] },
    tvar: { x: 535, y: 245, r: 180, ux: -0.62, uy: 0.78, fart: 1.35 },
    niva: [0, 1, 1], n: [3, 4, 5], chator: [1, 1, 2] },
  { id: 'sandbankar', namn: 'Sandbankarna vid Cerrito', tid: 3.9 * 60, ljus: 0.16, strom: 1.1, kanoner: [2, 2, 3],
    text: 'Nedanför ön Cerrito delar två sandbankar floden i rännor. Varje fartyg måste välja ränna förbi bankarna, och de stora fartygen klarar inte tvära kast mellan dem.',
    pts: [[0, 200], [160, 186], [320, 190], [470, 228], [600, 288], [760, 318]],
    w: [118, 121, 124, 124, 121, 116],
    sand: [{ x: 292, y: 191, rx: 74, ry: 19, rot: 0.03 }, { x: 505, y: 254, rx: 78, ry: 20, rot: 0.4 }],
    niva: [0, 0, 1], n: [3, 4, 5], chator: [1, 2, 3] },
  { id: 'dimman', namn: 'Dimman vid Corrientes', tid: 4.4 * 60, ljus: 0.42, strom: 1.0, dimma: [0.35, 0.55, 0.75], kanoner: [1, 2, 3], vand: 0.47,
    text: 'Gryningen kommer, och med den en tät dimma från floden. Corrientes ligger på vänstra stranden. Fartygen syns bara som skuggor tills de är nära varandra, och vid vändpunkten lägger du andra halvan av varje linje.',
    pts: [[0, 92], [150, 90], [282, 130], [362, 222], [422, 322], [522, 392], [652, 412], [760, 408]],
    w: [86, 86, 84, 82, 84, 86, 88, 88],
    sandAuto: [{ u: 0.28, frac: 0.58, rx: 38, ry: 11 }],
    stad: true,
    niva: [1, 1, 1], n: [3, 4, 5], chator: [1, 2, 3] }
];

// ═════════ Geometri ═════════
function catmull(pts, per) {
  var ut = [];
  for (var i = 0; i < pts.length - 1; i++) {
    var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (var j = 0; j < per; j++) {
      var t = j / per, t2 = t * t, t3 = t2 * t, p = [];
      for (var d = 0; d < 2; d++) p.push(0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3));
      p.push(i + t); ut.push(p);
    }
  }
  var e = pts[pts.length - 1]; ut.push([e[0], e[1], pts.length - 1]);
  return ut;
}
var DS = 4;
function geo(def) {
  if (def._G) return def._G;
  var tat = catmull(def.pts, 40);
  // förläng uppströms och nedströms med raka bitar
  var a = tat[0], b = tat[1], l0 = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l0, uy = (b[1] - a[1]) / l0;
  var y = tat[tat.length - 1], z = tat[tat.length - 2], l1 = Math.hypot(y[0] - z[0], y[1] - z[1]), vx = (y[0] - z[0]) / l1, vy = (y[1] - z[1]) / l1;
  var full = [];
  for (var e = R.EXT; e > 0; e -= 10) full.push([a[0] - ux * e, a[1] - uy * e, 0]);
  full = full.concat(tat);
  for (e = 10; e <= R.UT + 20; e += 10) full.push([y[0] + vx * e, y[1] + vy * e, def.pts.length - 1]);
  // likformig omsampling
  var xs = [], ys = [], us = [], acc = 0, nasta = 0;
  for (var i = 0; i < full.length - 1; i++) {
    var p = full[i], q = full[i + 1], seg = Math.hypot(q[0] - p[0], q[1] - p[1]);
    while (nasta <= acc + seg) { var f = (nasta - acc) / seg; xs.push(p[0] + (q[0] - p[0]) * f); ys.push(p[1] + (q[1] - p[1]) * f); us.push(p[2] + (q[2] - p[2]) * f); nasta += DS; }
    acc += seg;
  }
  var n = xs.length, G = { n: n, x: new Float32Array(xs), y: new Float32Array(ys), s: new Float32Array(n), tx: new Float32Array(n), ty: new Float32Array(n), nx: new Float32Array(n), ny: new Float32Array(n), kap: new Float32Array(n), wp: new Float32Array(n), ws: new Float32Array(n), c: new Float32Array(n), u: us };
  for (i = 0; i < n; i++) {
    G.s[i] = i * DS;
    var i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1), dx = xs[i1] - xs[i0], dy = ys[i1] - ys[i0], l = Math.hypot(dx, dy) || 1;
    G.tx[i] = dx / l; G.ty[i] = dy / l; G.nx[i] = -G.ty[i]; G.ny[i] = G.tx[i];
    var uu = klamp(us[i], 0, def.pts.length - 1), k = Math.min(def.w.length - 2, Math.floor(uu)), fr = uu - k, sm = fr * fr * (3 - 2 * fr);
    var w = def.w[k] + (def.w[k + 1] - def.w[k]) * sm;
    G.wp[i] = w; G.ws[i] = w;
  }
  for (i = 1; i < n - 1; i++) { var h0 = Math.atan2(G.ty[i - 1], G.tx[i - 1]), h1 = Math.atan2(G.ty[i + 1], G.tx[i + 1]), dh = h1 - h0; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; G.kap[i] = dh / (2 * DS); }
  var wref = 0; for (i = 0; i < n; i++) wref += G.wp[i] + G.ws[i]; wref /= n;
  for (i = 0; i < n; i++) G.c[i] = def.strom * Math.sqrt(wref / (G.wp[i] + G.ws[i]));
  G.i0 = Math.round(R.EXT / DS);                       // första synliga punkten
  G.i1 = n - 1 - Math.round((R.UT + 20) / DS);         // porten
  G.S0 = G.s[G.i0]; G.S = G.s[G.i1];
  if (def.sandAuto && !def._sandKlar) {
    def.sand = def.sand || []; def._sandKlar = true;
    def.sandAuto.forEach(function (sa) {
      var k = Math.round(G.i0 + (G.i1 - G.i0) * sa.u), km = 0; for (var q = -15; q <= 15; q++) km += G.kap[k + q];
      var sida = km > 0 ? 1 : -1, w = sida > 0 ? G.ws[k] : G.wp[k], o = sida * w * sa.frac;
      def.sand.push({ x: G.x[k] + G.nx[k] * o, y: G.y[k] + G.ny[k] * o, rx: sa.rx, ry: sa.ry, rot: Math.atan2(G.ty[k], G.tx[k]) });
    });
  }
  if (def.vand) G.iW = Math.round(G.i0 + (G.i1 - G.i0) * def.vand);
  // synlig ruta
  var mnx = 1e9, mny = 1e9, mxx = -1e9, mxy = -1e9;
  for (i = G.i0; i <= G.i1; i++) for (var sd = -1; sd <= 1; sd += 2) { var w2 = sd < 0 ? G.wp[i] : G.ws[i], px = G.x[i] + G.nx[i] * w2 * sd, py = G.y[i] + G.ny[i] * w2 * sd; mnx = Math.min(mnx, px); mny = Math.min(mny, py); mxx = Math.max(mxx, px); mxy = Math.max(mxy, py); }
  G.box = { x0: mnx - 40, y0: mny - 40, x1: mxx + 40, y1: mxy + 40 };
  def._G = G; return G;
}
R.geo = geo;
function narmast(G, x, y, hint) {
  var best = hint == null ? 0 : hint, bd = 1e18, a = 0, b = G.n - 1;
  if (hint != null) { a = Math.max(0, hint - 30); b = Math.min(G.n - 1, hint + 30); }
  for (var i = a; i <= b; i++) { var dx = G.x[i] - x, dy = G.y[i] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
  return best;
}
R.narmast = narmast;

// ═════════ Fartygens linjer ═════════
function herm(ks, vs, s, platt) {
  var n = ks.length; if (s <= ks[0]) return vs[0]; if (s >= ks[n - 1]) return vs[n - 1];
  var i = 0; while (s > ks[i + 1]) i++;
  var h = ks[i + 1] - ks[i], t = (s - ks[i]) / h;
  function m(j) { if (j === 0 || j === n - 1 || j === platt) return 0; return (vs[j + 1] - vs[j - 1]) / (ks[j + 1] - ks[j - 1]); }
  var t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * vs[i] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * vs[i + 1] + (t3 - t2) * h * m(i + 1);
}
function byggBana(G, ks, vs) {
  var n = G.n, platt = G.iW ? 3 : -1, B = { n: n, o: new Float32Array(n), x: new Float32Array(n), y: new Float32Array(n), lam: new Float32Array(n), tx: new Float32Array(n), ty: new Float32Array(n), kap: new Float32Array(n) };
  for (var i = 0; i < n; i++) { var o = herm(ks, vs, G.s[i], platt); B.o[i] = o; B.x[i] = G.x[i] + G.nx[i] * o; B.y[i] = G.y[i] + G.ny[i] * o; }
  for (i = 1; i < n; i++) B.lam[i] = B.lam[i - 1] + Math.hypot(B.x[i] - B.x[i - 1], B.y[i] - B.y[i - 1]);
  for (i = 0; i < n; i++) { var i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1), dx = B.x[i1] - B.x[i0], dy = B.y[i1] - B.y[i0], l = Math.hypot(dx, dy) || 1; B.tx[i] = dx / l; B.ty[i] = dy / l; }
  for (i = 2; i < n - 2; i++) { var h0 = Math.atan2(B.ty[i - 2], B.tx[i - 2]), h1 = Math.atan2(B.ty[i + 2], B.tx[i + 2]), dh = h1 - h0; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; var dl = B.lam[i + 2] - B.lam[i - 2]; B.kap[i] = dl > 0.5 ? dh / dl : 0; }
  B.ks = ks.slice(); B.vs = vs.slice(); B.len = B.lam[n - 1];
  return B;
}
R.byggBana = byggBana;
function sandDist(sb, x, y) {
  var c = Math.cos(-sb.rot), s = Math.sin(-sb.rot), dx = x - sb.x, dy = y - sb.y, lx = dx * c - dy * s, ly = dx * s + dy * c;
  var f = (lx / sb.rx) * (lx / sb.rx) + (ly / sb.ry) * (ly / sb.ry) - 1, gx = 2 * lx / (sb.rx * sb.rx), gy = 2 * ly / (sb.ry * sb.ry), g = Math.hypot(gx, gy);
  if (g < 1e-6) return -Math.min(sb.rx, sb.ry);
  return f > 3 ? Math.hypot(lx, ly) - Math.max(sb.rx, sb.ry) * 0.5 : f / g;
}
R.sandDist = sandDist;
function rmin(f, chata) { return 1.9 * f.L * (chata ? 1.15 : 1); }
R.rmin = rmin;
function provBana(K, f, chata, B) {
  var G = K.G, def = K.def, rm = rmin(f, chata), mar = f.B / 2 + 8, kmax = 1 / rm;
  for (var i = G.i0 - 20; i <= G.i1 + 5; i++) {
    if (Math.abs(B.kap[i]) > kmax) return { ok: false, i: i, varfor: 'sving' };
    if (B.o[i] + mar > G.ws[i] || B.o[i] - mar < -G.wp[i]) return { ok: false, i: i, varfor: 'strand' };
  }
  if (def.sand) for (i = G.i0; i <= G.i1; i += 2) for (var j = 0; j < def.sand.length; j++) if (sandDist(def.sand[j], B.x[i], B.y[i]) < mar + 4) return { ok: false, i: i, varfor: 'sand' };
  return { ok: true };
}
R.provBana = provBana;
function knutar(G) {
  var span = G.S - G.S0;
  if (G.iW) { var W = G.s[G.iW], b2 = G.S - 30 - W; return [0, G.S0 + 30, G.S0 + (W - G.S0) * 0.5, W, W + b2 * 0.33, W + b2 * 0.7, G.S - 30, G.S + R.UT]; }
  return [0, G.S0 + 30, G.S0 + span * 0.36, G.S0 + span * 0.68, G.S - 30, G.S + R.UT];
}
R.TVA = function (K) { return !!K.G.iW; };

// ═════════ Resan ═════════
R.nyResa = function (niva, opt) {
  opt = opt || {};
  var seed = opt.seed != null ? opt.seed : (Date.now() & 0x7fffffff), r = rng(seed ^ 0x5eed);
  var del1 = opt.del1 || null, med = R.FLOTTA.filter(function (f) { return f.id !== 'ybera' || (del1 && del1.grad && del1.grad !== 'nederlag'); }).map(function (f) { return f.id; });
  var resten = med.slice(1); for (var i = resten.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = resten[i]; resten[i] = resten[j]; resten[j] = t; }
  var ordning = [med[0]].concat(resten), skador = {}, chator = {};
  ordning.forEach(function (id, k) { skador[id] = { fart: 0, eld: 0, man: 0 }; if (k > 0 && k <= 7) chator[id] = { hp: 1, sjunken: false }; });
  var ank1 = 157; if (del1 && del1.ankomst) { var p = String(del1.ankomst).split('.'); ank1 = (+p[0]) * 60 + (+p[1]) - 120; }
  var krokar = []; R.KROKAR.forEach(function (d, i) { if (d.niva[niva]) krokar.push(i); });
  return { niva: niva, seed: seed, krok: 0, krokar: krokar, ordning: ordning, pek: 0, skador: skador, chator: chator, forsening: 0, krokRes: [], ank1: ank1, del1: !!del1, yberaMed: med.indexOf('ybera') >= 0, forsok: 0, krockar: 0 };
};

R.nyKrok = function (resa, idx, forsok) {
  var def = R.KROKAR[resa.krokar[idx]], G = geo(def), niva = resa.niva, N = def.n[niva], NC = def.chator[niva];
  var ids = []; for (var i = 0; i < N; i++) ids.push(resa.ordning[(resa.pek + i) % resa.ordning.length]);
  var bas = (resa.seed * 31 + idx * 7919 + (forsok || 0) * 104729) >>> 0;
  for (var forsokG = 0; forsokG < 80; forsokG++) {
    var K = bygg(resa, def, G, ids, NC, rng(bas + forsokG * 977));
    if (K && intressant(K)) { K.gen = forsokG; return K; }
  }
  return K || bygg(resa, def, G, ids, NC, rng(bas));
};
function bygg(resa, def, G, ids, NC, r) {
  var K = { def: def, G: G, resa: resa, t: 0, fas: 'plan', skepp: [], hand: [], kontakt: {}, over: null, nC: 0 };
  var N = ids.length, ks = knutar(G);
  // vilka som har pråm på släp: de som äger en hel pråm, i slumpad ordning
  var agare = ids.filter(function (id) { return resa.chator[id] && !resa.chator[id].sjunken; });
  for (var i = agare.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = agare[i]; agare[i] = agare[j]; agare[j] = t; }
  var medChata = agare.slice(0, NC);
  // startordning längs floden (index 0 längst fram) och sidled
  var ord = ids.slice(); for (i = ord.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
  var lam = G.S0 + 90 + r() * 60, sid = [];
  function upptar(x) { return [x.lam - x.f.L / 2 - (x.ch ? R.CHATA.rep + R.CHATA.L : 0), x.lam + x.f.L / 2]; }
  for (i = 0; i < N; i++) {
    var f = R.FL[ord[i]], ch = medChata.indexOf(f.id) >= 0, mar = f.B / 2 + 12, k0 = Math.round(Math.max(0, lam) / DS), o = 0, ok = false;
    for (var tries = 0; tries < 60 && !ok; tries++) {
      if (tries && tries % 15 === 0) lam -= 30;
      k0 = Math.round(Math.max(0, lam) / DS);
      o = -G.wp[k0] + mar + r() * (G.wp[k0] + G.ws[k0] - 2 * mar);
      var jag = upptar({ f: f, ch: ch, lam: lam }); ok = true;
      for (j = 0; j < sid.length; j++) { var u = upptar(sid[j]); if (jag[1] + 12 > u[0] && jag[0] - 12 < u[1] && Math.abs(o - sid[j].o) < (f.B + sid[j].f.B) / 2 + 24) { ok = false; break; } }
    }
    sid.push({ f: f, ch: ch, o: o, lam: lam });
    if (i + 1 < N) { var nf = R.FL[ord[i + 1]]; lam -= (f.L / 2 + nf.L / 2 + (ch ? R.CHATA.rep + R.CHATA.L : 0) + 14) * (0.3 + 0.75 * r()); }
  }
  // utgångar: jämnt fördelade rännor; tilldelning med korsningar
  var wE = G.wp[G.i1] + G.ws[G.i1], ut = [];
  for (i = 0; i < N; i++) ut.push(-G.wp[G.i1] + wE * (i + 1) / (N + 1));
  var sortIn = sid.map(function (s, k) { return k; }).sort(function (a, b) { return sid[a].o - sid[b].o; });
  var perm; for (var tp = 0; tp < 30; tp++) {
    perm = sortIn.map(function (k, p) { return p; }); for (i = N - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
    var inv = 0; for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) if (perm[i] > perm[j]) inv++;
    if (inv >= Math.max(1, Math.floor(N / 2)) && (N < 3 || inv < N * (N - 1) / 2)) break;
  }
  var utFor = {}; sortIn.forEach(function (k, p) { utFor[k] = ut[perm[p]]; });
  for (i = 0; i < N; i++) {
    var sd = sid[i], vs = standard(G, sd.o, utFor[i]);
    var sk = { i: i, f: sd.f, id: sd.f.id, ord: 3, vw: R.ORD_V[3] * sd.f.vmax, lam: sd.lam, off: 0, voff: 0, st: 1, fast: 0, ute: false, borta: false, tUt: 0, chataMed: sd.ch, tau: 30 + sd.f.ton / 20, dmg: resa.skador[sd.f.id], ben2: !G.iW, sakta: 0 };
    var hitta = basta(K, sk, ks, vs);
    if (!hitta) return null;
    sk.bana = hitta; sk.lam = Math.max(sd.lam, 0);
    if (sd.ch) { sk.chata = { hp: resa.chator[sd.f.id].hp, sjunken: false, x: 0, y: 0, h: 0, vx: 0, vy: 0, k: 0 }; placeraChata(K, sk); }
    K.skepp.push(sk);
  }
  K.kanoner = [];
  var nk = def.kanoner ? def.kanoner[resa.niva] : 0;
  for (i = 0; i < nk; i++) {
    var kk = Math.round(G.i0 + (G.i1 - G.i0) * (0.25 + 0.6 * (i + r()) / Math.max(1, nk))), sida = r() < 0.5 ? -1 : 1, wk = sida < 0 ? G.wp[kk] : G.ws[kk], ok2 = sida * (wk + 22 + r() * 20);
    K.kanoner.push({ x: G.x[kk] + G.nx[kk] * ok2, y: G.y[kk] + G.ny[kk] * ok2, mal: -1, nasta: 0, miss: 0, snabbT: 0, skott: 0 });
  }
  K.kulor = []; K.rng = r;
  K.lotsTid = 0;
  K.skepp.forEach(function (sk) { var v = 0.78 * sk.f.vmax * (1 - 0.3 * sk.dmg.fart) + K.def.strom; K.lotsTid = Math.max(K.lotsTid, (G.S - sk.lam) / v + (sk.chataMed ? 8 : 0)); });
  K.lotsTid += 15;
  return K;
}
function standard(G, o0, oe) {
  if (G.iW) { var oW = o0 + (oe - o0) * 0.5; return [o0, o0, o0 + (oW - o0) * 0.5, oW, oW + (oe - oW) * 0.25, oW + (oe - oW) * 0.8, oe, oe]; }
  return [o0, o0, o0 + (oe - o0) * 0.2, o0 + (oe - o0) * 0.82, oe, oe];
}
function ben2Linjart(G, vs) { if (G.iW) { var oW = vs[3], oe = vs[6]; vs[4] = oW + (oe - oW) * 0.25; vs[5] = oW + (oe - oW) * 0.8; } return vs; }
R.ben2Linjart = ben2Linjart;
function basta(K, sk, ks, vs) {
  var G = K.G;
  function prov(v) { var B = byggBana(G, ks, v); return provBana(K, sk.f, sk.chataMed, B).ok ? B : null; }
  var B = prov(vs); if (B) return B;
  function rutnat(j1, j2, bas, efter) {
    var best = null, bd = 1e9, i1 = Math.round(ks[j1] / DS), i2 = Math.round(ks[j2] / DS);
    for (var a = -G.wp[i1] + 14; a <= G.ws[i1] - 14; a += 10) for (var b = -G.wp[i2] + 14; b <= G.ws[i2] - 14; b += 10) {
      var d = Math.abs(a - bas[j1]) + Math.abs(b - bas[j2]); if (d >= bd) continue;
      var v = bas.slice(); v[j1] = a; v[j2] = b; if (efter) efter(v); var BB = prov(v); if (BB) { best = BB; bd = d; }
    }
    return best;
  }
  if (!G.iW) return rutnat(2, 3, vs);
  B = rutnat(2, 3, vs, function (v) { ben2Linjart(G, v); }); if (B) return B;
  B = rutnat(4, 5, vs); if (B) return B;
  for (var w = -G.wp[G.iW] + 20; w <= G.ws[G.iW] - 20; w += 15) { var v2 = vs.slice(); v2[3] = w; v2[2] = (vs[0] + w) / 2; ben2Linjart(G, v2); B = rutnat(4, 5, v2); if (B) return B; }
  return null;
}
function intressant(K) {
  // standardlinjerna med Halv fart ska leda till krock, men inte inom de första 50 sekunderna
  var P = R.prognos(K, 400, 1, true);
  if (!P.konflikt.length) return false;
  var forst = P.konflikt.reduce(function (m, c) { return Math.min(m, c.t); }, 1e9);
  return forst >= 50;
}
R.knutar = knutar;

// Skjutreglage: flytta stödpunkt 1 eller 2 för fartyg i. Begränsas av svängradie, stränder och bankar.
R.satt = function (K, i, j, varde) {
  var sk = K.skepp[i], ks = sk.bana.ks, vs = sk.bana.vs.slice(), G = K.G, idx = Math.round(ks[j] / DS);
  varde = klamp(varde, -G.wp[idx] + sk.f.B / 2 + 8, G.ws[idx] - sk.f.B / 2 - 8);
  var gammal = vs[j], drar = G.iW && j === 3;
  function prov(v) { var w = vs.slice(); w[j] = v; if (drar) ben2Linjart(G, w); var B = byggBana(G, ks, w); return provBana(K, sk.f, sk.chataMed, B).ok ? B : null; }
  var B = prov(varde);
  if (!B) {
    var lo = gammal, hi = varde, bra = null;
    for (var it = 0; it < 12; it++) { var mid = (lo + hi) / 2, BB = prov(mid); if (BB) { lo = mid; bra = BB; } else hi = mid; }
    B = bra; if (!B) return { varde: gammal, begr: true };
    sk.bana = B; var w2 = vs.slice(); w2[j] = varde; if (drar) ben2Linjart(G, w2); return { varde: lo, begr: true, varfor: provBana(K, sk.f, sk.chataMed, byggBana(G, ks, w2)).varfor };
  }
  sk.bana = B; return { varde: varde, begr: false };
};
R.handtag = function (K, i, ben) {
  var sk = K.skepp[i], G = K.G, ut = [];
  (ben === 2 ? [4, 5] : [2, 3]).forEach(function (j) { var k = Math.round(sk.bana.ks[j] / DS), o = sk.bana.vs[j]; ut.push({ j: j, x: G.x[k] + G.nx[k] * o, y: G.y[k] + G.ny[k] * o, nx: G.nx[k], ny: G.ny[k], k: k, o: o }); });
  return ut;
};
R.order = function (K, i, o) { var sk = K.skepp[i]; if (!sk || sk.ute) return; sk.ord = klamp(o, R.MINORD, 4); };
R.valKlar = function (K) { if (K.fas !== 'val') return; K.skepp[K.valSk].ben2 = true; K.valSk = -1; K.fas = 'kor'; };

// ═════════ Rörelse ═════════
function bIdx(B, lam) { var a = 0, b = B.n - 1; if (lam <= 0) return 0; if (lam >= B.lam[b]) return b - 1; while (b - a > 1) { var m = (a + b) >> 1; if (B.lam[m] <= lam) a = m; else b = m; } return a; }
R.bIdx = bIdx;
function lage(B, lam, off) {
  var k = bIdx(B, lam), f = klamp((lam - B.lam[k]) / Math.max(0.01, B.lam[k + 1] - B.lam[k]), 0, 1);
  var x = B.x[k] + (B.x[k + 1] - B.x[k]) * f, y = B.y[k] + (B.y[k + 1] - B.y[k]) * f, tx = B.tx[k] + (B.tx[k + 1] - B.tx[k]) * f, ty = B.ty[k] + (B.ty[k + 1] - B.ty[k]) * f, l = Math.hypot(tx, ty) || 1;
  tx /= l; ty /= l;
  return { k: k, x: x - ty * off, y: y + tx * off, tx: tx, ty: ty, nx: -ty, ny: tx };
}
R.lage = lage;
function strom(K, k, lat) {
  var G = K.G, w = lat >= 0 ? G.ws[k] : G.wp[k];
  return G.c[k] * (1.12 - 0.42 * klamp(lat / w, -1, 1) * klamp(lat / w, -1, 1));
}
function tvar(K, x, y) {
  var t = K.def.tvar; if (!t) return null;
  var d = Math.hypot(x - t.x, y - t.y); if (d >= t.r) return null;
  var a = Math.pow(1 - d / t.r, 1.3) * t.fart; return { x: t.ux * a, y: t.uy * a };
}
R.tvar = tvar;
function vmaxE(sk) { return sk.f.vmax * (1 - 0.45 * sk.dmg.fart); }
function rorelse(K, s, dt) {
  // s: { f, dmg, tau, bana, ord, vw, lam, off, voff, fast, chataMed }
  var B = s.bana, G = K.G;
  if (s.fast > 0) { s.fast -= dt; s.vw = 0; s.vg = 0; s.st = 0; return; }
  var mal = R.ORD_V[s.ord] * vmaxE(s), tau = s.tau * (s.chataMed ? 1.4 : 1) * (mal < s.vw ? 0.75 : 1);
  s.vw += (mal - s.vw) * (1 - Math.exp(-dt / tau));
  var k = bIdx(B, s.lam), lat = B.o[k] + s.off, c = strom(K, k, lat), vg = s.vw + c;
  var st = klamp((s.vw - 0.35) / 0.9, 0, 1) * (1 - 0.6 * s.dmg.man); s.st = st;
  var kap = B.kap[k];
  // vattnet sätter mot ytterstranden i krökar; sidoström vid Tres Bocas
  var ulat = -Math.sign(G.kap[k]) * Math.min(0.42, 95 * Math.abs(G.kap[k]));
  var a = -(1 - st) * s.vw * vg * kap + (ulat - s.voff) * (1 - 0.8 * st) / 10 - st * (0.0045 * s.off + 0.14 * s.voff);
  if (K.def.tvar) { var px = B.x[k] - B.ty[k] * s.off, py = B.y[k] + B.tx[k] * s.off, u = tvar(K, px, py); if (u) a += (u.x * -B.ty[k] + u.y * B.tx[k]) * 0.05 * (1 - 0.45 * st); }
  s.voff = klamp(s.voff + a * dt, -3, 3); s.off += s.voff * dt; s.vg = vg;
  s.lam = Math.max(0, s.lam + vg * dt);
}
R.rorelse = rorelse;

function kropp(sk) {
  var p = lage(sk.bana, sk.lam, sk.off), vg = sk.vg != null ? sk.vg : sk.vw, yaw = klamp(Math.atan2(sk.voff, Math.max(1.2, Math.abs(vg))), -0.5, 0.5);
  var h = Math.atan2(p.ty, p.tx) + yaw, dx = Math.cos(h), dy = Math.sin(h), half = sk.f.L / 2, r = sk.f.B * 0.46;
  return { sk: sk, typ: 's', x: p.x, y: p.y, h: h, dx: dx, dy: dy, ax: p.x - dx * (half - r), ay: p.y - dy * (half - r), bx: p.x + dx * (half - r), by: p.y + dy * (half - r), r: r, half: half, vx: p.tx * vg + p.nx * sk.voff, vy: p.ty * vg + p.ny * sk.voff, nx: p.nx, ny: p.ny, tx: p.tx, ty: p.ty, k: p.k, m: sk.f.ton };
}
R.kropp = kropp;
function chataKropp(sk) {
  var c = sk.chata, dx = Math.cos(c.h), dy = Math.sin(c.h), half = R.CHATA.L / 2, r = R.CHATA.B * 0.5;
  return { sk: sk, typ: 'c', x: c.x, y: c.y, h: c.h, dx: dx, dy: dy, ax: c.x - dx * (half - r), ay: c.y - dy * (half - r), bx: c.x + dx * (half - r), by: c.y + dy * (half - r), r: r, half: half, vx: c.vx, vy: c.vy, m: 40 };
}
R.chataKropp = chataKropp;
function placeraChata(K, sk) {
  var p = lage(sk.bana, Math.max(0, sk.lam - sk.f.L / 2 - R.CHATA.rep - R.CHATA.L / 2), sk.off), c = sk.chata;
  c.x = p.x; c.y = p.y; c.h = Math.atan2(p.ty, p.tx); c.vx = 0; c.vy = 0; c.k = narmast(K.G, c.x, c.y, p.k);
}
function stegChata(K, sk, dt) {
  var c = sk.chata, G = K.G; if (!c || c.sjunken) return;
  c.k = narmast(G, c.x, c.y, c.k);
  var k = c.k, lat = (c.x - G.x[k]) * G.nx[k] + (c.y - G.y[k]) * G.ny[k], cv = strom(K, k, lat);
  var wx = G.tx[k] * cv, wy = G.ty[k] * cv, u = tvar(K, c.x, c.y); if (u) { wx += u.x * 0.8; wy += u.y * 0.8; }
  // pråmens egen fart dämpas mot vattnets
  c.vx += (wx - c.vx) * (1 - Math.exp(-dt / 6)); c.vy += (wy - c.vy) * (1 - Math.exp(-dt / 6));
  var ox = c.x, oy = c.y; c.x += c.vx * dt; c.y += c.vy * dt;
  var kb = kropp(sk), sx = kb.x - kb.dx * kb.half, sy = kb.y - kb.dy * kb.half;
  var bx = c.x + Math.cos(c.h) * R.CHATA.L / 2, by = c.y + Math.sin(c.h) * R.CHATA.L / 2, dx = sx - bx, dy = sy - by, d = Math.hypot(dx, dy);
  c.spand = d / R.CHATA.rep;
  if (d > R.CHATA.rep) {
    var dra = d - R.CHATA.rep; c.x += dx / d * dra; c.y += dy / d * dra;
    var mh = Math.atan2(sy - c.y, sx - c.x), dh = mh - c.h; while (dh > Math.PI) dh -= 2 * Math.PI; while (dh < -Math.PI) dh += 2 * Math.PI; c.h += dh * Math.min(1, dt * 0.9);
    c.vx = (c.x - ox) / dt; c.vy = (c.y - oy) / dt;
  }
  var cv2 = Math.hypot(c.vx, c.vy); if (cv2 > 6) { c.vx *= 6 / cv2; c.vy *= 6 / cv2; }
  // stränderna
  k = c.k = narmast(G, c.x, c.y, c.k); lat = (c.x - G.x[k]) * G.nx[k] + (c.y - G.y[k]) * G.ny[k];
  var lim = R.CHATA.B / 2 + 2;
  if (lat > G.ws[k] - lim || lat < -G.wp[k] + lim) { var ny = klamp(lat, -G.wp[k] + lim, G.ws[k] - lim) - lat; c.x += G.nx[k] * ny; c.y += G.ny[k] * ny; c.vx *= 0.6; c.vy *= 0.6; if (!c.grund) { c.hp -= 0.04; K.hand.push({ typ: 'grund', t: K.t, x: c.x, y: c.y, a: sk.id, chata: true, kraft: 0.3 }); } c.grund = true; } else c.grund = false;
  if (K.def.sand) K.def.sand.forEach(function (sb) { var dd = sandDist(sb, c.x, c.y); if (dd < lim) { var cc = Math.cos(sb.rot), ss = Math.sin(sb.rot), ex = c.x - sb.x, ey = c.y - sb.y, lx = ex * cc + ey * ss, ly = -ex * ss + ey * cc, gx = lx / (sb.rx * sb.rx), gy = ly / (sb.ry * sb.ry), gl = Math.hypot(gx, gy) || 1, nx = (gx * cc - gy * ss) / gl, ny2 = (gx * ss + gy * cc) / gl; c.x += nx * (lim - dd); c.y += ny2 * (lim - dd); c.vx *= 0.6; c.vy *= 0.6; } });
}

// ═════════ Kollisioner ═════════
function segDist(ax, ay, bx, by, cx, cy, dx, dy) {
  // närmaste punkter mellan segmenten AB och CD
  var ux = bx - ax, uy = by - ay, vx = dx - cx, vy = dy - cy, wx = ax - cx, wy = ay - cy;
  var a = ux * ux + uy * uy, b = ux * vx + uy * vy, c = vx * vx + vy * vy, d = ux * wx + uy * wy, e = vx * wx + vy * wy, D = a * c - b * b, s, t;
  if (D < 1e-6) { s = 0; t = c > 1e-6 ? klamp(e / c, 0, 1) : 0; } else { s = klamp((b * e - c * d) / D, 0, 1); t = klamp((a * e - b * d) / D, 0, 1); }
  t = c > 1e-6 ? klamp((b * s + e) / c, 0, 1) : 0; s = a > 1e-6 ? klamp((b * t - d) / a, 0, 1) : 0;
  var px = ax + ux * s, py = ay + uy * s, qx = cx + vx * t, qy = cy + vy * t;
  return { d: Math.hypot(px - qx, py - qy), px: px, py: py, qx: qx, qy: qy, s: s, t: t };
}
R.segDist = segDist;
function zon(s) { return s > 0.68 ? 'eld' : s < 0.3 ? 'man' : 'fart'; }
R.zon = zon;
function skada(K, sk, cat, d) { sk.dmg[cat] = klamp(sk.dmg[cat] + d, 0, 1); }
function kollisioner(K) {
  var kr = [];
  K.skepp.forEach(function (sk) { if (sk.borta) return; if (!sk.ute) kr.push(kropp(sk)); if (sk.chata && !sk.chata.sjunken && !sk.ute) kr.push(chataKropp(sk)); });
  var nu = {}; for (var kk in K.kontakt) if (K.kontakt[kk] > K.t - 3) nu[kk] = K.kontakt[kk];
  for (var i = 0; i < kr.length; i++) for (var j = i + 1; j < kr.length; j++) {
    var A = kr[i], Bk = kr[j];
    if (A.sk === Bk.sk && (A.typ === 'c' || Bk.typ === 'c') && A.sk.chata.spand > 0.7) continue;   // eget släp på spänd lina
    if (Math.abs(A.x - Bk.x) > A.half + Bk.half + 10 || Math.abs(A.y - Bk.y) > A.half + Bk.half + 10) continue;
    var q = segDist(A.ax, A.ay, A.bx, A.by, Bk.ax, Bk.ay, Bk.bx, Bk.by), min = A.r + Bk.r;
    if (q.d >= min) continue;
    var key = A.sk.id + A.typ + '|' + Bk.sk.id + Bk.typ;
    var nx = q.d > 0.01 ? (q.px - q.qx) / q.d : -A.dy, ny = q.d > 0.01 ? (q.py - q.qy) / q.d : A.dx;
    var stang = -((A.vx - Bk.vx) * nx + (A.vy - Bk.vy) * ny), pen = min - q.d, mA = Bk.m / (A.m + Bk.m), mB = A.m / (A.m + Bk.m);
    if (!(K.kontakt[key] > K.t - 3)) traff(K, A, Bk, q, nx, ny, stang);
    nu[key] = K.t;
    if (K.fas === 'over') return;
    flytta(A, nx * pen * mA, ny * pen * mA); flytta(Bk, -nx * pen * mB, -ny * pen * mB);
  }
  K.kontakt = nu;
}
function flytta(b, dx, dy) {
  if (b.typ === 'c') { b.sk.chata.x += dx; b.sk.chata.y += dy; return; }
  var sk = b.sk; sk.off += dx * b.nx + dy * b.ny; sk.lam = Math.max(0, sk.lam + dx * b.tx + dy * b.ty);
}
function traff(K, A, Bk, q, nx, ny, stang) {
  var x = (q.px + q.qx) / 2, y = (q.py + q.qy) / 2, sa = q.s, sb = q.t;
  var bada = A.typ === 's' && Bk.typ === 's';
  var sida = bada && ((sa > 0.72 && sb > 0.2 && sb < 0.75) || (sb > 0.72 && sa > 0.2 && sa < 0.75));
  if (bada && (stang >= R.KLOCK || (sida && stang >= R.KLOCK_SIDA))) {
    K.fas = 'over'; K.over = { a: A.sk.id, b: Bk.sk.id, x: x, y: y, kraft: stang, t: K.t, zonA: zon(sa), zonB: zon(sb) };
    K.hand.push({ typ: 'klockren', t: K.t, x: x, y: y, a: A.sk.id, b: Bk.sk.id, kraft: stang });
    return;
  }
  var d = stang < 0.3 ? 0.02 : 0.06 + 0.45 * klamp((stang - 0.3) / (R.KLOCK - 0.3), 0, 1), typ = stang < 0.3 ? 'skrap' : 'krock';
  [[A, sa, Bk], [Bk, sb, A]].forEach(function (p) {
    var b = p[0], s = p[1];
    if (b.typ === 'c') {
      var c = b.sk.chata; c.hp -= (stang >= R.KLOCK ? 1 : d * 1.6);
      if (c.hp <= 0 && !c.sjunken) { c.sjunken = true; c.hp = 0; K.hand.push({ typ: 'chata', t: K.t, x: c.x, y: c.y, a: b.sk.id }); }
      return;
    }
    var cat = zon(s), mult = s > 0.68 ? 0.6 : 1;
    skada(K, b.sk, cat, (stang >= R.KLOCK ? 0.35 : d) * mult);
    b.sk.vw *= 1 - Math.min(0.55, 0.2 + 0.22 * stang);
  });
  var mA = Bk.m / (A.m + Bk.m), mB = A.m / (A.m + Bk.m), J = Math.max(0.2, stang) * 0.8;
  if (A.typ === 's') A.sk.voff += (nx * A.nx + ny * A.ny) * J * mA; else { A.sk.chata.vx += nx * J; A.sk.chata.vy += ny * J; }
  if (Bk.typ === 's') Bk.sk.voff -= (nx * Bk.nx + ny * Bk.ny) * J * mB; else { Bk.sk.chata.vx -= nx * J; Bk.sk.chata.vy -= ny * J; }
  K.resa.krockar += typ === 'krock' ? 1 : 0;
  K.hand.push({ typ: typ, t: K.t, x: x, y: y, a: A.sk.id, b: Bk.sk.id, ac: A.typ === 'c', bc: Bk.typ === 'c', kraft: stang, zonA: zon(sa), zonB: zon(sb) });
}
function grund(K, sk) {
  var G = K.G, B = sk.bana, k = bIdx(B, sk.lam), gk = k, lat = B.o[k] + sk.off, half = sk.f.B / 2, tr = false, lim;
  if (lat + half > G.ws[gk]) { lim = G.ws[gk] - half - 2; tr = true; }
  else if (lat - half < -G.wp[gk]) { lim = -G.wp[gk] + half + 2; tr = true; }
  var kb = null;
  if (!tr && K.def.sand) { kb = kropp(sk); for (var j = 0; j < K.def.sand.length; j++) { var sb = K.def.sand[j], dd = Math.min(sandDist(sb, kb.bx, kb.by), sandDist(sb, kb.x, kb.y), sandDist(sb, kb.ax, kb.ay)); if (dd < kb.r) { tr = true; lim = null; var dsign = ((sb.x - kb.x) * kb.nx + (sb.y - kb.y) * kb.ny) > 0 ? -1 : 1; sk.off += dsign * (kb.r - dd + 3); break; } } }
  if (!tr) return;
  if (lim != null) sk.off = lim - B.o[k];
  if (sk.fast > 0) { sk.voff = 0; return; }
  var v = Math.abs(sk.vg || 0), kraft = klamp(v / 4, 0, 1);
  skada(K, sk, 'fart', 0.05 + 0.12 * kraft); if (Math.abs(sk.voff) > 0.8) skada(K, sk, 'man', 0.05);
  sk.fast = 6 + 12 * kraft; sk.vw = 0; sk.voff = 0;
  var p = lage(B, sk.lam, sk.off);
  K.hand.push({ typ: 'grund', t: K.t, x: p.x, y: p.y, a: sk.id, kraft: kraft });
}

R.steg = function (K, dt) {
  if (K.fas !== 'kor') return;
  K.t += dt;
  K.skepp.forEach(function (sk) {
    if (sk.borta) return;
    rorelse(K, sk, dt);
    if (!sk.ute && sk.lam >= K.G.S) { sk.ute = true; sk.tUt = K.t; K.hand.push({ typ: 'ute', t: K.t, a: sk.id }); }
    if (sk.ute && sk.lam >= K.G.S + R.UT - 30) sk.borta = true;
    if (!sk.ute) grund(K, sk);
    if (sk.chata) stegChata(K, sk, dt);
  });
  kollisioner(K);
  if (K.fas === 'kor') kanoner(K, dt);
  if (K.fas === 'kor' && K.G.iW) for (var i = 0; i < K.skepp.length; i++) {
    var sk = K.skepp[i]; if (sk.ben2 || sk.ute) continue;
    var lW = sk.bana.lam[K.G.iW]; if (sk.lam >= lW - Math.max(60, (sk.vg || 3) * 22)) { K.fas = 'val'; K.valSk = i; K.hand.push({ typ: 'val', t: K.t, a: sk.id }); break; }
  }
  if (K.fas === 'kor' && K.skepp.every(function (s) { return s.ute; })) { K.fas = 'klar'; K.tKlar = K.t; }
};
// Dolda kanoner på stränderna skjuter mot fartyg som går sakta. Plasken kommer närmare för varje skott,
// tills fartyget ökar farten. Då hamnar kulorna fel och kanonen ger upp.
R.SAKTA = 0.56;
function kanoner(K, dt) {
  var r = K.rng;
  K.skepp.forEach(function (sk) { if (sk.ute) return; var lang = sk.ord <= 2 && sk.vw < R.SAKTA * vmaxE(sk); sk.sakta = lang ? sk.sakta + dt : Math.max(0, sk.sakta - 2 * dt); });
  K.kanoner.forEach(function (kn, ki) {
    if (kn.mal < 0) {
      var bast = -1, bd = 430;
      K.skepp.forEach(function (sk, i) { if (sk.ute || sk.sakta < 8) return; var kb = kropp(sk), d = Math.hypot(kb.x - kn.x, kb.y - kn.y); if (d < bd) { bd = d; bast = i; } });
      if (bast >= 0) { kn.mal = bast; kn.miss = 70 + r() * 15; kn.nasta = K.t + 2 + r() * 2; kn.snabbT = 0; kn.skott = 0; K.hand.push({ typ: 'kanon', t: K.t, a: K.skepp[bast].id, x: kn.x, y: kn.y }); }
      return;
    }
    var tk = K.skepp[kn.mal], kb = kropp(tk), d = Math.hypot(kb.x - kn.x, kb.y - kn.y), lang = tk.ord <= 2 && tk.vw < (R.SAKTA + 0.04) * vmaxE(tk);   // ett fartyg som beordrats upp i fart och tar fart är svårt att träffa
    if (tk.ute || d > 480) { kn.mal = -1; return; }
    if (lang) kn.snabbT = 0; else { kn.snabbT += dt; if (kn.snabbT > 9) { kn.mal = -1; K.hand.push({ typ: 'tyst', t: K.t, a: tk.id, x: kn.x, y: kn.y }); return; } }
    if (K.t >= kn.nasta) {
      var flyg = 1 + d / 260, vinkel = r() * Math.PI * 2, mx = kb.x + kb.vx * flyg + Math.cos(vinkel) * kn.miss, my = kb.y + kb.vy * flyg + Math.sin(vinkel) * kn.miss;
      K.kulor.push({ t: K.t + flyg, x: mx, y: my, fran: ki, mal: kn.mal });
      K.hand.push({ typ: 'skott', t: K.t, x: kn.x, y: kn.y, a: tk.id, flyg: flyg });
      kn.skott++; kn.miss = lang ? Math.max(4, kn.miss * 0.6) : Math.min(140, kn.miss * 1.9); kn.nasta = K.t + 7 + r() * 2.5;
    }
  });
  for (var q = K.kulor.length - 1; q >= 0; q--) {
    var k = K.kulor[q]; if (K.t < k.t) continue; K.kulor.splice(q, 1);
    var traff = null;
    K.skepp.forEach(function (sk) { if (traff || sk.ute) return; var kb2 = kropp(sk), qd = segDist(kb2.ax, kb2.ay, kb2.bx, kb2.by, k.x, k.y, k.x, k.y); if (qd.d < kb2.r + 1.5) traff = { sk: sk, s: qd.s }; });
    if (traff) {
      var rr = r(), cat = rr < 0.4 ? 'fart' : rr < 0.7 ? 'eld' : 'man', dd = 0.1 + r() * 0.08;
      skada(K, traff.sk, cat, dd);
      K.hand.push({ typ: 'traff', t: K.t, x: k.x, y: k.y, a: traff.sk.id, zon: cat });
      var kn2 = K.kanoner[k.fran]; if (kn2) kn2.miss = 42;
    } else K.hand.push({ typ: 'plask', t: K.t, x: k.x, y: k.y, nara: K.skepp[k.mal] ? Math.hypot(kropp(K.skepp[k.mal]).x - k.x, kropp(K.skepp[k.mal]).y - k.y) : 99 });
  }
}
R.kanonerSteg = kanoner;

// Förutsägelse: var fartygen är om de behåller sina order (inga kollisioner räknas med).
R.prognos = function (K, H, dt, utanTvarsida) {
  dt = dt || 1; var n = Math.round(H / dt), spar = [], kop = [];
  K.skepp.forEach(function (sk) { kop.push({ f: sk.f, dmg: sk.dmg, tau: sk.tau, bana: sk.bana, ord: sk.ord, vw: sk.vw, lam: sk.lam, off: sk.off, voff: sk.voff, fast: sk.fast, chataMed: sk.chataMed, ute: sk.ute, id: sk.id }); spar.push([]); });
  var Kp = { G: K.G, def: K.def };
  for (var st = 1; st <= n; st++) {
    kop.forEach(function (s, i) {
      if (s.ute) { spar[i].push(null); return; }
      rorelse(Kp, s, dt); if (s.lam >= K.G.S) s.ute = true;
      var kb = kropp(s), rec = { x: kb.x, y: kb.y, h: kb.h, ax: kb.ax, ay: kb.ay, bx: kb.bx, by: kb.by, r: kb.r, vx: kb.vx, vy: kb.vy };
      if (s.chataMed) { var p = lage(s.bana, Math.max(0, s.lam - s.f.L / 2 - R.CHATA.rep - R.CHATA.L / 2), s.off), cdx = p.tx, cdy = p.ty, h2 = R.CHATA.L / 2 - R.CHATA.B / 2; rec.c = { ax: p.x - cdx * h2, ay: p.y - cdy * h2, bx: p.x + cdx * h2, by: p.y + cdy * h2, r: R.CHATA.B / 2, x: p.x, y: p.y, h: Math.atan2(cdy, cdx) }; }
      spar[i].push(rec);
    });
  }
  var konf = [];
  for (var a = 0; a < kop.length; a++) for (var b = a + 1; b < kop.length; b++) {
    for (st = 0; st < n; st++) {
      var A = spar[a][st], Bb = spar[b][st]; if (!A || !Bb) continue;
      if (Math.abs(A.x - Bb.x) > 90 || Math.abs(A.y - Bb.y) > 90) continue;
      var hit = null, list = [[A, Bb, 's', 's']];
      if (A.c) list.push([A.c, Bb, 'c', 's']); if (Bb.c) list.push([A, Bb.c, 's', 'c']);
      for (var L = 0; L < list.length && !hit; L++) { var X = list[L][0], Y = list[L][1], q = segDist(X.ax, X.ay, X.bx, X.by, Y.ax, Y.ay, Y.bx, Y.by); if (q.d < X.r + Y.r) { var nx = q.d > 0.01 ? (q.px - q.qx) / q.d : 0, ny = q.d > 0.01 ? (q.py - q.qy) / q.d : 0; hit = { x: (q.px + q.qx) / 2, y: (q.py + q.qy) / 2, stang: -((A.vx - Bb.vx) * nx + (A.vy - Bb.vy) * ny), pram: list[L][2] === 'c' || list[L][3] === 'c' }; } }
      if (hit) { konf.push({ a: a, b: b, t: (st + 1) * dt, x: hit.x, y: hit.y, stang: hit.stang, pram: hit.pram }); break; }
    }
  }
  return { spar: spar, dt: dt, konflikt: konf };
};

// Korsningar mellan linjerna (för att rita ut dem)
R.korsningar = function (K) {
  var ut = [], G = K.G;
  for (var a = 0; a < K.skepp.length; a++) for (var b = a + 1; b < K.skepp.length; b++) {
    var A = K.skepp[a].bana, Bb = K.skepp[b].bana, prev = null;
    for (var i = G.i0; i <= G.i1; i += 2) { var d = A.o[i] - Bb.o[i]; if (prev != null && (d > 0) !== (prev > 0)) ut.push({ a: a, b: b, x: (A.x[i] + Bb.x[i]) / 2, y: (A.y[i] + Bb.y[i]) / 2 }); prev = d; }
  }
  return ut;
};

R.kasta = function (K) { if (K.fas === 'plan') K.fas = 'kor'; };

// Resultat för en krök
R.krokResultat = function (K) {
  var nk = K.resa.krokar ? K.resa.krokar.length : 4, t = K.tKlar || K.t, sek = t - K.lotsTid, min = klamp(sek * R.MIN_PER_SEK * 4 / nk, -2, 60);
  return { id: K.def.id, namn: K.def.namn, tid: t, lotsTid: K.lotsTid, forseningMin: min, skepp: K.skepp.map(function (s) { return s.id; }) };
};
R.krokKlar = function (resa, K) {
  var r = R.krokResultat(K);
  K.skepp.forEach(function (sk) { if (sk.chata) { resa.chator[sk.id].hp = Math.max(0, sk.chata.hp); resa.chator[sk.id].sjunken = sk.chata.sjunken; } });
  resa.krokRes.push(r); resa.forsening += r.forseningMin; resa.krok++; resa.pek = (resa.pek + K.skepp.length) % resa.ordning.length;
  return r;
};
R.totalSkada = function (resa) {
  var s = 0; for (var id in resa.skador) { var d = resa.skador[id]; s += d.fart + d.eld + d.man; }
  for (id in resa.chator) { var c = resa.chator[id]; if (c.sjunken) s += 0.5; else s += (1 - c.hp) * 0.3; }
  return s;
};
R.klocka = function (tMin) { var m = Math.round(120 + tMin), h = Math.floor(m / 60) % 24, mm = m % 60; return (h < 10 ? '0' : '') + h + '.' + (mm < 10 ? '0' : '') + mm; };
R.betyg = function (resa) {
  var D = R.totalSkada(resa), M = resa.forsening, ank = resa.ank1 + Math.max(-8, M);
  var overr = ank <= 180 ? 3 : ank <= 240 ? 2 : ank <= 315 ? 1 : 0;
  var g = D <= 0.18 && M <= 5 ? 'lysande' : D <= 0.8 && M <= 18 ? 'seger' : 'taktisk';
  return { grad: g, skada: D, forsening: M, ankomstMin: ank, ankomst: R.klocka(ank), overraskning: overr, skador: resa.skador, chator: resa.chator, krokRes: resa.krokRes, krockar: resa.krockar, forsok: resa.forsok, yberaMed: resa.yberaMed };
};

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
