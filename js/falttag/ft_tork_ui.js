/* Fälttåget – verkstaden på skärmen. Rita stänger genom att dra, surra knutpunkter,
   påla fötter, häng på blöt tvätt och se om ställningen håller. Fysiken ligger i ft_tork.js. */
(function () {
'use strict';
var FT = window.FT, TK = FT.Tork, TU = FT.TorkUI = {};
function $(id) { return document.getElementById(id); }
function ljud(n) { if (FT.Ljud && FT.Ljud[n]) FT.Ljud[n](); }
var NYCKEL = 'falttag_ritning_tork', TEST = /[?&]test=1/.test(location.search);
var D = TK.ny(), hist = [], verktyg = 'klyka', drag = null, V = null, res = null, tillbaka = null, hint = '', dpr = 1, sk = 1, ox = 0, oy = 0, cw = 0, ch = 0, tEv = [], senast = 0;
var WX0 = -10, WX1 = 430, WY0 = -34, WY1 = 250;

TU.sparad = function () { try { return JSON.parse(localStorage.getItem(NYCKEL)); } catch (e) { return null; } };
function spara(r) { try { localStorage.setItem(NYCKEL, JSON.stringify({ D: D, q: r.q, tid: r.tid, plagg: r.plagg })); } catch (e) {} }

TU.oppna = function (klar) {
  tillbaka = klar || null;
  var s = TU.sparad(); D = s && s.D ? TK.kopiera(s.D) : TK.ny(); hist = []; V = null; res = null; hint = '';
  FT.UI.visa('s-tork'); storlek(); panel(); rita();
};

// ── Koordinater ──
function storlek() {
  var box = $('t-kartbox'); dpr = Math.min(window.devicePixelRatio || 1, 2.5); cw = box.clientWidth; ch = box.clientHeight;
  var d = $('t-duk'); d.width = Math.round(cw * dpr); d.height = Math.round(ch * dpr); d.style.width = cw + 'px'; d.style.height = ch + 'px';
  sk = Math.min(cw / (WX1 - WX0), ch / (WY1 - WY0)); ox = (cw - (WX1 - WX0) * sk) / 2 - WX0 * sk; oy = ch - (ch - (WY1 - WY0) * sk) / 2 + WY0 * sk;
}
function tillSkarm(x, y) { return [ox + x * sk, oy - y * sk]; }
function tillVarld(px, py) { return [(px - ox) / sk, (oy - py) / sk]; }
function narmastNod(x, y, r) { var b = -1, bd = r || 16; D.noder.forEach(function (n, i) { var d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; b = i; } }); return b; }
function narmastStang(x, y) {
  var b = -1, bd = 12;
  D.stanger.forEach(function (s, i) { var a = D.noder[s.a], c = D.noder[s.b], dx = c.x - a.x, dy = c.y - a.y, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / L2)), d = Math.hypot(a.x + dx * t - x, a.y + dy * t - y); if (d < bd) { bd = d; b = i; } });
  return b;
}
function punkt(x, y) {
  var i = narmastNod(x, y); if (i >= 0) return { i: i, x: D.noder[i].x, y: D.noder[i].y };
  y = Math.max(0, y); if (y < 10) y = 0; x = Math.max(0, Math.min(420, x));
  return { i: -1, x: x, y: y };
}
function minns() { hist.push(JSON.stringify(D)); if (hist.length > 40) hist.shift(); }
function nyNod(p) { if (p.i >= 0) return p.i; D.noder.push({ x: Math.round(p.x), y: Math.round(p.y), surrad: false, pala: false }); return D.noder.length - 1; }
function stada() {
  var anv = D.noder.map(function (n, i) { return D.stanger.some(function (s) { return s.a === i || s.b === i; }); }), ny = [], karta = [];
  D.noder.forEach(function (n, i) { if (anv[i]) { karta[i] = ny.length; ny.push(n); } });
  D.stanger.forEach(function (s) { s.a = karta[s.a]; s.b = karta[s.b]; }); D.noder = ny;
  D.noder.forEach(function (n, i) { if (TK.antalI(D, i) < 2) n.surrad = false; if (n.y > 1) n.pala = false; });
}

// ── Pekare ──
function ned(e) {
  if (V) return;
  var b = $('t-duk').getBoundingClientRect(), w = tillVarld(e.clientX - b.left, e.clientY - b.top);
  try { $('t-duk').setPointerCapture(e.pointerId); } catch (x) {}
  hint = '';
  if (TK.MAT[verktyg]) { drag = { fran: punkt(w[0], w[1]), till: null }; drag.till = { x: drag.fran.x, y: drag.fran.y, i: -1 }; rita(); return; }
  var i, s;
  if (verktyg === 'surra') {
    i = narmastNod(w[0], w[1], 20);
    if (i < 0) hint = 'Tryck på en knutpunkt där två stänger möts.';
    else if (TK.antalI(D, i) < 2) hint = 'Här möts inga stänger. Surrning behövs bara där två eller fler möts.';
    else { minns(); D.noder[i].surrad = !D.noder[i].surrad; ljud('klick'); }
  } else if (verktyg === 'pala') {
    i = narmastNod(w[0], w[1], 20);
    if (i < 0 || D.noder[i].y > 1) hint = 'Bara fötter som står på marken kan slås ner.';
    else { minns(); D.noder[i].pala = !D.noder[i].pala; ljud('klick'); }
  } else if (verktyg === 'bort') {
    s = narmastStang(w[0], w[1]);
    if (s >= 0) { minns(); D.stanger.splice(s, 1); stada(); ljud('klick'); }
  }
  panel(); rita();
}
function flytt(e) {
  if (!drag) return;
  var b = $('t-duk').getBoundingClientRect(), w = tillVarld(e.clientX - b.left, e.clientY - b.top), p = punkt(w[0], w[1]), M = TK.MAT[verktyg];
  var dx = p.x - drag.fran.x, dy = p.y - drag.fran.y, L = Math.hypot(dx, dy);
  if (L > M.max) { p = { i: -1, x: drag.fran.x + dx / L * M.max, y: Math.max(0, drag.fran.y + dy / L * M.max) }; drag.kort = true; } else drag.kort = false;
  drag.till = p; rita();
}
function upp() {
  if (!drag) return;
  var f = drag.fran, t = drag.till, L = Math.hypot(t.x - f.x, t.y - f.y), M = TK.MAT[verktyg];
  drag = null;
  if (L < 25) { hint = 'Dra från en punkt till en annan för att lägga ut ' + M.namn.toLowerCase() + '.'; panel(); rita(); return; }
  if (f.i >= 0 && f.i === t.i) { rita(); return; }
  minns();
  var a = nyNod(f), c = nyNod(t);
  if (D.stanger.some(function (s) { return (s.a === a && s.b === c) || (s.a === c && s.b === a); })) { hist.pop(); rita(); return; }
  D.stanger.push({ a: a, b: c, mat: verktyg }); ljud('klick');
  panel(); rita();
}

// ── Provet ──
function prova() {
  if (!D.stanger.length) { hint = 'Bygg något först.'; panel(); return; }
  V = TK.bygg(JSON.parse(JSON.stringify(D))); res = null; tEv = []; senast = performance.now(); ljud('klick');
  panel();
  if (TEST) { while (!V.klar) hantera(TK.steg(V)); klart(); return; }
  (function loop() {
    if (!V) return;
    var nu = performance.now(), n = Math.min(12, Math.round((nu - senast) / 1000 / TK.STEG)); senast = nu;
    for (var i = 0; i < n && !V.klar; i++) hantera(TK.steg(V));
    rita();
    if (V.klar) klart(); else requestAnimationFrame(loop);
  })();
}
function hantera(ev) {
  ev.forEach(function (e) {
    var txt = e.t === 'knack' ? 'KRACK!' : e.t === 'glid' ? 'glider isär!' : e.t === 'pale' ? 'pålen ger vika!' : e.t === 'rep' ? 'repet brister!' : e.t === 'lera' ? 'plask!' : '';
    var p = e.s ? V.n[e.s.a] : e.n != null ? V.n[e.n] : e.p ? V.n[e.p.a] : null;
    if (p && !tEv.some(function (o) { return o.txt === txt && V.tid - o.t < 0.5; })) tEv.push({ x: p.x, y: p.y + 20, txt: txt, t: V.tid });
    if (e.t === 'knack') ljud('small'); else if (e.t !== 'lera') ljud('klang');
  });
}
function klart() { res = TK.bedom(D, V); ljud(res.holl ? 'flagga' : 'fel'); panel(); rita(); }
function byggOm() { V = null; res = null; panel(); rita(); }
function anvand() {
  if (!res || !res.holl) return;
  spara(res); var r = res, cb = tillbaka; V = null; res = null;
  if (cb) cb(r); else FT.UI.tillKampanj();
}

// ── Panel ──
function panel() {
  var h = '';
  ['klyka', 'gren', 'lang', 'tacuara', 'rep', 'surra', 'pala', 'bort'].forEach(function (k) {
    var namn = TK.MAT[k] ? TK.MAT[k].namn : { surra: 'Surra', pala: 'Slå ner', bort: 'Ta bort' }[k];
    h += '<button class="t-verktyg' + (verktyg === k ? ' vald' : '') + '" data-v="' + k + '"' + (V ? ' disabled' : '') + '>' + namn + '</button>';
  });
  $('t-palett').innerHTML = h;
  var info = TK.MAT[verktyg] ? TK.MAT[verktyg].text + ' Dra för att lägga ut.' : verktyg === 'surra' ? 'Tryck på en knutpunkt för att surra den med rep. Surrade punkter glider inte isär. Tar ' + TK.TID.surra + ' minut per punkt.' : verktyg === 'pala' ? 'Tryck på en fot för att slå ner den i marken. En nedslagen stolpe står upprätt av sig själv, tills den belastas för hårt i sidled.' : 'Tryck på en stång för att ta bort den.';
  $('t-info').innerHTML = hint ? '<span class="brad">' + hint + '</span>' : info;
  var plagg = TK.hangPlagg(D).length;
  $('t-stat').textContent = 'Byggtid för ett kompani ≈ ' + TK.byggtid(D) + ' min · plats för ' + plagg + ' plagg';
  if (res) {
    $('t-res').innerHTML = '<div class="m-rubrik">' + (res.holl ? 'Den håller!' : 'Den höll inte') + '</div><div class="m-rapport">' + res.rader.map(function (x) { return '<div class="r' + (x[0] === '+' ? 'p' : 'm') + '">' + x[1] + '</div>'; }).join('') + '</div>' +
      (res.holl ? '<div class="m-liten">Betyg för lägret: <b>' + Math.round(res.q * 100) + ' av 100</b></div>' : '');
  } else $('t-res').innerHTML = V ? '<div class="m-liten">Tvätten hängs på. Om en stund kommer en vindby …</div>' : '';
  $('t-prova').style.display = V ? 'none' : ''; $('t-bygg').style.display = V && V.klar ? '' : 'none';
  $('t-anv').style.display = res && res.holl ? '' : 'none'; $('t-anv').textContent = tillbaka ? 'Använd i lägret' : 'Spara som ritning';
  $('t-angra').disabled = !!V || !hist.length; $('t-rensa').disabled = !!V;
}

// ── Ritning ──
function rita() {
  var d = $('t-duk'), c = d.getContext('2d'), t = performance.now() / 1000;
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineCap = 'round'; c.lineJoin = 'round';
  var g = c.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#2b3a55'); g.addColorStop(0.55, '#c98a5a'); g.addColorStop(0.75, '#e7b077'); c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  var mark = tillSkarm(0, 0)[1];
  c.fillStyle = 'rgba(30,38,24,0.85)'; c.beginPath(); c.moveTo(0, mark);
  for (var x = 0; x <= cw; x += 12) c.lineTo(x, mark - 30 * sk - Math.sin(x * 0.05) * 6 * sk - Math.sin(x * 0.013) * 14 * sk);
  c.lineTo(cw, mark); c.fill();
  for (x = 20; x < cw; x += 70) { var px = x + Math.sin(x) * 20, py = mark - 40 * sk; c.strokeStyle = 'rgba(24,30,18,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, mark - 28 * sk); c.lineTo(px + 3, py - 30 * sk); c.stroke(); for (var k = 0; k < 6; k++) { c.beginPath(); c.moveTo(px + 3, py - 30 * sk); c.quadraticCurveTo(px + 3 + Math.cos(k) * 12 * sk, py - 36 * sk, px + 3 + Math.cos(k) * 22 * sk, py - 24 * sk + Math.abs(Math.sin(k)) * 6 * sk); c.stroke(); } }
  g = c.createLinearGradient(0, mark, 0, ch); g.addColorStop(0, '#5a4a2c'); g.addColorStop(1, '#3a2c18'); c.fillStyle = g; c.fillRect(0, mark, cw, ch - mark);
  c.fillStyle = 'rgba(110,130,120,0.5)'; [[60, 8], [250, 12], [370, 6]].forEach(function (p) { var s = tillSkarm(p[0], 0); c.beginPath(); c.ellipse(s[0], s[1] + 5 * sk, p[1] * 3 * sk, 3 * sk, 0, 0, 7); c.fill(); });
  c.strokeStyle = '#6f7a3c'; c.lineWidth = 1.2; for (x = 0; x < cw; x += 9) { c.beginPath(); c.moveTo(x, mark + 1); c.lineTo(x + 2, mark - 5 - (x * 7 % 5)); c.stroke(); }
  // eld
  var e0 = tillSkarm(-2, 0); c.fillStyle = 'rgba(255,180,80,0.18)'; c.beginPath(); c.arc(e0[0], e0[1], 60 * sk, 0, 7); c.fill();
  // mått
  c.fillStyle = 'rgba(255,240,210,0.55)'; c.font = Math.max(9, 11 * sk) + 'px Arial'; c.textAlign = 'left';
  [100, 200].forEach(function (y) { var s = tillSkarm(0, y); c.strokeStyle = 'rgba(255,240,210,0.15)'; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(0, s[1]); c.lineTo(cw, s[1]); c.stroke(); c.setLineDash([]); c.fillText((y / 100) + ' m', 4, s[1] - 3); });
  if (V) ritaSim(c, t); else ritaDesign(c, t);
  // vindby
  if (V && V.vind > 0.05) { c.strokeStyle = 'rgba(240,240,240,' + (V.vind * 0.6) + ')'; c.lineWidth = 1.5; for (k = 0; k < 9; k++) { var yy = (k * 37 + t * 50) % (mark - 20), xx = (t * 400 + k * 113) % (cw + 80) - 40; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 40, yy); c.stroke(); } c.fillStyle = '#fff'; c.font = 'bold ' + Math.max(12, 16 * sk) + 'px Georgia'; c.textAlign = 'center'; c.fillText('Vindby!', cw / 2, 26); }
  tEv.forEach(function (e) { var age = V ? V.tid - e.t : 9; if (age > 1.6) return; var s = tillSkarm(e.x, e.y + age * 25); c.globalAlpha = 1 - age / 1.6; c.fillStyle = '#ffe07a'; c.strokeStyle = '#2a1a08'; c.lineWidth = 3; c.font = 'bold ' + Math.max(12, 15 * sk) + 'px Arial'; c.textAlign = 'center'; c.strokeText(e.txt, s[0], s[1]); c.fillText(e.txt, s[0], s[1]); c.globalAlpha = 1; });
}
function stang(c, a, b, mat, trasig) {
  var M = TK.MAT[mat], p = tillSkarm(a.x, a.y), q = tillSkarm(b.x, b.y), w = Math.max(1.5, M.bredd * sk);
  if (M.rep) { c.strokeStyle = M.farg; c.lineWidth = Math.max(1.2, M.bredd * sk); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); return; }
  if (trasig) { var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; c.strokeStyle = M.farg; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(mx - 2, my + 4); c.moveTo(q[0], q[1]); c.lineTo(mx + 2, my + 6); c.stroke(); return; }
  c.strokeStyle = 'rgba(20,12,4,0.5)'; c.lineWidth = w + 2; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
  c.strokeStyle = M.farg; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
  c.strokeStyle = M.ljus; c.lineWidth = Math.max(1, w * 0.35); c.beginPath(); c.moveTo(p[0] - 0.8, p[1] - 0.8); c.lineTo(q[0] - 0.8, q[1] - 0.8); c.stroke();
  var L = Math.hypot(q[0] - p[0], q[1] - p[1]);
  if (mat === 'tacuara') { c.strokeStyle = '#6f6a2c'; c.lineWidth = Math.max(1, w * 0.4); for (var s = 25 * sk; s < L; s += 25 * sk) { var k = s / L, x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k, nx = -(q[1] - p[1]) / L * w * 0.7, ny = (q[0] - p[0]) / L * w * 0.7; c.beginPath(); c.moveTo(x - nx, y - ny); c.lineTo(x + nx, y + ny); c.stroke(); } }
  if (M.klyka) {
    var top = a.y > b.y ? p : q, bot = top === p ? q : p, ux = (top[0] - bot[0]) / L, uy = (top[1] - bot[1]) / L, l = 12 * sk;
    c.strokeStyle = M.farg; c.lineWidth = w * 0.8; c.beginPath(); c.moveTo(top[0], top[1]); c.lineTo(top[0] + ux * l - uy * l * 0.6, top[1] + uy * l + ux * l * 0.6); c.moveTo(top[0], top[1]); c.lineTo(top[0] + ux * l + uy * l * 0.6, top[1] + uy * l - ux * l * 0.6); c.stroke();
  }
}
function knut(c, n, ant) {
  var p = tillSkarm(n.x, n.y);
  if (n.pala) { c.fillStyle = '#2a1a0c'; c.beginPath(); c.moveTo(p[0] - 4 * sk, p[1]); c.lineTo(p[0] + 4 * sk, p[1]); c.lineTo(p[0], p[1] + 16 * sk); c.fill(); }
  if (n.surrad) { c.strokeStyle = '#e8d8a8'; c.lineWidth = Math.max(1.2, 1.6 * sk); for (var k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(p[0] - 5 * sk, p[1] + k * 3 * sk - 3 * sk); c.lineTo(p[0] + 5 * sk, p[1] + k * 3 * sk + 3 * sk); c.stroke(); } }
  else if (ant >= 2) { c.fillStyle = 'rgba(255,230,160,0.8)'; c.beginPath(); c.arc(p[0], p[1], Math.max(2, 2.5 * sk), 0, 7); c.fill(); }
}
function plagg(c, x, y, sv, spok, i, nere) {
  var p = tillSkarm(x, y), s = sk, w = 26 * s, l = TK.PLAGGLANG * s;
  c.save(); c.translate(p[0], p[1]); c.rotate(nere ? 1.3 : Math.max(-0.4, Math.min(0.4, sv * 0.35))); c.globalAlpha = spok ? 0.28 : 1;
  c.fillStyle = i % 2 ? '#e9e2cf' : '#b8322c';
  c.beginPath(); c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0); c.lineTo(w / 2 + 3 * s, l * 0.55); c.lineTo(w * 0.3, l * 0.55); c.lineTo(w * 0.32, l); c.lineTo(-w * 0.32, l); c.lineTo(-w * 0.3, l * 0.55); c.lineTo(-w / 2 - 3 * s, l * 0.55); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(-w * 0.32, l * 0.62, w * 0.64, l * 0.1);
  if (!spok && !nere) { c.fillStyle = 'rgba(170,210,235,0.9)'; for (var k = 0; k < 3; k++) { var dy = ((performance.now() / 600 + k * 0.33 + i * 0.17) % 1) * 22 * s; c.beginPath(); c.arc(-w * 0.2 + k * w * 0.2, l + dy, 1.5 * s + 0.5, 0, 7); c.fill(); } }
  c.restore();
}
function ritaDesign(c) {
  TK.hangPlagg(D).forEach(function (h, i) { var s = D.stanger[h.s], a = D.noder[s.a], b = D.noder[s.b]; plagg(c, a.x + (b.x - a.x) * h.t, a.y + (b.y - a.y) * h.t, 0, true, i); });
  D.stanger.forEach(function (s) { stang(c, D.noder[s.a], D.noder[s.b], s.mat); });
  D.noder.forEach(function (n, i) { knut(c, n, TK.antalI(D, i)); });
  if (drag) {
    var M = TK.MAT[verktyg], f = drag.fran, t2 = drag.till; c.globalAlpha = 0.75; stang(c, f, t2, verktyg); c.globalAlpha = 1;
    var m = tillSkarm((f.x + t2.x) / 2, (f.y + t2.y) / 2), L = Math.hypot(t2.x - f.x, t2.y - f.y);
    c.fillStyle = drag.kort ? '#ffb08a' : '#fff2cf'; c.font = 'bold ' + Math.max(11, 13 * sk) + 'px Arial'; c.textAlign = 'center'; c.fillText((L / 100).toFixed(2).replace('.', ',') + ' m' + (drag.kort ? ' (max)' : ''), m[0], m[1] - 10);
  }
}
function ritaSim(c) {
  V.s.forEach(function (s) { if (s.rep || !s.hel) { if (!s.hel && !s.rep) stang(c, V.n[s.a], V.n[s.b], s.mat, true); return; } stang(c, V.n[s.a], V.n[s.b], s.mat); });
  V.s.forEach(function (s) { if (s.rep && s.hel) { var a = tillSkarm(V.n[s.a].x, V.n[s.a].y), b = tillSkarm(V.n[s.b].x, V.n[s.b].y); c.strokeStyle = TK.MAT.rep.farg; c.lineWidth = Math.max(1.2, 1.6 * sk); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } });
  V.n.forEach(function (n) { if (!n.inre) knut(c, n, 2); });
  V.plagg.forEach(function (p, i) { var a = V.n[p.a], b = V.n[p.b], x = a.x + (b.x - a.x) * p.u, y = a.y + (b.y - a.y) * p.u; if (p.nere) y = Math.min(y, 4); plagg(c, x, y, p.sv, false, i, p.nere); });
}

TU.init = function () {
  var d = $('t-duk'); if (!d) return;
  d.addEventListener('pointerdown', ned); d.addEventListener('pointermove', flytt); d.addEventListener('pointerup', upp); d.addEventListener('pointercancel', function () { drag = null; rita(); });
  $('t-palett').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (b) { verktyg = b.dataset.v; hint = ''; ljud('klick'); panel(); } });
  $('t-prova').onclick = prova; $('t-bygg').onclick = byggOm; $('t-anv').onclick = anvand;
  $('t-angra').onclick = function () { if (hist.length) { D = JSON.parse(hist.pop()); panel(); rita(); } };
  $('t-rensa').onclick = function () { if (D.stanger.length) { minns(); D = TK.ny(); panel(); rita(); } };
  $('t-tillbaka').onclick = function () { var cb = tillbaka; V = null; res = null; if (cb) cb(null); else FT.UI.tillKampanj(); };
  window.addEventListener('resize', function () { if ($('s-tork').style.display !== 'none') { storlek(); rita(); } });
};
TU._test = { D: function () { return D; }, satt: function (x) { D = x; panel(); rita(); }, prova: prova, res: function () { return res; }, anvand: anvand };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', TU.init); else TU.init();
})();
