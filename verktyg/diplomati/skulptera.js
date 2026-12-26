/* Skulpterar personerna i diplomatin (Pacheco i Lima och de tre sändebuden).
   Varje figur beskrivs som en avståndsfunktion (mjuka klot, kapslar och hårtestar som smälter ihop),
   görs om till ett trianglenät och får skuggor i vecken inbakade.
   Kräver meshoptimizer (npm i meshoptimizer, eller MESHOPT=sökväg).
   Kör: node verktyg/diplomati/skulptera.js [person ...]   → js/diplomati/figur_pacheco.js; sändebuden hamnar i verktyg/diplomati/bygge/
   (de behövs bara när porträtten målas, se mala_portratt.js)
   Enhet: 1 = 10 cm. Huvudets mitt i origo, y uppåt, ansiktet mot +z. */
'use strict';
var fs = require('fs'), path = require('path');
var abs = Math.abs, sqrt = Math.sqrt, min = Math.min, max = Math.max, sin = Math.sin, cos = Math.cos, exp = Math.exp, PI = Math.PI;
var kl = function (x, a, b) { return x < a ? a : x > b ? b : x; }, mix = function (a, b, t) { return a + (b - a) * t; }, ss = function (a, b, x) { x = kl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
function smin(a, b, k) { var h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; }
function smax(a, b, k) { return -smin(-a, -b, k); }
function ell(x, y, z, cx, cy, cz, rx, ry, rz) { x -= cx; y -= cy; z -= cz; var a = x / rx, b = y / ry, c = z / rz, k0 = sqrt(a * a + b * b + c * c); a /= rx; b /= ry; c /= rz; var k1 = sqrt(a * a + b * b + c * c); return k1 < 1e-9 ? -min(rx, ry, rz) : k0 * (k0 - 1) / k1; }
function kap(x, y, z, a, b, ra, rb) { var bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = kl((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1); px -= bx * h; py -= by * h; pz -= bz * h; return sqrt(px * px + py * py + pz * pz) - (ra + (rb - ra) * h); }
function lada(x, y, z, cx, cy, cz, rx, ry, rz, r) { x = abs(x - cx) - rx + r; y = abs(y - cy) - ry + r; z = abs(z - cz) - rz + r; var a = max(x, 0), b = max(y, 0), c = max(z, 0); return sqrt(a * a + b * b + c * c) + min(max(x, y, z), 0) - r; }
function hash(i, j, k) { var n = (i * 374761393 + j * 668265263 + k * 1274126177) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
function brus(x, y, z) { var i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); return mix(mix(mix(hash(i, j, k), hash(i + 1, j, k), u), mix(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), mix(mix(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), mix(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), w) * 2 - 1; }
var fro = 1; function R() { fro = (fro * 16807) % 2147483647; return fro / 2147483647; } function rr(a, b) { return a + (b - a) * R(); }

// ═════════ Nät: ytnät i ett smalt band ═════════
function nat(sdf, lo, hi, h) {
  var B = 6, nx = Math.ceil((hi[0] - lo[0]) / h) + 1, ny = Math.ceil((hi[1] - lo[1]) / h) + 1, nz = Math.ceil((hi[2] - lo[2]) / h) + 1, F = new Float32Array(nx * ny * nz).fill(9), id = function (i, j, k) { return i + nx * (j + ny * k); }, grans = h * B * 1.05;
  for (var k = 0; k < nz; k += B) for (var j = 0; j < ny; j += B) for (var i = 0; i < nx; i += B) {
    var d = sdf(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h); if (abs(d) > grans * 1.25) { var s = d > 0 ? 9 : -9; for (var c = k; c <= min(k + B, nz - 1); c++) for (var b = j; b <= min(j + B, ny - 1); b++) for (var a = i; a <= min(i + B, nx - 1); a++) { var q = id(a, b, c); if (F[q] === 9) F[q] = s; } } }
  for (k = 0; k < nz; k += B) for (j = 0; j < ny; j += B) for (i = 0; i < nx; i += B) {
    d = sdf(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h); if (abs(d) <= grans * 1.25) for (c = k; c <= min(k + B, nz - 1); c++) for (b = j; b <= min(j + B, ny - 1); b++) for (a = i; a <= min(i + B, nx - 1); a++) { q = id(a, b, c); if (abs(F[q]) === 9) F[q] = kl(sdf(lo[0] + a * h, lo[1] + b * h, lo[2] + c * h), -8, 8); } }
  var V = [], I = [], M = new Int32Array(nx * ny * nz).fill(-1), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (k = 0; k < nz - 1; k++) for (j = 0; j < ny - 1; j++) for (i = 0; i < nx - 1; i++) { var v = [], neg = 0; for (var o = 0; o < 8; o++) { var f = F[id(i + (o & 1), j + (o >> 1 & 1), k + (o >> 2))]; v.push(f); if (f < 0) neg++; } if (!neg || neg === 8) continue; var X = 0, Y = 0, Z = 0, n = 0; for (var e = 0; e < 12; e++) { var p = E[e][0], r = E[e][1], fp = v[p], fr = v[r]; if ((fp < 0) === (fr < 0)) continue; var t = fp / (fp - fr); X += mix(p & 1, r & 1, t); Y += mix(p >> 1 & 1, r >> 1 & 1, t); Z += mix(p >> 2, r >> 2, t); n++; } M[id(i, j, k)] = V.length / 3; V.push(lo[0] + (i + X / n) * h, lo[1] + (j + Y / n) * h, lo[2] + (k + Z / n) * h); }
  var quad = function (a, b, c, d, vand) { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (vand) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (k = 1; k < nz - 1; k++) for (j = 1; j < ny - 1; j++) for (i = 1; i < nx - 1; i++) { f = F[id(i, j, k)] < 0; if (f !== (F[id(i + 1, j, k)] < 0)) quad(M[id(i, j - 1, k - 1)], M[id(i, j, k - 1)], M[id(i, j, k)], M[id(i, j - 1, k)], !f); if (f !== (F[id(i, j + 1, k)] < 0)) quad(M[id(i - 1, j, k - 1)], M[id(i - 1, j, k)], M[id(i, j, k)], M[id(i, j, k - 1)], !f); if (f !== (F[id(i, j, k + 1)] < 0)) quad(M[id(i - 1, j - 1, k)], M[id(i, j - 1, k)], M[id(i, j, k)], M[id(i - 1, j, k)], !f); }
  return { V: V, I: I };
}

// ═════════ Hårtestar: en kedja av kapslar med strån längs riktningen ═════════
function test(pkt, r0, r1, opt) { // pkt: [[x,y,z],...]; r0→r1; mjukas till kurva
  opt = opt || {}; var P = [], n = opt.n || 7; for (var i = 0; i < n; i++) { var u = i / (n - 1) * (pkt.length - 1), a = min(Math.floor(u), pkt.length - 2), f = u - a, p0 = pkt[max(a - 1, 0)], p1 = pkt[a], p2 = pkt[a + 1], p3 = pkt[min(a + 2, pkt.length - 1)]; P.push([0, 1, 2].map(function (c) { return .5 * (2 * p1[c] + (p2[c] - p0[c]) * f + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * f * f + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * f * f * f); })); }
  var lo = [9, 9, 9], hi = [-9, -9, -9], m = max(r0, r1) + .14; P.forEach(function (p) { for (var c = 0; c < 3; c++) { lo[c] = min(lo[c], p[c] - m); hi[c] = max(hi[c], p[c] + m); } });
  return { P: P, r0: r0, r1: r1, lo: lo, hi: hi, fas: rr(0, 6.28), ton: rr(-1, 1), platt: opt.platt || 1, stra: opt.stra == null ? 9 : opt.stra, dj: opt.dj == null ? .13 : opt.dj };
}
function testD(T, x, y, z) {
  if (x < T.lo[0] || y < T.lo[1] || z < T.lo[2] || x > T.hi[0] || y > T.hi[1] || z > T.hi[2]) return 9; var P = T.P, n = P.length - 1, bd = 99, bi = 0, bh = 0;
  for (var i = 0; i < n; i++) { var a = P[i], b = P[i + 1], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = kl((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz + 1e-9), 0, 1), dx = px - bx * h, dy = py - by * h, dz = pz - bz * h, d = dx * dx + dy * dy + dz * dz; if (d < bd) { bd = d; bi = i; bh = h; } }
  var s = (bi + bh) / n, r = mix(T.r0, T.r1, s) * (1 - .25 * ss(.75, 1, s)); a = P[bi]; b = P[bi + 1]; var tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2], l = sqrt(tx * tx + ty * ty + tz * tz) + 1e-9; tx /= l; ty /= l; tz /= l; var ux = -tz, uz = tx, uy = 0, ul = sqrt(ux * ux + uz * uz); if (ul < .15) { ux = 1; uz = 0; ul = 1; } ux /= ul; uz /= ul; var wx = ty * uz - tz * uy, wy = tz * ux - tx * uz, wz = tx * uy - ty * ux; dx = x - mix(a[0], b[0], bh); dy = y - mix(a[1], b[1], bh); dz = z - mix(a[2], b[2], bh); var an = Math.atan2(dx * wx + dy * wy + dz * wz, dx * ux + dy * uy + dz * uz);
  T._s = s; return sqrt(bd) - r * (1 - T.dj * (.5 + .5 * sin(an * T.stra + T.fas + s * 3)) - T.dj * .45 * (.5 + .5 * sin(an * T.stra * 2.3 + T.fas * 2)));
}
function testar(L, k) { // hitta snabbt vilka testar som ligger nära
  var c = .22, G = {}; L.forEach(function (T, i) { for (var x = Math.floor(T.lo[0] / c); x <= Math.floor(T.hi[0] / c); x++) for (var y = Math.floor(T.lo[1] / c); y <= Math.floor(T.hi[1] / c); y++) for (var z = Math.floor(T.lo[2] / c); z <= Math.floor(T.hi[2] / c); z++) { var q = (x + 64) * 65536 + (y + 64) * 256 + z + 64; (G[q] = G[q] || []).push(i); } });
  var F = function (x, y, z) { var g = G[(Math.floor(x / c) + 64) * 65536 + (Math.floor(y / c) + 64) * 256 + Math.floor(z / c) + 64], d = .2; if (!g) return d; F.bast = -1; var m = 9; for (var i = 0; i < g.length; i++) { var e = testD(L[g[i]], x, y, z); if (e < m) { m = e; F.bast = g[i]; F.s = L[g[i]]._s; } d = smin(d, e, k); } return d; }; F.L = L; F.bast = -1; return F;
}

// ═════════ Huvudet ═════════
function huvud(A) {
  var g = function (n, s) { return A[n] == null ? s : A[n]; }, kw = g('kakeB', .5), kf = g('kind', 0), nl = g('nasaL', 0), nb = g('nasaB', 1), hk = g('hakaZ', 0), hb = g('hakaB', .2), la = g('lapp', 1), bry = g('bryn', 1), hy = g('hakaY', 0), mb = g('munB', 1);
  return function (x, y, z) {
    var X = abs(x), d = ell(x, y, z, 0, .32, -.06, .765, .82, .95);
    d = smin(d, ell(x, y, z, 0, -.15, .2, .635 + kf * .05, .8, .655), .2);
    d = smin(d, ell(X, y, z, kw * .32, -.68, .27, kw * .72 + kf * .06, .4, .5), .2);
    d = smin(d, ell(x, y, z, 0, -1.0 + hy, .7 + hk, hb, .15, .185), .16);
    d = smin(d, ell(X, y, z, .435, -.2, .5, .19, .15, .19), .18);
    if (kf > 0) d = smin(d, ell(X, y, z, .4, -.58, .46, .2, .24, .2), .24);
    d = smin(d, kap(X, y, z, [.1, .165, .865], [.46, .19, .735], .06 * bry, .055 * bry), .13);
    d = smax(d, -ell(X, y, z, .315, .0, .9, .195, .125, .17), .12);           // ögonhålor
    d = smax(d, -ell(X, y, z, .1, .02, .97, .06, .1, .09), .08);
    var ty = -.37 - nl, tz = 1.105 + nl * .5 + g('nasaZ', 0);                                     // näsan
    d = smin(d, kap(x, y, z, [0, .1, .815], [0, ty * .5 + .02, .955 + g('nasaP', 0)], .07, .086 * nb), .13);
    d = smin(d, kap(x, y, z, [0, ty * .5 + .02, .955 + g('nasaP', 0)], [0, ty, tz - .02], .078 * nb, .086 * nb), .08);
    d = smin(d, ell(x, y, z, 0, ty - .005, tz, .092 * nb, .08, .085), .05);
    d = smin(d, ell(X, y, z, .112 * nb, ty - .04, .965, .074 * nb, .068, .105), .075);
    d = smax(d, -ell(X, y, z, .056 * nb, ty - .115, 1.01, .034, .04, .055), .025);
    d = smin(d, ell(x, y, z, 0, -.66, .76, .28, .17, .19), .12);              // över och under munnen
    d = smax(d, -kap(X, y, z, [.17, ty - .06, .955], [.3, -.72, .87], .012, .012), .09);  // näsfåra
    d = smin(d, kap(X, y, z, [.03, -.678, .966], [.2 * mb, -.738, .87], .034 * la, .014), .035);
    d = smin(d, kap(X, y, z, [0, -.803, .945], [.15 * mb, -.772, .872], .047 * la, .022), .035);
    d = smax(d, -kap(X, y, z, [0, -.741, 1.0], [.225 * mb, -.744, .9], .011, .006), .03);
    d = smax(d, -ell(x, y, z, 0, -.905, .99, .14, .035, .08), .07);
    var e = ell(X - .03 * (y + .08), y, z, .775, -.06, -.1 - y * .12, .06, .245, .15); e = smax(e, -ell(X, y, z, .85, -.02, -.06, .055, .15, .085), .05); d = smin(d, e, .05);  // öron
    d = smin(d, kap(x, y, z, [0, -.75, -.12], [0, -1.95, -.3], .5 * g('hals', 1), .53 * g('hals', 1)), .2);
    d = smin(d, max(ell(X, y, z, .315, .0, .635, .185, .16, .175), -z + .5), .05);
    var oy = y - .055 * (X - .315) - .012; d = smax(d, -ell(X, oy, z, .315, -.004, .82, .150, .092, .3), .014); d = max(d, -sqrt((X - .315) * (X - .315) + y * y + (z - .645) * (z - .645)) + .139);
    if (g('rynk', 0)) { d += g('rynk', 0) * (.006 * sin(y * 62 + 1.5 * sin(x * 5)) * exp(-Math.pow((y - .5) / .16, 2)) * ss(.4, .8, z) + .005 * sin((y - (X - .5) * .5) * 80) * exp(-Math.pow((X - .53) / .07, 2) - Math.pow((y + .02) / .1, 2))); }
    return d;
  };
}
function hudfarg(A) {
  var b = (A.hud || [.79, .565, .44]).map(function (v, i) { return v * [.80, .75, .70][i]; }), rod = (A.rod || [.74, .36, .29]).map(function (v) { return v * .8; }), skagg = A.skaggskugga || 0;
  return function (x, y, z) { var X = abs(x), c = b.slice(), r = .55 * exp(-Math.pow((X - .42) / .2, 2) - Math.pow((y + .3) / .2, 2)) + .6 * exp(-(x * x) / .02 - Math.pow((y + .4) / .13, 2)) * ss(.9, 1.05, z) + .5 * ss(.76, .82, X) + .28 * exp(-Math.pow((X - .32) / .2, 2) - Math.pow((y + .12) / .07, 2)); r = kl(r * (A.rodhet || 1), 0, 1);
    var L = exp(-Math.pow((y + .742 - .0) / .062, 4)) * ss(.24 * (A.munB || 1), .17, X) * ss(.86, .9, z), sl = exp(-Math.pow((y + .742) / .012, 2)) * ss(.26, .2, X) * ss(.8, .86, z), h = exp(-Math.pow((X - .3) / .19, 2) - Math.pow((y - .02) / .13, 2)) * .22, nas = exp(-Math.pow((X - .056) / .03, 2) - Math.pow((y - ((-.37 - (A.nasaL || 0)) - .115)) / .035, 2)) * ss(.9, 1, z);
    for (var i = 0; i < 3; i++) { c[i] = mix(c[i], rod[i], r * .6); c[i] *= 1 - h * [.55, .8, .75][i]; c[i] = mix(c[i], (A.lappf || [.46, .19, .16])[i], L * .85); c[i] *= 1 - .82 * sl; c[i] *= 1 - .75 * nas; if (skagg) { var s = skagg * (ss(-.42, -.62, y) * (1 - L)) * ss(-.2, .2, z) + skagg * .8 * exp(-Math.pow((y + .6) / .06, 2)) * ss(.3, .2, X); c[i] = mix(c[i], [.42, .37, .36][i], kl(s, 0, .5)); } c[i] *= 1 + .05 * brus(x * 9, y * 9, z * 9); } return c; };
}
// ytan att fästa hår på: skjut en punkt till huvudets yta längs riktningen från mitten
function fast(H, x, y, z, ut) { var l = sqrt(x * x + (y - .2) * (y - .2) + z * z), dx = x / l, dy = (y - .2) / l, dz = z / l, a = .2, b = 2; for (var i = 0; i < 26; i++) { var m = (a + b) / 2; if (H(dx * m, .2 + dy * m, dz * m) < 0) a = m; else b = m; } a += ut; return [dx * a, .2 + dy * a, dz * a]; }

// ═════════ Frisyrer, skägg, bryn ═════════
function harBena(H, A) { // sidbena, kammat bakåt och åt sidan, vågigt
  var L = [], bx = A.bena == null ? .3 : A.bena, vol = A.vol || .1, fr = A.hogpanna || 0;
  for (var s = -1; s <= 1; s += 2) for (var i = 0; i < 44; i++) for (var j = 0; j < 2; j++) { var q0 = min(1, i / 11), z0 = mix(.74 - fr, -.75, (i + rr(-.45, .45)) / 43), y1 = mix(.93, 1.15, q0), x0 = bx + s * .015, up = (vol * (s < 0 ? 1.25 : .8) + j * .03) * mix(.32, 1, min(1, i / 14)) + rr(-.02, .035), p0 = fast(H, x0, y1, z0, .015 + up * .55), vag = rr(-.04, .16), b = z0 - rr(.12, .3), sx = s; var a1 = s < 0 ? [-.12, mix(1.0, 1.2, q0), z0 + .12 * q0 - fr * .2 + .04] : [.52, mix(.86, 1.0, q0), z0 + .0], a2 = s < 0 ? [-.62, mix(.76, .85, q0), b + .15] : [.74, .62, b], a3 = [sx * .86, .35 - vag, b - .12], a4 = [sx * .86, .02 - vag, min(b - .2, -.12)]; if (i < 8 && s > 0) { a4[2] = -.05; } var P = [p0, fast(H, a1[0], a1[1], a1[2], up), fast(H, a2[0], a2[1], a2[2], up * .95), fast(H, a3[0], a3[1], a3[2], up * .75), fast(H, a4[0], a4[1], a4[2], .05)]; L.push(test(P, rr(.034, .056), rr(.02, .036), { n: 18, stra: 5, dj: .25 })); }
  for (i = 0; i < 40; i++) { var th = mix(.55 * PI, 1.45 * PI, (i + rr(-.4, .4)) / 39), cx = -sin(th + PI) * .9, cz = cos(th) * .95, q = function (yy, u) { return fast(H, cx, yy, cz - .05, u); }; L.push(test([q(.8, .06), q(.35, .08), q(-.1, .07), q(-.55, .05 + rr(0, .04))], .08, .05, { n: 11, stra: 7, dj: .16 })); }
  return L;
}
function harTunt(H, A) { // hög panna, slätkammat bakåt
  var L = []; for (var i = 0; i < 34; i++) { var th = mix(-.42 * PI, .42 * PI, i / 33), sx = sin(th), fram = .30 - .5 * Math.pow(abs(sx), 3) - (abs(sx) < .35 ? .0 : .12), P = [fast(H, sx * .7, 1.15, fram, .03), fast(H, sx * .85, 1.15, fram - .35, .05), fast(H, sx * .98, .9, fram - .8, .06), fast(H, sx * .95, .3, -1, .06), fast(H, sx * .8, -.35, -1, .04)]; L.push(test(P, .055, .05, { n: 9, stra: 6, dj: .12 })); }
  for (var s = -1; s <= 1; s += 2) for (i = 0; i < 16; i++) { var z0 = mix(.32, -.7, i / 15); L.push(test([fast(H, s * .7, .72, z0, .03), fast(H, s * .86, .4, z0 - .1, .06), fast(H, s * .88, .05, z0 - .2, .06), fast(H, s * .82, -.35, min(z0 - .25, -.25), .03)], .06, .045, { n: 7, stra: 6, dj: .14 })); }
  return L;
}
function harUppsatt(H, A) { // mittbena, släta bandåer över öronen, knut i nacken
  var L = []; for (var s = -1; s <= 1; s += 2) for (var i = 0; i < 30; i++) { var z0 = mix(.7, -.7, i / 29), u = .055 + rr(0, .012), P = [fast(H, s * .012, 1.15, z0, .02), fast(H, s * .4, 1.08, z0 - .02, u), fast(H, s * .78, .55, z0 * .75, u + .03), fast(H, s * .9, .02, z0 * .42 - .05, u + .1), fast(H, s * .74, -.38, -.42 + z0 * .18, u + .07), [s * .3, -.5, -1.02]]; L.push(test(P, .062, .05, { n: 11, stra: 7, dj: .13 })); }
  for (i = 0; i < 26; i++) { var a = i / 26 * 2 * PI, r = .3; L.push(test([[cos(a) * r, -.42 + sin(a) * r * .95, -1.02], [cos(a + .7) * r * .95, -.42 + sin(a + .7) * r * .9, -1.3], [cos(a + 1.5) * r * .4, -.42 + sin(a + 1.5) * r * .4, -1.42]], .09, .06, { n: 6, stra: 6, dj: .14 })); } return L;
}
function bryn(H, A) { var L = [], t = A.brynT || 1, hh = A.brynY || 0; for (var s = -1; s <= 1; s += 2) for (var i = 0; i < 26; i++) { var u = i / 25, x = mix(.115, .51, u), y = .165 + hh + .06 * sin(u * 2.2) - .06 * u * u + rr(-.014, .014) * t, p = fast(H, s * x, y, .8 - .28 * u * u, .012); var q = fast(H, s * (x + .075), y + mix(.055, -.03, u), .8 - .28 * u * u - .05, .014); L.push(test([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + .008, (p[2] + q[2]) / 2 + .012], q], .0175 * t * (1 - .35 * u), .008, { n: 4, stra: 4, dj: .25 })); } return L; }
function mustasch(H, A) { var L = [], ut = A.mustL || .36, ned = A.mustN == null ? -.12 : A.mustN, tj = A.mustT || 1, snodd = A.snodd || 0; for (var s = -1; s <= 1; s += 2) for (var i = 0; i < 13; i++) { var u = i / 12, y0 = -.545 - u * .055, x0 = .02 + u * .04 + rr(-.006, .006), z0 = 1.0 - u * .005; var P = snodd ? [[s * x0, y0, z0], [s * (.16 + u * .02), -.6 - u * .045, .975], [s * (.31), -.655 - u * .018, .86], [s * .46, -.6, .76], [s * .53, -.49 + u * .01, .74]] : [[s * x0, y0, z0], [s * (.13 + u * .02), y0 - .035, .985], [s * mix(.25, .23, u), y0 + ned * .55, .9], [s * (ut + rr(-.03, .02)) * mix(1, .86, u), y0 + ned - .05, .83 - ut * .12]]; L.push(test(P, .034 * tj, snodd ? .012 : .02, { n: 8, stra: 5, dj: .18 })); } return L; }
function skagg(H, A) { // helskägg, kortklippt eller längre
  var L = [], lgd = A.skaggL || .22; var N = 46; for (var r = 0; r < 5; r++) for (var i = 0; i < N; i++) { var th = mix(-1.42, 1.42, (i + (r % 2) * .5 + rr(-.2, .2)) / (N - 1)), sx = sin(th), cz = cos(th), top = mix(-.86, -.3, Math.pow(abs(sx), 1.7)), y = mix(top, -1.08, r / 4.5) + rr(-.055, .055); if (abs(sx) < .32 && r === 0) y = -.9; var p = fast(H, sx * .82, y, cz * .95, .0), l = lgd * (.7 + .5 * r / 3) * rr(.85, 1.15) * mix(1, .6, abs(sx)); L.push(test([p, [p[0] * 1.03, p[1] - l * .45, p[2] + .05 * cz + .02], [p[0] * .96, p[1] - l, p[2] + .02 * cz - .02]], rr(.045, .066), .022, { n: 5, stra: 5, dj: .3 })); }
  for (var o = 0; o < 3; o++) for (i = 0; i < 30; i++) { th = mix(-1.25, 1.25, i / 29); sx = sin(th); cz = cos(th); p = fast(H, sx * [.72, .66, .58][o], [-.98, -1.06, -1.13][o] + rr(-.03, .03), cz * [.8, .74, .62][o], .0); l = lgd * rr(.7, 1.1); L.push(test([p, [p[0] * 1.02, p[1] - l * .55, p[2] + .02], [p[0] * .95, p[1] - l, p[2] - .06]], .07, .025, { n: 5, stra: 5, dj: .3 })); }
  for (i = 0; i < 7; i++) { var xx = mix(-.09, .09, i / 6); L.push(test([[xx, -.885 - rr(0, .02), .905], [xx * 1.1, -.94, .925], [xx * .9, -1.0 - rr(0, .03), .94]], .02, .008, { n: 4, stra: 4, dj: .3 })); } return L;
}
function polis(H, A) { var L = []; for (var s = -1; s <= 1; s += 2) for (var i = 0; i < 26; i++) { var u = i / 25, z0 = mix(.34, -.12, R()), y0 = mix(.18, -.62, u), p = fast(H, s * .8, y0, z0 + u * .16, 0), l = (A.polisL || .2) * (.6 + .8 * u); L.push(test([p, [p[0] + s * .05, p[1] - l * .5, p[2] + .015], [p[0] + s * .03, p[1] - l, p[2]]], .058, .03, { n: 4, stra: 5, dj: .2 })); } return L; }
function harfarg(F, bas, topp) { return function (x, y, z) { F(x, y, z); var T = F.bast >= 0 ? F.L[F.bast] : null, t = T ? T.ton : 0, c = []; for (var i = 0; i < 3; i++) c.push(max(.004, mix(bas[i], topp[i], kl((T ? F.s : .5) * .5 + t * .42 + .12, 0, 1)) * (1 + .42 * t))); return c; }; }

// ═════════ Kläder ═════════
function kropp(A) {
  var bu = A.mage || 0, sb = A.axel || 1; return function (x, y, z) {
    var X = abs(x), d = kap(X, y, z, [.35, -2.05, -.4], [1.62 * sb, -2.52, -.42], .42, .5); d = smin(d, ell(x, y, z, 0, -3.35, -.25, 1.72 * sb, 1.55, .98), .5); d = smin(d, ell(x, y, z, 0, -4.7, -.15, 1.55 * sb + bu * .3, 1.6, .98 + bu * .55), .6);
    return d; };
}
function rock(A) { // bonjour: rock med slag, öppen över väst och skjorta
  var K = kropp(A), sb = A.axel || 1, op = A.oppen || 1; return function (x, y, z) { var X = abs(x), w = .02 * brus(x * 1.6, y * .9, z * 1.6) + .012 * sin(y * 5 + x * 3 + 2 * brus(x, y, z)), d = K(x, y, z) - .1 - w;
    var hals = ell(x, y, z, 0, -1.5, .25, .62, .75, .95); d = smax(d, -hals, .06);
    var v = X - op * (.17 + .3 * ss(-4.6, -2.1, y)); d = smax(d, -max(-(z - .1), v) , .03) ;                              // öppningen fram
    // slagen
    var sl = K(x, y, z) - .17 - .012 * sin(y * 3), kant = .52 + .42 * ss(-3.9, -2.55, y) - 1.5 * ss(-2.62, -2.3, y) * .0, hak = .16 * ss(.07, .0, abs(y + 2.62)) ; sl = max(sl, X - op * kant * .98 + hak, -(X - op * (.18 + .3 * ss(-4.6, -2.1, y))), y + 1.98 - .25 * X, -(y + 3.95), -(z - .12)); d = min(d, sl - .012);
    // krage bak
    var kr = max(abs(sqrt(x * x + (z + .32) * (z + .32) * .9) - .72 - (y + 1.9) * -.25) - .055, y + 1.55 + z * .25, -(y + 2.45), z - .35); d = smin(d, kr - .02, .06);
    // armar
    var u = kap(X, y, z, [1.78 * sb, -2.68, -.38], [2.22 * sb, -4.75, .25], .5, .43) - .03 * sin((y + X) * 7 + brus(x, y, z) * 2) * ss(-3.6, -4.6, y); var f = kap(X, y, z, [2.22 * sb, -4.78, .3], [1.12, -5.1, 2.35], .44, .3) - .028 * sin(z * 9 + y * 4) * ss(1.4, .4, z); u = smin(u, f, .16); d = smin(d, u, .12); d = smax(d, -kap(X, y, z, [1.35, -5.02, 1.93], [.9, -5.16, 2.75], .23, .23), .02); return d; };
}
function vast(A) { var K = kropp(A); return function (x, y, z) { var X = abs(x), d = K(x, y, z) - .045 - .008 * sin(y * 6 + 2 * brus(x * 2, y, z)), v = X - .02 - .34 * ss(-3.55, -2.15, y); d = max(d, -max(v, -(y + 3.62)), y + 2.0); for (var i = 0; i < 5; i++) d = min(d, ell(x, y, z, 0, -3.78 - i * .36, .86 + (A.mage || 0) * .42 + (i > 1 ? .02 : 0), .062, .062, .05)); return max(d, -z + .1); }; }
function skjorta(A) { var K = kropp(A); return function (x, y, z) { var X = abs(x), d = max(K(x, y, z) - .02 + .006 * sin(X * 60) * ss(.32, .1, X), -z, X - .62, -(y + 3.8)); var hoj = A.krageH || 0, r = sqrt(x * x + (z + .16) * (z + .16) * .82), k = max(abs(r - .605 + (y + 1.5) * .05) - .028, y + 1.17 - hoj + .16 * ss(.2, -.5, z) - .1 * X * ss(.2, .5, z), -(y + 2.05)); k = max(k, -(X - .1 - .25 * ss(-1.7, -1.1, y) * ss(.2, .4, z)) * ss(0, .1, z) - (1 - ss(0, .1, z)) * 9); return smin(d, k, .04); }; }
function halsduk(A) { var typ = A.duk || 'rosett'; return function (x, y, z) { var X = abs(x), r = sqrt(x * x + (z + .16) * (z + .16) * .82), b = max(abs(r - .665) - .035, abs(y + 1.66 + .02 * sin(x * 9)) - .13); if (typ === 'rosett') { b = smin(b, ell(x, y, z, 0, -1.66, .6, .1, .115, .1), .05); var v = ell(X, y - .06 * (X - .3), z + .25 * (X - .3), .30, -1.69, .62, .27, .085 + .11 * ss(.08, .5, X), .07 + .012 * sin(y * 40)); b = smin(b, v, .04);  } else if (typ === 'plastrong') { b = smin(b, ell(x, y, z, 0, -1.72, .62, .17, .15, .12), .06); var w = .13 + .22 * ss(-1.7, -2.5, y); b = smin(b, max(ell(x, y, z, 0, -2.25, .55, .42, .62, .2) + .018 * sin(x * 22 + y * 3), X - w - .1), .06); } else if (typ === 'smal') { b = max(b, abs(y + 1.68) - .075); b = smin(b, ell(x, y, z, 0, -1.68, .6, .06, .07, .06), .03); b = min(b, kap(X, y, z, [.03, -1.7, .64], [.13, -2.12, .62], .035, .045)); } return b; }; }
function hand(A, vikt) { // höger hand (x>0) vilande, tum inåt; vikt=krökning
  var h = [.98, -5.17, 2.62], r = .32, ut = []; var v = -.55, cv = cos(v), sv = sin(v); // lokalt: +z framåt längs fingrarna, vrid inåt
  var F = []; [[-.17, .02, .4, .30], [-.06, .035, .46, .33], [.055, .03, .43, .31], [.16, 0, .37, .25]].forEach(function (f, i) { var x0 = f[0], y0 = .03 + f[1], z0 = f[2] + .0, l = f[3], k1 = vikt[i], a = .12 + k1 * .35, p0 = [x0, y0, z0 - .02], p1 = [x0 * 1.12, y0 + sin(.18 - a * .4) * l, z0 + cos(a * .4) * l], p2 = [x0 * 1.16, p1[1] - sin(a * 1.6) * l * .72, p1[2] + cos(a * 1.6) * l * .72], p3 = [x0 * 1.17, p2[1] - sin(a * 2.2) * l * .5, p2[2] + cos(a * 2.2) * l * .5]; F.push([p0, p1, .082, .073], [p1, p2, .073, .064], [p2, p3, .064, .052]); }); var tu = [[-.2, -.02, .06], [-.36, -.04, .3], [-.36, -.05, .52], [-.33, -.07, .68]]; for (var i = 0; i < 3; i++) F.push([tu[i], tu[i + 1], [.105, .083, .072][i], [.083, .072, .055][i]]);
  return function (x, y, z) { x = abs(x) - h[0]; y -= h[1]; z -= h[2]; var X = x * cv - z * sv, Z = x * sv + z * cv; x = X; z = Z + .28; var d = lada(x, y - .02 * cos(x * 6), z, 0, 0, .18, .235, .1, .3, .1), sm = d; d = smin(d, kap(x, y, z, [0, -.02, -.5], [0, -.01, 0], .17, .165), .12); for (var i = 0; i < F.length; i++) d = smin(d, kap(x, y, z, F[i][0], F[i][1], F[i][2], F[i][3]), i % 3 === 0 ? .07 : .03); return d; };
}
function manschett() { return function (x, y, z) { var X = abs(x); return max(kap(X, y, z, [1.4, -5.0, 1.85], [.98, -5.14, 2.62], .285, .27), -kap(X, y, z, [1.4, -5.0, 1.8], [.9, -5.16, 2.78], .235, .235)); }; }
function schal(A) { // mantilla och sjal över axlarna
  var K = kropp(A); return function (x, y, z) { var X = abs(x), v = .035 * sin(X * 9 - y * 5 + 2.2 * brus(x * 1.2, y * 1.2, z)) + .02 * brus(x * 3, y * 3, z * 3), d = abs(K(x, y, z) - .2 - v) - .045, u = kap(X, y, z, [1.78 * (A.axel || 1), -2.68, -.38], [2.22 * (A.axel || 1), -4.75, .25], .5, .43); d = smin(d, abs(u - .14 - v) - .045, .1); var hals = ell(x, y, z, 0, -1.5, .3, .78, .95, 1.1); d = max(d, -hals, -(X - .1 - .55 * ss(-4.4, -2.2, y)) + (z > 0 ? 0 : -9), -(y + 5.0 - X * .3)); return d; };
}
function klanning(A) { var K = kropp(A); return function (x, y, z) { var X = abs(x), d = K(x, y, z) - .06 - .012 * sin(X * 14) * ss(.9, .2, X) * ss(-2.4, -3.2, y); var hals = ell(x, y, z, 0, -1.35, .2, .5, .62, .8); d = smax(d, -hals, .05); var u = kap(X, y, z, [1.7 * (A.axel || 1), -2.68, -.38], [2.15 * (A.axel || 1), -4.75, .25], .46, .46), f = kap(X, y, z, [2.15 * (A.axel || 1), -4.78, .3], [1.12, -5.1, 2.35], .46, .3); d = smin(d, smin(u, f, .16) - .02 * sin((y + X) * 8), .12); for (var i = 0; i < 6; i++) d = min(d, ell(x, y, z, 0, -2.35 - i * .34, .66 + .09 * min(i, 3), .045, .045, .04)); return max(d, -y - 6); }; }
function spetskrage() { return function (x, y, z) { var X = abs(x), r = sqrt(x * x + (z + .2) * (z + .2) * .85), a = Math.atan2(x, z + .2), v = .03 * abs(sin(a * 11)), d = max(abs(y + 1.72 + (r - .5) * .52) - .028, r - .95 - v, .5 - r); d = min(d, max(abs(r - .52) - .022, y + 1.42, -(y + 1.78))); return d; }; }

// ═════════ Personerna ═════════
var MORK = [[.018, .012, .009], [.075, .047, .032]], GRA = [[.09, .085, .08], [.30, .285, .265]], SVART = [[.008, .007, .008], [.045, .036, .034]], ROCK = { svart: [.016, .017, .022], brun: [.085, .046, .026], vin: [.13, .022, .03], gron: [.028, .05, .036], sorg: [.012, .011, .014] };
var fast_farg = function (c, m) { return function (x, y, z) { var n = 1 + (m == null ? .14 : m) * brus(x * 2.2, y * 2.2, z * 2.2); return [c[0] * n, c[1] * n, c[2] * n]; }; };
var P = {
  pacheco: { fro: 11, A: { nasaL: .02, nasaP: .012, kakeB: .47, bena: .3, vol: .13, mustL: .33, mustN: -.1, skaggL: .15, rynk: .5, hakaB: .19, hals: .96, bryn: 1.05, brynT: 1.1, hud: [.77, .55, .425], duk: 'rosett' }, h: function (H, A) { return harBena(H, A).concat(polis(H, { polisL: .16 })); }, s: function (H, A) { return skagg(H, A).concat(mustasch(H, A)); }, har: MORK, rock: ROCK.svart, vast: [.03, .031, .036], hander: 1 },
  evaristo: { fro: 23, A: { nasaL: -.02, nasaB: 1.12, kakeB: .54, kind: .75, hakaB: .23, bena: -.24, vol: .12, snodd: 1, mustT: 1.0, rodhet: 1.5, hud: [.82, .585, .46], mage: .8, brynT: .95, brynY: .03, duk: 'plastrong', hals: 1.05, rynk: .3, lapp: 1.15 }, h: function (H, A) { return harBena(H, A).concat(polis(H, { polisL: .2 })); }, s: mustasch, har: MORK, rock: ROCK.vin, vast: [.55, .40, .16], duk: [.10, .19, .20] },
  benigno: { fro: 37, A: { nasaL: .06, nasaB: .86, nasaP: .02, kakeB: .42, hakaB: .16, hakaZ: .02, hud: [.80, .60, .49], rodhet: .6, skaggskugga: .55, brynT: .8, lapp: .75, rynk: 1, hals: .86, axel: .88, duk: 'smal', bryn: 1.1 }, h: harTunt, har: GRA, rock: ROCK.brun, vast: [.07, .06, .05], duk: [.012, .012, .014], glas: 1 },
  mercedes: { fro: 53, A: { nasaL: -.005, nasaB: .84, hakaB: .16, hakaY: .02, lapp: 1.3, munB: .95, bryn: .55, brynT: .72, brynY: .03, hud: [.70, .475, .355], rod: [.68, .32, .26], lappf: [.53, .19, .17], hals: .8, axel: .82, rynk: .4, kind: .3, kakeB: .455 }, h: harUppsatt, har: SVART, kvinna: 1 }
};
function gles(N, D, DEL, tak, MS) { // ta bort dolda trianglar, förenkla resten
  var n = N.V.length / 3, dold = new Uint8Array(n), tjock = { rock: .05, hud: .03, vast: .05, skjorta: .03, har: .05, skagg: .04, schal: .03, klanning: .05 }, HUV = { hud: 1, har: 1, bryn: 1, skagg: 1 };
  for (var i = 0; i < n; i++) { var x = N.V[i * 3], y = N.V[i * 3 + 1], z = N.V[i * 3 + 2]; for (var j = 0; j < DEL.length && !dold[i]; j++) { var E = DEL[j], tj = tjock[E.namn]; if (E === D || !tj || (HUV[D.namn] && !HUV[E.namn])) continue; if (x < E.lo[0] || y < E.lo[1] || z < E.lo[2] || x > E.hi[0] || y > E.hi[1] || z > E.hi[2]) continue; if (E.f(x, y, z) < -tj) dold[i] = 1; } if (!HUV[D.namn] && z < -1.25) dold[i] = 1; }
  var I = []; for (i = 0; i < N.I.length; i += 3) if (!(dold[N.I[i]] && dold[N.I[i + 1]] && dold[N.I[i + 2]])) I.push(N.I[i], N.I[i + 1], N.I[i + 2]);
  var r = MS.simplify(new Uint32Array(I), new Float32Array(N.V), 3, min(I.length, tak * 6), .05, []); I = r[0]; var M = new Int32Array(n).fill(-1), V = [], J = []; for (i = 0; i < I.length; i++) { var q = I[i]; if (M[q] < 0) { M[q] = V.length / 3; V.push(N.V[q * 3], N.V[q * 3 + 1], N.V[q * 3 + 2]); } J.push(M[q]); } return { V: V, I: J };
}
function bygg(namn) {
  var p = P[namn], A = p.A; fro = p.fro * 7919 + 1; var H = huvud(A), DEL = [], hf = testar(p.h(H, A), .035), brf = testar(bryn(H, A), .02), sf = p.s ? testar(p.s(H, A), .03) : null;
  var ko = function (n, f, lo, hi, h, farg) { DEL.push({ namn: n, f: f, lo: lo, hi: hi, h: h, farg: farg }); };
  ko('hud', function (x, y, z) { return max(H(x, y, z), -(y + 1.9)); }, [-.95, -1.95, -1.1], [.95, 1.25, 1.3], .0165, (function () { var hfg = hudfarg(A), mh = p.har[0].map(function (v, i) { return mix(v, p.har[1][i], .35); }); return function (x, y, z) { var c = hfg(x, y, z), d = min(hf(x, y, z), sf ? sf(x, y, z) : 9), k = ss(.07, .0, d) * .92; for (var i = 0; i < 3; i++) c[i] = mix(c[i], mh[i], k); return c; }; })());
  ko('har', hf, [-1.3, -1.0, -1.6], [1.3, 1.5, 1.1], .0165, harfarg(hf, p.har[0], p.har[1])); ko('bryn', brf, [-.75, 0, .3], [.75, .45, 1.1], .0105, harfarg(brf, p.har[0], p.har[1])); if (sf) ko('skagg', sf, [-1.1, -1.7, -.4], [1.1, .2, 1.35], .014, harfarg(sf, p.har[0], p.har[1]));
  if (p.kvinna) { ko('klanning', klanning(A), [-2.9, -5.6, -1.7], [2.9, -1.2, 2.6], .04, fast_farg([.045, .022, .05])); ko('schal', schal(A), [-3, -5.5, -1.9], [3, -1.3, 2.2], .035, function (x, y, z) { var m = .5 + .5 * sin(x * 7) * sin(y * 7), k = m > .8 ? 1 : 0; return k ? [.42, .27, .10] : [.17 * (1 + .2 * brus(x * 3, y * 3, z)), .02, .026]; }); ko('kam', function (x, y, z) { var X = abs(x), q = z + .52 + (y - 1.1) * .25 + x * x * .35, R2 = sqrt(x * x * 1.15 + (y - 1.0) * (y - 1.0)), d = max(abs(q) - .03, R2 - .86 - .035 * abs(sin(Math.atan2(x, y - 1) * 9)), .95 - y); var a = Math.atan2(x, y - 1.0), h = max(abs(sin(a * 7)) * -.09 + .05, abs(R2 - .62) - .11); return max(d, -h - .0); }, [-1, .8, -1.2], [1, 2, .1], .016, fast_farg([.17, .055, .02], .5)); ko('spets', spetskrage(), [-1.2, -2.3, -1.4], [1.2, -1.3, 1.1], .018, fast_farg([.72, .67, .57], .1)); }
  else { ko('rock', rock(A), [-3, -5.6, -1.7], [3, -1.3, 2.6], .034, fast_farg(p.rock)); ko('vast', vast(A), [-1.9, -5.4, 0], [1.9, -1.9, 1.8], .03, fast_farg(p.vast)); ko('skjorta', skjorta(A), [-.85, -3.9, -1], [.85, -1, 1.2], .02, fast_farg([.74, .71, .64], .06)); ko('halsduk', halsduk(A), [-.9, -3, -1], [.9, -1.4, 1.1], .02, fast_farg(p.duk || [.02, .02, .024])); }
  if (p.hander) { ko('hander', hand(A, [.35, .5, .62, .8]), [-1.75, -5.6, 1.9], [1.75, -4.8, 3.9], .0175, function (x, y, z) { var c = [.58, .385, .28], n = 1 + .06 * brus(x * 6, y * 6, z * 6); return [c[0] * n, c[1] * n * .98, c[2] * n]; }); ko('manschett', manschett(), [-1.8, -5.5, 1.7], [1.8, -4.7, 3], .022, fast_farg([.74, .71, .64], .05)); }
  var alla = function (x, y, z) { var d = 9; for (var i = 0; i < DEL.length; i++) { var D = DEL[i], m = .5; if (x < D.lo[0] - m || y < D.lo[1] - m || z < D.lo[2] - m || x > D.hi[0] + m || y > D.hi[1] + m || z > D.hi[2] + m) continue; d = min(d, D.f(x, y, z)); } return d; };
  var MS = require(process.env.MESHOPT || 'meshoptimizer').MeshoptSimplifier, TAK = { hud: 11000, har: 24000, bryn: 1500, skagg: 9000, rock: 8000, vast: 2200, skjorta: 2600, halsduk: 1500, hander: 5200, manschett: 1200, klanning: 7000, schal: 9000, spets: 3000, kam: 3000 };
  var ut = { delar: [] }, buf = [], tot = 0; DEL.forEach(function (D) { var t0 = Date.now(), N = nat(D.f, D.lo, D.hi, D.h), n0 = N.V.length / 3, e = D.h * .6; N = gles(N, D, DEL, TAK[D.namn], MS); var n = N.V.length / 3, C = new Uint8Array(n * 4), Nn = new Int8Array(n * 4), Q = new Uint16Array(n * 4), L = D.lo, S = [0, 1, 2].map(function (c) { return D.hi[c] - D.lo[c]; });
    for (var i = 0; i < n; i++) { var x = N.V[i * 3], y = N.V[i * 3 + 1], z = N.V[i * 3 + 2], gx = D.f(x + e, y, z) - D.f(x - e, y, z), gy = D.f(x, y + e, z) - D.f(x, y - e, z), gz = D.f(x, y, z + e) - D.f(x, y, z - e), l = sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; gx /= l; gy /= l; gz /= l; Nn[i * 4] = gx * 127; Nn[i * 4 + 1] = gy * 127; Nn[i * 4 + 2] = gz * 127; var oc = 0, v = 1; [.05, .11, .2, .34, .52].forEach(function (s) { oc += max(0, s - max(alla(x + gx * s, y + gy * s, z + gz * s), -.02)) / s * v; v *= .8; }); if (D.namn === 'har' || D.namn === 'skagg') { var e2 = .022; gx = D.f(x + e2, y, z) - D.f(x - e2, y, z); gy = D.f(x, y + e2, z) - D.f(x, y - e2, z); gz = D.f(x, y, z + e2) - D.f(x, y, z - e2); l = sqrt(gx * gx + gy * gy + gz * gz) + 1e-9; Nn[i * 4] = gx / l * 127; Nn[i * 4 + 1] = gy / l * 127; Nn[i * 4 + 2] = gz / l * 127; } var ao = kl(1 - oc * .36, .12, 1), c = D.farg(x, y, z); for (var q = 0; q < 3; q++) C[i * 4 + q] = Math.round(255 * Math.pow(kl(c[q], 0, 1), 1 / 2.2)); C[i * 4 + 3] = Math.round(255 * ao); for (q = 0; q < 3; q++) Q[i * 4 + q] = Math.round(65535 * kl((N.V[i * 3 + q] - L[q]) / S[q], 0, 1)); }
    var idx = n > 65535 ? new Uint32Array(N.I) : new Uint16Array(N.I), lag = function (a) { while (tot % 4) { buf.push(Buffer.alloc(1)); tot++; } var o = tot, b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); buf.push(b); tot += b.length; return o; };
    ut.delar.push({ namn: D.namn, n: n, i: N.I.length, lo: L, s: S, stor: n > 65535 ? 1 : 0, p: lag(Q), nm: lag(Nn), c: lag(C), ix: lag(idx) }); console.log('  ' + D.namn, n0, '→', n, 'hörn', Date.now() - t0, 'ms'); });
  if (p.glas) ut.glas = 1; if (p.kvinna) ut.kvinna = 1; ut.hud = A.hud; ut.data = Buffer.concat(buf).toString('base64');
  var fil = path.join(__dirname, (namn === 'pacheco' ? '../../js/diplomati/figur_' : '../../verktyg/diplomati/bygge/figur_') + namn + '.js'); fs.writeFileSync(fil, '/* Byggs av verktyg/diplomati/skulptera.js. Ändra där, inte här. */\n(window.DP=window.DP||{}).FIG=Object.assign(window.DP.FIG||{},{' + namn + ':' + JSON.stringify(ut) + '});\n'); console.log(namn, (fs.statSync(fil).size / 1024 | 0) + ' kB');
}
require(process.env.MESHOPT || 'meshoptimizer').MeshoptSimplifier.ready.then(function () { (process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(P)).forEach(bygg); });
