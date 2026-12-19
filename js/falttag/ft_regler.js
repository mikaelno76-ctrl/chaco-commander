/* Fälttåget – regler. Ren logik utan DOM, så att samma kod körs i webbläsaren
   och i Node (balanstester). Inspirerat av Panzer General: hexrutor, zoner,
   initiativ, skansning, understödseld, erfarenhet, prestige och segergrader. */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {};

// ── Terräng ──  cost: [fot, häst, hjul]; 99 = tar hela draget; 0 = omöjligt
FT.TERR = {
  '.': { id: 'campo', namn: 'Öppet fält (campo)', cost: [1, 1, 1], ent: 0, cover: 0, info: 'Lätt att röra sig, inget skydd.' },
  'p': { id: 'palmar', namn: 'Palmlund (palmar)', cost: [1, 2, 2], ent: 1, cover: 1, info: 'Lite skydd. Bromsar hästar och kanoner.' },
  'm': { id: 'monte', namn: 'Tät skog (monte)', cost: [2, 3, 99], ent: 2, cover: 2, close: true, hide: true, info: 'Bra skydd. Förband här syns bara på en rutas håll.' },
  'l': { id: 'loma', namn: 'Höjd (loma)', cost: [2, 2, 2], ent: 1, cover: 1, high: true, info: 'Ser längre och står emot anfall underifrån bättre.' },
  'e': { id: 'estero', namn: 'Träsk (estero)', cost: [99, 99, 0], ent: 0, cover: 0, bog: true, info: 'Tar hela draget att vada in i. Den som står här slåss sämre.' },
  'a': { id: 'arroyo', namn: 'Vad (arroyo)', cost: [99, 99, 99], ent: 0, cover: 0, bog: true, vatten: 1, info: 'Grunt vatten. Tar hela draget, och den som står här slåss sämre.' },
  '~': { id: 'rio', namn: 'Flod', cost: [0, 0, 0], naval: true, vatten: 2, info: 'Bara fartyg.' },
  'L': { id: 'laguna', namn: 'Lagun', cost: [0, 0, 0], vatten: 2, info: 'Oframkomlig.' },
  't': { id: 'trinchera', namn: 'Skyttegrav (trinchera)', cost: [1, 2, 2], ent: 3, cover: 2, close: true, works: true, info: 'Starkt skydd. Kavalleri biter inte på den.' },
  'f': { id: 'fuerte', namn: 'Skans (batería)', cost: [1, 2, 1], ent: 4, cover: 3, close: true, works: true, info: 'Starkaste skyddet på fältet.' },
  'c': { id: 'campamento', namn: 'Läger', cost: [1, 1, 1], ent: 1, cover: 1, info: 'Tältläger. Lite skydd.' },
  'v': { id: 'pueblo', namn: 'By (pueblo)', cost: [1, 1, 1], ent: 2, cover: 2, close: true, info: 'Hus och murar ger bra skydd.' },
  'b': { id: 'paso', namn: 'Pass genom träsket', cost: [1, 1, 1], ent: 0, cover: 0, vatten: 1, bro: true, info: 'Spång över träsket. Enda snabba vägen igenom.' }
};

FT.NAT = {
  py: { namn: 'Paraguay', sida: 'py' }, br: { namn: 'Brasilien', sida: 'al' },
  ar: { namn: 'Argentina', sida: 'al' }, uy: { namn: 'Uruguay', sida: 'al' }
};
FT.SIDA = { py: 'Paraguay', al: 'Trippelalliansen' };
FT.GRAD = { lysande: 'Lysande seger', seger: 'Seger', taktisk: 'Taktisk seger', nederlag: 'Nederlag' };

// ── Förbandstyper ──  mt: 0 fot, 1 häst, 2 hjul, 3 flod
FT.TYP = {};
function typ(id, nat, namn, kl, bild, mt, mov, ini, rng, spot, sa, ha, gd, cd, ammo, kost, x) {
  var o = { id: id, nat: nat, namn: namn, kl: kl, bild: bild, mt: mt, mov: mov, ini: ini, rng: rng, spot: spot, sa: sa, ha: ha, gd: gd, cd: cd, ammo: ammo, kost: kost };
  for (var k in x || {}) o[k] = x[k];
  FT.TYP[id] = o;
}
//   id        nat   namn                       kl     bild     mt mov ini rng spot sa  ha  gd  cd  amm kost
typ('inf_py', 'py', 'Infanteri',               'inf', 'inf',    0, 3,  3,  1,  2,   7,  2,  6,  8,  5, 10, { flinta: true, blank: true, tenaz: true, text: 'Flintlåsmusköter och bajonett. Sega i närstrid, svaga i regn.' });
typ('cav_py', 'py', 'Kavalleri',               'cav', 'cav',    1, 6,  6,  1,  3,   7,  1,  4,  5,  5, 12, { tenaz: true, text: 'Lansiärer. Krossar oskyddat fotfolk på öppet fält, värdelösa mot skyttegravar.' });
typ('art_py', 'py', 'Fältbatteri',             'art', 'art',    2, 2,  2,  2,  2,   7,  5,  3,  2,  6, 15, { stilla: true, tenaz: true, text: 'Slätborrade kanoner. Skjuter två rutor, stöttar grannar som anfalls.' });
typ('hart_py', 'py', 'Tungt batteri',          'art', 'tung',   2, 0,  2,  3,  3,  9, 10,  5,  3,  9, 20, { stilla: true, tung: true, tenaz: true, text: 'Fästningskanoner. Kan inte flyttas. Farliga även för fartyg.' });
typ('coh_py', 'py', 'Congreveraketer',         'art', 'raket',  0, 3,  3,  2,  2,   6,  1,  3,  3,  4,  9, { raket: true, tenaz: true, text: 'Raketställ. Dödar sällan men trycker ner fienden inför ett anfall.' });
typ('cha_py', 'py', 'Chata (kanonpråm)',       'nav', 'chata',  3, 1,  2,  3,  3,   7, 11,  9,  4,  6, 14, { hard: true, tenaz: true, text: 'Låg pråm med en enda grov kanon. Svår att träffa.' });
typ('vap_py', 'py', 'Hjulångare',              'nav', 'vapor',  3, 5,  4,  2,  3,   6,  6,  6,  4,  6, 16, { hard: true, tenaz: true, text: 'Beväpnad flodångare av trä.' });
typ('inf_br', 'br', 'Infanteri',               'inf', 'inf',    0, 3,  4,  1,  2,   7,  2,  6,  6,  7, 12, { text: 'Voluntários da Pátria med räfflade Minié-gevär.' });
typ('cav_br', 'br', 'Kavalleri',               'cav', 'cav',    1, 6,  6,  1,  3,   7,  1,  5,  5,  6, 13, { text: 'Ryttare från Rio Grande do Sul.' });
typ('art_br', 'br', 'Räfflat batteri',         'art', 'art',    2, 2,  3,  3,  2,  8,  6,  3,  3,  7, 18, { stilla: true, text: 'La Hitte-kanoner. Skjuter tre rutor.' });
typ('can_br', 'br', 'Kanonbåt',                'nav', 'vapor',  3, 5,  4,  2,  3,   7,  7,  7,  4,  8, 18, { hard: true, text: 'Kanonbåt av trä.' });
typ('enc_br', 'br', 'Pansarskepp',             'nav', 'pansar', 3, 4,  3,  3,  3,   8,  9, 13,  8, 10, 28, { hard: true, text: 'Järnklätt. Fältkanoner studsar mot pansaret.' });
typ('inf_ar', 'ar', 'Infanteri',               'inf', 'inf',    0, 3,  3,  1,  2,   6,  2,  6,  6,  6, 10, { text: 'Linjeinfanteri och nationalgarde.' });
typ('cav_ar', 'ar', 'Kavalleri',               'cav', 'cav',    1, 6,  5,  1,  3,   6,  1,  4,  5,  5, 11, { text: 'Argentinskt rytteri, ofta illa beridet.' });
typ('art_ar', 'ar', 'Fältbatteri',             'art', 'art',    2, 2,  2,  2,  2,   7,  5,  3,  2,  6, 15, { stilla: true, text: 'Argentinskt fältartilleri.' });
typ('cav_uy', 'uy', 'Kavalleri',               'cav', 'cav',    1, 6,  6,  1,  3,   7,  1,  4,  5,  5, 12, { text: 'Flores eskort, vana ryttare från inbördeskriget.' });
typ('inf_uy', 'uy', 'Infanteri',               'inf', 'inf',    0, 3,  4,  1,  2,   7,  2,  6,  7,  6, 12, { text: 'Flores veteraner från inbördeskriget.' });

// ── Slump (mulberry32) ──
FT.rng = function (seed) {
  var s = seed >>> 0;
  return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

// ── Hexgeometri (plana toppar, udda kolumner förskjutna nedåt) ──
var NB = [[[1, -1], [1, 0], [0, 1], [-1, 0], [-1, -1], [0, -1]], [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [0, -1]]];
FT.nb = function (G, q, r) {
  var o = NB[q & 1], ut = [];
  for (var i = 0; i < 6; i++) { var a = q + o[i][0], b = r + o[i][1]; if (a >= 0 && b >= 0 && a < G.W && b < G.H) ut.push([a, b]); }
  return ut;
};
FT.dist = function (q1, r1, q2, r2) {
  var z1 = r1 - (q1 - (q1 & 1)) / 2, z2 = r2 - (q2 - (q2 & 1)) / 2, dx = q2 - q1, dz = z2 - z1, dy = -dx - dz;
  return Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
};
FT.terr = function (G, q, r) { return FT.TERR[G.terr[r * G.W + q]]; };
function stj(u) { return Math.min(5, (u.exp / 100) | 0); }
FT.stj = stj;
function land(u) { return u.T.mt !== 3; }
function andra(s) { return s === 'py' ? 'al' : 'py'; }
FT.andra = andra;
FT.enhet = function (G, id) { for (var i = 0; i < G.enh.length; i++) if (G.enh[i].id === id) return G.enh[i]; return null; };
FT.levande = function (G, sida) { return G.enh.filter(function (u) { return u.alive && (!sida || u.sida === sida); }); };

// ── Nytt slag ──
FT.nytt = function (scen, opt) {
  opt = opt || {};
  var W = scen.karta[0].length, H = scen.karta.length, r, q;
  var G = { scen: scen, W: W, H: H, terr: [], vag: [], at: [], enh: [], mal: [], tur: 1, forst: scen.forst || 'py', spelare: opt.spelare || 'py',
    niva: opt.niva == null ? 1 : opt.niva, lera: !!scen.lera, vader: (scen.vader && scen.vader[1]) || 'klart', over: null, nid: 1, angra: null, forstKlar: {},
    prestige: { py: (scen.prestige && scen.prestige.py) || 0, al: (scen.prestige && scen.prestige.al) || 0 },
    rnd: FT.rng(opt.seed == null ? (Date.now() & 0xffffff) : opt.seed), prnd: FT.rng(777), forlust: { py: 0, al: 0 }, start: { py: 0, al: 0 } };
  G.sida = G.forst;
  for (r = 0; r < H; r++) {
    if (scen.karta[r].length !== W) throw new Error(scen.id + ': kartrad ' + r + ' har fel längd (' + scen.karta[r].length + ' i stället för ' + W + ')');
    for (q = 0; q < W; q++) { var ch = scen.karta[r][q]; if (!FT.TERR[ch]) throw new Error(scen.id + ': okänt terrängtecken "' + ch + '" på ' + q + ',' + r); G.terr.push(ch); G.vag.push(0); G.at.push(null); }
  }
  (scen.vagar || []).forEach(function (v) { v.forEach(function (p) { G.vag[p[1] * W + p[0]] = 1; }); });
  (scen.mal || []).forEach(function (m, i) { G.mal.push({ id: m.id || ('m' + i), q: m.q, r: m.r, namn: m.namn, agare: m.agare, v: m.v || 20, tagen: false, forst: m.agare }); });
  (scen.enheter || []).forEach(function (s) { FT.nyEnhet(G, s); });
  if (opt.karna) G.enh.forEach(function (u) { if (u.karna && opt.karna[u.karna]) u.exp = Math.max(u.exp, opt.karna[u.karna]); });
  if (opt.bonus) G.prestige[G.spelare] += opt.bonus;
  if (G.niva === 0) G.prestige[G.spelare] = Math.round(G.prestige[G.spelare] * 1.5);
  FT.synfalt(G);
  return G;
};

FT.maxEnt = function (G, u) {
  var t = FT.terr(G, u.q, u.r);
  if (t.bog || !land(u)) return 0;
  return (t.ent || 0) + (u.T.kl === 'cav' ? 1 : 2);
};

FT.nyEnhet = function (G, s) {
  var T = FT.TYP[s[0]], o = s[4] || {};
  if (!T) throw new Error('Okänd förbandstyp ' + s[0]);
  var u = { id: G.nid++, typ: s[0], T: T, nat: T.nat, sida: FT.NAT[T.nat].sida, namn: s[1], q: s[2], r: s[3], str: o.str || 10, exp: o.exp || 0, ent: 0,
    ammo: T.ammo, moved: false, fired: false, supp: 0, alive: true, face: T.nat === 'py' ? 1 : -1, res: !!o.res, kol: o.kol || '', karna: o.karna || null, synlig: false };
  if (u.sida !== G.spelare) { if (G.niva === 0) u.str = Math.max(3, u.str - 2); if (G.niva === 2) u.exp += 100; }
  var p = narmastFri(G, u, u.q, u.r); u.q = p[0]; u.r = p[1]; u.post = [u.q, u.r];
  u.ent = Math.min(FT.maxEnt(G, u), (FT.terr(G, u.q, u.r).ent || 0) + (o.grav || 0));
  G.at[u.r * G.W + u.q] = u; G.enh.push(u); G.start[u.sida] += u.str;
  return u;
};
function narmastFri(G, u, q, r) {
  var sedd = {}, ko = [[q, r]]; sedd[r * G.W + q] = 1;
  while (ko.length) {
    var c = ko.shift(), i = c[1] * G.W + c[0];
    if (!G.at[i] && FT.kostnad(G, u, c[0], c[1])) return c;
    FT.nb(G, c[0], c[1]).forEach(function (n) { var j = n[1] * G.W + n[0]; if (!sedd[j]) { sedd[j] = 1; ko.push(n); } });
  }
  throw new Error('Ingen ledig ruta för ' + u.namn);
}

// ── Sikt ──
FT.sikt = function (G, u) { return u.T.spot + (FT.terr(G, u.q, u.r).high ? 1 : 0); };
FT.synfalt = function (G) {
  var W = G.W, n = W * G.H, lev = FT.levande(G);
  G.synHex = { py: new Uint8Array(n), al: new Uint8Array(n) };
  lev.forEach(function (u) {
    var sp = FT.sikt(G, u), a = G.synHex[u.sida];
    for (var r = Math.max(0, u.r - sp - 1); r <= Math.min(G.H - 1, u.r + sp + 1); r++)
      for (var q = Math.max(0, u.q - sp); q <= Math.min(W - 1, u.q + sp); q++)
        if (FT.dist(u.q, u.r, q, r) <= sp) a[r * W + q] = 1;
  });
  lev.forEach(function (e) {
    var gomd = !!FT.terr(G, e.q, e.r).hide; e.synlig = false;
    for (var i = 0; i < lev.length; i++) {
      var u = lev[i]; if (u.sida === e.sida) continue;
      var d = FT.dist(u.q, u.r, e.q, e.r);
      if (d <= FT.sikt(G, u) && (!gomd || d <= 1)) { e.synlig = true; break; }
    }
  });
};

// ── Förflyttning ──
FT.kostnad = function (G, u, q, r) {
  var i = r * G.W + q, t = FT.TERR[G.terr[i]], mt = u.T.mt;
  if (mt === 3) return t.naval ? 1 : 0;
  if (t.vatten === 2) return 0;
  if (G.vag[i]) return 1;
  var c = t.cost[mt];
  if (c === 1 && G.lera && t.id === 'campo') c = 1.5;
  return c;
};
function zon(G, u, q, r) {       // står en synlig fiende intill rutan?
  var nb = FT.nb(G, q, r);
  for (var i = 0; i < nb.length; i++) { var e = G.at[nb[i][1] * G.W + nb[i][0]]; if (e && e.sida !== u.sida && e.synlig && land(e) === land(u)) return true; }
  return false;
}
FT.fiendeIntill = function (G, u) { return zon(G, u, u.q, u.r); };

// Rutor förbandet kan nå: { index: {c: kostnad, f: från-index, stopp: får stanna} }
FT.rackvidd = function (G, u) {
  var W = G.W, start = u.r * W + u.q, MP = u.T.mov, best = {}, open = [start];
  best[start] = { c: 0, f: -1, stopp: true };
  if (u.moved || !MP) return best;
  while (open.length) {
    var bi = 0, k;
    for (k = 1; k < open.length; k++) if (best[open[k]].c < best[open[bi]].c) bi = k;
    var i = open.splice(bi, 1)[0], c = best[i].c, q = i % W, r = (i / W) | 0;
    if (i !== start && zon(G, u, q, r)) continue;
    var nb = FT.nb(G, q, r);
    for (k = 0; k < nb.length; k++) {
      var j = nb[k][1] * W + nb[k][0], occ = G.at[j];
      if (occ && occ.sida !== u.sida && occ.synlig) continue;
      var kost = FT.kostnad(G, u, nb[k][0], nb[k][1]), nc;
      if (!kost) continue;
      if (kost >= 99) { if (c > 0) continue; nc = MP; } else nc = c + kost;
      if (nc > MP + 1e-9) continue;
      if (!best[j] || nc < best[j].c - 1e-9) { best[j] = { c: nc, f: i, stopp: !(occ && occ.sida === u.sida) }; if (open.indexOf(j) < 0) open.push(j); }
    }
  }
  return best;
};

FT.flytta = function (G, u, q, r, rv) {
  var W = G.W, mal = r * W + q; rv = rv || FT.rackvidd(G, u);
  if (!rv[mal] || !rv[mal].stopp || mal === u.r * W + u.q) return null;
  var vag = [], i, ev = [], fran = { q: u.q, r: u.r, ent: u.ent, face: u.face };
  for (i = mal; i !== -1; i = rv[i].f) vag.unshift(i);
  var gatt = [vag[0]], sistaFri = vag[0], bakhall = null, nya = [], stopp = false;
  var dolda = G.enh.filter(function (e) { return e.alive && e.sida !== u.sida && !e.synlig; });
  for (var s = 1; s < vag.length && !stopp; s++) {
    var j = vag[s], occ = G.at[j];
    if (occ && occ.sida !== u.sida) { bakhall = occ; break; }
    u.q = j % W; u.r = (j / W) | 0; gatt.push(j);
    if (!occ) sistaFri = j;
    var sp = FT.sikt(G, u);
    for (var d = dolda.length - 1; d >= 0; d--) {
      var e = dolda[d], dd = FT.dist(u.q, u.r, e.q, e.r);
      if (dd <= sp && (!FT.terr(G, e.q, e.r).hide || dd <= 1)) { e.synlig = true; nya.push(e.id); dolda.splice(d, 1); if (dd <= 1 && land(e) === land(u)) stopp = true; }
    }
  }
  while (gatt.length > 1 && gatt[gatt.length - 1] !== sistaFri) gatt.pop();   // får inte stanna på en egen ruta
  G.at[fran.r * W + fran.q] = null;
  u.q = sistaFri % W; u.r = (sistaFri / W) | 0; G.at[sistaFri] = u;
  u.moved = true;
  if (gatt.length > 1) {
    u.ent = FT.terr(G, u.q, u.r).ent || 0; if (u.ent > FT.maxEnt(G, u)) u.ent = FT.maxEnt(G, u);
    var x0 = (gatt[gatt.length - 2] % W), x1 = u.q; if (x1 !== x0) u.face = x1 > x0 ? 1 : -1;
  }
  ev.push({ t: 'flytt', id: u.id, vag: gatt });
  if (nya.length) ev.push({ t: 'upptackt', ids: nya, av: u.id });
  var tog = null;
  if (land(u)) G.mal.forEach(function (m) {
    if (m.q === u.q && m.r === u.r && m.agare !== u.sida) { m.agare = u.sida; m.tagen = m.tagen || u.sida !== m.forst; G.prestige[u.sida] += m.v; tog = m; ev.push({ t: 'mal', mal: m.id, sida: u.sida, v: m.v }); }
  });
  FT.synfalt(G);
  if (bakhall) { u.fired = true; ev.push(FT.strid(G, bakhall, u, { bakhall: true })); }
  G.angra = (nya.length || bakhall || tog || gatt.length < 2) ? null : { id: u.id, q: fran.q, r: fran.r, ent: fran.ent, face: fran.face };
  return ev;
};
FT.angra = function (G) {
  var a = G.angra, u = a && FT.enhet(G, a.id);
  if (!u || !u.alive || u.fired) return false;
  G.at[u.r * G.W + u.q] = null; u.q = a.q; u.r = a.r; u.ent = a.ent; u.face = a.face; u.moved = false; G.at[u.r * G.W + u.q] = u;
  G.angra = null; FT.synfalt(G); return true;
};

// ── Strid ──
FT.kanSkjuta = function (A, D) { return A.T.kl === 'art' || A.T.kl === 'nav' || land(D); };
FT.kanAnfalla = function (G, A, D, aq, ar) {
  if (!A.alive || !D.alive || A.sida === D.sida || A.fired || A.ammo <= 0 || !D.synlig || !FT.kanSkjuta(A, D)) return false;
  var flyttar = aq != null && (aq !== A.q || ar !== A.r);
  if (A.T.stilla && (A.moved || flyttar)) return false;
  return FT.dist(aq == null ? A.q : aq, ar == null ? A.r : ar, D.q, D.r) <= A.T.rng;
};
FT.malFor = function (G, u) { return G.enh.filter(function (e) { return FT.kanAnfalla(G, u, e); }); };

function anfall(G, X, Y, k) {   // X skjuter på Y
  var T = X.T, v = (Y.T.hard ? T.ha : T.sa) + stj(X);
  if (k.tX.bog && land(X)) v -= 2;
  if (G.vader === 'regn' && T.flinta) v -= 2;
  if (k.d === 1 && !k.svar && !k.stod) {
    if (T.kl === 'cav') { if (k.tY.close || k.tY.works || k.tY.bog || Y.ent >= 3) v -= 3; else if (Y.ent <= 1 && Y.T.kl !== 'cav') v += 3; }
    if (T.blank) v += (k.tY.close || k.tY.works) ? 2 : 1;
    v += Math.min(2, k.omf || 0);
  }
  if (k.d > 1) { v -= (k.tY.cover || 0); if (!land(X) && k.tY.works) v -= 2; }
  if (k.bakhall) v += 3;
  return v;
}
function forsvar(G, Y, X, k) {  // Y blir beskjuten av X
  var T = Y.T, nar = k.d === 1 && !k.stod && (((X.T.kl === 'inf' || X.T.kl === 'cav') && (k.tY.close || k.tY.works)) || (X.T.kl === 'cav' && T.kl === 'art'));
  var v = (nar ? T.cd : T.gd) + stj(Y) + (k.oskyddad ? 0 : Y.ent);
  if (k.tY.bog && land(Y)) v -= 2;
  if (k.tY.high && !k.tX.high && k.d === 1) v += 1;
  return v;
}
function eld(n, diff, rnd, dod, tryck) {   // n skott; returnerar {f: stupade, s: nedtryckta}
  var f = 0, s = 0;
  for (var i = 0; i < n; i++) {
    var t = 1 + Math.floor(rnd() * 20);
    if (t === 20 || (t > 1 && t + diff >= dod)) f++; else if (t === 19 || (t > 1 && t + diff >= tryck)) s++;
  }
  return { f: f, s: s };
}
function omfattning(G, A, D, aq, ar) {    // egna förband (utöver anfallaren) intill försvararen
  var n = 0;
  FT.nb(G, D.q, D.r).forEach(function (p) { var e = G.at[p[1] * G.W + p[0]]; if (e && e !== A && e.sida === A.sida && land(e) && !(p[0] === aq && p[1] === ar)) n++; });
  return n;
}

// Räknar ut en strid utan att ändra något. o: {aq, ar: anfallarens tänkta ruta, bakhall}
FT.strid_sim = function (G, A, D, rnd, o) {
  o = o || {};
  var aq = o.aq == null ? A.q : o.aq, ar = o.ar == null ? A.r : o.ar, d = FT.dist(aq, ar, D.q, D.r);
  var tA = FT.terr(G, aq, ar), tD = FT.terr(G, D.q, D.r), fjarr = d > 1;
  var res = { fjarr: fjarr, stod: [], aF: 0, dF: 0, dS: 0, forst: 'S', seg: false, svar: false, retratt: false };
  var aStr = A.str, dStr = D.str, i;
  if (!fjarr && !o.bakhall) {    // understödseld: försvararens bästa batteri intill honom
    var bast = null;
    for (i = 0; i < G.enh.length; i++) {
      var e = G.enh[i];
      if (!e.alive || e.sida !== D.sida || e === D || e.T.rng < 2 || e.ammo <= 0 || !FT.kanSkjuta(e, A)) continue;
      if (FT.dist(e.q, e.r, D.q, D.r) > 1 || FT.dist(e.q, e.r, aq, ar) > e.T.rng) continue;
      if (!bast || e.T.sa * (e.str - e.supp) > bast.T.sa * (bast.str - bast.supp)) bast = e;
    }
    if (bast) {
      var tS = FT.terr(G, bast.q, bast.r);
      var vs = anfall(G, bast, A, { d: 2, tX: tS, tY: { cover: 0 }, stod: true }) - forsvar(G, A, bast, { d: 2, tY: tA, tX: tS, stod: true, oskyddad: true });
      var st = eld(Math.ceil(Math.max(0, bast.str - bast.supp) / 2), vs, rnd, bast.T.raket ? 17 : 14, bast.T.raket ? 8 : 11);
      st.f = Math.min(st.f, aStr); aStr -= st.f; res.aF += st.f; res.stod.push({ id: bast.id, f: st.f });
    }
  }
  var laddar = A.T.kl === 'cav' && d === 1 && !(tD.close || tD.works || tD.bog || D.ent >= 3) && D.ent <= 1 && D.T.kl !== 'cav';
  var vA = anfall(G, A, D, { d: d, tX: tA, tY: tD, bakhall: o.bakhall, omf: fjarr ? 0 : omfattning(G, A, D, aq, ar) }), fD = forsvar(G, D, A, { d: d, tY: tD, tX: tA });
  var dodA = fjarr ? (A.T.raket ? 19 : 18) : 14, tryckA = fjarr ? (A.T.raket ? 8 : 9) : 11;
  if (fjarr) {
    var a0 = eld(Math.max(0, aStr - A.supp), vA - fD, rnd, dodA, tryckA);
    res.dF = Math.min(a0.f, dStr); res.dS = Math.min(a0.s, dStr - res.dF); res.forst = 'A';
    return res;
  }
  var kanSvara = FT.kanSkjuta(D, A) && (D.ammo > 0 || D.T.kl === 'inf' || D.T.kl === 'cav');
  var vD = anfall(G, D, A, { d: d, tX: tD, tY: tA, svar: true }), fA = forsvar(G, A, D, { d: d, tY: tA, tX: tD, oskyddad: true });
  if (!o.bakhall && D.T.kl === 'inf' && D.ent >= 3 && D.ammo > 0 && rnd() < (D.ent - stj(A)) * 0.1) { res.seg = true; vD += 3; vA -= 2; }
  var iA = A.T.ini + (laddar ? 2 : 0) + (A.T.blank ? 2 : 0) + (o.bakhall ? 4 : 0) - (tA.bog ? 3 : 0) + Math.floor(rnd() * 3);
  var iD = D.T.ini + (D.ent >= 2 ? 2 : 0) + (tD.close ? 1 : 0) - (tD.bog ? 2 : 0) + Math.floor(rnd() * 3) + (res.seg ? 99 : 0);
  var svarsDel = D.ammo > 0 ? 1 : 1 / 3;
  function skjutA(n) { var x = eld(Math.max(0, n), vA - fD, rnd, dodA, tryckA); x.f = Math.min(x.f, dStr); return x; }
  function skjutD(n) { if (!kanSvara) return { f: 0, s: 0 }; var x = eld(Math.max(0, Math.round(n * svarsDel)), vD - fA, rnd, 14, 11); x.f = Math.min(x.f, aStr); return x; }
  var a, b;
  if (iA > iD) { a = skjutA(aStr - A.supp); b = skjutD(dStr - a.f - D.supp - a.s); res.forst = 'A'; }
  else if (iD > iA) { b = skjutD(dStr - D.supp); a = skjutA(aStr - b.f - A.supp - b.s); res.forst = 'D'; }
  else { a = skjutA(aStr - A.supp); b = skjutD(dStr - D.supp); }
  res.svar = kanSvara; res.dF = a.f; res.dS = a.s; res.aF += b.f;
  var kvar = dStr - a.f;
  if (kvar > 0) {
    var allaNere = kvar - D.supp - a.s <= 0, tungt = a.f >= 3 && a.f >= res.aF + 2;
    if (allaNere || (tungt && D.ent < 3 && !(D.T.tenaz && rnd() < 0.5))) res.retratt = true;
  }
  return res;
};
FT.uppskatta = function (G, A, D, n, o) {
  var s = { aF: 0, dF: 0, dS: 0, dod: 0, adod: 0 };
  for (var i = 0; i < n; i++) { var x = FT.strid_sim(G, A, D, G.prnd, o); s.aF += x.aF; s.dF += x.dF; s.dS += x.dS; if (x.dF >= D.str) s.dod++; if (x.aF >= A.str) s.adod++; }
  s.aF /= n; s.dF /= n; s.dS /= n; s.dod /= n; s.adod /= n; return s;
};

function doda(G, u) {
  u.alive = false; u.str = 0; G.at[u.r * G.W + u.q] = null;
  G.prestige[andra(u.sida)] += Math.round(u.T.kost / 2);
}
FT.strid = function (G, A, D, o) {
  o = o || {};
  var res = FT.strid_sim(G, A, D, G.rnd, o), W = G.W;
  var ev = { t: 'strid', a: A.id, d: D.id, res: res, aq: A.q, ar: A.r, dq: D.q, dr: D.r, bakhall: !!o.bakhall, aFore: A.str, dFore: D.str };
  res.stod.forEach(function (s) { var e = FT.enhet(G, s.id); e.ammo--; e.exp = Math.min(500, e.exp + 5 * s.f + 2); });
  A.str -= res.aF; D.str -= res.dF; G.forlust[A.sida] += res.aF; G.forlust[D.sida] += res.dF;
  if (res.fjarr) D.supp = Math.min(Math.max(0, D.str), D.supp + res.dS);
  A.ammo = Math.max(0, A.ammo - 1); if (res.svar && D.ammo > 0) D.ammo--;
  if (!o.bakhall) { A.fired = true; if (A.T.stilla) A.moved = true; }
  A.exp = Math.min(500, A.exp + 6 * res.dF + 3); D.exp = Math.min(500, D.exp + 6 * res.aF + 2);
  var golv = FT.terr(G, D.q, D.r).works ? 1 : 0; if (D.ent > golv) D.ent--;
  if (A.q !== D.q) { A.face = D.q > A.q ? 1 : -1; D.face = -A.face; }
  if (D.str <= 0) { doda(G, D); ev.dDod = true; }
  if (A.str <= 0) { doda(G, A); ev.aDod = true; }
  if (res.retratt && D.alive) {
    var bast = null, bp = -1e9;
    if (D.T.mov > 0) FT.nb(G, D.q, D.r).forEach(function (p) {
      var j = p[1] * W + p[0];
      if (G.at[j] || !FT.kostnad(G, D, p[0], p[1]) || FT.dist(p[0], p[1], ev.aq, ev.ar) < 2) return;
      var po = (FT.terr(G, p[0], p[1]).cover || 0) - (FT.terr(G, p[0], p[1]).bog ? 2 : 0), nb2 = FT.nb(G, p[0], p[1]);
      for (var k = 0; k < nb2.length; k++) { var e = G.at[nb2[k][1] * W + nb2[k][0]]; if (e && e.sida !== D.sida && land(e) === land(D)) po -= 3; }
      if (po > bp) { bp = po; bast = p; }
    });
    if (bast) {
      G.at[D.r * W + D.q] = null; D.q = bast[0]; D.r = bast[1]; G.at[D.r * W + D.q] = D; D.ent = Math.min(FT.maxEnt(G, D), FT.terr(G, D.q, D.r).ent || 0);
      ev.retratt = bast;
    } else if (D.T.tenaz && D.T.mov > 0) { D.str -= 1; G.forlust[D.sida]++; ev.fast = true; if (D.str <= 0) { doda(G, D); ev.dDod = true; } }
    else { G.forlust[D.sida] += D.str; doda(G, D); ev.dDod = true; ev.kapitulerar = true; }
  }
  ev.aEfter = A.str; ev.dEfter = D.str;
  G.angra = null;
  FT.synfalt(G);
  return ev;
};

// ── Underhåll ──
FT.kanFyllaPa = function (G, u) { return u.alive && !u.moved && !u.fired && u.ammo < u.T.ammo; };
FT.fyllPa = function (G, u) {
  var n = u.T.ammo - u.ammo; if (FT.fiendeIntill(G, u)) n = Math.ceil(n / 2);
  u.ammo += n; u.moved = u.fired = true; G.angra = null;
  return { t: 'fyll', id: u.id, n: n };
};
FT.forstarkAntal = function (G, u) {
  var n = Math.min(10 - u.str, FT.fiendeIntill(G, u) ? 2 : 10), pris = u.T.kost / 2;
  return Math.max(0, Math.min(n, Math.floor(G.prestige[u.sida] / pris)));
};
FT.forstarkPris = function (G, u) { return Math.ceil(FT.forstarkAntal(G, u) * u.T.kost / 2); };
FT.kanForstarka = function (G, u) { return u.alive && !u.moved && !u.fired && u.str < 10 && FT.forstarkAntal(G, u) > 0; };
FT.forstark = function (G, u) {
  var n = FT.forstarkAntal(G, u), pris = Math.ceil(n * u.T.kost / 2);
  G.prestige[u.sida] -= pris; u.exp = Math.round(u.exp * u.str / (u.str + n)); u.str += n; u.moved = u.fired = true; G.angra = null;
  return { t: 'forstark', id: u.id, n: n, pris: pris };
};

// ── Turordning och seger ──
FT.dom = function (G, helTur) {
  var sc = G.scen, S = sc.seger, P = S.sida || 'py', E = andra(P);
  var mina = G.mal.filter(function (m) { return m.agare === P; }).length, alla = G.mal.length;
  var levP = FT.levande(G, P).length, levE = FT.levande(G, E).length;
  function tidig() { return G.tur <= S.lysande ? 'lysande' : G.tur <= S.seger ? 'seger' : 'taktisk'; }
  function slut(n) { for (var k = 0; k < S.slut.length; k++) if (n >= S.slut[k][0]) return S.slut[k][1]; return 'nederlag'; }
  if (sc.dom) { var g = sc.dom(G, helTur, { mina: mina, alla: alla, levP: levP, levE: levE, P: P }); if (g !== undefined) return g; }
  if (!levP) return 'nederlag';
  if (S.typ === 'ta') { if (mina === alla || !levE) return tidig(); }
  else { if (mina === 0) return 'nederlag'; if (!levE) return slut(mina); }
  if (helTur && G.tur >= sc.turer) return slut(mina);
  return null;
};
FT.slutaTur = function (G) {
  var ev = [], s = G.sida, nasta = andra(s), helTur = nasta === G.forst;
  G.enh.forEach(function (u) { if (!u.alive) return; if (u.sida === s && !u.moved) u.ent = Math.min(FT.maxEnt(G, u), u.ent + 1); u.supp = 0; });
  G.angra = null;
  var g = FT.dom(G, helTur);
  if (g) { G.over = { grad: g, tur: G.tur }; ev.push({ t: 'slut', grad: g }); return ev; }
  if (helTur) { G.tur++; if (G.scen.vader && G.scen.vader[G.tur]) { G.vader = G.scen.vader[G.tur]; ev.push({ t: 'vader', vader: G.vader }); } }
  G.sida = nasta;
  G.enh.forEach(function (u) { if (u.sida === nasta) { u.moved = false; u.fired = false; } });
  (G.scen.forst_trupper || []).forEach(function (f, i) {
    if (f.tur !== G.tur || f.sida !== nasta || G.forstKlar[i]) return;
    G.forstKlar[i] = true;
    var ids = f.enheter.map(function (s2) { return FT.nyEnhet(G, s2).id; });
    ev.push({ t: 'forst', sida: nasta, text: f.text, ids: ids });
  });
  FT.synfalt(G);
  ev.push({ t: 'tur', sida: nasta, tur: G.tur });
  return ev;
};

FT.styrka = function (G, sida) { var n = 0; G.enh.forEach(function (u) { if (u.alive && u.sida === sida) n += u.str; }); return n; };

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
