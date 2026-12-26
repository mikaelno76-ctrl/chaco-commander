/* Diplomati – reglerna. AI:n tolkar orden och skriver replikerna, men det är de här reglerna
   som avgör hur Lima svarar. Ren logik utan grafik, går att köra i Node. */
(function (rot) {
'use strict';
var D = typeof module !== 'undefined' ? require('./dp_data.js') : rot.DP.D;
var R = {}, P = D.PACHECO;
var kl = function (x, a, b) { return x < a ? a : x > b ? b : x; };
function slump(S) { var t = S.fro = (S.fro + 0x6D2B79F5) | 0; t = Math.imul(t ^ t >>> 15, 1 | t); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

R.nytt = function (fro) {
  return { v: 1, omg: 0, kvar: P.audienser[0].tal, t: P.start.t, n: P.start.n, s: P.start.s, flagg: {}, anv: {}, beslut: null, slut: null, historik: [], fro: fro == null ? (Math.random() * 1e9) | 0 : fro, nyckel: true, steg: [] };
};
// Ett argument: vad det gör med honom just nu
R.verkan = function (S, typ, ton) {
  var e = D.DRAG[typ]; if (!e) return { t: 0, n: 0, s: 0 };
  var g = S.anv[typ] || 0, t = e.t, n = e.n, s = e.s, k = g === 0 ? 1 : g === 1 ? .35 : 0;
  if (t > 0 || n > 0) { t = t > 0 ? t * k : t; n = n > 0 ? n * k : n; if (g >= 2) t -= 3; }
  if (t > 0 && S.t > 58) t *= .6;                                           // det sista förtroendet är dyrast
  if (typ === 'kol' && S.t < 44) { n *= .5; t = g ? t : -3; }              // för tidigt: han undrar vem som talar
  if (typ === 'erkanner' && S.omg >= 1 && g === 0) { t *= .62; }            // sent erkännande väger mindre
  if (typ === 'garanti' && S.t < 40) n *= .55;
  if (typ === 'smicker' && g >= 1) { t = -5; s = 4; }
  if (typ === 'fordraget' && S.flagg.hemlig) { t = -4; n *= .3; }
  if (ton === 'vordsam') s -= 1; else if (ton === 'rak') t += 1.5; else if (ton === 'overdriven') t -= 3; else if (ton === 'nedlatande') { s += 9; t -= 5; }
  return { t: t, n: n, s: s };
};
R.utfor = function (S, typ, ton, skick) {
  var v = R.verkan(S, typ, ton); if (skick != null) { if (v.t > 0) v.t *= skick; if (v.n > 0) v.n *= skick; } S.anv[typ] = (S.anv[typ] || 0) + 1; S.t = kl(S.t + v.t, 0, 100); S.n = kl(S.n + v.n, 0, 100); S.s = kl(S.s + v.s, 0, 100);
  if (typ === 'erkanner') S.flagg.erkant = 1; if (typ === 'kol') S.flagg.kol = 1; if (typ === 'valparaiso' || typ === 'garanti') S.flagg.spanien = 1; if (typ === 'hemligt_avtal') S.flagg.hemlig = 1; if (typ === 'offerroll' && !S.flagg.erkant) S.flagg.lamm = 1;
  S.steg.push({ omg: S.omg, typ: typ, t: v.t, n: v.n, s: v.s }); return v;
};
// Skulle han säga ja just nu? Annars: varför inte.
R.svarPa = function (S, vad) {
  var krav = { medling: [44, 30, 40], protest: [57, 50, 34], allians: S.ombud ? [80, 80, 14] : [78, 84, 14] }[vad];
  if (S.s > krav[2]) return { ja: false, skal: 'sarad' };
  if (vad !== 'medling' && !S.flagg.erkant) return { ja: false, skal: 'erkant' };
  if (vad === 'allians' && S.omg < 1) return { ja: false, skal: 'tidigt' };
  if (S.t < krav[0]) return { ja: false, skal: 'tillit' };
  if (vad === 'allians' && !(S.flagg.kol && S.flagg.spanien)) return { ja: false, skal: 'kol' };
  if (S.n < krav[1]) return { ja: false, skal: 'nytta' };
  return { ja: true };
};
// En replik från spelaren: tolkningen är { drag:[typ], ton, forslag }
R.replik = function (S, tolk) {
  var drag = [], bra = 0, sedda = {}, ut = { delar: [], forslag: null, nyckel: false, ut: false };
  (tolk.drag || []).forEach(function (d) { if (!D.DRAG[d] || sedda[d]) return; if (D.GODA.indexOf(d) >= 0 && ++bra > 2) return; sedda[d] = 1; drag.push(d); });
  if (!drag.length && !tolk.forslag) drag.push('prat');
  drag.slice(0, 4).forEach(function (d) { ut.delar.push({ typ: d, v: R.utfor(S, d, tolk.ton, tolk.skick) }); });
  var A = P.audienser[S.omg]; if (S.nyckel) { S.nyckel = false; if (drag.some(function (d) { return A.nyckel.indexOf(d) >= 0; })) { S.t = kl(S.t + 4, 0, 100); ut.nyckel = true; } else if (S.omg === 1 && !S.flagg.erkant) S.t = kl(S.t - 6, 0, 100); }
  if (tolk.forslag && D.BESLUT[tolk.forslag]) { var r = tolk.fore && tolk.fore[tolk.forslag] ? tolk.fore[tolk.forslag] : R.svarPa(S, tolk.forslag); ut.forslag = { vad: tolk.forslag, ja: r.ja, skal: r.skal }; if (r.ja) { if (!S.beslut || D.BESLUT[S.beslut].niva < D.BESLUT[tolk.forslag].niva) S.beslut = tolk.forslag; } else { S.t = kl(S.t - 2, 0, 100); S.s = kl(S.s + (tolk.forslag === 'allians' && S.omg === 0 ? 3 : 1), 0, 100); } }
  S.kvar--; if (S.s >= 52) { S.slut = 'utkastad'; ut.ut = true; } else if (S.beslut === 'allians') S.slut = 'allians'; else if (S.kvar <= 0) { if (S.omg >= 2) S.slut = 'tiden'; else ut.paus = true; }
  return ut;
};
R.nastaAudiens = function (S) { S.omg++; S.kvar = P.audienser[S.omg].tal; S.nyckel = true; S.s = kl(S.s - 8, 0, 100); if (S.omg === 1) S.t = kl(S.t + (S.flagg.erkant ? 5 : S.flagg.lamm ? -9 : -2), 0, 100); };
R.utfall = function (S) { // vad som till slut händer
  if (S.slut === 'utkastad' || S.s >= 42 || S.t < 20) return 'vrede'; if (S.beslut === 'allians') return 'allians';
  if (S.beslut === 'protest' || (S.flagg.erkant && R.svarPa(S, 'protest').ja && S.n >= 56)) return 'protest'; if (S.beslut === 'medling' || R.svarPa(S, 'medling').ja) return 'medling'; return 'tystnad';
};
R.fore = function (S) { return { medling: R.svarPa(S, 'medling'), protest: R.svarPa(S, 'protest'), allians: R.svarPa(S, 'allians') }; };
R.stamning = function (S) { return S.s >= 34 ? 'ilsken' : S.s >= 18 ? 'stott' : S.t >= 66 ? 'varm' : S.t >= 48 ? 'intresserad' : S.t >= 30 ? 'avvaktande' : 'kylig'; };

// Förslag till spelaren: ett som svarar på frågan, två till, och en frestelse
R.forslag = function (S) {
  var A = P.audienser[S.omg], ny = function (d) { return !S.anv[d]; };
  var bl = function (L) { return L.map(function (x) { return [slump(S), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }); };
  var ut = [], lagg = function (L, max) { bl(L).forEach(function (d) { if (ut.length < max && ut.indexOf(d) < 0) ut.push(d); }); };
  lagg(A.nyckel.filter(ny), 1);
  lagg(D.GODA.filter(ny), 2);
  lagg(D.FALLOR.filter(ny), 4);
  lagg(D.GODA.filter(function (d) { return S.anv[d] === 1; }), 4);
  lagg(D.GODA, 4);
  return bl(ut).map(function (d) { var L = D.SAGA[d]; return { typ: d, text: L[Math.min(L.length - 1, S.anv[d] ? 1 : (slump(S) * L.length) | 0)] }; });
};

// ═════════ Sändebudet ═════════
// plan: { mal, ton, drag:[{typ,citat}], forbud:[{typ,citat}], guld:(tal|null) }
R.beskickning = function (vem, plan, kassa, fro) {
  var B = D.SANDEBUD[vem], S = R.nytt(fro); S.ombud = vem; var logg = [], luckor = [], forb = {}, har = {}; (plan.forbud || []).forEach(function (f) { forb[f.typ] = f.citat || ''; }); var ko = [];
  (plan.drag || []).forEach(function (d) { if (D.DRAG[d.typ] && !har[d.typ] && d.typ !== 'prat') { har[d.typ] = 1; ko.push({ typ: d.typ, citat: d.citat || '', kalla: 'brev' }); } });
  var ton = plan.ton || { evaristo: 'overdriven', benigno: null, mercedes: 'rak' }[vem]; if (!plan.ton) luckor.push({ om: 'tonen', gjorde: { evaristo: 'valde den ton han alltid väljer: för mycket', benigno: 'läste upp punkterna utan tonfall', mercedes: 'talade som på en marknad, rakt på' }[vem] });
  // luckor i brevet fylls av temperamentet
  if (!har.erkanner && !forb.erkanner) { luckor.push({ om: 'Corrientes', gjorde: { evaristo: 'påstod glatt att Paraguay aldrig anfallit någon', benigno: 'svarade att frågan inte ingick i uppdraget', mercedes: 'medgav det först när hon blev pressad' }[vem] }); if (vem === 'evaristo') ko.push({ typ: 'offerroll', kalla: 'egen' }); if (vem === 'mercedes') ko.push({ typ: 'erkanner', kalla: 'egen', sen: 1 }); }
  var tak = plan.guld == null ? null : Math.min(plan.guld, kassa.guld), guld; if (tak == null) { guld = { evaristo: Math.min(kassa.guld, 180), benigno: 0, mercedes: 40 }[vem]; guld = Math.min(guld, kassa.guld); luckor.push({ om: 'pengarna', gjorde: { evaristo: 'tolkade tystnaden som en öppen kassa', benigno: 'betalade resan själv och begär ersättning', mercedes: 'bestämde budgeten på egen hand, lågt' }[vem] }); } else guld = Math.round(tak * { evaristo: 1, benigno: .7, mercedes: .55 }[vem]);
  if (vem === 'evaristo') { ko.unshift({ typ: 'smicker', kalla: 'egen' }); if (tak == null && !forb.muta) ko.push({ typ: 'muta', kalla: 'egen' }); if (ko.length < 5) ko.push({ typ: 'smicker', kalla: 'egen', igen: 1 }); if (!har.handel && !forb.handel) ko.push({ typ: 'handel', kalla: 'egen' }); }
  if (vem === 'mercedes') { if (!har.fraga) ko.unshift({ typ: 'fraga', kalla: 'egen' }); if (!har.garanti && !forb.garanti) ko.push({ typ: 'garanti', kalla: 'egen' }); ko = ko.filter(function (k) { if (['muta', 'hot', 'hemligt_avtal', 'svartmalar', 'offerroll'].indexOf(k.typ) >= 0 && k.kalla === 'brev' && slump(S) < .8) { logg.push({ omg: 0, typ: k.typ, kalla: 'struken', citat: k.citat, t: 0, n: 0, s: 0 }); return false; } return true; }); }
  // förbud: den som inte lyder helt kan glömma dem
  ko = ko.filter(function (k) { return forb[k.typ] == null || slump(S) > B.lydnad + .2; });
  // ordningen: den med gott omdöme läser rummet, de andra tar det som det kommer
  var ORD = { fraga: 0, callao: 1, erkanner: 2, valparaiso: 3, principen: 4, fordraget: 5, kol: 6, medling_lima: 7, handel: 8, garanti: 9 }; if (B.omdome > .6) ko.sort(function (a, b) { return (a.sen ? 5 : ORD[a.typ] == null ? 10 : ORD[a.typ]) - (b.sen ? 5 : ORD[b.typ] == null ? 10 : ORD[b.typ]); });
  var mal = plan.mal; if (!mal) { mal = { evaristo: 'allians', benigno: null, mercedes: 'protest' }[vem]; luckor.push({ om: 'målet', gjorde: { evaristo: 'siktade på allians, eftersom det lät störst', benigno: 'bad inte om något bestämt, eftersom brevet inte gjorde det', mercedes: 'siktade på det hon trodde gick att få' }[vem] }); }
  var per = Math.max(2, Math.ceil(ko.length / 3)); for (var o = 0; o < 3 && !S.slut; o++) { if (o) R.nastaAudiens(S); for (var i = 0; i < per && ko.length && !S.slut; i++) { var k = ko.shift(); var r = R.replik(S, { drag: [k.typ], ton: ton, skick: B.skick[0] + slump(S) * (B.skick[1] - B.skick[0]) }); var v = r.delar[0] ? r.delar[0].v : { t: 0, n: 0, s: 0 }; logg.push({ omg: o, typ: k.typ, kalla: k.kalla, citat: k.citat || '', t: Math.round(v.t), n: Math.round(v.n), s: Math.round(v.s) }); S.kvar = Math.max(S.kvar, 2); if (S.slut === 'tiden') S.slut = null; }
    if (mal && !S.slut && (o === 2 || (B.omdome > .6 && R.svarPa(S, mal).ja) || (B.omdome <= .6 && o >= 1))) { var f = R.replik(S, { drag: [], forslag: mal, ton: ton }); if (S.slut === 'tiden') S.slut = null; S.kvar = Math.max(S.kvar, 2); logg.push({ omg: o, typ: 'forslag', vad: mal, ja: f.forslag.ja, skal: f.forslag.skal || null, kalla: plan.mal ? 'brev' : 'egen', t: 0, n: 0, s: 0 }); if (!f.forslag.ja && mal !== 'medling' && B.omdome > .6 && o === 2) { var lag = mal === 'allians' ? 'protest' : 'medling', g = R.replik(S, { drag: [], forslag: lag, ton: ton }); logg.push({ omg: o, typ: 'forslag', vad: lag, ja: g.forslag.ja, skal: g.forslag.skal || null, kalla: 'egen', t: 0, n: 0, s: 0 }); } if (f.forslag.ja) break; } }
  var ut = R.utfall(S), varden = logg.filter(function (l) { return l.typ !== 'forslag' && l.kalla !== 'struken'; }).map(function (l) { return { l: l, v: l.t + l.n - l.s }; }).sort(function (a, b) { return a.v - b.v; }); var dalig = ut === 'vrede' || ut === 'tystnad', felskal = logg.filter(function (l) { return l.typ === 'forslag' && !l.ja; }).slice(-1)[0];
  return { vem: vem, utfall: ut, logg: logg, luckor: luckor, guld: guld, stamning: R.stamning(S), samst: varden.length && varden[0].v < 0 ? varden[0].l : null, bast: varden.length && varden[varden.length - 1].v > 0 ? varden[varden.length - 1].l : null, dalig: dalig, nej: felskal ? felskal.skal : null, t: Math.round(S.t), n: Math.round(S.n), s: Math.round(S.s), mal: mal };
};
if (typeof module !== 'undefined') module.exports = R; else rot.DP.R = R;
})(typeof window !== 'undefined' ? window : this);
