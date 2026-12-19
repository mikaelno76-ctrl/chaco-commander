/* Fälttåget – kartmålaren. Målar hela slagfältet en gång till en egen duk:
   mark som flyter ihop över rutgränserna, vatten med strandbrinkar, träsk, skog,
   palmer, höjder, skyttegravar, skansar, läger, vägar och ortnamn. */
(function () {
'use strict';
var FT = window.FT, K = FT.Karta = {}, S3 = Math.sqrt(3);
K.R = 36;                                  // hexradie i världsenheter
K.cx = function (q) { return K.R * (1.5 * q + 1); };
K.cy = function (q, r) { return K.R * S3 * (r + 0.5 * (q & 1) + 0.5); };
K.bredd = function (G) { return K.R * (1.5 * G.W + 0.5); };
K.hojd = function (G) { return K.R * S3 * (G.H + 0.5); };
K.hex = function (c, x, y, r) {
  c.moveTo(x + r, y);
  for (var i = 1; i < 6; i++) c.lineTo(x + r * Math.cos(i * Math.PI / 3), y + r * Math.sin(i * Math.PI / 3));
  c.closePath();
};
K.tillHex = function (G, x, y) {
  var R = K.R, q0 = Math.round((x / R - 1) / 1.5), bast = null, bd = 1e9;
  for (var q = q0 - 1; q <= q0 + 1; q++) {
    var r0 = Math.round(y / (R * S3) - 0.5 - 0.5 * (q & 1));
    for (var r = r0 - 1; r <= r0 + 1; r++) {
      if (q < 0 || r < 0 || q >= G.W || r >= G.H) continue;
      var dx = x - K.cx(q), dy = y - K.cy(q, r), d = dx * dx + dy * dy;
      if (d < bd) { bd = d; bast = [q, r]; }
    }
  }
  return bd <= R * R ? bast : null;
};

var MARK = { campo: [141, 152, 88], palmar: [126, 147, 80], monte: [70, 101, 56], loma: [166, 156, 100], estero: [88, 116, 86], arroyo: [130, 148, 92],
  trinchera: [150, 142, 92], fuerte: [156, 138, 96], campamento: [170, 154, 108], pueblo: [172, 152, 108], paso: [88, 116, 86], rio: [141, 152, 88], laguna: [141, 152, 88] };
function rgb(a, k, al) { k = k || 0; return 'rgba(' + Math.max(0, Math.min(255, a[0] + k | 0)) + ',' + Math.max(0, Math.min(255, a[1] + k | 0)) + ',' + Math.max(0, Math.min(255, a[2] + k | 0)) + ',' + (al == null ? 1 : al) + ')'; }
function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

K.mala = function (G, skala) {
  var R = K.R, W = G.W, H = G.H, bw = K.bredd(G), bh = K.hojd(G), cv = document.createElement('canvas');
  cv.width = Math.ceil(bw * skala); cv.height = Math.ceil(bh * skala);
  var c = cv.getContext('2d'), rnd = FT.rng(hash(G.scen.id)), q, r, i, t, x, y, n;
  c.scale(skala, skala); c.lineCap = 'round'; c.lineJoin = 'round';
  function T(q2, r2) { return (q2 < 0 || r2 < 0 || q2 >= W || r2 >= H) ? null : FT.TERR[G.terr[r2 * W + q2]]; }
  function varje(fn) { for (var r2 = 0; r2 < H; r2++) for (var q2 = 0; q2 < W; q2++) fn(q2, r2, FT.TERR[G.terr[r2 * W + q2]], K.cx(q2), K.cy(q2, r2)); }
  function cirkel(x2, y2, rr) { c.beginPath(); c.arc(x2, y2, rr, 0, 7); c.fill(); }
  function ellips(x2, y2, rx, ry, rot) { c.beginPath(); c.ellipse(x2, y2, rx, ry, rot || 0, 0, 7); c.fill(); }
  function linje(x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function iRuta() { var a = rnd() * 6.283, d = Math.sqrt(rnd()) * R * 0.8; return [Math.cos(a) * d, Math.sin(a) * d * 0.92]; }

  // klipp till själva rutnätet
  c.save(); c.beginPath(); varje(function (q2, r2, t2, x2, y2) { K.hex(c, x2, y2, R + 0.6); }); c.clip();
  c.fillStyle = rgb(MARK.campo); c.fillRect(0, 0, bw, bh);

  // 1. mark: mjuka fläckar som flyter ihop
  varje(function (q2, r2, t2, x2, y2) {
    var f = MARK[t2.id], k = (rnd() - 0.5) * 14, g = c.createRadialGradient(x2, y2, R * 0.25, x2, y2, R * 1.22);
    g.addColorStop(0, rgb(f, k, 0.96)); g.addColorStop(0.7, rgb(f, k, 0.7)); g.addColorStop(1, rgb(f, k, 0));
    c.fillStyle = g; cirkel(x2, y2, R * 1.22);
  });
  // 2. stora skiftningar
  for (i = 0; i < W * H / 5; i++) {
    x = rnd() * bw; y = rnd() * bh; n = R * (1.5 + rnd() * 3);
    var gg = c.createRadialGradient(x, y, 0, x, y, n), ljus = rnd() < 0.5;
    gg.addColorStop(0, ljus ? 'rgba(214,200,120,0.13)' : 'rgba(40,62,30,0.13)'); gg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = gg; cirkel(x, y, n);
  }
  if (G.lera) varje(function (q2, r2, t2, x2, y2) {
    if (t2.id !== 'campo') return;
    for (var k = 0; k < 4; k++) { var p = iRuta(); c.fillStyle = 'rgba(112,86,50,' + (0.16 + rnd() * 0.14) + ')'; ellips(x2 + p[0], y2 + p[1], R * (0.25 + rnd() * 0.35), R * (0.1 + rnd() * 0.14), (rnd() - 0.5)); }
  });
  // 3. träsk: vattenspeglar, vass
  varje(function (q2, r2, t2, x2, y2) {
    if (t2.id !== 'estero' && t2.id !== 'paso') return;
    for (var k = 0; k < 4; k++) {
      var p = iRuta(), rx = R * (0.2 + rnd() * 0.3), ry = rx * (0.28 + rnd() * 0.22), rot = (rnd() - 0.5) * 0.5;
      c.fillStyle = 'rgba(34,56,48,0.5)'; ellips(x2 + p[0], y2 + p[1], rx + 1.4, ry + 1.1, rot);
      c.fillStyle = 'rgba(74,108,104,0.78)'; ellips(x2 + p[0], y2 + p[1], rx, ry, rot);
      c.fillStyle = 'rgba(74,108,104,0.78)'; ellips(x2 + p[0] + rx * 0.7, y2 + p[1] + ry * 0.5, rx * 0.55, ry * 0.7, rot + 0.5);
      c.fillStyle = 'rgba(170,198,186,0.28)'; ellips(x2 + p[0] - rx * 0.2, y2 + p[1] - ry * 0.25, rx * 0.5, ry * 0.22, rot);
    }
    for (k = 0; k < 5; k++) { p = iRuta(); c.fillStyle = 'rgba(52,80,44,0.55)'; ellips(x2 + p[0], y2 + p[1], R * (0.1 + rnd() * 0.12), R * 0.07, rnd()); }
    c.lineWidth = 0.8;
    for (k = 0; k < 26; k++) {
      p = iRuta(); c.strokeStyle = rnd() < 0.5 ? 'rgba(168,176,96,0.8)' : 'rgba(58,84,48,0.8)';
      linje(x2 + p[0], y2 + p[1], x2 + p[0] + (rnd() - 0.5) * 2, y2 + p[1] - 3 - rnd() * 3);
    }
  });
  // 4. floder och laguner
  function vattenLager(farg, rr, lw) {
    c.strokeStyle = farg; c.fillStyle = farg; c.lineWidth = lw;
    varje(function (q2, r2, t2, x2, y2) {
      if (t2.vatten !== 2) return;
      cirkel(x2, y2, rr);
      FT.nb(G, q2, r2).forEach(function (p) { var t3 = T(p[0], p[1]); if (t3 && t3.vatten === 2 && (p[1] * W + p[0]) > (r2 * W + q2)) linje(x2, y2, K.cx(p[0]), K.cy(p[0], p[1])); });
      // kartkant: låt vattnet rinna ut ur bilden
      if (!t2.naval) return;
      if (q2 === 0) linje(x2, y2, x2 - R * 2, y2); if (q2 === W - 1) linje(x2, y2, x2 + R * 2, y2);
      if (r2 === 0) linje(x2, y2, x2, y2 - R * 2); if (r2 === H - 1) linje(x2, y2, x2, y2 + R * 2);
    });
  }
  vattenLager('rgba(72,64,40,0.55)', R * 1.07, R * 1.86);
  vattenLager('#c2b383', R * 1.02, R * 1.76);
  vattenLager('#5d8f98', R * 0.9, R * 1.52);
  vattenLager('rgba(64,112,132,0.75)', R * 0.62, R * 1.0);
  vattenLager('rgba(52,96,122,0.55)', R * 0.32, R * 0.5);
  varje(function (q2, r2, t2, x2, y2) {
    if (t2.vatten !== 2) return;
    c.lineWidth = 0.9;
    for (var k = 0; k < 5; k++) {
      var p = iRuta(), l = 4 + rnd() * 7; c.strokeStyle = 'rgba(225,240,240,' + (0.12 + rnd() * 0.16) + ')';
      c.beginPath(); c.moveTo(x2 + p[0] - l, y2 + p[1]); c.quadraticCurveTo(x2 + p[0], y2 + p[1] - 1.6, x2 + p[0] + l, y2 + p[1]); c.stroke();
    }
    if (t2.id === 'laguna') for (k = 0; k < 4; k++) { p = iRuta(); c.fillStyle = 'rgba(120,160,96,0.7)'; ellips(x2 + p[0], y2 + p[1], 2.2, 1.3, rnd()); }
  });
  // bäckar/vad
  varje(function (q2, r2, t2, x2, y2) {
    if (t2.id !== 'arroyo') return;
    var gr = FT.nb(G, q2, r2).filter(function (p) { var t3 = T(p[0], p[1]); return t3 && (t3.vatten || t3.id === 'estero'); });
    if (!gr.length) gr = [[q2 - 1, r2], [q2 + 1, r2]];
    [['#bfb184', R * 0.5], ['#6a9aa0', R * 0.34], ['rgba(190,220,220,0.35)', R * 0.1]].forEach(function (lag) {
      c.strokeStyle = lag[0]; c.lineWidth = lag[1];
      gr.forEach(function (p) { c.beginPath(); c.moveTo(x2, y2); c.quadraticCurveTo((x2 + K.cx(p[0])) / 2 + 3, (y2 + K.cy(p[0], p[1])) / 2 - 3, (x2 + K.cx(p[0])) / 2, (y2 + K.cy(p[0], p[1])) / 2); c.stroke(); });
    });
  });
  // 5. brus som ger målad yta
  var brus = document.createElement('canvas'); brus.width = brus.height = 96;
  var bc = brus.getContext('2d'), bd = bc.createImageData(96, 96);
  for (i = 0; i < 96 * 96; i++) { var v = 96 + rnd() * 64 | 0; bd.data[i * 4] = bd.data[i * 4 + 1] = bd.data[i * 4 + 2] = v; bd.data[i * 4 + 3] = 255; }
  bc.putImageData(bd, 0, 0);
  c.save(); c.globalCompositeOperation = 'soft-light';
  [[150, 0.55], [47, 0.4], [13, 0.3]].forEach(function (o) { c.globalAlpha = o[1]; for (var yy = 0; yy < bh; yy += o[0]) for (var xx = 0; xx < bw; xx += o[0]) c.drawImage(brus, xx, yy, o[0], o[0]); });
  c.restore();
  // 6. höjder: belysta från nordväst
  varje(function (q2, r2, t2, x2, y2) {
    if (t2.id !== 'loma') return;
    var g = c.createRadialGradient(x2 - R * 0.3, y2 - R * 0.34, R * 0.05, x2 - R * 0.1, y2 - R * 0.1, R * 0.95);
    g.addColorStop(0, 'rgba(250,238,170,0.55)'); g.addColorStop(0.6, 'rgba(210,196,120,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; cirkel(x2, y2, R);
    g = c.createRadialGradient(x2 + R * 0.34, y2 + R * 0.4, R * 0.05, x2 + R * 0.2, y2 + R * 0.24, R * 0.8);
    g.addColorStop(0, 'rgba(50,44,20,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; cirkel(x2 + R * 0.1, y2 + R * 0.1, R);
    c.strokeStyle = 'rgba(96,82,40,0.35)'; c.lineWidth = 0.8;
    for (var k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x2 - 1, y2 - 1, R * (0.3 + k * 0.2), R * (0.22 + k * 0.16), -0.4, 0.3, 3.6); c.stroke(); }
  });
  // 7. vägar och spänger
  var lager = [['rgba(70,56,32,0.45)', 0.3], ['#b9a172', 0.2], ['rgba(226,208,160,0.5)', 0.06]];
  lager.forEach(function (lag) {
    c.strokeStyle = lag[0]; c.lineWidth = R * lag[1];
    varje(function (q2, r2, t2, x2, y2) {
      if (!G.vag[r2 * W + q2]) return;
      var gr = FT.nb(G, q2, r2).filter(function (p) { return G.vag[p[1] * W + p[0]]; });
      if (gr.length === 1) gr.push([q2, r2]);
      gr.forEach(function (p) { c.beginPath(); c.moveTo(x2, y2); c.lineTo((x2 + K.cx(p[0])) / 2, (y2 + K.cy(p[0], p[1])) / 2); c.stroke(); });
    });
  });
  varje(function (q2, r2, t2, x2, y2) {     // spång genom träsket
    if (t2.id !== 'paso') return;
    var gr = FT.nb(G, q2, r2).filter(function (p) { return G.vag[p[1] * W + p[0]] || (T(p[0], p[1]) || {}).id === 'paso'; });
    if (gr.length < 2) gr = [[q2, r2 - 1], [q2, r2 + 1]];
    gr.forEach(function (p) {
      var mx = (x2 + (p[0] < 0 || p[1] < 0 || p[0] >= W || p[1] >= H ? x2 : K.cx(p[0]))) / 2, my = p[1] < 0 ? y2 - R * 0.86 : p[1] >= H ? y2 + R * 0.86 : (y2 + K.cy(p[0], p[1])) / 2;
      c.strokeStyle = 'rgba(40,28,14,0.6)'; c.lineWidth = R * 0.38; linje(x2, y2, mx, my);
      c.strokeStyle = '#8a6a42'; c.lineWidth = R * 0.3; linje(x2, y2, mx, my);
      var dx = mx - x2, dy = my - y2, l = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l;
      c.strokeStyle = 'rgba(50,34,16,0.7)'; c.lineWidth = 0.8;
      for (var s = 0.1; s < 1; s += 0.16) linje(x2 + dx * s + nx * R * 0.14, y2 + dy * s + ny * R * 0.14, x2 + dx * s - nx * R * 0.14, y2 + dy * s - ny * R * 0.14);
    });
  });
  // 8. gräs och småbuskar på öppen mark
  varje(function (q2, r2, t2, x2, y2) {
    if (t2.vatten === 2 || t2.id === 'monte' || t2.id === 'estero' || t2.id === 'paso') return;
    c.lineWidth = 0.7;
    for (var k = 0; k < 12; k++) { var p = iRuta(); c.strokeStyle = rnd() < 0.5 ? 'rgba(74,96,44,0.5)' : 'rgba(200,196,120,0.45)'; linje(x2 + p[0], y2 + p[1], x2 + p[0] + 1, y2 + p[1] - 2.4); }
    if (t2.id === 'campo' && rnd() < 0.45) { p = iRuta(); c.fillStyle = 'rgba(30,44,22,0.4)'; ellips(x2 + p[0] + 1.5, y2 + p[1] + 1.5, 3.4, 2.4); c.fillStyle = '#56773c'; cirkel(x2 + p[0], y2 + p[1], 2.8); c.fillStyle = 'rgba(160,190,110,0.6)'; cirkel(x2 + p[0] - 0.9, y2 + p[1] - 1, 1.2); }
    if (t2.id === 'campo' && rnd() < 0.2) { p = iRuta(); c.fillStyle = 'rgba(40,30,16,0.35)'; ellips(x2 + p[0] + 1.2, y2 + p[1] + 1, 2.4, 1.4); c.fillStyle = '#a98a5c'; c.beginPath(); c.moveTo(x2 + p[0] - 2, y2 + p[1] + 1); c.lineTo(x2 + p[0], y2 + p[1] - 3.4); c.lineTo(x2 + p[0] + 2, y2 + p[1] + 1); c.fill(); }
  });
  // 9. föremål, ritade uppifrån och ner så att de överlappar rätt
  var sak = [];
  varje(function (q2, r2, t2, x2, y2) {
    var k, p;
    if (t2.id === 'monte') for (k = 0; k < 15; k++) { p = iRuta(); sak.push({ y: y2 + p[1] * 1.12, f: 'trad', x: x2 + p[0] * 1.12, r: R * (0.17 + rnd() * 0.13), v: rnd() }); }
    if (t2.id === 'palmar') for (k = 0; k < 5; k++) { p = iRuta(); sak.push({ y: y2 + p[1] * 0.9, f: 'palm', x: x2 + p[0] * 0.9, v: rnd() }); }
    if (t2.id === 'estero' && rnd() < 0.35) { p = iRuta(); sak.push({ y: y2 + p[1], f: 'palm', x: x2 + p[0], v: rnd() }); }
    if (t2.id === 'campamento') { for (k = 0; k < 6; k++) { var a = k * 1.05 + rnd() * 0.4, d = R * (0.28 + rnd() * 0.3); sak.push({ y: y2 + Math.sin(a) * d * 0.8, f: 'talt', x: x2 + Math.cos(a) * d, v: rnd() }); } sak.push({ y: y2, f: 'eld', x: x2 }); }
    if (t2.id === 'pueblo') { for (k = 0; k < 5; k++) { a = k * 1.26 + 0.4; d = R * (0.36 + rnd() * 0.2); sak.push({ y: y2 + Math.sin(a) * d * 0.8, f: 'hus', x: x2 + Math.cos(a) * d, v: rnd() }); } sak.push({ y: y2 - 2, f: 'kapell', x: x2 }); }
  });
  // skyttegravar och skansar före träden
  varje(function (q2, r2, t2, x2, y2) {
    if (!t2.works) return;
    var gr = FT.nb(G, q2, r2).filter(function (p) { var t3 = T(p[0], p[1]); return t3 && t3.works; });
    var pk = gr.map(function (p) { return [(x2 + K.cx(p[0])) / 2, (y2 + K.cy(p[0], p[1])) / 2]; });
    if (!pk.length) pk = [[x2 - R * 0.8, y2], [x2 + R * 0.8, y2]];
    [['rgba(34,24,12,0.7)', 0.3, 1.6, 2.2], ['#8d6f45', 0.2, 0, 0], ['#c4a672', 0.07, -1, -1.4]].forEach(function (lag) {
      c.strokeStyle = lag[0]; c.lineWidth = R * lag[1];
      pk.forEach(function (p) { linje(x2 + lag[2], y2 + lag[3], p[0] + lag[2], p[1] + lag[3]); });
    });
    c.strokeStyle = 'rgba(48,34,18,0.85)'; c.lineWidth = 0.9;
    pk.forEach(function (p) { for (var s = 0.2; s < 1; s += 0.3) { var px = x2 + (p[0] - x2) * s, py = y2 + (p[1] - y2) * s; linje(px - 2, py - R * 0.2, px + 1.5, py - R * 0.3); linje(px + 2, py - R * 0.2, px - 1.5, py - R * 0.3); } });
    if (t2.id === 'fuerte') {
      c.fillStyle = 'rgba(30,22,10,0.5)'; c.beginPath(); for (var k = 0; k < 6; k++) { var a = k * 1.047 + 0.26; c.lineTo(x2 + 2 + Math.cos(a) * R * 0.6, y2 + 3 + Math.sin(a) * R * 0.56); } c.fill();
      c.fillStyle = '#a48c5f'; c.strokeStyle = '#75582f'; c.lineWidth = R * 0.13; c.beginPath(); for (k = 0; k < 6; k++) { a = k * 1.047 + 0.26; c.lineTo(x2 + Math.cos(a) * R * 0.56, y2 + Math.sin(a) * R * 0.52); } c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = '#d2b784'; c.lineWidth = R * 0.04; c.beginPath(); for (k = 3; k < 6; k++) { a = k * 1.047 + 0.26; c.lineTo(x2 - 1 + Math.cos(a) * R * 0.56, y2 - 1.4 + Math.sin(a) * R * 0.52); } c.stroke();
      c.fillStyle = '#2a2018'; for (k = 0; k < 6; k++) { a = k * 1.047 + 0.78; ellips(x2 + Math.cos(a) * R * 0.5, y2 + Math.sin(a) * R * 0.46, 2, 1.2, a); }
    }
  });
  sak.sort(function (a, b) { return a.y - b.y; });
  sak.forEach(function (s) {
    var x2 = s.x, y2 = s.y, k;
    if (s.f === 'trad') {
      c.fillStyle = 'rgba(16,30,12,0.4)'; ellips(x2 + s.r * 0.45, y2 + s.r * 0.55, s.r * 1.05, s.r * 0.85);
      var g = c.createRadialGradient(x2 - s.r * 0.35, y2 - s.r * 0.4, s.r * 0.1, x2, y2, s.r), gul = s.v > 0.82;
      g.addColorStop(0, gul ? '#a3b25a' : '#7fa856'); g.addColorStop(0.55, gul ? '#6f8a3e' : '#4d7c3c'); g.addColorStop(1, '#27481f');
      c.fillStyle = g; cirkel(x2, y2, s.r);
      c.fillStyle = 'rgba(190,220,130,0.3)'; cirkel(x2 - s.r * 0.3, y2 - s.r * 0.35, s.r * 0.3);
    } else if (s.f === 'palm') {
      c.fillStyle = 'rgba(20,30,14,0.3)'; ellips(x2 + 4, y2 + 2, 5, 2.4);
      c.strokeStyle = '#8c7850'; c.lineWidth = 1.5; linje(x2, y2, x2 + 1.2, y2 - 8);
      for (k = 0; k < 8; k++) { var a = k * 0.785 + s.v * 3, l = 5.2 + (k % 2); c.strokeStyle = '#35602c'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x2 + 1.2, y2 - 8); c.quadraticCurveTo(x2 + 1.2 + Math.cos(a) * l * 0.6, y2 - 8 + Math.sin(a) * l * 0.3 - 2, x2 + 1.2 + Math.cos(a) * l, y2 - 8 + Math.sin(a) * l * 0.55); c.stroke(); }
      c.fillStyle = '#7fa650'; cirkel(x2 + 1.2, y2 - 8.4, 1.5);
    } else if (s.f === 'talt') {
      c.fillStyle = 'rgba(30,24,12,0.35)'; ellips(x2 + 3, y2 + 1.5, 6, 2.4);
      c.fillStyle = '#f1e8d0'; c.beginPath(); c.moveTo(x2 - 5, y2 + 1); c.lineTo(x2 - 0.5, y2 - 6); c.lineTo(x2 + 1, y2 + 1); c.fill();
      c.fillStyle = '#c4b792'; c.beginPath(); c.moveTo(x2 + 1, y2 + 1); c.lineTo(x2 - 0.5, y2 - 6); c.lineTo(x2 + 5.5, y2 + 0.4); c.fill();
      c.strokeStyle = 'rgba(60,48,28,0.7)'; c.lineWidth = 0.5; c.beginPath(); c.moveTo(x2 - 5, y2 + 1); c.lineTo(x2 - 0.5, y2 - 6); c.lineTo(x2 + 5.5, y2 + 0.4); c.stroke();
    } else if (s.f === 'eld') {
      c.fillStyle = 'rgba(40,30,20,0.6)'; cirkel(x2, y2, 2.6); c.fillStyle = '#e8842c'; cirkel(x2, y2 - 0.4, 1.6); c.fillStyle = '#ffd772'; cirkel(x2, y2 - 0.6, 0.8);
    } else if (s.f === 'hus' || s.f === 'kapell') {
      var w = s.f === 'kapell' ? 7 : 5.4, h = s.f === 'kapell' ? 6 : 3.6;
      c.fillStyle = 'rgba(30,24,12,0.4)'; c.fillRect(x2 - w + 3, y2 - 1, w * 2, 3.4);
      c.fillStyle = s.f === 'kapell' ? '#efe7d2' : '#dcc9a0'; c.fillRect(x2 - w, y2 - h, w * 2, h);
      c.fillStyle = s.f === 'kapell' ? '#9a4a34' : '#8a6c40'; c.beginPath(); c.moveTo(x2 - w - 1.4, y2 - h); c.lineTo(x2 - w * 0.4, y2 - h - 4.4); c.lineTo(x2 + w * 0.4, y2 - h - 4.4); c.lineTo(x2 + w + 1.4, y2 - h); c.fill();
      c.fillStyle = 'rgba(40,28,16,0.8)'; c.fillRect(x2 - 0.9, y2 - 2.6, 1.8, 2.6);
      if (s.f === 'kapell') { c.strokeStyle = '#3a2a1a'; c.lineWidth = 0.8; linje(x2, y2 - h - 4.4, x2, y2 - h - 8.6); linje(x2 - 1.4, y2 - h - 7.2, x2 + 1.4, y2 - h - 7.2); }
    }
  });
  // 10. rutnät
  c.strokeStyle = 'rgba(34,28,12,0.2)'; c.lineWidth = 0.7; c.beginPath();
  varje(function (q2, r2, t2, x2, y2) { K.hex(c, x2, y2, R); }); c.stroke();
  // 11. ortnamn
  c.textAlign = 'center'; c.textBaseline = 'middle';
  var etik = (G.scen.etiketter || []).slice();
  G.mal.forEach(function (m) { if (!etik.some(function (e) { return e[0] === m.q && e[1] === m.r; })) etik.push([m.q, m.r, m.namn]); });
  etik.forEach(function (e) {
    var x2 = K.cx(e[0]), y2 = K.cy(e[0], e[1]), stil = e[3] || 0, txt = e[2];
    c.save(); c.translate(x2, y2 + (stil ? 0 : R * 0.62));
    if (stil === 2) c.rotate(-Math.PI / 2);
    c.font = stil ? 'italic 700 ' + (stil === 2 ? 13 : 12) + 'px Georgia, serif' : 'italic 600 8.5px Georgia, serif';
    if (stil) { txt = txt.split('').join('\u200a\u200a'); }
    c.lineWidth = 2.6; c.strokeStyle = stil ? 'rgba(240,232,200,0.3)' : 'rgba(250,244,220,0.6)'; c.strokeText(txt, 0, 0);
    c.fillStyle = stil ? 'rgba(36,30,14,0.5)' : 'rgba(40,30,12,0.9)'; c.fillText(txt, 0, 0);
    c.restore();
  });
  c.restore();
  // 12. mörkare kanter
  var vg = c.createRadialGradient(bw / 2, bh / 2, Math.min(bw, bh) * 0.35, bw / 2, bh / 2, Math.max(bw, bh) * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(20,14,4,0.38)');
  c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = vg; c.fillRect(0, 0, bw, bh); c.restore();
  return cv;
};
})();
