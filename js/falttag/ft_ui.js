/* Fälttåget – spelet på skärmen: fälttågslistan, genomgången före slaget, kameran,
   pekstyrningen, animationerna, panelen och resultatet. Reglerna ligger i ft_regler.js. */
(function () {
'use strict';
var FT = window.FT, K = FT.Karta, E = FT.Enh, L = FT.Ljud, UI = FT.UI = {};
function $(id) { return document.getElementById(id); }
var TEST = /[?&]test=1/.test(location.search);
var G = null, duk, c, DPR = 1, vw = 0, vh = 0, karta = null, kSkala = 1.5, aktuell = null;
var cam = { x: 0, y: 0, z: 1 }, sel = null, rv = null, mal = [], sikte = null, info = null, las = false, fx = [], tid = 0, dimma = null, slutTryck = 0;
var pekare = {}, nyp = null, toastT = 0;
var RANG = { nederlag: 0, taktisk: 1, seger: 2, lysande: 3 }, NIVA = ['Lätt', 'Normal', 'Svår'];
var spar = (function () { var d = { res: {}, karna: {}, niva: 1, ljud: true, snabb: false }; try { var s = JSON.parse(localStorage.getItem('falttag_v1')); if (s) for (var k in s) d[k] = s[k]; } catch (e) {} return d; })();
// Riachuelos medalj ska bara komma från sjöslaget (del 3). Äldre sparningar från maskinrummet tas bort.
if (spar.res.riachuelo && !spar.res.riachuelo.del3) delete spar.res.riachuelo;
function spara() { if (TEST) return; try { localStorage.setItem('falttag_v1', JSON.stringify(spar)); } catch (e) {} }

// ═════════ Skärmar ═════════
function visa(id) {
  if (FT.Tal) FT.Tal.tyst();
  ['s-kampanj', 's-brief', 's-resultat', 'spel', 's-marsch', 's-lager', 's-tork', 's-jakt', 's-maskin', 's-resa', 's-sjo'].forEach(function (s) { $(s).style.display = s === id ? '' : 'none'; });
  $('s-meny').style.display = 'none'; $('s-hjalp').style.display = 'none';
  if (id === 'spel') storlek();
}
function mscen(id) { if (!FT.M) return null; for (var k in FT.M.SCEN) if (FT.M.SCEN[k].nod === id) return FT.M.SCEN[k]; return null; }
function moment(id) { return FT.Maskin && FT.Maskin.MOMENT.nod === id ? FT.Maskin.MOMENT : null; }
function scenFor(id) { return FT.SCEN[id] || mscen(id) || moment(id); }
function hittaNod(id) { var ut = null; FT.KAMPANJ.forEach(function (d) { d.noder.forEach(function (n) { if (n.id === id) ut = n; }); }); return ut; }
function last(n) { if (!n || !n.efter || !n.kravGrad) return false; var r = spar.res[n.efter]; return !(r && RANG[r.grad] >= RANG[n.kravGrad]); }
function byggKampanj() {
  var h = '', klara = 0, spelbara = 0;
  FT.KAMPANJ.forEach(function (del) {
    h += '<h2><span>' + del.ar + '</span>' + del.rubrik + '</h2>';
    del.noder.forEach(function (n) {
      var sc = scenFor(n.id), hyp = !!(n.hyp || (sc && sc.hyp)), r = spar.res[n.id], l = sc && last(n);
      if (sc) { spelbara++; if (r && r.grad !== 'nederlag') klara++; }
      h += '<div class="nod' + (hyp ? ' hyp' : '') + (sc ? ' spelbar' : '') + '"' + (sc ? ' data-id="' + n.id + '"' : '') + '>' +
        '<div class="n-huvud"><b>' + (sc ? sc.namn : n.namn) + '</b><span class="n-datum">' + (hyp ? 'hypotetiskt' : (sc ? sc.datum : n.datum)) + '</span>' +
        (r ? '<span class="medalj m-' + r.grad + '">' + FT.GRAD[r.grad] + '</span>' : '') +
        (sc ? '<span class="spela">' + (l ? '🔒 Provspela' : mscen(n.id) ? 'Marschera' : 'Spela') + ' ›</span>' : '<span class="kommer">byggs senare</span>') + '</div>' +
        '<div class="n-text">' + (n.text || sc.kort || sc.hist) + '</div>' + (n.krav ? '<div class="n-krav">Öppnas av: ' + n.krav + '</div>' : '') + '</div>';
    });
  });
  $('k-lista').innerHTML = h;
  var snabb = Object.keys(FT.SCEN); if (FT.M) for (var mk in FT.M.SCEN) snabb.push(FT.M.SCEN[mk].nod); if (FT.Maskin) snabb.push(FT.Maskin.MOMENT.nod);
  $('k-snabb').innerHTML = snabb.map(function (id) { return '<button class="knapp liten nod spelbar" data-id="' + id + '" style="opacity:1">' + scenFor(id).namn + ' ›</button>'; }).join('');
  $('k-lage').textContent = spelbara + ' slag går att spela nu. Resten av trädet visar vad som kommer.';
}
function nivaKnappar() {
  var h = ''; NIVA.forEach(function (n, i) { h += '<button class="niva' + (spar.niva === i ? ' vald' : '') + '" data-n="' + i + '">' + n + '</button>'; });
  $('br-niva').innerHTML = h;
}
function brief(id) {
  var sc = scenFor(id), nod = hittaNod(id), l = last(nod), ms = mscen(id); aktuell = id;
  var pb = sc.befal || 'lopez'; $('br-bild').src = (window.FT_PORTRATT && window.FT_PORTRATT[pb]) || ('portraits/commanders/' + pb + '.jpg');
  $('br-namn').textContent = sc.namn; $('br-datum').textContent = sc.datum + ' · ' + sc.plats; $('br-befal').textContent = sc.befalNamn || '';
  $('br-hist').textContent = sc.hist; $('br-uppdrag').textContent = sc.uppdrag; $('br-tips').textContent = sc.tips || '';
  $('br-hyp').style.display = sc.hyp ? '' : 'none';
  $('br-las').style.display = l ? '' : 'none'; if (l) $('br-las').textContent = 'Låst i fälttåget: ' + nod.krav + '. Du kan provspela det ändå.';
  var sdag = ms && FT.MUI ? FT.MUI.sparadDag(ms.id) : 0;
  $('br-start').textContent = sdag ? 'Fortsätt marschen (dag ' + sdag + ')' : l ? 'Provspela ändå' : ms ? 'Bryt upp från Posadas' : moment(id) ? 'Del 1: Ner i maskinrummet' : 'Till slagfältet';
  $('br-om').style.display = sdag ? '' : 'none';
  if ($('br-del2')) $('br-del2').style.display = moment(id) && FT.ResaUI ? '' : 'none';
  if ($('br-del3')) $('br-del3').style.display = moment(id) && FT.SjoUI ? '' : 'none';
  $('br-niva-rubrik').textContent = ms ? 'Svårighet (påverkar hur länge Paysandú håller)' : 'Svårighet';
  nivaKnappar(); visa('s-brief');
  if (FT.Tal && $('br-tal')) { $('br-tal').setAttribute('data-tal', 'brief_' + id); FT.Tal.visaKnappar($('s-brief')); FT.Tal.spela('brief_' + id); }
}

// ═════════ Start av slag ═════════
function synka(u) { u.vx = K.cx(u.q); u.vy = K.cy(u.q, u.r); u.vs = u.str; if (u.va == null) u.va = 1; }
UI.starta = function (id) {
  var sc = FT.SCEN[id]; aktuell = id;
  G = FT.nytt(sc, { niva: spar.niva, karna: spar.karna, seed: TEST ? 4242 : undefined });
  sel = null; rv = null; mal = []; sikte = null; info = null; fx = []; las = false; slutTryck = 0;
  G.enh.forEach(synka);
  G.mal.forEach(function (m) { var u = G.at[m.r * G.W + m.q]; m.nat = u ? u.nat : (m.agare === 'py' ? 'py' : 'br'); });
  kSkala = Math.min(2, Math.max(1, Math.sqrt(5.5e6 / (K.bredd(G) * K.hojd(G)))));
  karta = K.mala(G, kSkala);
  visa('spel');
  cam.z = Math.max(0.7, Math.min(1.3, vh / 430));
  var mx = 0, my = 0, n = 0; FT.levande(G, G.spelare).forEach(function (u) { mx += u.vx; my += u.vy; n++; });
  centrera(mx / n, my / n); byggDimma(); hud();
  toast(sc.namn + ' · ' + sc.datum, 2800); L.trumma();
  if (G.sida !== G.spelare) { las = true; motdrag().then(efterMotdrag); }
};
function centrera(x, y) { cam.x = x - vw / (2 * cam.z); cam.y = y - (vh - 40) / (2 * cam.z); klam(); }
function klam() {
  if (!G) return;
  var bw = K.bredd(G), bh = K.hojd(G), sw = vw / cam.z, sh = vh / cam.z, m = 46, topp = 50 / cam.z, bott = 104 / cam.z;
  cam.x = bw + 2 * m <= sw ? (bw - sw) / 2 : Math.max(-m, Math.min(bw - sw + m, cam.x));
  cam.y = bh + topp + bott <= sh ? (bh - sh) / 2 + (bott - topp) / 2 : Math.max(-topp, Math.min(bh - sh + bott, cam.y));
}
function storlek() {
  if (!duk) return;
  DPR = Math.min(window.devicePixelRatio || 1, 2.5); vw = window.innerWidth; vh = window.innerHeight;
  duk.width = Math.round(vw * DPR); duk.height = Math.round(vh * DPR); duk.style.width = vw + 'px'; duk.style.height = vh + 'px';
  klam();
}
function byggDimma() {
  if (!G) return;
  var a = G.synHex[G.spelare], p = new Path2D(), n = 0;
  for (var i = 0; i < a.length; i++) if (!a[i]) { var q = i % G.W, r = (i / G.W) | 0; p.moveTo(K.cx(q) + K.R, K.cy(q, r)); for (var k = 1; k < 6; k++) p.lineTo(K.cx(q) + K.R * Math.cos(k * Math.PI / 3), K.cy(q, r) + K.R * Math.sin(k * Math.PI / 3)); p.closePath(); n++; }
  dimma = n ? p : null;
}

// ═════════ Tid och effekter ═════════
function fartNu() { var f = TEST ? 40 : (spar.snabb ? 2.6 : 1); if (las && G && G.sida !== G.spelare) f *= 1.5; if (Object.keys(pekare).length && las) f *= 4; return f; }
function vanta(ms) { return new Promise(function (ok) { setTimeout(ok, ms / fartNu()); }); }
function tween(ms, fn) {
  return new Promise(function (ok) {
    var t0 = performance.now();
    (function steg() { var k = Math.min(1, (performance.now() - t0) * fartNu() / ms); fn(k); if (k < 1) (TEST ? setTimeout : requestAnimationFrame)(steg, 4); else ok(); })();
  });
}
function rokMoln(x, y, n, spr) { for (var i = 0; i < n; i++) fx.push({ t: 'rok', x: x + (Math.random() - 0.5) * spr, y: y + (Math.random() - 0.5) * spr * 0.5, r: 3 + Math.random() * 3, t0: tid + Math.random() * 120, dur: 800 + Math.random() * 500, vx: (Math.random() - 0.5) * 6, vy: -5 - Math.random() * 7 }); }
function blixt(x, y, r) { fx.push({ t: 'blixt', x: x, y: y, r: r, t0: tid, dur: 120 }); }
function tal(u, text, farg, dy) { fx.push({ t: 'tal', x: u.vx, y: u.vy - 30 - (dy || 0), text: text, farg: farg || '#ffe07a', t0: tid, dur: 1200 }); }
function kula(x0, y0, x1, y1, dur, raket) { fx.push({ t: 'kula', x0: x0, y0: y0, x1: x1, y1: y1, t0: tid, dur: dur / fartNu(), raket: raket }); }
function small(x, y) { fx.push({ t: 'small', x: x, y: y, t0: tid, dur: 520 }); rokMoln(x, y, 5, 14); }
function toast(text, ms) { var t = $('toast'); t.textContent = text; t.className = 'pa'; clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; }, ms || 2200); }
function baner(text) { var b = $('baner'); b.textContent = text; b.style.display = text ? '' : 'none'; }
async function kameraTill(x, y, topp, bott) {
  var sx = (x - cam.x) * cam.z, sy = (y - cam.y) * cam.z;
  if (sx > vw * 0.12 && sx < vw * 0.88 && sy > (topp || 80) && sy < vh - (bott || 140)) return;
  var x0 = cam.x, y0 = cam.y; centrera(x, y); var x1 = cam.x, y1 = cam.y;
  await tween(260, function (k) { var e = k * k * (3 - 2 * k); cam.x = x0 + (x1 - x0) * e; cam.y = y0 + (y1 - y0) * e; });
}

async function skjut(X, Y, f) {
  var x0 = X.vx, y0 = X.vy - 8, x1 = Y.vx, y1 = Y.vy - 6, dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / l, uy = dy / l, i;
  if (X.T.kl === 'inf') {
    L.salva();
    for (i = 0; i < 5; i++) blixt(x0 + ux * 17 + (Math.random() - 0.5) * 16, y0 + uy * 17 + (Math.random() - 0.5) * 8, 2.6);
    rokMoln(x0 + ux * 19, y0 + uy * 19, 8, 20); await vanta(300);
  } else if (X.T.kl === 'cav') {
    L.hovar(); var bx = X.vx, by = X.vy;
    await tween(180, function (k) { X.vx = bx + dx * 0.44 * k; X.vy = by + dy * 0.44 * k; });
    L.klang(); blixt(x1 - ux * 10, y1 - uy * 10, 5); rokMoln(x1 - ux * 12, y1 + 8, 3, 10);
    await tween(200, function (k) { X.vx = bx + dx * 0.44 * (1 - k); X.vy = by + dy * 0.44 * (1 - k); });
  } else if (X.T.raket) {
    L.raket(); kula(x0 + 6 * X.face, y0 - 14, x1, y1, 460, true); await vanta(460); L.small(); small(x1, y1);
  } else {
    L.kanon(); blixt(x0 + ux * 15, y0 + uy * 15, 8); rokMoln(x0 + ux * 17, y0 + uy * 17, 7, 12);
    kula(x0 + ux * 15, y0 + uy * 15, x1, y1, 320); await vanta(320); L.small(); small(x1, y1);
  }
  tal(Y, f > 0 ? '−' + f : '0', f > 0 ? (Y.sida === G.spelare ? '#ff7a6b' : '#ffe07a') : 'rgba(230,230,230,0.8)');
  Y.vs = Math.max(0, Y.vs - f);
  await vanta(230);
}

var HAND = {
  flytt: async function (e, ai) {
    var u = FT.enhet(G, e.id), W = G.W, syns = u.sida === G.spelare || u.synlig || u._syntes;
    if (!syns || e.vag.length < 2) { synka(u); return; }
    if (ai) await kameraTill(K.cx(e.vag[e.vag.length - 1] % W), K.cy(e.vag[e.vag.length - 1] % W, (e.vag[e.vag.length - 1] / W) | 0));
    u._visa = true; var slutFace = u.face;
    for (var s = 1; s < e.vag.length; s++) {
      var a = e.vag[s - 1], b = e.vag[s], x0 = K.cx(a % W), y0 = K.cy(a % W, (a / W) | 0), x1 = K.cx(b % W), y1 = K.cy(b % W, (b / W) | 0);
      if (x1 !== x0) u.face = x1 > x0 ? 1 : -1;
      if (s % 2) (u.T.kl === 'cav' ? L.hovar : L.steg)();
      await tween(u.T.kl === 'cav' || u.T.mt === 3 ? 85 : 125, function (k) { u.vx = x0 + (x1 - x0) * k; u.vy = y0 + (y1 - y0) * k - Math.sin(k * Math.PI) * 1.6; });
    }
    u.face = slutFace; u._visa = false; synka(u);
    if (!ai) await kameraTill(u.vx, u.vy, 70, 150);
  },
  upptackt: async function (e) {
    var av = FT.enhet(G, e.av); toast(av.sida === G.spelare ? 'Fiende upptäckt!' : 'Fienden har fått syn på oss!');
    e.ids.forEach(function (id) { var u = FT.enhet(G, id); if (u.vx == null) synka(u); });
    await vanta(350);
  },
  mal: async function (e) {
    var m = G.mal.filter(function (x) { return x.id === e.mal; })[0], u = G.at[m.r * G.W + m.q]; if (u) m.nat = u.nat;
    if (e.sida === G.spelare) { toast('Erövrat: ' + m.namn + '  (+' + e.v + ' prestige)', 2600); L.flagga(); } else { toast('Förlorat: ' + m.namn, 2600); L.fel(); }
    fx.push({ t: 'ring', x: K.cx(m.q), y: K.cy(m.q, m.r), t0: tid, dur: 700 }); await vanta(450);
  },
  strid: async function (e, ai) {
    var A = FT.enhet(G, e.a), D = FT.enhet(G, e.d), res = e.res, stodF = 0;
    A._visa = D._visa = true;
    await kameraTill((A.vx + D.vx) / 2, (A.vy + D.vy) / 2, 90, 150);
    if (D.vx !== A.vx) { A.face = D.vx > A.vx ? 1 : -1; D.face = -A.face; }
    if (e.bakhall) { toast('Bakhåll! ' + A.namn + ' låg gömd.', 2400); await vanta(300); }
    for (var i = 0; i < res.stod.length; i++) { var S = FT.enhet(G, res.stod[i].id); stodF += res.stod[i].f; tal(S, 'understöd', '#c8e6ff', 8); await skjut(S, A, res.stod[i].f); }
    var aF = res.aF - stodF;
    if (res.seg) { tal(D, 'Seg försvar!', '#ffffff', 12); await vanta(200); }
    if (res.fjarr) { await skjut(A, D, res.dF); if (res.dS) tal(D, '▼ ' + res.dS + ' nedtryckta', '#ffb347', 13); }
    else if (res.forst === 'D') { if (res.svar) await skjut(D, A, aF); if (A.vs > 0) await skjut(A, D, res.dF); }
    else if (res.forst === 'A') { await skjut(A, D, res.dF); if (res.svar && D.vs > 0) await skjut(D, A, aF); }
    else { if (res.svar) { var p = skjut(D, A, aF); await skjut(A, D, res.dF); await p; } else await skjut(A, D, res.dF); }
    A.vs = e.aEfter; D.vs = e.dEfter;
    if (e.retratt && !e.dDod) {
      var x0 = D.vx, y0 = D.vy, x1 = K.cx(D.q), y1 = K.cy(D.q, D.r); tal(D, 'viker', '#ffffff', 10);
      await tween(260, function (k) { D.vx = x0 + (x1 - x0) * k; D.vy = y0 + (y1 - y0) * k; });
    }
    if (e.fast) tal(D, 'ger inte vika!', '#ffffff', 10);
    var doda = []; if (e.dDod) doda.push(D); if (e.aDod) doda.push(A);
    for (i = 0; i < doda.length; i++) {
      var u = doda[i]; rokMoln(u.vx, u.vy, 8, 26);
      toast(u.namn + (e.kapitulerar && u === D ? (u.T.tung ? ': batteriet är taget' : ' ger sig') : ' är utslaget'), 2200);
      await tween(420, function (k) { u.va = 1 - k; }); u._dor = false;
    }
    A._visa = D._visa = false; await vanta(120);
  },
  forst: async function (e) {
    toast(e.text, 3600); L.signal();
    if (FT.Tal) { var ft = (G.scen.forst_trupper || []).filter(function (f) { return f.text === e.text; })[0]; if (ft) FT.Tal.spela('forst_' + G.scen.id + '_' + ft.tur, { avbryt: true }); }
    var forsta = FT.enhet(G, e.ids[0]); e.ids.forEach(function (id) { var u = FT.enhet(G, id); synka(u); u.va = 0; });
    if (forsta.sida === G.spelare || forsta.synlig) await kameraTill(forsta.vx, forsta.vy);
    await tween(600, function (k) { e.ids.forEach(function (id) { FT.enhet(G, id).va = k; }); });
    await vanta(500);
  },
  fyll: async function (e) { var u = FT.enhet(G, e.id); if (u.sida === G.spelare) { tal(u, 'ammunition +' + e.n, '#bfe8ff'); L.klick(); await vanta(160); } },
  forstark: async function (e) { var u = FT.enhet(G, e.id); u.vs = u.str; if (u.sida === G.spelare || u.synlig) { tal(u, 'förstärkt +' + e.n, '#b6ffb0'); L.klick(); await vanta(160); } },
  vader: async function (e) { toast(e.vader === 'regn' ? 'Regnet öser ner. Flintlåsen slår klick.' : 'Det klarnar upp.', 3000); await vanta(300); }
};
async function spela(ev, ai) {
  var i;
  for (i = 0; i < ev.length; i++) if (ev[i].t === 'strid') { if (ev[i].dDod) FT.enhet(G, ev[i].d)._dor = true; if (ev[i].aDod) FT.enhet(G, ev[i].a)._dor = true; }
  for (i = 0; i < ev.length; i++) if (HAND[ev[i].t]) await HAND[ev[i].t](ev[i], ai);
  G.enh.forEach(function (u) { u._dor = false; u._visa = false; u._syntes = u.synlig; if (u.alive) synka(u); });
  byggDimma();
}

// ═════════ Spelarens handlingar ═════════
function valj(u) { sel = u; info = null; sikte = null; rv = u && !u.moved ? FT.rackvidd(G, u) : null; mal = u ? FT.malFor(G, u) : []; hud(); if (u && !las) kameraTill(u.vx, u.vy, 56, 112); }
function efter(u) { if (u && u.alive) valj(u); else valj(null); }
function tryck(q, r) {
  if (las || !G || G.over || G.sida !== G.spelare) return;
  var i = r * G.W + q, u = G.at[i];
  if (u && u.sida !== G.spelare && !u.synlig) u = null;
  if (u && u.sida === G.spelare) { L.klick(); valj(sel === u ? null : u); return; }
  if (u && sel && mal.indexOf(u) >= 0) {
    if (sikte && sikte.e === u) { anfall(); return; }
    sikte = { e: u, est: FT.uppskatta(G, sel, u, 60) }; L.klick(); hud(); kameraTill((sel.vx + u.vx) / 2, (sel.vy + u.vy) / 2, 90, 150); return;
  }
  if (u) { sel = null; rv = null; mal = []; sikte = null; info = { u: u }; hud(); return; }
  if (sel && rv && rv[i] && rv[i].stopp && !sel.moved) { flytta(q, r); return; }
  sel = null; rv = null; mal = []; sikte = null; info = { q: q, r: r }; hud();
}
async function flytta(q, r) { las = true; var u = sel, ev = FT.flytta(G, u, q, r, rv); sikte = null; if (ev) await spela(ev); las = false; efter(u); }
async function anfall() { if (!sel || !sikte || las) return; las = true; var u = sel, e = sikte.e; sikte = null; hud(); await spela([FT.strid(G, u, e)]); las = false; efter(u); }
async function motdrag() {
  while (!G.over && G.sida !== G.spelare) {
    baner(FT.SIDA[G.sida] + ' drar …');
    var n = 0;
    while (!G.over) { var ev = FT.AI.nasta(G); if (!ev) break; await spela(ev, true); if (++n > 300) break; }
    await spela(FT.slutaTur(G), true);
  }
  baner('');
}
function efterMotdrag() {
  las = false; byggDimma(); hud();
  if (G.over) { resultat(); return; }
  toast('Tur ' + G.tur + ' av ' + G.scen.turer + ' · ditt drag', 2000); L.trumma();
}
async function slutaTur() {
  if (las || !G || G.over || G.sida !== G.spelare) return;
  var kvar = FT.levande(G, G.spelare).filter(function (u) { return !u.moved && !u.fired; }).length;
  if (kvar && !TEST && Date.now() - slutTryck > 2600) { slutTryck = Date.now(); $('b-slut').textContent = kvar + ' orörda. Säker?'; setTimeout(hud, 2600); return; }
  slutTryck = 0; las = true; valj(null);
  await spela(FT.slutaTur(G));
  await motdrag(); efterMotdrag();
}
function nastaEnhet() {
  var l = FT.levande(G, G.spelare).filter(function (u) { return !(u.fired && (u.moved || !u.T.mov)) && !(u.moved && !FT.malFor(G, u).length); });
  if (!l.length) { toast('Alla förband har gjort sitt. Avsluta turen.'); return; }
  var i = l.indexOf(sel); var u = l[(i + 1) % l.length]; valj(u); kameraTill(u.vx, u.vy);
}

// ═════════ Panel ═════════
function hud() {
  if (!G) return;
  var sc = G.scen, P = G.spelare, minTur = G.sida === P && !G.over;
  $('t-namn').textContent = sc.namn; $('t-tur').textContent = 'Tur ' + G.tur + '/' + sc.turer + (G.vader === 'regn' ? ' · regn' : G.lera ? ' · lera' : '');
  $('t-mal').textContent = sc.malText ? sc.malText(G) : '⚑ ' + G.mal.filter(function (m) { return m.agare === P; }).length + '/' + G.mal.length;
  $('t-pre').textContent = '★ ' + G.prestige[P];
  var u = sel || (info && info.u), pc = $('p-bild').getContext('2d'); pc.clearRect(0, 0, 112, 96);
  if (u) {
    pc.drawImage(E.bild(u.T.bild, u.nat, u.T), 0, 0, 112, 96);
    $('p-namn').textContent = u.namn + ' · ' + FT.NAT[u.nat].namn + 's ' + u.T.namn.toLowerCase();
    $('p-rad').textContent = 'Styrka ' + u.str + ' · Ammunition ' + u.ammo + '/' + u.T.ammo + ' · Skans ' + u.ent + ' · Erfarenhet ' + (FT.stj(u) ? '★★★★★'.slice(0, FT.stj(u)) : '–');
    var st = u.T.text;
    if (u.sida === P && minTur) {
      if (sikte) { var a = Math.round(sikte.est.aF), d = Math.round(sikte.est.dF); st = 'Anfall mot ' + sikte.e.namn + ': du förlorar ungefär ' + a + ', fienden ' + d + (sikte.est.dS >= 1 ? ' (och ' + Math.round(sikte.est.dS) + ' trycks ner)' : '') + '. Tryck igen för att anfalla.'; }
      else if (u.fired && (u.moved || !u.T.mov)) st = 'Klar för den här turen.';
      else if (mal.length && !u.moved) st = 'Ljusa rutor: dit du kan gå. Röda ringar: fiender du kan anfalla.';
      else if (mal.length) st = 'Har flyttat. Röda ringar: fiender du kan anfalla.';
      else if (!u.moved && u.T.mov) st = (u.T.stilla ? 'Kan flytta eller skjuta, inte båda. ' : '') + 'Ljusa rutor: dit du kan gå.';
      else if (!u.T.mov) st = u.T.text;
      else st = 'Har flyttat. Ingen fiende inom räckhåll.';
    }
    $('p-status').textContent = st;
  } else if (info) {
    var t = FT.terr(G, info.q, info.r), m = G.mal.filter(function (x) { return x.q === info.q && x.r === info.r; })[0];
    $('p-namn').textContent = (m ? m.namn + ' · ' : '') + t.namn; $('p-rad').textContent = t.info + (G.vag[info.r * G.W + info.q] && !t.bro ? ' Väg.' : '');
    $('p-status').textContent = m ? 'Mål. Hålls av ' + FT.SIDA[m.agare] + '.' : '';
  } else {
    $('p-namn').textContent = minTur ? 'Ditt drag' : (G.over ? 'Slaget är över' : FT.SIDA[G.sida] + ' drar');
    $('p-rad').textContent = minTur ? 'Tryck på ett av dina förband. Dra för att flytta kartan, nyp för att zooma.' : '';
    $('p-status').textContent = '';
  }
  function knapp(id, pa, text) { var b = $(id); b.style.display = pa ? '' : 'none'; if (text) b.textContent = text; }
  var eget = sel && sel.sida === P && minTur && !las;
  knapp('b-anfall', eget && !!sikte, 'ANFALL');
  knapp('b-fyll', eget && FT.kanFyllaPa(G, sel) && !sikte, 'Fyll på');
  knapp('b-forst', eget && FT.kanForstarka(G, sel) && !sikte, eget && FT.kanForstarka(G, sel) ? 'Förstärk +' + FT.forstarkAntal(G, sel) + ' (' + FT.forstarkPris(G, sel) + '★)' : '');
  knapp('b-angra', eget && G.angra && G.angra.id === sel.id, 'Ångra');
  knapp('b-nasta', minTur && !las, 'Nästa');
  knapp('b-slut', minTur && !las, 'Avsluta tur');
}

// ═════════ Resultat ═════════
function resultat() {
  var g = G.over.grad, sc = G.scen, gammal = spar.res[sc.id];
  if (!gammal || RANG[g] > RANG[gammal.grad]) spar.res[sc.id] = { grad: g, niva: G.niva };
  if (g !== 'nederlag') G.enh.forEach(function (u) { if (u.alive && u.karna) spar.karna[u.karna] = Math.max(spar.karna[u.karna] || 0, u.exp); });
  spara();
  $('r-grad').textContent = FT.GRAD[g]; $('r-grad').className = 'm-' + g;
  $('r-namn').textContent = sc.namn + ' · ' + sc.datum;
  $('r-text').textContent = sc.efter[g];
  $('r-stat').textContent = 'Paraguay förlorade ' + G.forlust.py + ' styrkepoäng av ' + G.start.py + ', alliansen ' + G.forlust.al + ' av ' + G.start.al + '. Slaget tog ' + G.over.tur + ' turer på nivån ' + NIVA[G.niva].toLowerCase() + '.';
  var nid = sc.nasta && sc.nasta[g], ns = nid && FT.SCEN[nid], nn = nid && hittaNod(nid);
  $('r-nasta').style.display = ns && g !== 'nederlag' ? '' : 'none'; if (ns) { $('r-nasta').textContent = 'Nästa slag: ' + ns.namn + ' ›'; $('r-nasta').dataset.id = nid; }
  $('r-kommer').textContent = nid && !ns && nn && g !== 'nederlag' ? 'Det här öppnar ' + nn.namn + ', som inte är byggt än.' : (ns && ns.hyp && g !== 'nederlag' ? 'Du har öppnat ett hypotetiskt slag som aldrig ägde rum.' : '');
  if (g === 'nederlag') L.sorg(); else L.fanfar();
  setTimeout(function () {
    visa('s-resultat');
    if (FT.Tal && $('r-tal')) { $('r-tal').setAttribute('data-tal', 'efter_' + sc.id + '_' + g); FT.Tal.visaKnappar($('s-resultat')); setTimeout(function () { FT.Tal.spela('efter_' + sc.id + '_' + g); }, 1400); }
  }, TEST ? 0 : 900);
}

// ═════════ Ritning ═════════
function hexKant(q, r, rr) { c.beginPath(); K.hex(c, K.cx(q), K.cy(q, r), rr); }
function rita() {
  tid = performance.now();
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#17130d'; c.fillRect(0, 0, duk.width, duk.height);
  if (!G || !karta) return;
  var z = cam.z * DPR, W = G.W, i, key, P = G.spelare, puls = 0.5 + 0.5 * Math.sin(tid / 260);
  c.setTransform(z, 0, 0, z, -cam.x * z, -cam.y * z); c.imageSmoothingQuality = 'high';
  c.drawImage(karta, 0, 0, karta.width / kSkala, karta.height / kSkala);
  if (sel && rv && !las && !sel.moved) {
    var egen = sel.r * W + sel.q; c.beginPath();
    for (key in rv) { i = +key; if (!rv[i].stopp || i === egen) continue; K.hex(c, K.cx(i % W), K.cy(i % W, (i / W) | 0), K.R - 1.6); }
    c.fillStyle = 'rgba(255,250,214,0.22)'; c.fill(); c.strokeStyle = 'rgba(255,246,196,0.8)'; c.lineWidth = 1.1; c.stroke();
  }
  if (dimma) { c.fillStyle = 'rgba(8,12,22,0.4)'; c.fill(dimma); }
  G.mal.forEach(function (m) { hexKant(m.q, m.r, K.R - 3); c.setLineDash([5, 4]); c.strokeStyle = m.agare === P ? 'rgba(255,214,90,0.95)' : 'rgba(255,236,170,0.7)'; c.lineWidth = 1.6; c.stroke(); c.setLineDash([]); });
  if (sel && sel.alive) { hexKant(sel.q, sel.r, K.R - 1); c.strokeStyle = 'rgba(255,221,110,' + (0.6 + 0.4 * puls) + ')'; c.lineWidth = 2.4; c.stroke(); }
  var lista = G.enh.filter(function (u) { return u.vx != null && (u.alive || u._dor) && u.va > 0.01 && (u.sida === P || u.synlig || u._visa || u._dor); });
  lista.sort(function (a, b) { return a.vy - b.vy || a.vx - b.vx; });
  lista.forEach(function (u) {
    var klar = u.sida === P && G.sida === P && u.fired && (u.moved || !u.T.mov);
    E.rita(c, u, u.vx, u.vy, { str: u.vs, klar: klar, vald: u === sel, alpha: u.va });
  });
  G.mal.forEach(function (m) {
    var x = K.cx(m.q) + 15, y = K.cy(m.q, m.r) - 8;
    c.strokeStyle = '#2e2216'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 22); c.stroke();
    E.flagga(c, m.agare === 'py' ? 'py' : (m.nat === 'py' ? 'br' : m.nat), x + 0.6, y - 22, 13, 8.6, tid / 1000 + m.q);
  });
  if (sel && !las) mal.forEach(function (e) {
    var vald = sikte && sikte.e === e; hexKant(e.q, e.r, K.R - 2.5 - puls * 1.5);
    c.strokeStyle = vald ? 'rgba(255,90,70,1)' : 'rgba(235,60,48,' + (0.55 + 0.45 * puls) + ')'; c.lineWidth = vald ? 3 : 2; c.stroke();
  });
  if (sikte && sel && !las) {
    [[sel, sikte.est.aF, '#ff8a7a'], [sikte.e, sikte.est.dF, '#ffe07a']].forEach(function (p) {
      var t = '≈ −' + Math.round(p[1]), x = p[0].vx, y = p[0].vy - 42;
      c.font = 'bold 11px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      var w = c.measureText(t).width + 10; c.fillStyle = 'rgba(20,14,8,0.86)'; c.beginPath(); c.rect(x - w / 2, y - 8, w, 16); c.fill(); c.fillStyle = p[2]; c.fillText(t, x, y + 0.5);
    });
  }
  // effekter
  for (i = fx.length - 1; i >= 0; i--) {
    var f = fx[i], k = (tid - f.t0) / f.dur;
    if (k >= 1) { fx.splice(i, 1); continue; }
    if (k < 0) continue;
    if (f.t === 'rok') { c.fillStyle = 'rgba(236,232,222,' + (0.55 * (1 - k)) + ')'; c.beginPath(); c.arc(f.x + f.vx * k, f.y + f.vy * k, f.r * (1 + k * 1.8), 0, 7); c.fill(); }
    else if (f.t === 'blixt') { c.fillStyle = 'rgba(255,236,150,' + (1 - k) + ')'; c.beginPath(); c.arc(f.x, f.y, f.r * (1 + k), 0, 7); c.fill(); }
    else if (f.t === 'kula') {
      var x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k - Math.sin(k * Math.PI) * (f.raket ? 26 : 14) + (f.raket ? Math.sin(k * 20) * 2 : 0);
      if (f.raket) { c.strokeStyle = 'rgba(240,236,226,0.7)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x - (f.x1 - f.x0) * 0.08, y - (f.y1 - f.y0) * 0.08 + 3); c.stroke(); c.fillStyle = '#ffb347'; } else c.fillStyle = '#1a1a1a';
      c.beginPath(); c.arc(x, y, f.raket ? 2 : 1.7, 0, 7); c.fill();
    } else if (f.t === 'small') {
      c.fillStyle = 'rgba(255,' + (200 - 120 * k | 0) + ',60,' + (1 - k) + ')'; c.beginPath(); c.arc(f.x, f.y, 4 + k * 13, 0, 7); c.fill();
      c.strokeStyle = 'rgba(60,50,40,' + (0.7 * (1 - k)) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(f.x, f.y, 6 + k * 16, 0, 7); c.stroke();
    } else if (f.t === 'ring') { c.strokeStyle = 'rgba(255,224,110,' + (1 - k) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(f.x, f.y, K.R * (0.4 + k * 0.9), 0, 7); c.stroke(); }
    else if (f.t === 'tal') {
      c.font = 'bold 13px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.globalAlpha = k < 0.75 ? 1 : (1 - k) * 4;
      c.lineWidth = 3; c.strokeStyle = 'rgba(16,10,4,0.9)'; c.strokeText(f.text, f.x, f.y - k * 20); c.fillStyle = f.farg; c.fillText(f.text, f.x, f.y - k * 20); c.globalAlpha = 1;
    }
  }
  if (G.vader === 'regn') {
    c.setTransform(DPR, 0, 0, DPR, 0, 0); c.strokeStyle = 'rgba(200,214,230,0.35)'; c.lineWidth = 1; c.beginPath();
    for (i = 0; i < 90; i++) { var rx = (i * 137.5 + tid * 0.5) % (vw + 40) - 20, ry = (i * 71.3 + tid * 1.1) % (vh + 40) - 20; c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 12); }
    c.stroke();
  }
}
function slinga() { rita(); requestAnimationFrame(slinga); }

// ═════════ Pekare ═════════
function tillVarld(e) { var b = duk.getBoundingClientRect(); return [(e.clientX - b.left) / cam.z + cam.x, (e.clientY - b.top) / cam.z + cam.y]; }
function zooma(nz, sx, sy) { nz = Math.max(0.5, Math.min(1.9, nz)); var wx = sx / cam.z + cam.x, wy = sy / cam.z + cam.y; cam.z = nz; cam.x = wx - sx / nz; cam.y = wy - sy / nz; klam(); }
function bindPekare() {
  duk.addEventListener('pointerdown', function (e) {
    L.vack(); try { duk.setPointerCapture(e.pointerId); } catch (x) {}
    pekare[e.pointerId] = { x: e.clientX, y: e.clientY, flyttad: false, ned: Date.now() };
    var ids = Object.keys(pekare);
    if (ids.length === 2) { var a = pekare[ids[0]], b = pekare[ids[1]]; nyp = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: cam.z }; a.flyttad = b.flyttad = true; }
  });
  duk.addEventListener('pointermove', function (e) {
    var p = pekare[e.pointerId]; if (!p || !G) return;
    var dx = e.clientX - p.x, dy = e.clientY - p.y, ids = Object.keys(pekare);
    if (ids.length >= 2 && nyp) {
      p.x = e.clientX; p.y = e.clientY; var a = pekare[ids[0]], b = pekare[ids[1]];
      zooma(nyp.z * Math.hypot(a.x - b.x, a.y - b.y) / nyp.d, (a.x + b.x) / 2, (a.y + b.y) / 2); return;
    }
    if (!p.flyttad && Math.abs(dx) + Math.abs(dy) < 9) return;
    p.flyttad = true; p.x = e.clientX; p.y = e.clientY; cam.x -= dx / cam.z; cam.y -= dy / cam.z; klam();
  });
  function upp(e) {
    var p = pekare[e.pointerId]; if (!p) return; delete pekare[e.pointerId];
    if (Object.keys(pekare).length < 2) nyp = null;
    if (!p.flyttad && G && e.type === 'pointerup') { var w = tillVarld(e), h = K.tillHex(G, w[0], w[1]); if (h) tryck(h[0], h[1]); else if (!las) { valj(null); } }
  }
  duk.addEventListener('pointerup', upp); duk.addEventListener('pointercancel', upp);
  duk.addEventListener('wheel', function (e) { e.preventDefault(); zooma(cam.z * (e.deltaY < 0 ? 1.12 : 0.89), e.clientX, e.clientY); }, { passive: false });
  window.addEventListener('resize', storlek);
  window.addEventListener('keydown', function (e) {
    if (!G || $('spel').style.display === 'none') return;
    if (e.key === 'Enter') slutaTur(); else if (e.key === 'n' || e.key === 'Tab') { e.preventDefault(); nastaEnhet(); } else if (e.key === ' ' && sikte) anfall(); else if (e.key === 'z' && G.angra) $('b-angra').click();
  });
}

// ═════════ Start ═════════
UI.init = function () {
  duk = $('duk'); c = duk.getContext('2d'); L.pa = spar.ljud;
  bindPekare();
  $('k-snabb').addEventListener('click', function (e) { var n = e.target.closest('[data-id]'); if (n) { L.vack(); L.klick(); brief(n.dataset.id); } });
  $('k-lista').addEventListener('click', function (e) { var n = e.target.closest('.nod.spelbar'); if (n) { L.vack(); L.klick(); brief(n.dataset.id); } });
  $('br-niva').addEventListener('click', function (e) { var b = e.target.closest('.niva'); if (b) { spar.niva = +b.dataset.n; spara(); nivaKnappar(); } });
  if ($('br-del2')) $('br-del2').onclick = function () { L.vack(); FT.ResaUI.starta(); };
  if ($('br-del3')) $('br-del3').onclick = function () { L.vack(); FT.SjoUI.starta(); };
  $('br-start').onclick = function () { L.vack(); var ms = mscen(aktuell); if (ms) { FT.MUI.starta(ms.id, true); return; } if (moment(aktuell)) { FT.MaskinUI.starta(); return; } $('br-start').textContent = 'Målar slagfältet …'; setTimeout(function () { UI.starta(aktuell); }, 40); };
  $('br-om').onclick = function () { L.vack(); var ms = mscen(aktuell); if (ms) FT.MUI.starta(ms.id, false); };
  $('br-tillbaka').onclick = function () { byggKampanj(); visa('s-kampanj'); };
  $('b-slut').onclick = slutaTur; $('b-nasta').onclick = nastaEnhet; $('b-anfall').onclick = anfall;
  $('b-fyll').onclick = async function () { if (las || !sel) return; las = true; var u = sel; await spela([FT.fyllPa(G, u)]); las = false; efter(u); };
  $('b-forst').onclick = async function () { if (las || !sel) return; las = true; var u = sel; await spela([FT.forstark(G, u)]); las = false; efter(u); };
  $('b-angra').onclick = function () { if (las || !G.angra) return; var u = FT.enhet(G, G.angra.id); if (FT.angra(G)) { synka(u); byggDimma(); valj(u); } };
  $('b-meny').onclick = function () { $('m-ljud').textContent = 'Ljud: ' + (spar.ljud ? 'på' : 'av'); $('m-snabb').textContent = 'Tempo: ' + (spar.snabb ? 'snabbt' : 'normalt'); $('s-meny').style.display = ''; };
  $('m-fortsatt').onclick = function () { $('s-meny').style.display = 'none'; };
  $('m-om').onclick = function () { UI.starta(aktuell); };
  $('m-ljud').onclick = function () { spar.ljud = !spar.ljud; L.pa = spar.ljud; spara(); $('m-ljud').textContent = 'Ljud: ' + (spar.ljud ? 'på' : 'av'); };
  $('m-snabb').onclick = function () { spar.snabb = !spar.snabb; spara(); $('m-snabb').textContent = 'Tempo: ' + (spar.snabb ? 'snabbt' : 'normalt'); };
  $('m-hjalp').onclick = function () { $('s-meny').style.display = 'none'; $('s-hjalp').style.display = ''; };
  $('k-hjalp').onclick = function () { $('s-hjalp').style.display = ''; };
  $('k-verkstad').onclick = function () { L.vack(); FT.TorkUI.oppna(null); };
  $('h-stang').onclick = function () { $('s-hjalp').style.display = 'none'; };
  $('m-kampanj').onclick = function () { G = null; byggKampanj(); visa('s-kampanj'); };
  $('r-om').onclick = function () { UI.starta(aktuell); };
  $('r-kampanj').onclick = function () { G = null; byggKampanj(); visa('s-kampanj'); };
  $('r-nasta').onclick = function () { brief($('r-nasta').dataset.id); };
  byggKampanj(); visa('s-kampanj');
  var m = /[?&]slag=([a-z_0-9]+)/.exec(location.search); if (m && FT.SCEN[m[1]]) UI.starta(m[1]);
  slinga();
};
UI.visa = visa;
UI.niva = function () { return spar.niva; };
UI.tillKampanj = function () { G = null; byggKampanj(); visa('s-kampanj'); };
UI.sattRes = function (id, g) { var gammal = spar.res[id]; if (!gammal || !gammal.del3 || RANG[g] > RANG[gammal.grad]) spar.res[id] = { grad: g, niva: spar.niva, del3: true }; spara(); };
UI.sparaRes = function (id, g) { var gammal = spar.res[id]; if (!gammal || RANG[g] > RANG[gammal.grad]) spar.res[id] = { grad: g, niva: spar.niva }; spara(); };
UI._test = { G: function () { return G; }, spela: spela, tryck: tryck, slutaTur: slutaTur, ledig: function () { return !las; }, cam: cam, centrera: function (q, r) { centrera(K.cx(q), K.cy(q, r)); }, valj: valj, resultat: function (g) { G.over = { grad: g, tur: G.tur }; resultat(); } };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', UI.init); else UI.init();
})();
