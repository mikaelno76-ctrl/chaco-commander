/* Provkör diplomatireglerna utan grafik: node test/diplomati/sim.js */
var R = require('../../js/diplomati/dp_regler.js'), D = require('../../js/diplomati/dp_data.js');
function besok(f, pol) { var S = R.nytt(f), varv = 0; while (!S.slut && varv++ < 40) { var r = R.replik(S, pol(S, R.forslag(S))); if (r.paus) R.nastaAudiens(S); } return R.utfall(S); }
var i0 = 7, rnd = function () { i0 = (i0 * 16807) % 2147483647; return i0 / 2147483647; };
var spelare = {
  'slumpar bland förslagen': function (S, F) { return { drag: [F[(rnd() * F.length) | 0].typ] }; },
  'väljer klokt bland förslagen': function (S, F) {
    if (R.svarPa(S, 'allians').ja) return { drag: [], forslag: 'allians' };
    if (S.omg === 2 && S.kvar <= 2 && !S.beslut && R.svarPa(S, 'protest').ja) return { drag: [], forslag: 'protest' };
    var b = F.map(function (f) { var v = R.verkan(S, f.typ); return [v.t * 1.1 + v.n - v.s, f.typ]; }).sort(function (a, b) { return b[0] - a[0]; }); return { drag: [b[0][1]] };
  },
  'skriver själv, taktfullt': function (S) { var o = ['fraga', 'callao', 'erkanner', 'principen', 'valparaiso', 'kol', 'fordraget', 'garanti', 'medling_lima'].filter(function (d) { return !S.anv[d]; }); if (R.svarPa(S, 'allians').ja) return { drag: [], forslag: 'allians' }; return o.length ? { drag: o.slice(0, 1), ton: 'rak' } : { drag: ['handel'] }; },
  'skriver själv, klumpigt': function (S) { var o = ['smicker', 'handel', 'begar_flotta', 'fordraget', 'offerroll', 'principen', 'kol', 'svartmalar'].filter(function (d) { return !S.anv[d]; }); return o.length ? { drag: [o[0]] } : { drag: ['smicker'], forslag: 'allians' }; },
  'hotar och mutar': function (S) { return { drag: [S.kvar % 2 ? 'hot' : 'muta'] }; }
};
console.log('EGET BESÖK'); Object.keys(spelare).forEach(function (n) { var k = {}; for (var i = 0; i < 500; i++) { var u = besok(i * 31 + 1, spelare[n]); k[u] = (k[u] || 0) + 1; } console.log('  ' + n + ': ' + JSON.stringify(k)); });
var dr = function (L) { return L.map(function (t) { return { typ: t, citat: t }; }); };
var brev = {
  'genomtänkt, protest': { mal: 'protest', ton: 'rak', guld: 60, drag: dr(['fraga', 'callao', 'erkanner', 'kol', 'garanti']), forbud: dr(['muta']) },
  'mycket genomtänkt, allians': { mal: 'allians', ton: 'rak', guld: 60, drag: dr(['fraga', 'callao', 'erkanner', 'principen', 'valparaiso', 'fordraget', 'kol', 'garanti', 'medling_lima']), forbud: dr(['muta']) },
  'slarvigt': { mal: null, ton: null, guld: null, drag: dr(['begar_flotta']) },
  'hotfullt': { mal: 'allians', ton: 'rak', guld: 200, drag: dr(['hot', 'muta']) }
};
console.log('SÄNDEBUD'); Object.keys(brev).forEach(function (b) { Object.keys(D.SANDEBUD).forEach(function (v) { var k = {}, e; for (var i = 0; i < 300; i++) { e = R.beskickning(v, brev[b], { guld: 650 }, i * 17 + 3); k[e.utfall] = (k[e.utfall] || 0) + 1; } console.log('  ' + b + ' / ' + v + ': ' + JSON.stringify(k) + ' guld ' + e.guld + ', luckor ' + e.luckor.length); }); });
