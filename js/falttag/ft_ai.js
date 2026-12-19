/* Fälttåget – datorstyrd motståndare. Ren logik (ingen DOM). Den ser bara fiender som
   faktiskt syns, skjuter först med artilleriet, stormar där oddsen är bäst och håller
   reserver tills ett mål hotas. FT.AI.nasta(G) utför EN handling och returnerar dess händelser. */
(function (root) {
'use strict';
var FT = root.FT, AI = FT.AI = {};

function varde(u) { return u.T.kost * (0.4 + u.str / 16) / 10; }
function land(u) { return u.T.mt !== 3; }
function synliga(G, s) { return G.enh.filter(function (e) { return e.alive && e.sida !== s && e.synlig; }); }

// Kostnadsfält: billigaste vägen från varje ruta till närmaste målruta
AI.falt = function (G, mt, mal) {
  var W = G.W, n = W * G.H, d = new Float32Array(n), open = [], fake = { T: { mt: mt } }, i, k;
  for (i = 0; i < n; i++) d[i] = 1e9;
  mal.forEach(function (m) { var j = m[1] * W + m[0]; if (d[j] > 0) { d[j] = 0; open.push(j); } });
  while (open.length) {
    var bi = 0;
    for (k = 1; k < open.length; k++) if (d[open[k]] < d[open[bi]]) bi = k;
    i = open.splice(bi, 1)[0];
    var q = i % W, r = (i / W) | 0, ci = FT.kostnad(G, fake, q, r);
    if (!ci) { if (d[i] > 0) continue; ci = 1; }
    if (ci >= 99) ci = 3;
    var nb = FT.nb(G, q, r);
    for (k = 0; k < nb.length; k++) {
      var j = nb[k][1] * W + nb[k][0];
      if (!FT.kostnad(G, fake, nb[k][0], nb[k][1])) continue;
      if (d[i] + ci < d[j]) { d[j] = d[i] + ci; if (open.indexOf(j) < 0) open.push(j); }
    }
  }
  return d;
};

function stansFor(G, K, u) {
  var st = K.conf.stans || 'anfall';
  if (K.conf.plan) K.conf.plan.forEach(function (p) { if (G.tur >= p.fran) st = p.stans; });
  if (st === 'forsvar') return (u.res && K.hot) ? 'anfall' : 'hall';
  return st;
}

function faltFor(G, K, u, st) {
  var s = u.sida, mal = [], W = G.W;
  if (st === 'post') mal.push(u.post);
  else if (st === 'hem') G.mal.forEach(function (m) { if (m.agare === s) mal.push([m.q, m.r]); });
  else {
    var forsv = (K.conf.stans || 'anfall') === 'forsvar';
    G.mal.forEach(function (m) { if (m.agare !== s) mal.push([m.q, m.r]); });
    if (forsv || !mal.length) synliga(G, s).forEach(function (e) {
      if (!land(e)) return;
      if (!forsv) { mal.push([e.q, e.r]); return; }
      for (var i = 0; i < G.mal.length; i++) if (G.mal[i].agare === s && FT.dist(e.q, e.r, G.mal[i].q, G.mal[i].r) <= 3) { mal.push([e.q, e.r]); break; }
    });
  }
  if (!mal.length) return null;
  if (u.T.mt === 3) {     // fartyg: flodrutor inom skotthåll från målen
    var flod = [];
    for (var i = 0; i < W * G.H; i++) {
      if (!FT.TERR[G.terr[i]].naval) continue;
      for (var k = 0; k < mal.length; k++) if (FT.dist(i % W, (i / W) | 0, mal[k][0], mal[k][1]) <= Math.max(1, u.T.rng - 1)) { flod.push([i % W, (i / W) | 0]); break; }
    }
    mal = flod; if (!mal.length) return null;
  }
  var nyckel = u.T.mt + ':' + mal.map(function (p) { return p[0] + ',' + p[1]; }).join(';');
  return K.falt[nyckel] || (K.falt[nyckel] = AI.falt(G, u.T.mt, mal));
}

AI.borja = function (G) {
  var s = G.sida, conf = (G.aiConf && G.aiConf[s]) || (G.scen.ai && G.scen.ai[s]) || {};
  var K = { sida: s, tur: G.tur, conf: conf, falt: {}, ko: [], hot: false, mod: conf.mod || 1 };
  var mina = FT.levande(G, s), fi = synliga(G, s);
  G.mal.forEach(function (m) {
    if (m.forst === s && m.agare !== s) K.hot = true;
    if (m.agare === s) fi.forEach(function (e) { if (land(e) && FT.dist(e.q, e.r, m.q, m.r) <= 2) K.hot = true; });
  });
  function nar(u) { var b = 99; fi.forEach(function (e) { var d = FT.dist(u.q, u.r, e.q, e.r); if (d < b) b = d; }); return b; }
  mina.sort(function (a, b) { var ra = a.T.rng >= 2 ? 0 : 1, rb = b.T.rng >= 2 ? 0 : 1; return ra - rb || nar(a) - nar(b); });
  mina.forEach(function (u) { u._mal = null; u._n = 0; K.ko.push(u.id); });
  G._ai = K;
};

AI.nasta = function (G) {
  if (!G._ai || G._ai.sida !== G.sida || G._ai.tur !== G.tur) AI.borja(G);
  var K = G._ai;
  if (K.conf.sover && G.tur <= K.conf.sover) return null;
  while (K.ko.length) {
    var u = FT.enhet(G, K.ko[0]);
    if (u && u.alive && u._n < 4) { u._n++; var ev = agera(G, K, u); if (ev && ev.length) return ev; }
    K.ko.shift();
  }
  return null;
};

function agera(G, K, u) {
  var fi = synliga(G, u.sida);
  if (u._mal) {
    var e = FT.enhet(G, u._mal); u._mal = null;
    if (e && FT.kanAnfalla(G, u, e)) return [FT.strid(G, u, e)];
    return null;
  }
  var st = stansFor(G, K, u);
  if (!u.moved && !u.fired) {
    var nara = fi.some(function (x) { return FT.dist(u.q, u.r, x.q, x.r) <= 2; });
    if ((u.ammo === 0 || (u.ammo <= 1 && !nara)) && FT.kanFyllaPa(G, u)) return [FT.fyllPa(G, u)];
    if (u.str <= 4 && !nara && FT.kanForstarka(G, u)) return [FT.forstark(G, u)];
  }
  return u.T.rng >= 2 ? fjarr(G, K, u, fi, st) : narstrid(G, K, u, fi, st);
}

function fjarr(G, K, u, fi, st) {
  var W = G.W, bast = null;
  if (!u.fired && u.ammo > 0) fi.forEach(function (e) {
    if (!FT.kanAnfalla(G, u, e)) return;
    var x = FT.uppskatta(G, u, e, 6), po = (x.dF + x.dS * 0.35) * varde(e) + x.dod * 3;
    if (FT.dist(u.q, u.r, e.q, e.r) === 1) po -= x.aF * varde(u) / K.mod;
    G.mal.forEach(function (m) { if (m.q === e.q && m.r === e.r) po += 1; });
    if (e.supp < e.str) po += Math.min(e.supp, 4) * 0.3;      // samla elden på den som redan är nedtryckt
    if (e.ent > 1) po += 0.4;
    FT.nb(G, e.q, e.r).forEach(function (p) { var f = G.at[p[1] * W + p[0]]; if (f && f.sida === u.sida && !f.fired && f.T.rng < 2) po += 0.6; });
    if (!bast || po > bast.po) bast = { e: e, po: po };
  });
  if (bast && bast.po > 0.25) return [FT.strid(G, u, bast.e)];
  var cur = u.r * W + u.q;
  if (u.moved || !u.T.mov || st === 'forsvar' || (st === 'hall' && cur === u.post[1] * W + u.post[0])) return null;
  var F = faltFor(G, K, u, st === 'hall' ? 'post' : st);
  if (!F || F[cur] >= 1e8) return null;
  var rv = FT.rackvidd(G, u), basti = cur, bp = -1e9;
  for (var key in rv) {
    var i = +key; if (!rv[i].stopp || F[i] >= 1e8) continue;
    var q = i % W, r = (i / W) | 0, t = FT.terr(G, q, r), po = -F[i], intill = 0, inom = 0;
    fi.forEach(function (e) { var d = FT.dist(q, r, e.q, e.r); if (d <= 1 && land(e) === land(u)) intill++; if (d <= u.T.rng && FT.kanSkjuta(u, e)) inom++; });
    po -= intill * 6; if (inom) po += 2.5; po += (t.cover || 0) * 0.3; if (t.bog) po -= 3;
    if (po > bp) { bp = po; basti = i; }
  }
  if (basti !== cur) return FT.flytta(G, u, basti % W, (basti / W) | 0, rv);
  return null;
}

function narstrid(G, K, u, fi, st) {
  var W = G.W, cur = u.r * W + u.q, rv = FT.rackvidd(G, u), bast = null, key, i, q, r, t;
  var fritt = st === 'anfall', trosk = 0.6;
  if (st === 'anfall') trosk = 0.15 - 2 * K.mod * Math.max(0, G.tur / G.scen.turer - 0.45);   // ju mindre tid kvar, desto djärvare
  if (!u.fired && u.ammo > 0) for (key in rv) {
    i = +key; if (!rv[i].stopp || (!fritt && i !== cur)) continue;
    q = i % W; r = (i / W) | 0; t = FT.terr(G, q, r);
    for (var k = 0; k < fi.length; k++) {
      var e = fi[k];
      if (!land(e) || FT.dist(q, r, e.q, e.r) !== 1) continue;
      var x = FT.uppskatta(G, u, e, 5, { aq: q, ar: r });
      var po = x.dF * varde(e) - x.aF * varde(u) / K.mod + x.dod * 4 - x.adod * 4 - (t.bog ? 1.5 : 0) + (i === cur ? 0.2 : 0);
      for (var m = 0; m < G.mal.length; m++) if (G.mal[m].q === e.q && G.mal[m].r === e.r && G.mal[m].agare !== u.sida) po += 2;
      if (!bast || po > bast.po) bast = { i: i, e: e, po: po };
    }
  }
  if (bast && bast.po > trosk) {
    if (bast.i === cur) return [FT.strid(G, u, bast.e)];
    u._mal = bast.e.id;
    return FT.flytta(G, u, bast.i % W, (bast.i / W) | 0, rv);
  }
  if (u.moved || !u.T.mov) return null;
  var F;
  if (st === 'hall') { if (cur === u.post[1] * W + u.post[0]) return null; F = faltFor(G, K, u, 'post'); }
  else F = faltFor(G, K, u, st);
  if (!F || F[cur] >= 1e8) return null;
  var basti = cur, bp = -1e9;
  for (key in rv) {
    i = +key; if (!rv[i].stopp || F[i] >= 1e8) continue;
    q = i % W; r = (i / W) | 0; t = FT.terr(G, q, r);
    var p2 = -F[i] + (t.cover || 0) * 0.25 - (t.bog ? 1.2 : 0), intill = 0;
    fi.forEach(function (e2) { if (land(e2) && FT.dist(q, r, e2.q, e2.r) === 1) intill++; });
    p2 -= intill * (u.str <= 5 ? 3 : 1.8);        // stanna hellre ett steg ifrån än att stå och bli skjuten
    G.mal.forEach(function (m2) { if (m2.q === q && m2.r === r && m2.agare !== u.sida) p2 += 6; });
    if (p2 > bp) { bp = p2; basti = i; }
  }
  if (basti !== cur) return FT.flytta(G, u, basti % W, (basti / W) | 0, rv);
  return null;
}

// Spelar en hel AI-tur utan animationer (för tester). Returnerar antal handlingar.
AI.helTur = function (G) { var n = 0; while (!G.over) { var ev = AI.nasta(G); if (!ev) break; n++; if (n > 400) break; } return n; };
})(typeof window !== 'undefined' ? window : globalThis);
