/* Fälttåget – Riachuelo, del 3: Sjöslaget.
   Regler utan DOM: floden vid Riachuelo med ön, sandbanken och strandbatteriet, fri styrning av fartygen,
   bredsidor med kulor och spridning, ramning, äntring och grundstötning, den brasilianska eskaderns beteende,
   flottans doktriner och kaptenstyper, och resultatet. Enheter: meter, sekunder (speltid), m/s.
   Skärmen ligger i ft_sjoslag_ui.js och AI-amiralen i ft_sjoslag_ai.js. */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {};
var S = FT.Sjo = {};

function klamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function vinkel(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
function gauss(r) { var u = 1 - r(), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
S.vinkel = vinkel;

S.MOMENT = {
  nod: 'riachuelo', del: 3,
  namn: 'Riachuelo, del 3: Sjöslaget',
  datum: '11 juni 1865', plats: 'Paraná vid bäcken Riachuelo, nedanför Corrientes',
  befal: 'lopez', befalNamn: 'Kommendör Pedro Ignacio Meza, ombord på Tacuarí'
};
S.TIDSSKALA = 3;
S.LANGD = 22 * 60;            // slaget varar högst 22 minuter speltid
S.ORD = ['Back', 'Stopp', 'Sakta', 'Halv', 'Full'];
S.ORD_V = [-0.38, 0, 0.38, 0.68, 1.0];

// ═════════ Fartygen ═════════
// Kanonerna enligt stridsordningen (pund). Okända bestyckningar är uppskattade och markerade.
S.PY = {
  tacuari: { namn: 'Tacuarí', L: 56, B: 17, ton: 620, vmax: 4.6, kan: [68, 68, 32, 32, 32, 32, 32, 32], trupp: 0.9 },
  paraguari: { namn: 'Paraguarí', L: 60, B: 18, ton: 730, vmax: 4.5, kan: [68, 68, 32, 32, 32, 32, 32, 32], trupp: 0.9 },
  ygurei: { namn: 'Ygureí', L: 58, B: 17, ton: 650, vmax: 4.5, kan: [68, 68, 68, 32, 32, 32, 32], trupp: 0.9 },
  olinda: { namn: 'Marqués de Olinda', kort: 'Olinda', L: 44, B: 14, ton: 300, vmax: 4.2, kan: [18, 18, 18, 18], trupp: 0.7 },
  salto: { namn: 'Salto Oriental', kort: 'Salto', L: 44, B: 14, ton: 300, vmax: 4.0, kan: [18, 18, 18, 18], trupp: 0.7 },
  jejui: { namn: 'Jejuí', L: 42, B: 13, ton: 300, vmax: 4.0, kan: [32, 32], trupp: 0.7, uppskattad: true },
  ypora: { namn: 'Yporá', L: 44, B: 14, ton: 300, vmax: 4.1, kan: [18, 18, 18, 18], trupp: 0.7, uppskattad: true },
  pirabebe: { namn: 'Pirabebé', L: 32, B: 11, ton: 150, vmax: 4.0, kan: [18], trupp: 0.5 },
  ybera: { namn: 'Yberá', L: 44, B: 14, ton: 300, vmax: 4.0, kan: [18, 18, 18, 18], trupp: 0.7, uppskattad: true }
};
S.BR = {
  amazonas: { namn: 'Amazonas', typ: 'fregatt', L: 66, B: 21, ton: 1050, vmax: 4.9, hjul: true, kan: [70, 68, 68, 68, 68, 68] },
  belmonte: { namn: 'Belmonte', typ: 'korvett', L: 54, B: 10, ton: 602, vmax: 4.4, kan: [70, 68, 68, 68, 32, 32, 32, 32] },
  jequitinhonha: { namn: 'Jequitinhonha', typ: 'korvett', L: 55, B: 10, ton: 647, vmax: 4.4, kan: [68, 68, 32, 32, 32, 32, 32] },
  beberibe: { namn: 'Beberibe', typ: 'korvett', L: 55, B: 10, ton: 637, vmax: 4.4, kan: [68, 32, 32, 32, 32, 32, 32] },
  parnaiba: { namn: 'Parnaíba', typ: 'korvett', L: 54, B: 10, ton: 602, vmax: 4.4, kan: [70, 68, 68, 32, 32, 32, 32] },
  ipiranga: { namn: 'Ipiranga', typ: 'kanonbåt', L: 42, B: 8, ton: 325, vmax: 4.2, kan: [30, 30, 30, 30, 30, 30, 30] },
  araguari: { namn: 'Araguari', typ: 'kanonbåt', L: 45, B: 8, ton: 415, vmax: 4.3, kan: [68, 68, 32, 32] },
  iguatemi: { namn: 'Iguatemi', typ: 'kanonbåt', L: 45, B: 8, ton: 406, vmax: 4.3, kan: [68, 68, 68, 32, 32] },
  mearim: { namn: 'Mearim', typ: 'kanonbåt', L: 45, B: 8, ton: 415, vmax: 4.3, kan: [68, 68, 68, 32, 32, 32, 32] }
};
S.CHATA = { L: 20, B: 8 };
S.KAPTEN = [
  { id: 'fegis', namn: 'Fegis', avst: 1.7, reträtt: 0.65, ram: 0, aentra: 0 },
  { id: 'forsiktig', namn: 'Försiktig', avst: 1.3, reträtt: 0.45, ram: 0.1, aentra: 0.3 },
  { id: 'normal', namn: 'Normal', avst: 1.0, reträtt: 0.3, ram: 0.35, aentra: 0.7 },
  { id: 'djarv', namn: 'Djärv', avst: 0.75, reträtt: 0.15, ram: 0.7, aentra: 1 },
  { id: 'hansynslos', namn: 'Hänsynslös', avst: 0.5, reträtt: 0, ram: 1, aentra: 1 }
];
S.DOKTRIN = [
  { id: 'aentring', namn: 'Äntra de ankrade', text: 'López plan: de stora fartygen lägger sig bredvid de ankrade brasilianska fartygen och äntrar. De små skjuter.' },
  { id: 'linje', namn: 'Linje efter Tacuarí', text: 'Alla följer flaggskeppet i kölvattnet och skjuter bredsidor åt det håll Tacuarí går.' },
  { id: 'avstand', namn: 'Skjut på avstånd', text: 'Håll 450–550 m till närmaste fiende och skjut. Säkert men långsamt.' },
  { id: 'skydda', namn: 'Skydda pråmarna', text: 'Stanna nära de ankrade kanonpråmarna och skjut på allt som kommer nära.' },
  { id: 'fritt', namn: 'Fritt anfall', text: 'Varje kapten väljer närmaste fiende och slåss efter sitt eget lynne.' },
  { id: 'retirera', namn: 'Dra er tillbaka', text: 'Alla utom Tacuarí går uppströms mot Humaitá.' },
  { id: 'ai', namn: 'AI-amiral (fritext)', text: 'Du skriver eller pratar in vad flottan ska göra. AI-amiralen gör om det till order ungefär var 15:e sekund.' }
];
S.BETEENDE = ['bredsida', 'ramma', 'aentra', 'folj', 'skydda', 'avstand', 'retirera', 'fritt'];

// ═════════ Kartan ═════════
// Floden går från vänster (uppströms, Corrientes) till höger (nedströms). Övre stranden är den östra, där Riachuelo mynnar.
S.KARTA = {
  pts: [[-500, 470], [0, 470], [600, 458], [1200, 452], [1700, 468], [2200, 505], [2800, 545], [3300, 560]],
  wp: [430, 430, 420, 400, 335, 300, 380, 400],      // avstånd till övre (östra) stranden
  ws: [430, 430, 440, 450, 470, 480, 450, 440],      // avstånd till nedre (västra) stranden
  oar: [{ x: 1960, y: 650, rx: 285, ry: 118, rot: 0.05, namn: 'Ön' }],
  sand: [{ x: 2140, y: 262, rx: 72, ry: 20, rot: 0.12 }],
  riachuelo: { x: 1540 },
  batteri: { x: 2230 },
  box: { x0: -150, y0: -150, x1: 2750, y1: 1080 }
};
function catmull(pts, per) {
  var ut = [];
  for (var i = 0; i < pts.length - 1; i++) {
    var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (var j = 0; j < per; j++) { var t = j / per, t2 = t * t, t3 = t2 * t, p = []; for (var d = 0; d < 2; d++) p.push(0.5 * (2 * p1[d] + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)); p.push(i + t); ut.push(p); }
  }
  var e = pts[pts.length - 1]; ut.push([e[0], e[1], pts.length - 1]); return ut;
}
var DS = 5;
function geo() {
  if (S._G) return S._G;
  var K = S.KARTA, tat = catmull(K.pts, 40), xs = [], ys = [], us = [], acc = 0, nasta = 0;
  for (var i = 0; i < tat.length - 1; i++) { var p = tat[i], q = tat[i + 1], seg = Math.hypot(q[0] - p[0], q[1] - p[1]); while (nasta <= acc + seg) { var f = (nasta - acc) / seg; xs.push(p[0] + (q[0] - p[0]) * f); ys.push(p[1] + (q[1] - p[1]) * f); us.push(p[2] + (q[2] - p[2]) * f); nasta += DS; } acc += seg; }
  var n = xs.length, G = { n: n, x: xs, y: ys, tx: [], ty: [], nx: [], ny: [], wp: [], ws: [], c: [] };
  for (i = 0; i < n; i++) {
    var i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1), dx = xs[i1] - xs[i0], dy = ys[i1] - ys[i0], l = Math.hypot(dx, dy) || 1;
    G.tx.push(dx / l); G.ty.push(dy / l); G.nx.push(-dy / l); G.ny.push(dx / l);
    var u = klamp(us[i], 0, K.pts.length - 1), k = Math.min(K.pts.length - 2, Math.floor(u)), fr = u - k, sm = fr * fr * (3 - 2 * fr);
    G.wp.push(K.wp[k] + (K.wp[k + 1] - K.wp[k]) * sm); G.ws.push(K.ws[k] + (K.ws[k + 1] - K.ws[k]) * sm);
  }
  for (i = 0; i < n; i++) G.c.push(1.0 * Math.sqrt(860 / (G.wp[i] + G.ws[i])));
  S._G = G; return G;
}
S.geo = geo;
function narmast(G, x, y, hint) {
  var a = 0, b = G.n - 1, best = 0, bd = 1e18;
  if (hint != null) { a = Math.max(0, hint - 40); b = Math.min(G.n - 1, hint + 40); }
  else { var est = Math.round((x + 500) / DS); a = Math.max(0, est - 200); b = Math.min(G.n - 1, est + 200); }
  for (var i = a; i <= b; i++) { var dx = G.x[i] - x, dy = G.y[i] - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = i; } }
  return best;
}
S.narmast = narmast;
function ellDist(e, x, y) {
  var c = Math.cos(-e.rot), s = Math.sin(-e.rot), dx = x - e.x, dy = y - e.y, lx = dx * c - dy * s, ly = dx * s + dy * c;
  var f = (lx / e.rx) * (lx / e.rx) + (ly / e.ry) * (ly / e.ry) - 1, gx = 2 * lx / (e.rx * e.rx), gy = 2 * ly / (e.ry * e.ry), g = Math.hypot(gx, gy);
  if (g < 1e-6) return -Math.min(e.rx, e.ry);
  return f > 3 ? Math.hypot(lx, ly) - Math.max(e.rx, e.ry) * 0.6 : f / g;
}
S.ellDist = ellDist;
// Hur långt är det till närmaste land (strand, ö eller sandbank)? Negativt = på land.
function frihet(x, y, hint) {
  var G = geo(), k = narmast(G, x, y, hint), lat = (x - G.x[k]) * G.nx[k] + (y - G.y[k]) * G.ny[k];
  var d = Math.min(G.wp[k] + lat, G.ws[k] - lat);
  S.KARTA.oar.forEach(function (o) { d = Math.min(d, ellDist(o, x, y)); });
  S.KARTA.sand.forEach(function (o) { d = Math.min(d, ellDist(o, x, y)); });
  return { d: d, k: k, lat: lat };
}
S.frihet = frihet;
function vatten(x, y, k) {
  var G = geo(); if (k == null) k = narmast(G, x, y);
  var lat = (x - G.x[k]) * G.nx[k] + (y - G.y[k]) * G.ny[k], w = lat < 0 ? G.wp[k] : G.ws[k], c = G.c[k] * (1.12 - 0.42 * klamp(lat / w, -1, 1) * klamp(lat / w, -1, 1)), wx = G.tx[k] * c, wy = G.ty[k] * c;
  // vattnet delar sig runt ön och sandbanken i stället för att rinna rakt in i dem
  S.KARTA.oar.concat(S.KARTA.sand).forEach(function (o) {
    var d = ellDist(o, x, y); if (d > 90) return;
    var cc = Math.cos(o.rot), ss = Math.sin(o.rot), ex = x - o.x, ey = y - o.y, lx = ex * cc + ey * ss, ly = -ex * ss + ey * cc, gx = lx / (o.rx * o.rx), gy = ly / (o.ry * o.ry), gl = Math.hypot(gx, gy) || 1;
    var nx = (gx * cc - gy * ss) / gl, ny = (gx * ss + gy * cc) / gl, in_ = wx * nx + wy * ny;
    if (in_ < 0) { var f = 1 - Math.max(0, d) / 90; wx -= nx * in_ * f * 1.1; wy -= ny * in_ * f * 1.1; }
  });
  return { x: wx, y: wy };
}
S.vatten = vatten;
function vidLat(xRef, lat) { var G = geo(), k = narmast(G, xRef, G.y[Math.round((xRef + 500) / DS)] || 470); return { x: G.x[k] + G.nx[k] * lat, y: G.y[k] + G.ny[k] * lat, k: k, h: Math.atan2(G.ty[k], G.tx[k]) }; }
S.vidLat = vidLat;
S.stranden = function (x, sida, extra) { var G = geo(), k = narmast(G, x, 470); var o = sida < 0 ? -(G.wp[k] + (extra || 0)) : G.ws[k] + (extra || 0); return { x: G.x[k] + G.nx[k] * o, y: G.y[k] + G.ny[k] * o, k: k }; };

// ═════════ Nytt slag ═════════
// opt.resa: resultatet från del 2 (skador, pråmar, ankomst, överraskning), opt.del1: maskinrummet
S.nytt = function (opt) {
  opt = opt || {};
  var r = rng(opt.seed != null ? opt.seed : (Date.now() & 0x7fffffff)), G = geo();
  var resa = opt.resa || null, d1 = opt.del1 || null;
  var overr = resa ? resa.overraskning : d1 && d1.overraskning != null ? d1.overraskning : 1;
  var ank = resa && resa.ankomstMin != null ? resa.ankomstMin : d1 && d1.ankomst ? (function () { var p = String(d1.ankomst).split('.'); return (+p[0]) * 60 + (+p[1]) - 120; })() : 180;
  var yberaMed = resa ? !!resa.yberaMed : !!(d1 && d1.grad && d1.grad !== 'nederlag');
  var B = { t: 0, r: r, overr: overr, ankomst: ank, fas: 'plan', skepp: [], chator: [], kulor: [], hand: [], kontakt: {}, batteri: [], doktrin: 'aentring', aiOrder: {}, slut: null, logg: [], stat: { traffPy: 0, traffBr: 0, skottPy: 0, skottBr: 0 } };
  // ljus: mörker före 05.00, gryning till 06.30, dag därefter; dimma om man kom sent (som i verkligheten)
  var klockMin = 120 + ank; B.klocka0 = klockMin;
  B.ljus = klockMin < 300 ? 0.1 : klockMin < 390 ? 0.1 + 0.6 * (klockMin - 300) / 90 : 0.85;
  B.dimma = overr === 0 ? 0.45 : 0;
  // Paraguays flotta i kolonn uppströms
  var ids = ['tacuari', 'paraguari', 'ygurei', 'olinda', 'salto', 'jejui', 'ypora', 'pirabebe']; if (yberaMed) ids.push('ybera');
  var x = 380;
  ids.forEach(function (id, i) {
    var f = S.PY[id], dmg = resa && resa.skador && resa.skador[id] ? resa.skador[id] : { fart: 0, eld: 0, man: 0 };
    var p = vidLat(x, (i % 2 ? 70 : -40));
    B.skepp.push(nyttSkepp(B, id, 'py', f, p.x, p.y, p.h, { fart: dmg.fart || 0, eld: dmg.eld || 0, man: dmg.man || 0 }, i === 0));
    x -= f.L + 32;
  });
  // Brasilianska eskadern för ankar längs östra stranden
  var brIds = ['belmonte', 'jequitinhonha', 'amazonas', 'beberibe', 'parnaiba', 'ipiranga', 'araguari', 'iguatemi', 'mearim'];
  var besattning = [1, 0.8, 0.5, 0.28][overr], anga = [15, 140, 290, 470][overr];
  brIds.forEach(function (id, i) {
    var f = S.BR[id], xx = 1180 + i * 75, k = narmast(G, xx, 450), lat = -(G.wp[k] - 85 - (i % 2) * 25), p = { x: G.x[k] + G.nx[k] * lat, y: G.y[k] + G.ny[k] * lat };
    var sk = nyttSkepp(B, id, 'br', f, p.x, p.y, Math.atan2(-G.ty[k], -G.tx[k]), { fart: 0, eld: 0, man: 0 });
    sk.ankrad = true; sk.besattning = besattning; sk.angaTid = anga + r() * 80 + (id === 'amazonas' ? -20 : 0); sk.ord = 1; sk.v = 0;
    B.skepp.push(sk);
  });
  B.felnavigerar = 'jequitinhonha';    // den som i verkligheten gick på grund
  // pråmarna ankras som flytande batterier på västra sidan
  var chator = resa && resa.chator ? resa.chator : null, cal = [80, 80, 68, 68, 68, 68, 68], ci = 0;
  var agare = chator ? Object.keys(chator) : ['paraguari', 'ygurei', 'olinda', 'salto', 'jejui', 'ypora', 'pirabebe'];
  agare.slice(0, 7).forEach(function (a) {
    var c = chator ? chator[a] : { hp: 1, sjunken: false };
    if (!c.sjunken) { var p = vidLat(880 + ci * 62, 170 + (ci % 2) * 60); B.chator.push({ id: 'chata' + ci, agare: a, x: p.x, y: p.y, h: p.h + Math.PI, hp: c.hp != null ? c.hp : 1, cal: cal[ci], ladd: r() * 10, status: 'ok' }); }
    ci++;
  });
  B.pramarFran2 = ci - B.chator.length;
  // strandtrupperna med 22 kanoner och raketer vid Santa Catalina (fyra grupper)
  for (var bi = 0; bi < 4; bi++) { var sp = S.stranden(S.KARTA.batteri.x - 60 + bi * 45, -1, 22); B.batteri.push({ x: sp.x, y: sp.y, ladd: 5 + bi * 4, kan: [32, 32, 32, 32, 32] }); }
  B.kaptener = {}; B.skepp.forEach(function (sk) { if (sk.sida === 'py') B.kaptener[sk.id] = 'normal'; });
  B.styrkaBr0 = B.skepp.filter(function (s) { return s.sida === 'br'; }).length;
  return B;
};
function nyttSkepp(B, id, sida, f, x, y, h, dmg, spelare) {
  var kan = f.kan.slice().sort(function (a, b) { return b - a; }), bab = [], sty = [];
  kan.forEach(function (c, i) { (i % 2 ? sty : bab).push(c); });
  if (kan.length === 1) sty.push(kan[0]);      // en svängbar kanon kan skjuta åt båda hållen
  return { id: id, sida: sida, f: f, namn: f.namn, kort: f.kort || f.namn, x: x, y: y, h: h, v: sida === 'py' ? f.vmax * 0.68 : 0, ord: 3, rod: 0, rodMal: 0,
    hp: 1, dmg: dmg, status: 'ok', ankrad: false, fast: 0, bab: bab, sty: sty, laddB: 0, laddS: 0, spelare: !!spelare,
    besattning: 1, trupp: f.trupp || 0, aentring: null, order: null, mal: null, ramPaus: 0, sjunkT: 0, k: null, sagt: {} };
}

// ═════════ Rörelse ═════════
function vmaxE(sk) { return sk.f.vmax * (1 - 0.45 * sk.dmg.fart) * (sk.hp < 0.35 ? 0.7 : 1); }
S.vmaxE = vmaxE;
function rorelse(B, sk, dt) {
  if (sk.status !== 'ok' && sk.status !== 'grund') return;
  if (sk.ankrad) { sk.v = 0; return; }
  if (sk.fast > 0) { sk.fast -= dt; sk.v = 0; if (sk.fast <= 0 && sk.status === 'grund' && !sk.permanent) { sk.status = 'ok'; loss(B, sk); } return; }
  var mal = S.ORD_V[sk.ord] * vmaxE(sk), tau = (28 + sk.f.ton / 22) * (mal < sk.v ? 0.75 : 1);
  sk.v += (mal - sk.v) * (1 - Math.exp(-dt / tau));
  sk.rod += klamp(sk.rodMal - sk.rod, -0.7 * dt, 0.7 * dt);
  var st = klamp((Math.abs(sk.v) - 0.3) / 0.9, 0, 1), Rmin = 2.2 * sk.f.L * (1 + 0.9 * sk.dmg.man);
  sk.h = vinkel(sk.h + sk.rod * (sk.v >= 0 ? 1 : -0.6) * Math.max(0.4, Math.abs(sk.v)) / Rmin * st * dt);
  var w = vatten(sk.x, sk.y, sk.k), nx = sk.x + (Math.cos(sk.h) * sk.v + w.x) * dt, ny = sk.y + (Math.sin(sk.h) * sk.v + w.y) * dt;
  var fr = frihet(nx + Math.cos(sk.h) * sk.f.L * 0.45, ny + Math.sin(sk.h) * sk.f.L * 0.45, sk.k);
  sk.k = fr.k;
  if (fr.d < 2) {
    var vg = Math.hypot(Math.cos(sk.h) * sk.v + w.x, Math.sin(sk.h) * sk.v + w.y);
    if (vg < 0.9 || sk.v < 0) {   // nuddar bara: skovelhjulen vrider fartyget bort från land
      var bL = frihet(sk.x + Math.cos(sk.h - 0.5) * sk.f.L * 0.45, sk.y + Math.sin(sk.h - 0.5) * sk.f.L * 0.45, sk.k).d, bR = frihet(sk.x + Math.cos(sk.h + 0.5) * sk.f.L * 0.45, sk.y + Math.sin(sk.h + 0.5) * sk.f.L * 0.45, sk.k).d;
      sk.h = vinkel(sk.h + (bR > bL ? 0.25 : -0.25) * dt); sk.x -= Math.cos(sk.h) * 0.6 * dt; sk.y -= Math.sin(sk.h) * 0.6 * dt; sk.v = Math.min(sk.v, 0.3); sk.vx = 0; sk.vy = 0; return;
    }
    grund(B, sk, vg); return;
  }
  var fr2 = frihet(nx, ny, sk.k); if (fr2.d < sk.f.B * 0.4) { grund(B, sk, Math.abs(sk.v)); return; }
  sk.x = nx; sk.y = ny; sk.vx = Math.cos(sk.h) * sk.v + w.x; sk.vy = Math.sin(sk.h) * sk.v + w.y;
}
function loss(B, sk) {
  // backa ut från stranden: vänd bort och flytta ut till fritt vatten
  for (var t = 0; t < 30; t++) { var fr = frihet(sk.x, sk.y, sk.k); if (fr.d > sk.f.B) break; var G = geo(), k = fr.k, lat = fr.lat, mot = lat < 0 ? 1 : -1; sk.x += G.nx[k] * mot * 4; sk.y += G.ny[k] * mot * 4; S.KARTA.oar.concat(S.KARTA.sand).forEach(function (o) { if (ellDist(o, sk.x, sk.y) < sk.f.B) { var dx = sk.x - o.x, dy = sk.y - o.y, l = Math.hypot(dx, dy) || 1; sk.x += dx / l * 4; sk.y += dy / l * 4; } }); }
  sk.v = 0;
}
function grund(B, sk, fart) {
  var hard = fart > 2.3;
  sk.v = 0; sk.vx = 0; sk.vy = 0;
  if (sk.status === 'grund' || sk.fast > 0) return;
  if (fart < 0.9) { loss(B, sk); sk.ut = B.t + 10; return; }     // nuddar bara botten och glider av
  sk.ut = B.t + 25;
  sk.status = 'grund'; sk.fast = hard ? 40 : 15;
  if (hard && sk.id === B.felnavigerar) sk.permanent = true;
  skada(B, sk, 'fart', 0.05 + 0.1 * klamp(fart / 4, 0, 1), 0.04);
  B.hand.push({ typ: 'grund', t: B.t, x: sk.x, y: sk.y, a: sk.id, hard: hard, permanent: !!sk.permanent });
}
S.backaLoss = function (B, sk) { if (sk.status === 'grund' && !sk.permanent && sk.fast < 8) { sk.status = 'ok'; sk.fast = 0; loss(B, sk); sk.h = vinkel(sk.h + Math.PI * 0.5); } };

// ═════════ Skador ═════════
function skada(B, sk, cat, d, hpd) {
  if (sk.status === 'sjunken' || sk.status === 'sjunker') return;
  sk.dmg[cat] = klamp(sk.dmg[cat] + d, 0, 1);
  sk.hp -= hpd != null ? hpd : d;
  if (sk.hp <= 0) { sk.hp = 0; sjunk(B, sk); }
}
function sjunk(B, sk) {
  if (sk.status === 'sjunker' || sk.status === 'sjunken') return;
  sk.status = 'sjunker'; sk.sjunkT = 0; sk.aentring = null;
  B.hand.push({ typ: 'sjunker', t: B.t, x: sk.x, y: sk.y, a: sk.id, sida: sk.sida });
}
function zon(s) { return s > 0.68 ? 'eld' : s < 0.3 ? 'man' : 'fart'; }
S.zon = zon;

// ═════════ Skytte ═════════
function kropp(sk) {
  var L = sk.f ? sk.f.L : S.CHATA.L, Bb = sk.f ? sk.f.B : S.CHATA.B, r = Bb * 0.46, dx = Math.cos(sk.h), dy = Math.sin(sk.h), half = L / 2;
  return { ax: sk.x - dx * (half - r), ay: sk.y - dy * (half - r), bx: sk.x + dx * (half - r), by: sk.y + dy * (half - r), r: r, half: half, dx: dx, dy: dy };
}
S.kropp = kropp;
function segDist(ax, ay, bx, by, cx, cy, dx, dy) {
  var ux = bx - ax, uy = by - ay, vx = dx - cx, vy = dy - cy, wx = ax - cx, wy = ay - cy, a = ux * ux + uy * uy, b = ux * vx + uy * vy, c = vx * vx + vy * vy, d = ux * wx + uy * wy, e = vx * wx + vy * wy, D = a * c - b * b, s, t;
  if (D < 1e-6) { s = 0; t = c > 1e-6 ? klamp(e / c, 0, 1) : 0; } else { s = klamp((b * e - c * d) / D, 0, 1); t = klamp((a * e - b * d) / D, 0, 1); }
  t = c > 1e-6 ? klamp((b * s + e) / c, 0, 1) : 0; s = a > 1e-6 ? klamp((b * t - d) / a, 0, 1) : 0;
  var px = ax + ux * s, py = ay + uy * s, qx = cx + vx * t, qy = cy + vy * t;
  return { d: Math.hypot(px - qx, py - qy), px: px, py: py, qx: qx, qy: qy, s: s, t: t };
}
S.segDist = segDist;
S.RACKVIDD = 700; S.BAG = 0.72;          // max skottvidd och halva bredsidesbågen (radianer, ca 41°)
S.LADDTID = 32;
function aktiv(sk) { return sk.status === 'ok' || sk.status === 'grund'; }
S.aktiv = aktiv;
function fiender(B, sida) { var ut = B.skepp.filter(function (s) { return s.sida !== sida && aktiv(s) && !s.erovrad; }); if (sida === 'br') B.chator.forEach(function (c) { if (c.status === 'ok') ut.push(c); }); return ut; }
S.fiender = fiender;
// Vilka mål ligger inom en bredsidas båge?
S.ibagen = function (B, sk, sida) {
  var dir = sk.h + (sida === 'sty' ? Math.PI / 2 : -Math.PI / 2), ut = [];
  fiender(B, sk.sida).forEach(function (m) { var dx = m.x - sk.x, dy = m.y - sk.y, d = Math.hypot(dx, dy); if (d > S.RACKVIDD || d < 15) return; var a = Math.abs(vinkel(Math.atan2(dy, dx) - dir)); if (a <= S.BAG) ut.push({ m: m, d: d, a: a }); });
  ut.sort(function (a, b) { return a.d - b.d; }); return ut;
};
S.eld = function (B, sk, sida) {
  if (!aktiv(sk) || sk.aentring) return false;
  var key = sida === 'sty' ? 'laddS' : 'laddB'; if (sk[key] > 0) return false;
  var mal = S.ibagen(B, sk, sida), kan = sida === 'sty' ? sk.sty : sk.bab, dir = sk.h + (sida === 'sty' ? Math.PI / 2 : -Math.PI / 2);
  var besf = sk.sida === 'br' ? sk.besattning : 1, ladd = S.LADDTID * (1 + 0.8 * sk.dmg.eld) / Math.max(0.35, besf);
  sk[key] = ladd;
  var mynX = sk.x + Math.cos(dir) * sk.f.B * 0.5, mynY = sk.y + Math.sin(dir) * sk.f.B * 0.5;
  B.hand.push({ typ: 'bredsida', t: B.t, x: mynX, y: mynY, a: sk.id, sida: sida, dir: dir, n: kan.length, spelare: sk.spelare });
  var antal = Math.max(1, Math.round(kan.length * (sk.sida === 'br' ? Math.min(1, 0.3 + sk.besattning) : 1) * (1 - 0.5 * sk.dmg.eld)));
  for (var i = 0; i < antal; i++) {
    var m = mal.length ? mal[i % Math.min(mal.length, 2)].m : null, tx, ty;
    var d = m ? Math.hypot(m.x - sk.x, m.y - sk.y) : 420, flyg = 0.6 + d / 240;
    if (m) { tx = m.x + (m.vx || 0) * flyg; ty = m.y + (m.vy || 0) * flyg; }
    else { tx = sk.x + Math.cos(dir) * 420; ty = sk.y + Math.sin(dir) * 420; }
    var sig = (6 + 0.055 * d) * (1 + 0.8 * sk.dmg.eld) * (B.ljus < 0.3 ? 1.35 : 1) * (1 + B.dimma) * (1 + 0.12 * Math.abs(sk.v)) * (sk.sida === 'br' ? 2 - Math.min(1, 0.3 + sk.besattning) : 1);
    var lx = tx + gauss(B.r) * sig, ly = ty + gauss(B.r) * sig;
    var t0 = B.t + i * 0.12 + B.r() * 0.15;
    B.kulor.push({ t0: t0, t1: t0 + flyg, x0: mynX + Math.cos(sk.h) * (i - antal / 2) * 5, y0: mynY + Math.sin(sk.h) * (i - antal / 2) * 5, x1: lx, y1: ly, cal: kan[i % kan.length], fran: sk.id, sida: sk.sida });
  }
  B.stat[sk.sida === 'py' ? 'skottPy' : 'skottBr'] += antal;
  return true;
};
function kulTraff(B, k) {
  var hit = null, best = 1e9;
  B.skepp.forEach(function (sk) { if (!aktiv(sk) || sk.id === k.fran) return; if (Math.abs(sk.x - k.x1) > 50 || Math.abs(sk.y - k.y1) > 50) return; var kb = kropp(sk), q = segDist(kb.ax, kb.ay, kb.bx, kb.by, k.x1, k.y1, k.x1, k.y1); if (q.d < kb.r + 1.5 && q.d < best) { best = q.d; hit = { sk: sk, s: q.s }; } });
  B.chator.forEach(function (c) { if (c.status !== 'ok') return; if (Math.abs(c.x - k.x1) > 20 || Math.abs(c.y - k.y1) > 20) return; var kb = kropp(c), q = segDist(kb.ax, kb.ay, kb.bx, kb.by, k.x1, k.y1, k.x1, k.y1); if (q.d < kb.r + 0.5 && q.d < best) { best = q.d; hit = { c: c }; } });
  var verkan = 0.009 * Math.sqrt(k.cal);
  if (hit && hit.sk) {
    var sk = hit.sk, cat = zon(hit.s), skal = Math.sqrt(650 / sk.f.ton);
    skada(B, sk, cat, verkan * 0.9 * skal, verkan * skal);
    if (cat === 'fart' && (sk.sida === 'py' || sk.f.hjul) && B.r() < 0.05) { skada(B, sk, 'fart', 0.25, 0.22); B.hand.push({ typ: 'panna', t: B.t, x: sk.x, y: sk.y, a: sk.id }); }
    B.stat[k.sida === 'py' ? 'traffPy' : 'traffBr']++;
    B.hand.push({ typ: 'traff', t: B.t, x: k.x1, y: k.y1, a: sk.id, zon: cat, fran: k.fran });
  } else if (hit && hit.c) {
    hit.c.hp -= verkan * 1.6; B.hand.push({ typ: 'traff', t: B.t, x: k.x1, y: k.y1, a: hit.c.id, chata: true, fran: k.fran });
    if (hit.c.hp <= 0) { hit.c.hp = 0; hit.c.status = 'sjunken'; B.hand.push({ typ: 'sjunker', t: B.t, x: hit.c.x, y: hit.c.y, a: hit.c.id, chata: true, sida: 'py' }); }
  } else {
    var land = frihet(k.x1, k.y1).d < 0;
    B.hand.push({ typ: land ? 'jord' : 'plask', t: B.t, x: k.x1, y: k.y1, cal: k.cal });
  }
}

// ═════════ Kollisioner, ramning och äntring ═════════
function kollisioner(B, dt) {
  var kr = [];
  B.skepp.forEach(function (sk) { if (sk.status === 'ok' || sk.status === 'grund' || sk.erovrad) kr.push({ o: sk, kb: kropp(sk), m: sk.f.ton, vx: sk.vx || 0, vy: sk.vy || 0, skepp: true }); });
  B.chator.forEach(function (c) { if (c.status === 'ok') kr.push({ o: c, kb: kropp(c), m: 40, vx: 0, vy: 0, skepp: false }); });
  var nu = {};
  for (var k in B.kontakt) if (B.kontakt[k] > B.t - 4) nu[k] = B.kontakt[k];
  for (var i = 0; i < kr.length; i++) for (var j = i + 1; j < kr.length; j++) {
    var A = kr[i], C = kr[j];
    if (Math.abs(A.o.x - C.o.x) > A.kb.half + C.kb.half + 10 || Math.abs(A.o.y - C.o.y) > A.kb.half + C.kb.half + 10) continue;
    var q = segDist(A.kb.ax, A.kb.ay, A.kb.bx, A.kb.by, C.kb.ax, C.kb.ay, C.kb.bx, C.kb.by), min = A.kb.r + C.kb.r;
    // äntring: båda skeppen, olika sidor, nära varandra och nästan samma fart
    if (q.d >= min) continue;
    var key = A.o.id + '|' + C.o.id, nx = q.d > 0.01 ? (q.px - q.qx) / q.d : -A.kb.dy, ny = q.d > 0.01 ? (q.py - q.qy) / q.d : A.kb.dx;
    var stang = -((A.vx - C.vx) * nx + (A.vy - C.vy) * ny), pen = min - q.d, mA = C.m / (A.m + C.m), mC = A.m / (A.m + C.m);
    if (!(nu[key] > B.t - 4) && stang > 0.25 && !(A.o.aentring || C.o.aentring)) ramning(B, A, C, q, stang);
    nu[key] = B.t;
    flyttaIsar(A, nx * pen * mA, ny * pen * mA); flyttaIsar(C, -nx * pen * mC, -ny * pen * mC);
    if (A.skepp) A.o.v *= 0.97; if (C.skepp) C.o.v *= 0.97;
  }
  B.kontakt = nu;
}
function flyttaIsar(b, dx, dy) { if (b.o.ankrad && b.skepp) { dx *= 0.3; dy *= 0.3; } b.o.x += dx; b.o.y += dy; }
function ramning(B, A, C, q, stang) {
  // den som träffar med bogen är rammaren; skadan växer med stängningsfart och massa
  var x = (q.px + q.qx) / 2, y = (q.py + q.qy) / 2;
  [[A, q.s, C, q.t], [C, q.t, A, q.s]].forEach(function (p) {
    var b = p[0], s = p[1], ann = p[2], sAnn = p[3];
    var bog = s > 0.75, annBog = sAnn > 0.75, massa = ann.m / (b.m + ann.m);
    var d = 0.09 * stang * stang * massa * 2 * (annBog && !bog ? 1.6 : bog ? 0.35 : 1) * (b.o.sida && ann.o.sida && b.o.sida === ann.o.sida ? 0.3 : 1);
    if (!b.skepp) { b.o.hp -= d * 2.5; if (b.o.hp <= 0 && b.o.status === 'ok') { b.o.status = 'sjunken'; B.hand.push({ typ: 'sjunker', t: B.t, x: b.o.x, y: b.o.y, a: b.o.id, chata: true, sida: 'py' }); } return; }
    skada(B, b.o, zon(s), d * 0.8, d);
    b.o.v *= 0.5;
  });
  B.hand.push({ typ: 'ramning', t: B.t, x: x, y: y, a: A.o.id, b: C.o.id, kraft: stang });
}
function aentringKoll(B, a, b, dt) {}
// Kan fartyget kasta änterhakar på ett brasilianskt fartyg just nu?
S.kanAentra = function (B, py) {
  if (!aktiv(py) || py.aentring || py.trupp < 0.2) return null;
  var kp = kropp(py), best = null, bd = 40;
  B.skepp.forEach(function (br) {
    if (br.sida !== 'br' || !aktiv(br) || br.erovrad) return;
    if (Math.abs(br.x - py.x) > 110 || Math.abs(br.y - py.y) > 110) return;
    var kb = kropp(br), q = segDist(kp.ax, kp.ay, kp.bx, kp.by, kb.ax, kb.ay, kb.bx, kb.by), d = q.d - kp.r - kb.r, rel = Math.hypot((py.vx || 0) - (br.vx || 0), (py.vy || 0) - (br.vy || 0));
    if (d < bd && rel < 3.2) { bd = d; best = br; }
  });
  return best;
};
S.aentra = function (B, py, br) {
  if (!br) br = S.kanAentra(B, py); if (!br) return false;
  var off = br.f.B / 2 + py.f.B / 2 + 2, s1 = { x: br.x - Math.sin(br.h) * off, y: br.y + Math.cos(br.h) * off }, s2 = { x: br.x + Math.sin(br.h) * off, y: br.y - Math.cos(br.h) * off };
  var sida = Math.hypot(py.x - s1.x, py.y - s1.y) < Math.hypot(py.x - s2.x, py.y - s2.y) ? 1 : -1;
  py.aentring = { mal: br.id, p: 0, sida: sida };
  B.hand.push({ typ: 'aentring', t: B.t, x: br.x, y: br.y, a: py.id, b: br.id });
  return true;
};
function aentringSteg(B, dt) {
  B.skepp.forEach(function (py) {
    var ae = py.aentring; if (!ae) return;
    var br = hitta(B, ae.mal);
    if (!br || !aktiv(py) || !aktiv(br)) { py.aentring = null; return; }
    // änterhakarna håller ihop fartygen långsides
    var off = br.f.B / 2 + py.f.B / 2 + 2, mx = br.x - Math.sin(br.h) * off * ae.sida, my = br.y + Math.cos(br.h) * off * ae.sida;
    py.x += (mx - py.x) * Math.min(1, dt * 1.5); py.y += (my - py.y) * Math.min(1, dt * 1.5); py.h = vinkel(py.h + vinkel(br.h - py.h) * Math.min(1, dt)); py.v = br.v; py.vx = br.vx || 0; py.vy = br.vy || 0;
    var anf = py.trupp * (0.5 + 0.5 * py.hp) * 1.25, forsv = br.besattning * (0.5 + 0.5 * br.hp);
    ae.p += dt / 22 * (anf - forsv * 0.8);
    py.trupp = Math.max(0, py.trupp - dt * 0.004 * forsv); br.besattning = Math.max(0, br.besattning - dt * 0.006 * anf);
    if (ae.p >= 1) { br.erovrad = true; br.status = 'erovrad'; br.ankrad = true; br.v = 0; py.aentring = null; B.hand.push({ typ: 'erovrad', t: B.t, x: br.x, y: br.y, a: py.id, b: br.id }); }
    else if (ae.p < -0.6 || py.trupp < 0.15) { py.aentring = null; B.hand.push({ typ: 'aentringBryts', t: B.t, a: py.id, b: br.id, avvisad: true }); }
  });
}
function hitta(B, id) { for (var i = 0; i < B.skepp.length; i++) if (B.skepp[i].id === id) return B.skepp[i]; for (i = 0; i < B.chator.length; i++) if (B.chator[i].id === id) return B.chator[i]; return null; }
S.hitta = hitta;

// ═════════ Styrning för datorns fartyg ═════════
function styrMot(B, sk, mx, my, ord, undvikVanner) {
  var mh = Math.atan2(my - sk.y, mx - sk.x), d = Math.hypot(mx - sk.x, my - sk.y);
  // känselspröt: undvik land (längre fram ju fortare fartyget går)
  var bast = mh, bpo = -1e9, rakFara = false, ignorera = sk.id === B.felnavigerar && B.r() < 0.5, marg = sk.f.B + 16, lang = 1 + Math.max(0, sk.v - 2) * 0.25;
  [-1.3, -0.9, -0.55, -0.25, 0, 0.25, 0.55, 0.9, 1.3].forEach(function (off) {
    var hh = mh + off, p = 0;
    [60, 130, 220, 320].forEach(function (L, li) { L *= lang; var fx = sk.x + Math.cos(hh) * L, fy = sk.y + Math.sin(hh) * L, fr = frihet(fx, fy, sk.k); if (fr.d < marg && !(ignorera && fr.d > -5)) p -= (4 - li) * 45; else p += Math.min(fr.d, 120) * 0.02; });
    p -= Math.abs(off) * 20;
    var rad = undvikVanner ? 65 : 40;
    B.skepp.forEach(function (o) { if (o === sk || o.sida !== sk.sida || !aktiv(o)) return; [45, 90].forEach(function (L) { var fx = sk.x + Math.cos(hh) * L, fy = sk.y + Math.sin(hh) * L, ox = o.x + (o.vx || 0) * L / 4, oy = o.y + (o.vy || 0) * L / 4, dd = Math.hypot(fx - ox, fy - oy); if (dd < rad) p -= (rad - dd) * 1.1; }); });
    if (p > bpo) { bpo = p; bast = hh; }
  });
  // fara rakt fram i nuvarande kurs?
  [70, 140].forEach(function (L) { var fr = frihet(sk.x + Math.cos(sk.h) * L * lang, sk.y + Math.sin(sk.h) * L * lang, sk.k); if (fr.d < marg * 0.7 && !ignorera) rakFara = true; });
  var diff = vinkel(bast - sk.h);
  sk.rodMal = klamp(diff * 2.4, -1, 1);
  sk.ord = ord != null ? ord : d < 40 ? 2 : 4;
  if ((bpo < -60 || rakFara) && sk.v > 2.2) sk.ord = Math.min(sk.ord, 2);
}
S.styrMot = styrMot;
function narmasteFiende(B, sk, filt) { var best = null, bd = 1e9; fiender(B, sk.sida).forEach(function (m) { if (filt && !filt(m)) return; var d = Math.hypot(m.x - sk.x, m.y - sk.y); if (d < bd) { bd = d; best = m; } }); return best; }
S.narmasteFiende = narmasteFiende;
function bredsidaStyr(B, sk, m, avst) {
  // lägg dig tvärs om målet på önskat avstånd, på den sida som har mest fritt vatten
  var dx = sk.x - m.x, dy = sk.y - m.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
  var korr = klamp((d - avst) / 150, -1, 1);
  var tA = { x: -uy, y: ux }, tB = { x: uy, y: -ux }, ttan = Math.cos(sk.h) * tA.x + Math.sin(sk.h) * tA.y >= 0 ? tA : tB;
  var gx = ttan.x - ux * korr * 1.2, gy = ttan.y - uy * korr * 1.2;
  styrMot(B, sk, sk.x + gx * 150, sk.y + gy * 150, d > avst + 200 ? 4 : 3, true);
}
function aiSkjut(B, sk) {
  if (sk.spelare || sk.aentring || !aktiv(sk)) return;
  ['bab', 'sty'].forEach(function (sida) { var key = sida === 'sty' ? 'laddS' : 'laddB'; if (sk[key] > 0) return; var m = S.ibagen(B, sk, sida); if (m.length && (m[0].d < 520 || B.r() < 0.02)) S.eld(B, sk, sida); });
}
function kaptenOf(B, sk) { var id = B.kaptener[sk.id] || 'normal'; for (var i = 0; i < S.KAPTEN.length; i++) if (S.KAPTEN[i].id === id) return S.KAPTEN[i]; return S.KAPTEN[2]; }
S.kaptenOf = kaptenOf;
// Vilken order gäller för ett paraguayanskt fartyg just nu (från doktrinen eller AI-amiralen)?
function orderFor(B, sk, idx) {
  var kap = kaptenOf(B, sk), d = B.doktrin;
  if (sk.hp < kap.reträtt && d !== 'ai') return { beteende: 'retirera' };
  if (d === 'ai') { var o = B.aiOrder[sk.id]; if (o) return o; return { beteende: 'fritt' }; }
  if (d === 'linje') return { beteende: 'folj' };
  if (d === 'avstand') return { beteende: 'avstand' };
  if (d === 'skydda') return { beteende: 'skydda' };
  if (d === 'retirera') return { beteende: 'retirera' };
  if (d === 'aentring') {
    var ankrade = B.skepp.filter(function (s) { return s.sida === 'br' && s.ankrad && aktiv(s) && !s.erovrad; });
    if (sk.trupp >= 0.6 && ankrade.length && kap.aentra > 0.2) { var m = ankrade[idx % ankrade.length]; return { beteende: 'aentra', mal: m.id }; }
    return { beteende: 'fritt' };
  }
  return { beteende: 'fritt' };
}
function motMitten(B, sk) { var G = geo(), k = Math.min(G.n - 1, (sk.k || narmast(G, sk.x, sk.y)) + 30); styrMot(B, sk, G.x[k], G.y[k], 3, true); }
function pyAI(B, sk, idx, dt) {
  if (sk.spelare || !aktiv(sk) || sk.aentring || sk.status === 'grund') return;
  if (sk.ut > B.t) { motMitten(B, sk); return; }
  var o = sk.order = orderFor(B, sk, idx), kap = kaptenOf(B, sk), fart = o.fart === 'sakta' ? 2 : o.fart === 'halv' ? 3 : o.fart === 'full' ? 4 : null;
  var mal = o.mal ? hitta(B, o.mal) : null; if (mal && (!mal.status || (mal.status !== 'ok' && mal.status !== 'grund') || mal.erovrad)) mal = null;
  var beh = o.beteende;
  if (beh === 'fritt') { mal = mal || narmasteFiende(B, sk); if (!mal) beh = 'folj'; else beh = kap.ram > 0.6 && mal.f && mal.f.ton <= sk.f.ton * 1.3 ? 'ramma' : 'bredsida'; }
  if (beh === 'retirera') { styrMot(B, sk, -400, 470, fart || 4, true); if (sk.x < -120) { sk.status = 'flytt'; B.hand.push({ typ: 'flytt', t: B.t, a: sk.id, sida: 'py' }); } return; }
  if (beh === 'folj') {
    var lista = B.skepp.filter(function (s) { return s.sida === 'py' && aktiv(s) && !s.erovrad; }), i = lista.indexOf(sk), fore = i > 0 ? lista[i - 1] : null;
    if (!fore) { mal = narmasteFiende(B, sk); if (mal) bredsidaStyr(B, sk, mal, 300 * kap.avst); return; }
    var px = fore.x - Math.cos(fore.h) * (fore.f.L / 2 + 55 + sk.f.L / 2), pyy = fore.y - Math.sin(fore.h) * (fore.f.L / 2 + 55 + sk.f.L / 2), dd = Math.hypot(px - sk.x, pyy - sk.y);
    styrMot(B, sk, px, pyy, fart || (dd > 120 ? 4 : dd > 40 ? fore.ord : Math.max(2, fore.ord - 1)), false); aiSkjut(B, sk); return;
  }
  if (beh === 'skydda') {
    var levande = B.chator.filter(function (c) { return c.status === 'ok'; }), cx = 1000, cy = 560;
    if (levande.length) { cx = 0; cy = 0; levande.forEach(function (c) { cx += c.x; cy += c.y; }); cx /= levande.length; cy /= levande.length; }
    var hot = narmasteFiende(B, sk, function (m) { return m.f && Math.hypot(m.x - cx, m.y - cy) < 520; });
    if (hot) bredsidaStyr(B, sk, hot, 260 * kap.avst); else styrMot(B, sk, cx + Math.cos(B.t * 0.02 + idx) * 140, cy - 120 + Math.sin(B.t * 0.02 + idx) * 80, fart || 2, true);
    aiSkjut(B, sk); return;
  }
  if (beh === 'avstand') { mal = mal || narmasteFiende(B, sk, function (m) { return !!m.f; }); if (mal) bredsidaStyr(B, sk, mal, 500 * Math.max(0.9, kap.avst)); aiSkjut(B, sk); return; }
  if (!mal) mal = narmasteFiende(B, sk, function (m) { return !!m.f; });
  if (!mal) { styrMot(B, sk, sk.x + 200, sk.y, 2, true); return; }
  if (beh === 'ramma' && kap.ram > 0) { var lead = Math.hypot(mal.x - sk.x, mal.y - sk.y) / Math.max(2, Math.abs(sk.v) + 1.5); styrMot(B, sk, mal.x + (mal.vx || 0) * lead, mal.y + (mal.vy || 0) * lead, 4, false); aiSkjut(B, sk); return; }
  if (beh === 'aentra' && kap.aentra > 0 && (mal.ankrad || Math.abs(mal.v) < 2.5)) {
    var ka = S.kanAentra(B, sk); if (ka && (ka.id === mal.id || ka.ankrad || Math.abs(ka.v) < 1.5)) { S.aentra(B, sk, ka); return; }
    var off2 = mal.f.B / 2 + sk.f.B / 2 + 6, s1x = mal.x - Math.sin(mal.h) * off2, s1y = mal.y + Math.cos(mal.h) * off2, s2x = mal.x + Math.sin(mal.h) * off2, s2y = mal.y - Math.cos(mal.h) * off2;
    var P = frihet(s1x, s1y).d > frihet(s2x, s2y).d ? [s1x, s1y] : [s2x, s2y], dd = Math.hypot(P[0] - sk.x, P[1] - sk.y);
    var ner = ((sk.x - P[0]) * Math.cos(mal.h) + (sk.y - P[1]) * Math.sin(mal.h)) > 0;   // ligger vi uppströms om målet (det pekar uppströms)?
    styrMot(B, sk, P[0], P[1], dd > 320 ? 3 : dd > 110 || !ner ? 2 : 1, dd > 120); if (dd > 150) aiSkjut(B, sk); return;
  }
  bredsidaStyr(B, sk, mal, 280 * kap.avst); aiSkjut(B, sk);
}
function brAI(B, sk, idx, dt) {
  if (!aktiv(sk) || sk.erovrad) return;
  // besättningen ror ut från lägret och fyller på fartygen
  sk.besattning = Math.min(1, sk.besattning + dt * 0.0012);
  if (sk.ankrad) { if (B.t >= sk.angaTid && sk.besattning > 0.45) { sk.ankrad = false; sk.v = 0; sk.ord = 3; B.hand.push({ typ: 'loss', t: B.t, a: sk.id, x: sk.x, y: sk.y }); } aiSkjut(B, sk); return; }
  if (sk.status === 'grund') { aiSkjut(B, sk); return; }
  if (sk.ut > B.t) { motMitten(B, sk); aiSkjut(B, sk); return; }
  var kvar = B.skepp.filter(function (s) { return s.sida === 'br' && aktiv(s) && !s.erovrad; }).reduce(function (a, s) { return a + s.hp; }, 0);
  if (kvar < B.styrkaBr0 * 0.4 || B.brReträtt) { B.brReträtt = true; styrMot(B, sk, 3000, 560, 4, true); if (sk.x > 2700) { sk.status = 'flytt'; B.hand.push({ typ: 'flytt', t: B.t, a: sk.id, sida: 'br' }); } return; }
  if (sk.id === 'amazonas') {
    var forlust = B.skepp.filter(function (s) { return s.sida === 'br' && !aktiv(s); }).length;
    if (!B.barrosoRam && (B.t > sk.angaTid + 200 || forlust >= 1)) { B.barrosoRam = true; B.hand.push({ typ: 'barroso', t: B.t, x: sk.x, y: sk.y }); }
    if (B.barrosoRam && sk.ramPaus <= 0) {
      var m = narmasteFiende(B, sk, function (x) { return Math.hypot(x.x - sk.x, x.y - sk.y) < 700; });
      if (m) { var lead = Math.hypot(m.x - sk.x, m.y - sk.y) / Math.max(2, Math.abs(sk.v) + 1.5); styrMot(B, sk, m.x + (m.vx || 0) * lead, m.y + (m.vy || 0) * lead, 4, false); aiSkjut(B, sk); return; }
    }
    sk.ramPaus = Math.max(0, sk.ramPaus - dt);
  }
  var mal = narmasteFiende(B, sk);
  if (!mal) { styrMot(B, sk, 1400, 420, 2, true); return; }
  bredsidaStyr(B, sk, mal, mal.f ? 260 : 320); aiSkjut(B, sk);
}

// ═════════ Pråmar och strandbatteri ═════════
function pramSteg(B, dt) {
  B.chator.forEach(function (c) {
    if (c.status !== 'ok') return; c.ladd -= dt; if (c.ladd > 0) return;
    var mal = null, bd = 650; B.skepp.forEach(function (s) { if (s.sida !== 'br' || !aktiv(s) || s.erovrad) return; var d = Math.hypot(s.x - c.x, s.y - c.y); if (d < bd) { bd = d; mal = s; } });
    if (!mal) { c.ladd = 3; return; }
    c.ladd = 45 + B.r() * 10;
    var flyg = 0.6 + bd / 240, sig = (7 + 0.05 * bd) * (B.ljus < 0.3 ? 1.3 : 1) * (1 + B.dimma);
    var t0 = B.t; B.kulor.push({ t0: t0, t1: t0 + flyg, x0: c.x, y0: c.y, x1: mal.x + (mal.vx || 0) * flyg + gauss(B.r) * sig, y1: mal.y + (mal.vy || 0) * flyg + gauss(B.r) * sig, cal: c.cal, fran: c.id, sida: 'py' });
    B.hand.push({ typ: 'pramskott', t: B.t, x: c.x, y: c.y, a: c.id }); B.stat.skottPy++;
  });
  B.batteri.forEach(function (b) {
    b.ladd -= dt; if (b.ladd > 0) return;
    var mal = null, bd = 640; B.skepp.forEach(function (s) { if (s.sida !== 'br' || !aktiv(s) || s.erovrad) return; var d = Math.hypot(s.x - b.x, s.y - b.y); if (d < bd) { bd = d; mal = s; } });
    if (!mal) { b.ladd = 3; return; }
    b.ladd = 24 + B.r() * 8; B.hand.push({ typ: 'batteri', t: B.t, x: b.x, y: b.y });
    b.kan.forEach(function (cal, i) { var flyg = 0.6 + bd / 240, sig = (8 + 0.06 * bd) * (B.ljus < 0.3 ? 1.3 : 1) * (1 + B.dimma), t0 = B.t + i * 0.2; B.kulor.push({ t0: t0, t1: t0 + flyg, x0: b.x, y0: b.y, x1: mal.x + (mal.vx || 0) * flyg + gauss(B.r) * sig, y1: mal.y + (mal.vy || 0) * flyg + gauss(B.r) * sig, cal: cal, fran: 'batteri', sida: 'py' }); });
    B.stat.skottPy += b.kan.length;
  });
}

// ═════════ Huvudsteg ═════════
S.steg = function (B, dt) {
  if (B.fas !== 'strid') return;
  B.t += dt;
  B.skepp.forEach(function (sk) { if (sk.laddB > 0) sk.laddB -= dt; if (sk.laddS > 0) sk.laddS -= dt; });
  var pyI = 0, brI = 0;
  B.skepp.forEach(function (sk) { if (sk.sida === 'py') pyAI(B, sk, pyI++, dt); else brAI(B, sk, brI++, dt); });
  B.skepp.forEach(function (sk) { if (!sk.aentring) rorelse(B, sk, dt); else { sk.x += (sk.vx || 0) * dt; sk.y += (sk.vy || 0) * dt; } });
  kollisioner(B, dt); aentringSteg(B, dt); pramSteg(B, dt);
  for (var i = B.kulor.length - 1; i >= 0; i--) { if (B.t >= B.kulor[i].t1) { kulTraff(B, B.kulor[i]); B.kulor.splice(i, 1); } }
  B.skepp.forEach(function (sk) { if (sk.status === 'sjunker') { sk.sjunkT += dt; if (sk.sjunkT > 25) sk.status = 'sjunken'; } });
  slutKoll(B);
};
function slutKoll(B) {
  var pyAkt = B.skepp.filter(function (s) { return s.sida === 'py' && aktiv(s); }), brAkt = B.skepp.filter(function (s) { return s.sida === 'br' && aktiv(s) && !s.erovrad && !s.permanent; });
  var tac = hitta(B, 'tacuari'), orsak = null;
  if (B.t >= S.LANGD) orsak = 'tid';
  else if (!brAkt.length) orsak = 'brborta';
  else if (!pyAkt.length) orsak = 'pyborta';
  else if (tac && !aktiv(tac) && tac.status !== 'grund' && !B.ignoreraTacuari) orsak = 'tacuari';
  if (orsak) { B.fas = 'slut'; B.slut = S.resultat(B, orsak); }
}
S.starta = function (B) { if (B.fas === 'plan') B.fas = 'strid'; };
S.spelare = function (B) { return hitta(B, 'tacuari'); };

// ═════════ Resultat ═════════
S.resultat = function (B, orsak) {
  function rakna(sida) { var r = { sankta: [], erovrade: [], grund: [], flydda: [], kvar: [] }; B.skepp.forEach(function (s) { if (s.sida !== sida) return; if (s.status === 'sjunker' || s.status === 'sjunken') r.sankta.push(s.namn); else if (s.erovrad) r.erovrade.push(s.namn); else if (s.status === 'grund' && s.permanent) r.grund.push(s.namn); else if (s.status === 'flytt') r.flydda.push(s.namn); else r.kvar.push(s.namn); }); return r; }
  var br = rakna('br'), py = rakna('py'), pramar = B.chator.filter(function (c) { return c.status !== 'ok'; }).length;
  var poang = 2 * br.sankta.length + 3 * br.erovrade.length + 1.5 * br.grund.length + 0.5 * br.flydda.length - 2 * py.sankta.length - 0.4 * pramar - (orsak === 'tacuari' ? 3 : 0);
  var g = poang >= 8 && orsak !== 'tacuari' ? 'lysande' : poang >= 3 ? 'seger' : poang >= -1 ? 'taktisk' : 'nederlag';
  return { orsak: orsak, grad: g, poang: poang, br: br, py: py, pramarForlorade: pramar, t: B.t, stat: B.stat, overr: B.overr };
};

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
