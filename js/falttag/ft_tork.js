/* Fälttåget – verkstaden: bygg en torkställning av grenar, klykor, tacuara och rep,
   häng på blöt tvätt och se om den håller när vinden tar i.
   Fysik: Verlet-partiklar med längdvillkor. Rep tar bara drag. Last på en stång ger
   böjmoment som kan knäcka den. Ohoppsurrade knutpunkter glider isär vid hög kraft.
   Nedslagna (pålade) fötter står fast och tar moment tills pålen ger vika.
   FT.Tork.simulera går att köra utan skärm (Node). */
(function (root) {
'use strict';
var FT = root.FT = root.FT || {}, TK = FT.Tork = {};

TK.MAT = {
  gren: { namn: 'Gren', max: 110, tid: 1, bojning: 4500, farg: '#7a5634', ljus: '#a07a4c', bredd: 4.5, massa: 0.9, text: 'Rak gren, upp till 1,1 m. Finns överallt.' },
  lang: { namn: 'Lång gren', max: 190, tid: 1.5, bojning: 5000, farg: '#6e4c2c', ljus: '#94704a', bredd: 5.2, massa: 1.8, text: 'Upp till 1,9 m. Böjer sig om den lastas för tungt på mitten.' },
  tacuara: { namn: 'Tacuara', max: 260, tid: 2, bojning: 16000, farg: '#a7a24e', ljus: '#d6d27c', bredd: 4.2, massa: 1.1, text: 'Paraguays bambu, upp till 2,6 m. Lätt och seg, men måste huggas och kapas.' },
  klyka: { namn: 'Klyka', max: 150, tid: 1.5, bojning: 4500, farg: '#7a5634', ljus: '#a07a4c', bredd: 5, massa: 1.2, klyka: true, text: 'Gren med en gaffel i toppen. En slå som läggs i gaffeln ligger kvar utan surrning.' },
  rep: { namn: 'Caraguatárep', max: 330, tid: 1, farg: '#d8c79a', ljus: '#f2e6c0', bredd: 1.6, massa: 0.2, rep: true, text: 'Rep av vild ananasfiber, upp till 3,3 m. Tar bara drag, och spänns det med tvätt drar det ihop stolparna.' }
};
TK.TID = { surra: 1.5, pala: 2 };
TK.FOG = { los: 1200, klyka: 14000, surrad: 30000 };   // kraft innan en knutpunkt glider isär
TK.PLAGG = 2.6;          // kg per blött plagg (uniformsskjorta och byxor)
TK.PLAGGLANG = 62;       // cm som plagget hänger
TK.STEG = 1 / 120;
var G = 981;

// ── Design ──  noder [{x,y,surrad,pala}], stanger [{a,b,mat}]
TK.ny = function () { return { noder: [], stanger: [] }; };
TK.kopiera = function (D) { return JSON.parse(JSON.stringify(D)); };
TK.byggtid = function (D) {
  var t = 0;
  D.stanger.forEach(function (s) { t += TK.MAT[s.mat].tid; });
  D.noder.forEach(function (n) { if (n.surrad) t += TK.TID.surra; if (n.pala) t += TK.TID.pala; });
  return Math.round(t * 2.2);   // ett kompanis ställningar
};
TK.antalI = function (D, i) { return D.stanger.filter(function (s) { return s.a === i || s.b === i; }).length; };

// Torkstänger: nästan vågräta, tillräckligt högt upp, och tvätten hängs med 32 cm mellanrum.
TK.hangPlagg = function (D) {
  var ut = [];
  D.stanger.forEach(function (s, si) {
    var a = D.noder[s.a], b = D.noder[s.b], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy);
    if (L < 40 || Math.abs(dy) > Math.abs(dx) * 0.35) return;
    var hojd = Math.min(a.y, b.y); if (hojd < 70) return;
    var n = Math.floor((L - 16) / 32);
    for (var k = 0; k < n; k++) ut.push({ s: si, t: (k + 0.5) / n * (1 - 32 / L) + 16 / L });
  });
  return ut;
};

// ── Simulering ──
TK.bygg = function (D) {
  var V = { n: [], s: [], plagg: [], tid: 0, brott: [], glidit: [], loss: [], i_leran: 0, maxSvaj: 0, klar: false, vind: 0 };
  D.noder.forEach(function (n) { V.n.push({ x: n.x, y: n.y, ox: n.x, oy: n.y, m: 0.15, last: 0, fast: !!n.pala, pala: !!n.pala, surrad: !!n.surrad, klyka: false, x0: n.x, y0: n.y }); });
  D.stanger.forEach(function (s) {
    var M = TK.MAT[s.mat], a = V.n[s.a], b = V.n[s.b], L = Math.hypot(b.x - a.x, b.y - a.y);
    if (M.klyka) { (a.y > b.y ? a : b).klyka = true; }
    if (M.rep) {      // repet delas i fyra bitar så att det kan hänga ner
      var prev = s.a, delar = 4, idx = [s.a];
      for (var k = 1; k < delar; k++) { V.n.push({ x: a.x + (b.x - a.x) * k / delar, y: a.y + (b.y - a.y) * k / delar, ox: 0, oy: 0, m: 0.05, last: 0, fast: false, inre: true }); var nn = V.n[V.n.length - 1]; nn.ox = nn.x; nn.oy = nn.y; nn.x0 = nn.x; nn.y0 = nn.y; idx.push(V.n.length - 1); }
      idx.push(s.b);
      var del = { mat: s.mat, rep: true, led: [], orig: V.s.length };
      for (k = 0; k < delar; k++) { V.s.push({ a: idx[k], b: idx[k + 1], L: L / delar * 1.02, mat: s.mat, rep: true, hel: true, grupp: V.s.length }); }
      V.s[V.s.length - 1].repIdx = idx;
      s._idx = idx;
    } else {
      V.s.push({ a: s.a, b: s.b, L: L, mat: s.mat, hel: true });
      a.m += M.massa * L / 200; b.m += M.massa * L / 200;
    }
  });
  // stavar som går in i en pålad fot får vridstyvhet
  V.s.forEach(function (s) { if (s.rep) return; [[s.a, s.b], [s.b, s.a]].forEach(function (p) { var f = V.n[p[0]], o = V.n[p[1]]; if (f.pala) { (s.styv = s.styv || []).push({ fot: p[0], ut: p[1], vx: (o.x - f.x), vy: (o.y - f.y) }); } }); });
  // tvätten
  TK.hangPlagg(D).forEach(function (h) {
    var st = D.stanger[h.s], pl = { t: h.t, s: h.s, nere: false, sv: 0, svv: 0 };
    if (TK.MAT[st.mat].rep) { var idx = st._idx, pos = h.t * (idx.length - 1), k = Math.min(idx.length - 2, Math.floor(pos)); pl.a = idx[k]; pl.b = idx[k + 1]; pl.u = pos - k; pl.vs = null; }
    else { pl.a = st.a; pl.b = st.b; pl.u = h.t; pl.vs = V.s.filter(function (x) { return !x.rep && x.a === st.a && x.b === st.b; })[0]; }
    V.plagg.push(pl);
  });
  return V;
};
function fordelaLast(V) {
  V.n.forEach(function (n) { n.last = 0; });
  V.plagg.forEach(function (p) { if (p.nere) return; var w = TK.PLAGG * Math.min(1, V.tid / 0.8); V.n[p.a].last += w * (1 - p.u); V.n[p.b].last += w * p.u; });
}
// Ett steg. Returnerar händelser.
TK.steg = function (V) {
  var dt = TK.STEG, ev = [], i, k, n;
  V.tid += dt;
  V.vind = V.tid > 2.2 && V.tid < 3.6 ? Math.sin((V.tid - 2.2) / 1.4 * Math.PI) : 0;
  fordelaLast(V);
  for (i = 0; i < V.n.length; i++) {
    n = V.n[i]; n.sx = n.x; if (n.fast) { n.ox = n.x; n.oy = n.y; continue; }
    var m = n.m + n.last, ax = n.last ? V.vind * 230 * n.last / m : V.vind * 15, ay = -G;
    var vx = (n.x - n.ox) * 0.994, vy = (n.y - n.oy) * 0.994;
    n.ox = n.x; n.oy = n.y; n.x += vx + ax * dt * dt; n.y += vy + ay * dt * dt;
  }
  var kraft = new Float64Array(V.n.length);
  for (k = 0; k < 14; k++) {
    V.s.forEach(function (s) {
      if (!s.hel) return;
      var a = V.n[s.a], b = V.n[s.b], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001;
      if (s.rep && d < s.L) return;
      var ia = a.fast ? 0 : 1 / (a.m + a.last), ib = b.fast ? 0 : 1 / (b.m + b.last); if (!ia && !ib) return;
      var diff = (d - s.L) / d, ka = ia / (ia + ib), kb = ib / (ia + ib);
      a.x += dx * diff * ka; a.y += dy * diff * ka; b.x -= dx * diff * kb; b.y -= dy * diff * kb;
      var F = Math.abs(d - s.L) / (ia + ib) / (dt * dt);
      if (F > kraft[s.a]) kraft[s.a] = F; if (F > kraft[s.b]) kraft[s.b] = F;
      if (s.rep && F > 26000) { s.hel = false; ev.push({ t: 'rep', s: s }); }
    });
    V.s.forEach(function (s) {
      if (!s.hel || !s.styv) return;
      s.styv.forEach(function (st) {
        var f = V.n[st.fot], o = V.n[st.ut]; if (!f.fast) return;
        var L0 = Math.hypot(st.vx, st.vy), cx = o.x - f.x, cy = o.y - f.y, L = Math.hypot(cx, cy) || 1;
        var tx = f.x + st.vx / L0 * L, ty = f.y + st.vy / L0 * L, vinkel = Math.acos(Math.max(-1, Math.min(1, (cx * st.vx + cy * st.vy) / (L * L0))));
        if (vinkel > 0.3) { f.fast = false; ev.push({ t: 'pale', n: st.fot }); return; }
        o.x += (tx - o.x) * 0.25; o.y += (ty - o.y) * 0.25;
      });
    });
    for (i = 0; i < V.n.length; i++) { n = V.n[i]; if (n.y < 0) { n.y = 0; n.ox = n.x - (n.x - n.ox) * 0.15; } }
  }
  // friktion: fötter i leran står kvar om de inte trycks hårt
  for (i = 0; i < V.n.length; i++) { n = V.n[i]; if (n.fast || n.y > 0.5) continue; var dxs = n.x - n.sx; if (Math.abs(dxs) < 0.35) { n.x = n.sx; n.ox = n.x; } else n.x = n.sx + dxs * 0.5; }
  V.kmax = V.kmax || []; for (i = 0; i < kraft.length; i++) if (V.tid > 0.3 && !(kraft[i] <= (V.kmax[i] || 0))) V.kmax[i] = kraft[i];
  // knutpunkter som glider isär
  for (i = 0; i < V.n.length; i++) {
    n = V.n[i]; if (n.inre) continue;
    var anslutna = V.s.filter(function (s) { return s.hel && (s.a === i || s.b === i); });
    if (anslutna.length < 2 || (n.fast && n.y < 1)) continue;
    var grans = n.surrad ? TK.FOG.surrad : n.klyka ? TK.FOG.klyka : TK.FOG.los;
    if (n.y < 2) grans *= 3;
    if (kraft[i] > grans) {
      for (var j = 1; j < anslutna.length; j++) {
        var s = anslutna[j]; V.n.push({ x: n.x, y: n.y, ox: n.ox, oy: n.oy, m: n.m / 2, last: 0, fast: false, x0: n.x0, y0: n.y0 });
        var ny = V.n.length - 1; if (s.a === i) s.a = ny; else s.b = ny;
        if (s.styv) s.styv.forEach(function (st) { if (st.fot === i) st.fot = ny; if (st.ut === i) st.ut = ny; });
        V.plagg.forEach(function (p) { if (p.vs === s) { if (p.a === i) p.a = ny; if (p.b === i) p.b = ny; } });
      }
      V.glidit.push(i); ev.push({ t: 'glid', n: i });
    }
  }
  // böjmoment i lastade stänger
  V.s.forEach(function (s) {
    if (!s.hel || s.rep) return;
    var Mmax = 0, L = s.L, Wtot = 0;
    V.plagg.forEach(function (p) { if (p.vs === s && !p.nere) { var w = TK.PLAGG * G * Math.min(1, V.tid / 0.8) * (1 + Math.abs(V.vind) * 0.5); Wtot += w; Mmax += w * p.u * (1 - p.u) * L; } });
    if (Mmax > TK.MAT[s.mat].bojning * 100 / 1) { s.hel = false; ev.push({ t: 'knack', s: s }); V.brott.push(s); }
  });
  // tvätt som hamnar i leran
  V.plagg.forEach(function (p) {
    if (p.nere) return;
    var a = V.n[p.a], b = V.n[p.b], y = a.y + (b.y - a.y) * p.u, losst = p.vs ? !p.vs.hel : !V.s.some(function (s) { return s.hel && ((s.a === p.a && s.b === p.b) || (s.a === p.b && s.b === p.a)); });
    p.svv += (-p.sv * 30 + V.vind * 40) * dt; p.svv *= 0.97; p.sv += p.svv * dt;
    if (losst || y - TK.PLAGGLANG < 2) { p.nere = true; V.i_leran++; ev.push({ t: 'lera', p: p }); }
  });
  for (i = 0; i < V.n.length; i++) { n = V.n[i]; if (n.inre) continue; var sv = Math.hypot(n.x - n.x0, n.y - n.y0); if (sv > V.maxSvaj && V.tid > 1) V.maxSvaj = sv; }
  if (V.tid >= 5) V.klar = true;
  return ev;
};
TK.bedom = function (D, V) {
  var plagg = V.plagg.length, kvar = V.plagg.filter(function (p) { return !p.nere; }).length, hojd = 999;
  V.plagg.forEach(function (p) { if (p.nere) return; var a = V.n[p.a], b = V.n[p.b]; hojd = Math.min(hojd, a.y + (b.y - a.y) * p.u - TK.PLAGGLANG); });
  if (hojd === 999) hojd = 0;
  var holl = plagg > 0 && kvar === plagg && !V.brott.length && !V.glidit.length;
  var kap = Math.min(1, plagg / 8), hj = Math.max(0, Math.min(1, (hojd - 8) / 40)), stabil = Math.max(0, Math.min(1, 1 - (V.maxSvaj - 6) / 40));
  var tid = TK.byggtid(D);
  var q = holl ? Math.max(0.35, 0.45 * kap + 0.3 * hj + 0.25 * stabil) : 0.12 + 0.2 * (kvar / Math.max(1, plagg));
  var rad = [];
  if (!plagg) rad.push(['-', 'Det finns ingenstans att hänga tvätten. Torkstängerna måste vara nästan vågräta och minst 70 cm upp.']);
  if (V.brott.length) rad.push(['-', 'En stång knäcktes under tvätten. Kortare spann eller tacuara håller bättre.']);
  if (V.glidit.length) rad.push(['-', 'En knutpunkt gled isär. Surra den, eller lägg slån i en klyka.']);
  if (V.s.some(function (s) { return s.rep && !s.hel; })) rad.push(['-', 'Repet brast.']);
  if (plagg && kvar < plagg) rad.push(['-', (plagg - kvar) + ' av ' + plagg + ' plagg hamnade i leran.']);
  if (holl) rad.push(['+', 'Ställningen höll, även när vinden tog i.']);
  if (holl && hojd < 15) rad.push(['-', 'Tvätten hänger nästan i marken. Den blir aldrig torr där.']);
  else if (holl && hojd >= 30) rad.push(['+', 'Tvätten hänger fritt och högt över den blöta marken.']);
  if (holl && plagg < 5) rad.push(['-', 'Bara ' + plagg + ' plagg får plats. Ett kompani har många fler.']);
  if (holl && V.maxSvaj > 30) rad.push(['-', 'Ställningen svajar betänkligt. Påla fötterna eller stötta med en sned gren.']);
  rad.push([tid > 30 ? '-' : '+', 'Byggtid för ett kompani: ungefär ' + tid + ' minuter.' + (tid > 30 ? ' Det tar tid från sömnen.' : '')]);
  return { holl: holl, q: Math.round(q * 100) / 100, plagg: plagg, kvar: kvar, hojd: Math.round(hojd), svaj: Math.round(V.maxSvaj), tid: tid, rader: rad };
};
TK.simulera = function (D) { var V = TK.bygg(D); while (!V.klar) TK.steg(V); return TK.bedom(D, V); };

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
