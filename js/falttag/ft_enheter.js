/* Fälttåget – förbanden. Små målade figurer per nation och vapenslag, ritade en gång
   till egna dukar: infanteri i två led med fana, lansiärer, kanoner, raketställ och fartyg. */
(function () {
'use strict';
var FT = window.FT, E = FT.Enh = {}, cache = {}, flaggor = {}, SS = 3;
E.BW = 56; E.BH = 48;      // figurens ruta i världsenheter; marken ligger på y = 42
E.FARG = {
  py: { rock: '#c2302c', byx: '#efe8d6', hatt: '#1d1a17', hud: '#b98b62', rem: '#f4efe0', platta: '#a81f27', ptext: '#ffffff', band: '#2a4fa3', shako: true, hast: '#6b4423' },
  br: { rock: '#26406f', byx: '#e9e3d0', hatt: '#26406f', hud: '#a47a52', rem: '#f1ecdd', platta: '#1d7a3a', ptext: '#ffe14a', band: '#e2c044', hast: '#3d2a1a' },
  ar: { rock: '#3d68a8', byx: '#b83a33', hatt: '#b83a33', hud: '#c49a74', rem: '#f1ecdd', platta: '#6fb3e6', ptext: '#0f2c4a', band: '#f1ecdd', hast: '#8a8272' },
  uy: { rock: '#39424f', byx: '#e9e3d0', hatt: '#39424f', hud: '#c49a74', rem: '#f1ecdd', platta: '#f2f2ee', ptext: '#1c4a9c', band: '#6fb3e6', hast: '#59391f' }
};
function duk(w, h) { var cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
function linje(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function cirkel(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }

// ── Flaggor ──
E.flaggBild = function (nat) {
  if (flaggor[nat]) return flaggor[nat];
  var cv = duk(48, 32), c = cv.getContext('2d');
  if (nat === 'py') { c.fillStyle = '#d52b1e'; c.fillRect(0, 0, 48, 11); c.fillStyle = '#fff'; c.fillRect(0, 11, 48, 10); c.fillStyle = '#0038a8'; c.fillRect(0, 21, 48, 11); c.fillStyle = '#c9a54b'; cirkel(c, 24, 16, 3); }
  else if (nat === 'br') { c.fillStyle = '#1f8a3b'; c.fillRect(0, 0, 48, 32); c.fillStyle = '#f4d23c'; c.beginPath(); c.moveTo(24, 4); c.lineTo(43, 16); c.lineTo(24, 28); c.lineTo(5, 16); c.fill(); c.fillStyle = '#2a4fa3'; cirkel(c, 24, 16, 5.5); }
  else if (nat === 'ar') { c.fillStyle = '#74acdf'; c.fillRect(0, 0, 48, 32); c.fillStyle = '#fff'; c.fillRect(0, 11, 48, 10); c.fillStyle = '#f0b429'; cirkel(c, 24, 16, 3.4); }
  else { c.fillStyle = '#fff'; c.fillRect(0, 0, 48, 32); c.fillStyle = '#2a4fa3'; for (var i = 0; i < 4; i++) c.fillRect(i === 0 ? 20 : 0, 4 + i * 7.4, 48, 3.6); c.fillStyle = '#fff'; c.fillRect(0, 0, 20, 17); c.fillStyle = '#f0b429'; cirkel(c, 10, 8.5, 5); }
  c.strokeStyle = 'rgba(0,0,0,0.45)'; c.lineWidth = 2; c.strokeRect(0, 0, 48, 32);
  return (flaggor[nat] = cv);
};
// t = tid för vajande (utelämnas för stilla flagga)
E.flagga = function (c, nat, x, y, w, h, t) {
  var b = E.flaggBild(nat), n = 6;
  if (t == null) { c.drawImage(b, x, y, w, h); return; }
  for (var i = 0; i < n; i++) c.drawImage(b, i * 48 / n, 0, 48 / n, 32, x + i * w / n, y + Math.sin(t * 5 + i * 0.9) * h * 0.13 * (i / n + 0.2), w / n + 0.4, h);
};

// ── Figurer (ritas vända åt höger) ──
function hatt(c, hx, hy, f) {
  c.fillStyle = f.hatt;
  if (f.shako) { c.fillRect(hx - 2.3, hy - 4.9, 4.5, 3.7); c.fillRect(hx - 2.3, hy - 1.8, 5.6, 0.8); c.fillStyle = '#e9c84a'; c.fillRect(hx - 2.3, hy - 2.6, 4.5, 0.5); c.fillStyle = '#d52b1e'; c.fillRect(hx - 0.5, hy - 4.6, 1.3, 1.3); }
  else { c.fillRect(hx - 2.3, hy - 3.6, 4.5, 2.6); c.fillRect(hx - 1.2, hy - 1.6, 4.5, 0.8); c.fillStyle = f.band; c.fillRect(hx - 2.3, hy - 2.1, 4.5, 0.8); }
}
function gubbe(c, x, y, f, o) {
  o = o || {};
  c.fillStyle = f.byx; c.fillRect(x - 2.1, y - 6.6, 1.8, 6.2); c.fillRect(x + 0.3, y - 6.6, 1.8, 6.2);
  c.fillStyle = f.shako ? f.hud : '#2b2118'; c.fillRect(x - 2.3, y - 1, 2.4, 1); c.fillRect(x + 0.2, y - 1, 2.6, 1);
  c.fillStyle = f.rock; rr(c, x - 2.7, y - 13.6, 5.4, 7.6, 1.2); c.fill();
  c.strokeStyle = f.rem; c.lineWidth = 0.75; linje(c, x - 2.2, y - 13.2, x + 2.3, y - 7.2);
  c.fillStyle = '#3a2a1c'; c.fillRect(x - 2.7, y - 7.6, 5.4, 0.9);
  c.strokeStyle = f.rock; c.lineWidth = 1.6; linje(c, x + 1.2, y - 12.4, x + 3, y - 9.2);
  c.fillStyle = f.hud; cirkel(c, x + 0.2, y - 15.5, 2.15);
  hatt(c, x + 0.2, y - 15.5, f);
  if (o.musket) { c.strokeStyle = '#33241a'; c.lineWidth = 0.95; linje(c, x + 2.2, y - 8.6, x + 4.4, y - 20.5); c.strokeStyle = '#e2e2e2'; c.lineWidth = 0.55; linje(c, x + 4.4, y - 20.5, x + 5, y - 23.8); }
}
function hast(c, x, y, kropp) {
  var b = y - 9.2;
  c.strokeStyle = kropp; c.lineWidth = 1.5;
  [[-6, -3.2, -8.5], [-4.5, -1.2, -3.6], [4.5, 3, 7.6], [6, 4.6, 3.6]].forEach(function (p) { c.beginPath(); c.moveTo(x + p[0], b + 2.4); c.lineTo(x + p[1], y - 3.4); c.lineTo(x + p[2], y); c.stroke(); });
  c.strokeStyle = '#1d1510'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 8, b - 1); c.quadraticCurveTo(x - 12.6, b, x - 12, b + 5.6); c.stroke();
  c.fillStyle = kropp; c.beginPath(); c.ellipse(x, b, 8.6, 3.9, 0, 0, 7); c.fill();
  c.beginPath(); c.moveTo(x + 4.5, b - 2.6); c.lineTo(x + 9.2, b - 9.2); c.lineTo(x + 12, b - 7.6); c.lineTo(x + 8.6, b + 1); c.closePath(); c.fill();
  c.beginPath(); c.ellipse(x + 12.2, b - 8.4, 3.3, 1.75, 0.5, 0, 7); c.fill();
  c.beginPath(); c.moveTo(x + 9.4, b - 9.6); c.lineTo(x + 9.9, b - 12); c.lineTo(x + 10.9, b - 9.6); c.fill();
  c.strokeStyle = '#1d1510'; c.lineWidth = 1.1; linje(c, x + 5, b - 3.4, x + 9, b - 9.4);
  c.fillStyle = 'rgba(255,255,255,0.14)'; c.beginPath(); c.ellipse(x - 1, b - 1.6, 6, 1.6, 0, 0, 7); c.fill();
}
function ryttare(c, x, y, f, nat) {
  var b = y - 9.2;
  c.fillStyle = f.band; rr(c, x - 3.8, b - 3.8, 6.8, 4.8, 1); c.fill();
  c.fillStyle = f.byx; c.fillRect(x - 0.6, b - 3, 2.2, 6); c.fillStyle = '#2b2118'; c.fillRect(x - 0.6, b + 2.4, 3.1, 1.1);
  c.fillStyle = f.rock; rr(c, x - 2.9, b - 10.8, 5.4, 7.8, 1.2); c.fill();
  c.strokeStyle = f.rem; c.lineWidth = 0.7; linje(c, x - 2.3, b - 10.4, x + 2.1, b - 4.4);
  c.strokeStyle = f.rock; c.lineWidth = 1.6; linje(c, x + 1, b - 9.4, x + 3.4, b - 5.4);
  c.fillStyle = f.hud; cirkel(c, x, b - 12.7, 2.1); hatt(c, x, b - 12.7, f);
  c.strokeStyle = '#4a3622'; c.lineWidth = 0.8; linje(c, x + 2.8, b - 1.6, x + 8.2, b - 26.8);
  c.strokeStyle = '#e2e2e2'; c.lineWidth = 0.7; linje(c, x + 8.2, b - 26.8, x + 8.8, b - 29.6);
  var k = nat === 'py' ? ['#d52b1e', '#0038a8'] : nat === 'br' ? ['#1f8a3b', '#f4d23c'] : nat === 'ar' ? ['#74acdf', '#fff'] : ['#fff', '#2a4fa3'];
  c.fillStyle = k[0]; c.beginPath(); c.moveTo(x + 8, b - 26); c.lineTo(x + 1.6, b - 26.6); c.lineTo(x + 7.6, b - 24); c.fill();
  c.fillStyle = k[1]; c.beginPath(); c.moveTo(x + 7.6, b - 24); c.lineTo(x + 1.8, b - 23); c.lineTo(x + 7.2, b - 22); c.fill();
}
function vagor(c) {
  c.strokeStyle = 'rgba(226,242,244,0.85)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(2, 41.2);
  for (var x = 2; x < 54; x += 4) c.quadraticCurveTo(x + 1, 39.8, x + 2, 41.2), c.quadraticCurveTo(x + 3, 42.4, x + 4, 41.2);
  c.stroke();
}
function rok(c, x, y) { c.fillStyle = 'rgba(58,54,50,0.5)'; cirkel(c, x, y, 2.8); cirkel(c, x - 4, y - 2.6, 3.5); cirkel(c, x - 9, y - 4, 4.2); }

var RITA = {
  inf: function (c, f, nat) {
    [13, 23, 33].forEach(function (x) { gubbe(c, x, 37.5, f, { musket: true }); });
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(24,18,10,0.22)'; c.fillRect(0, 0, 56, 48); c.restore();
    c.strokeStyle = '#3a2a1c'; c.lineWidth = 0.9; linje(c, 27.5, 37, 27.5, 6.5); E.flagga(c, nat, 28, 7, 13.5, 9);
    [8.5, 18.5, 28.5, 38.5].forEach(function (x) { gubbe(c, x, 42, f, { musket: true }); });
  },
  cav: function (c, f, nat) {
    hast(c, 19, 38, '#3a2c20'); ryttare(c, 19, 38, f, nat);
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(24,18,10,0.2)'; c.fillRect(0, 0, 56, 48); c.restore();
    hast(c, 33, 42, f.hast); ryttare(c, 33, 42, f, nat);
  },
  art: function (c, f, nat, T) {
    var jarn = nat === 'br';
    gubbe(c, 9, 41.5, f); gubbe(c, 17.5, 39, f);
    c.strokeStyle = '#4a3622'; c.lineWidth = 0.8; linje(c, 11.5, 33.5, 21, 26.5);
    c.strokeStyle = '#5a4126'; c.lineWidth = 2.2; linje(c, 22, 41.5, 34, 35);
    c.lineCap = 'butt'; c.strokeStyle = jarn ? '#3a3c42' : '#c7a24a'; c.lineWidth = 3.3; linje(c, 29, 36.4, 46.5, 30.4);
    c.strokeStyle = jarn ? '#70747e' : '#f0d886'; c.lineWidth = 0.8; linje(c, 30, 35, 46, 29.4); c.lineCap = 'round';
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 1.3; c.beginPath(); c.arc(33, 37, 5, 0, 7); c.stroke(); c.lineWidth = 0.7;
    for (var i = 0; i < 6; i++) linje(c, 33, 37, 33 + Math.cos(i * 1.047) * 5, 37 + Math.sin(i * 1.047) * 5);
    c.fillStyle = '#3a2a1a'; cirkel(c, 33, 37, 1.2);
  },
  tung: function (c, f) {
    gubbe(c, 8.5, 41.5, f);
    c.fillStyle = '#4a3622'; rr(c, 16, 34.5, 18, 6, 1); c.fill(); c.fillStyle = '#2b2118'; cirkel(c, 20, 41, 2); cirkel(c, 30, 41, 2);
    c.lineCap = 'butt'; c.strokeStyle = '#2c2d31'; c.lineWidth = 5.8; linje(c, 17, 33.6, 44, 26.4); c.lineWidth = 7; linje(c, 42.4, 26.8, 44, 26.4);
    c.strokeStyle = '#6a6e78'; c.lineWidth = 0.9; linje(c, 18, 31.4, 43, 24.6); c.lineCap = 'round';
    c.fillStyle = '#a58d62'; c.strokeStyle = '#6b5637'; c.lineWidth = 0.6;
    [[41, 40.4], [47, 40.8], [44, 37.4]].forEach(function (p) { c.beginPath(); c.ellipse(p[0], p[1], 3.6, 1.9, 0, 0, 7); c.fill(); c.stroke(); });
  },
  raket: function (c, f) {
    gubbe(c, 8.5, 41.5, f); gubbe(c, 16.5, 39.5, f);
    c.strokeStyle = '#4a3622'; c.lineWidth = 1.1; linje(c, 26, 42, 33, 22); linje(c, 40, 42, 33, 22); linje(c, 29, 33.5, 37.4, 33.5);
    c.strokeStyle = '#6b5637'; c.lineWidth = 0.9; linje(c, 26, 35, 45.5, 11.5); linje(c, 21, 41.4, 31, 39.6);
    c.strokeStyle = '#b3202a'; c.lineWidth = 2.6; linje(c, 40.6, 17.4, 44.6, 12.6); c.strokeStyle = '#2a2a2a'; c.lineWidth = 1.6; linje(c, 44.6, 12.6, 45.8, 11.2);
    c.strokeStyle = '#b3202a'; c.lineWidth = 2; linje(c, 27, 40.4, 31, 39.6);
  },
  vapor: function (c, f, nat) {
    rok(c, 25, 11);
    c.strokeStyle = '#3a2a1c'; c.lineWidth = 0.8; linje(c, 11, 34, 11, 13); linje(c, 44, 34, 44, 16); E.flagga(c, nat, 11.4, 13, 9.5, 6.4);
    c.fillStyle = '#1c1c1e'; c.fillRect(24.2, 14, 3.8, 15); c.fillStyle = f.platta; c.fillRect(24.2, 17, 3.8, 2);
    c.fillStyle = '#d8ccb0'; c.fillRect(14, 28, 9, 5.6); c.fillRect(34, 29, 8, 4.6); c.fillStyle = '#3a2a1c'; c.fillRect(15.5, 29.6, 1.5, 1.8); c.fillRect(19, 29.6, 1.5, 1.8); c.fillRect(36, 30.4, 1.5, 1.6);
    c.fillStyle = '#2d241c'; c.beginPath(); c.moveTo(4, 33.5); c.lineTo(50, 33.5); c.lineTo(54, 31); c.lineTo(52, 39.4); c.quadraticCurveTo(28, 42.6, 6, 39.4); c.closePath(); c.fill();
    c.fillStyle = '#e8dfc8'; c.fillRect(5, 33.5, 46, 1.1);
    c.fillStyle = '#8a3327'; c.beginPath(); c.arc(28.5, 34.4, 7.4, Math.PI, 0); c.fill(); c.strokeStyle = '#e8dfc8'; c.lineWidth = 0.6;
    for (var i = 1; i < 6; i++) linje(c, 28.5, 34.4, 28.5 + Math.cos(Math.PI + i * 0.524) * 6.6, 34.4 + Math.sin(Math.PI + i * 0.524) * 6.6);
    c.strokeStyle = '#1c1c1e'; c.lineWidth = 1.7; linje(c, 45.5, 32.4, 51, 30.8);
    vagor(c);
  },
  pansar: function (c, f, nat) {
    rok(c, 28, 13);
    c.strokeStyle = '#3a2a1c'; c.lineWidth = 0.8; linje(c, 8, 36, 8, 22); E.flagga(c, nat, 8.4, 22, 9, 6);
    c.fillStyle = '#1c1c1e'; c.fillRect(26, 16.5, 4.2, 10.5); c.fillStyle = f.platta; c.fillRect(26, 19, 4.2, 1.9);
    c.fillStyle = '#34373d'; c.beginPath(); c.moveTo(3, 35.6); c.lineTo(53, 35.6); c.lineTo(55.4, 38); c.lineTo(50, 40.6); c.lineTo(6, 40.6); c.lineTo(3, 37.8); c.closePath(); c.fill();
    c.fillStyle = '#474c55'; c.beginPath(); c.moveTo(13, 35.6); c.lineTo(17, 26.6); c.lineTo(39, 26.6); c.lineTo(43, 35.6); c.closePath(); c.fill();
    c.strokeStyle = '#2a2c31'; c.lineWidth = 0.5; for (var x = 19; x < 40; x += 3.6) linje(c, x, 27, x, 35.4);
    c.strokeStyle = '#7a808a'; c.lineWidth = 0.8; linje(c, 17.4, 26.8, 38.6, 26.8);
    c.fillStyle = '#101113'; [19.5, 27, 34.5].forEach(function (gx) { c.fillRect(gx, 30, 2.8, 2.6); });
    c.strokeStyle = '#101113'; c.lineWidth = 1.5; linje(c, 43, 33, 48, 32.4);
    vagor(c);
  },
  chata: function (c, f) {
    gubbe(c, 14, 35.8, f);
    c.fillStyle = '#3e2c1a'; c.fillRect(21, 31.4, 12, 4.2);
    c.lineCap = 'butt'; c.strokeStyle = '#2c2d31'; c.lineWidth = 5.2; linje(c, 22, 31.6, 42, 28.4); c.strokeStyle = '#6a6e78'; c.lineWidth = 0.8; linje(c, 23, 29.8, 41.4, 26.8); c.lineCap = 'round';
    c.fillStyle = '#6b5233'; rr(c, 8, 35.6, 40, 4.6, 1.4); c.fill(); c.strokeStyle = '#3e2c1a'; c.lineWidth = 0.5; for (var x = 12; x < 46; x += 5) linje(c, x, 35.8, x, 40);
    vagor(c);
  }
};

E.bild = function (slag, nat, T) {
  var k = slag + nat;
  if (cache[k]) return cache[k];
  var cv = duk(E.BW * SS, E.BH * SS), c = cv.getContext('2d');
  c.scale(SS, SS); c.lineCap = 'round'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(12,8,2,0.75)'; c.shadowBlur = 1.5 * SS; c.shadowOffsetY = 0.3 * SS;
  RITA[slag](c, E.FARG[nat], nat, T);
  return (cache[k] = cv);
};

// Ritar ett förband med mitten i (x, y). o: {str, klar, vald, alpha, dx}
E.rita = function (c, u, x, y, o) {
  o = o || {};
  var b = E.bild(u.T.bild, u.nat, u.T), a = o.alpha == null ? 1 : o.alpha, f = E.FARG[u.nat];
  c.save(); c.globalAlpha = a;
  if (u.T.mt !== 3) { c.fillStyle = 'rgba(0,0,0,0.26)'; c.beginPath(); c.ellipse(x, y + 9, 21, 5, 0, 0, 7); c.fill(); }
  c.translate(x, y); if (u.face < 0) c.scale(-1, 1);
  c.drawImage(b, -E.BW / 2, -34, E.BW, E.BH);
  c.restore();
  if (o.utanPlatta) return;
  c.save(); c.globalAlpha = a;
  var w = 24, h = 13, px = x - w / 2, py = y + 13.5;
  c.fillStyle = 'rgba(0,0,0,0.45)'; rr(c, px + 0.8, py + 1.1, w, h, 3); c.fill();
  c.fillStyle = f.platta; rr(c, px, py, w, h, 3); c.fill();
  if (o.klar) { c.fillStyle = 'rgba(18,14,8,0.5)'; c.fill(); }
  c.strokeStyle = o.vald ? '#ffe07a' : 'rgba(20,14,6,0.9)'; c.lineWidth = o.vald ? 1.7 : 0.8; c.stroke();
  c.fillStyle = o.klar ? 'rgba(255,255,255,0.72)' : f.ptext; c.font = 'bold 11px Arial, Helvetica, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillText(String(Math.max(0, Math.round(o.str == null ? u.str : o.str))), x, py + h / 2 + 0.7);
  var st = FT.stj(u);
  for (var i = 0; i < st; i++) { c.fillStyle = '#ffd84a'; c.strokeStyle = '#5a4208'; c.lineWidth = 0.6; c.beginPath(); c.arc(px + 2.6 + i * 4.7, py - 2.6, 1.9, 0, 7); c.fill(); c.stroke(); }
  if (u.ammo === 0) { c.fillStyle = '#e23a2a'; cirkel(c, px + w + 2, py + 2.5, 3.6); c.fillStyle = '#fff'; c.font = 'bold 6.5px Arial'; c.fillText('!', px + w + 2, py + 2.9); }
  if (u.supp > 0) { c.fillStyle = '#ffb347'; c.font = 'bold 7.5px Arial'; c.fillText('▼' + u.supp, px + w + 3.5, py + h - 2.4); }
  c.restore();
};
})();
