/* Fälttåget – marschen på skärmen: kartan över vägen, dagens order, händelserna,
   lägerplaneraren och nattens rapport. Reglerna ligger i ft_marsch.js.
   Pågående marsch sparas som frö + lista av beslut och spelas upp igen vid omladdning. */
(function () {
'use strict';
var FT = window.FT, M = FT.M, MU = FT.MUI = {};
function $(id) { return document.getElementById(id); }
function tal(n) { return Math.round(n).toLocaleString('sv-SE'); }
function ljud(n) { if (FT.Ljud && FT.Ljud[n]) FT.Ljud[n](); }
var TEST = /[?&]test=1/.test(location.search), NYCKEL = 'falttag_marsch_v1';
var S = null, akt = [], order = { takt: 'normal', lamna: false, furage: false }, dagRad = [], kolKm = 0, DPR = 1;
var lagerL = [], valt = 'forl', bild = null, bildNyckel = '', cs = 40, ruttBild = null, ruttNyckel = '', hint = '';

// ═════════ Spara och spela upp ═════════
var tekLista = [];
function spara() { if (TEST || !S) return; try { localStorage.setItem(NYCKEL, JSON.stringify({ id: S.id, seed: S.seed, niva: S.niva, tek: tekLista, akt: akt })); } catch (e) {} }
function forskat() { try { var g = JSON.parse(localStorage.getItem('PARAGUAY_CAMPAIGN_1864')); return (g && g.unlockedTechs) || []; } catch (e) { return []; } }
function tekFor(lista) { return M.tekEffekter(lista, window.DataTeknologi && window.DataTeknologi.catalog); }
function sparat() { try { return JSON.parse(localStorage.getItem(NYCKEL)); } catch (e) { return null; } }
function radera() { try { localStorage.removeItem(NYCKEL); } catch (e) {} }
function utfor(a) {
  var rad;
  if (a.t === 'v') rad = M.valj(S, a.i);
  else if (a.t === 'm') rad = M.marschera(S, a.o);
  else if (a.t === 'r') { M.ritning(S, a.q, a.tid); rad = []; }
  else if (a.t === 'j') rad = M.jakt(S, a.res);
  else { rad = M.natt(S, a.val, a.L); if (S.fas === 'morgon') M.morgon(S); }
  return rad || [];
}
function gor(a) { akt.push(a); var r = utfor(a); spara(); return r; }
MU.sparadDag = function (id) { var s = sparat(); if (!s || s.id !== id || !s.akt || !s.akt.length) return 0; return 1 + s.akt.filter(function (a) { return a.t === 'n'; }).length; };

MU.starta = function (id, fortsatt) {
  var s = fortsatt ? sparat() : null;
  akt = [];
  if (s && s.id === id) {
    tekLista = s.tek || []; S = M.nytt(id, s.seed, s.niva, tekFor(tekLista)); M.morgon(S);
    try { s.akt.forEach(function (a) { akt.push(a); utfor(a); }); } catch (e) { S = M.nytt(id, undefined, s.niva, tekFor(tekLista)); M.morgon(S); akt = []; }
  } else {
    tekLista = TEST && window.__tek ? window.__tek : forskat(); S = M.nytt(id, TEST ? 4242 : undefined, FT.UI.niva(), tekFor(tekLista)); M.morgon(S);
    var rit = FT.TorkUI && FT.TorkUI.sparad(); if (rit && rit.q) gor({ t: 'r', q: rit.q, tid: rit.tid });
    spara();
  }
  kolKm = S.km; dagRad = []; order = { takt: 'normal', lamna: false, furage: false };
  if (S.dag === 1 && S.fas !== 'kvall') dagRad = [S.T.namn.length ? ['+', 'Kunskap i kolonnen: ' + S.T.namn.join(', ') + '.'] : ['', 'Kolonnen har ingen ny kunskap med sig. Fältmedicin och försörjning forskas fram under Teknologi & Industri.'], S.torkQ ? ['+', 'Torkställningen från verkstaden följer med (betyg ' + Math.round(S.torkQ * 100) + ').'] : ['', 'Ingen ritning till torkställning ännu. Den görs i verkstaden, som nås från lägret.']];
  FT.UI.visa('s-marsch'); storlek(); rendera(); ljud('trumma');
  if (S.fas === 'handelse') visaHandelse();
  if (S.fas === 'slut') slut();
};

// ═════════ Marschskärmen ═════════
function storlek() { DPR = Math.min(window.devicePixelRatio || 1, 2.5); ruttNyckel = ''; ritaRutt(); }
function rendera() {
  if (!S) return;
  $('m-datum').textContent = 'Dag ' + S.dag + ' · ' + M.datum(S);
  var kvar = S.frist - S.dag + 1;
  $('m-frist').textContent = kvar > 0 ? 'Paysandú håller ' + kvar + (kvar === 1 ? ' dag till' : ' dagar till') : 'Paysandú har fallit';
  $('m-frist').className = kvar <= 5 ? 'brad' : '';
  status(); panel(); ritaRutt();
}
function bar(v, farg) { return '<span class="m-bar"><i style="width:' + Math.max(2, Math.min(100, v)) + '%;background:' + farg + '"></i></span>'; }
function status() {
  var sj = M.sjuka(S), kvar = M.malKm(S) - S.km, dagar = Math.max(1, S.frist - S.dag + 1), h = M.nastaHinder(S);
  var at = Math.ceil(M.totalt(S) / 160), rack = at ? Math.floor(S.boskap / at) : 99, hot = S.hot < 25 ? 'lugn' : S.hot < 50 ? 'orolig' : 'farlig';
  var tf = S.trott < 40 ? '#7fb069' : S.trott < 70 ? '#d9b44a' : '#d0604a', mf = S.moral > 60 ? '#7fb069' : S.moral > 35 ? '#d9b44a' : '#d0604a';
  $('m-status').innerHTML =
    '<div class="m-stor"><b>' + tal(S.friska) + '</b> friska <span class="m-sjuk">' + tal(sj) + ' sjuka</span></div>' +
    '<div class="m-liten">feber ' + tal(S.feber) + ' · mässling ' + tal(S.massling) + ' · dysenteri ' + tal(S.dys) + '</div>' +
    '<div class="m-barer"><span>Trötthet</span>' + bar(S.trott, tf) + '<span>Moral</span>' + bar(S.moral, mf) + '</div>' +
    '<div class="m-liten">Boskap ' + tal(S.boskap) + ' (' + (rack > 60 ? 'gott om' : rack + ' dagar') + ') · mate ' + S.yerba + ' dagar · silver ' + S.silver + ' · vårdare ' + S.vardare + '</div>' +
    '<div class="m-liten">' + Math.round(S.km) + ' av ' + M.malKm(S) + ' km · ' + (S.vidFlod ? 'står vid ' + S.vidFlod.namn : 'nästa hinder: ' + h.namn + ' om ' + Math.max(0, Math.round(h.km - S.km)) + ' km') + ' · behövs ≈ ' + Math.round(kvar / dagar) + ' km/dag</div>' +
    '<div class="m-liten">Milisen i trakten: ' + hot + ' · döda ' + tal(S.doda) + ' · kvarlämnade ' + tal(S.lamnade) + ' · borta ' + tal(S.desert) + ' · <b>stridsvärde ' + tal(M.stridsvarde(S)) + '</b></div>';
}
function rapportHtml(rad) {
  if (!rad.length) return '';
  return '<div class="m-rapport">' + rad.map(function (x) { return '<div class="r' + (x[0] === '+' ? 'p' : x[0] === '-' ? 'm' : 'n') + '">' + x[1] + '</div>'; }).join('') + '</div>';
}
function panel() {
  var h = '', p = $('m-panel');
  if (S.fas === 'order' || S.fas === 'handelse') {
    h += rapportHtml(dagRad);
    h += '<div class="m-vader">' + (S.regn ? 'Regn. Vägarna är leriga.' : 'Klart väder.') + ' ' + M.zon(S).namn + '.</div>';
    h += '<div class="m-rubrik">Dagens marsch</div><div class="m-takter">';
    ['vila', 'lugn', 'normal', 'forcerad'].forEach(function (k) {
      var f = M.forhands(S, { takt: k, lamna: order.lamna, furage: order.furage });
      h += '<button class="m-takt' + (order.takt === k ? ' vald' : '') + '" data-takt="' + k + '"><b>' + M.TAKT[k].namn + '</b><span>' +
        (k === 'vila' ? 'ingen marsch' : '≈ ' + f.km + ' km · trötthet +' + f.trott) + '</span></button>';
    });
    h += '</div><div class="m-liten m-takttext">' + M.TAKT[order.takt].text + '</div>';
    if (M.sjuka(S)) h += '<button class="m-val' + (order.lamna ? ' pa' : '') + '" data-val="lamna">' + (order.lamna ? '☑' : '☐') + ' Lämna de ' + tal(M.sjuka(S)) + ' sjuka i ett lasarett här (' + M.lamnaKrav(S) + ' vårdare stannar med dem)</button>';
    h += '<button class="m-val' + (order.furage ? ' pa' : '') + '" data-val="furage">' + (order.furage ? '☑' : '☐') + ' Skicka rytteriet på furagering' + (S.flaggor.urquiza === 'lofte' && M.zonKey(S) === 'entrerios' ? ' (bryter löftet till Urquiza!)' : '') + '</button>';
    var f = M.forhands(S, order);
    if (f.stopp && order.takt !== 'vila') h += '<div class="m-liten">Kolonnen stannar vid ' + f.stopp.namn + (f.stopp.flod ? ', som måste korsas i morgon.' : '.') + '</div>';
    h += '<button id="m-ga" class="knapp gron">' + (order.takt === 'vila' ? 'Vila i dag' : 'Marschera') + '</button>';
  } else if (S.fas === 'kvall') {
    h += rapportHtml(dagRad);
    h += '<div class="m-rubrik">Kvällen</div>';
    var nk = M.nattKm(S);
    if (M.jaktMojlig(S)) h += kort('jakt', 'Jakt på yacaré i lagunen', 'Några frivilliga vill pröva nattjakt på kajman med fackla, lazo och fisga. Kött och gott humör om det lyckas, bett om det inte gör det.');
    h += kort('lager', 'Slå läger', 'Du bestämmer var tälten, köken, latrinerna, vattnet och lasarettet ska ligga. Ett väl lagt läger ger vila och håller sjukdomarna borta.');
    h += kort('bivack', 'Bivack vid vägen', 'Var och en lägger sig där han står. Går fort, men ingen ordning på vatten, latriner eller de sjuka.');
    h += kort('nattmarsch', 'Marschera vidare i natt', nk ? 'Ungefär ' + nk + ' km till. Ingen sömn, och de sjuka blir sämre.' : (S.vidFlod ? 'Floden går inte att korsa i mörkret.' : 'Går inte i natt.'), !nk);
  }
  p.innerHTML = h;
}
function kort(id, rubrik, text, av) { return '<button class="m-kort" data-kvall="' + id + '"' + (av ? ' disabled' : '') + '><b>' + rubrik + '</b><span>' + text + '</span></button>'; }

function marschera() {
  var o = { takt: order.takt, lamna: order.lamna && M.sjuka(S) > 0, furage: order.furage }, fran = S.km;
  var r = gor({ t: 'm', o: o });
  dagRad = dagRad.concat(r); order.lamna = false; order.furage = false;
  if (order.takt === 'vila') order.takt = 'normal';
  ljud(o.takt === 'vila' ? 'klick' : 'trumma');
  var till = S.km, t0 = performance.now(), ms = TEST ? 0 : 900;
  (function steg() { var k = ms ? Math.min(1, (performance.now() - t0) / ms) : 1; kolKm = fran + (till - fran) * (k * k * (3 - 2 * k)); ritaRutt(); if (k < 1) requestAnimationFrame(steg); })();
  rendera();
}
function natten(val, Lr) {
  var rubrik = 'Natten mot den ' + M.datum(S, S.dag + 1), fran = S.km;
  var r = gor({ t: 'n', val: val, L: Lr || null });
  dagRad = []; kolKm = S.km;
  if (fran !== S.km) kolKm = S.km;
  if (S.fas === 'slut') { FT.UI.visa('s-marsch'); rendera(); slut(); return; }
  visaRapport(rubrik, val, r);
}

function jakta() {
  FT.Jakt.starta(function (res) {
    var r = gor({ t: 'j', res: res }); dagRad = dagRad.concat(r);
    FT.UI.visa('s-marsch'); storlek(); rendera();
  });
}

// ═════════ Rutor (händelser, rapporter, slut) ═════════
function ruta(html) { $('mh-ruta').innerHTML = html; $('s-mhand').style.display = ''; $('mh-ruta').scrollTop = 0; }
function stang() { $('s-mhand').style.display = 'none'; }
function visaHandelse() {
  var h = S.handelse; if (!h) return;
  var html = '<div class="mh-dag">Dag ' + S.dag + ' · ' + M.datum(S) + '</div><h2>' + h.titel + '</h2><p class="mh-text">' + M.handelseText(S) + '</p>';
  h.val.forEach(function (v, i) {
    var kan = !v.kan || v.kan(S);
    html += '<button class="m-kort" data-h="' + i + '"' + (kan ? '' : ' disabled') + '><b>' + v.text + '</b>' + (v.info ? '<span>' + v.info + '</span>' : '') + '</button>';
  });
  ruta(html); ljud('signal');
}
function visaRapport(rubrik, val, r) {
  var n = S.senaste, html = '<h2>' + rubrik + '</h2>';
  html += '<div class="mh-siffror">' +
    '<div><b class="rm">+' + tal(n.nyF + n.nyM + n.nyD) + '</b><span>nya sjuka</span><i>feber ' + n.nyF + ' · mässling ' + n.nyM + ' · dysenteri ' + n.nyD + '</i></div>' +
    '<div><b class="rp">' + tal(n.frisk) + '</b><span>friska igen</span></div>' +
    '<div><b class="rm">' + tal(n.doda) + '</b><span>döda</span></div>' +
    '<div><b>' + tal(n.at) + '</b><span>djur slut</span></div></div>';
  html += '<div class="m-rubrik">' + (val === 'lager' ? 'Vad lägret betydde' : val === 'bivack' ? 'Bivacken' : 'Nattmarschen') + '</div>' + rapportHtml(r);
  html += '<button class="knapp gron" id="mh-nydag">Ny dag: ' + M.datum(S) + '</button>';
  ruta(html);
}
function slut() {
  var o = S.over, g = o.grad, sc = S.sc;
  if (FT.UI.sparaRes) FT.UI.sparaRes(sc.nod, g);
  radera();
  var orsak = o.orsak === 'upplost' ? 'Kolonnen löstes upp på vägen.' : o.orsak === 'sent' ? 'Kolonnen kom aldrig fram i tid. Paysandú föll den ' + M.datum(S, S.frist) + '.' :
    o.sen ? 'Kolonnen nådde Colón den ' + M.datum(S, S.dagFramme) + ', ' + (S.dagFramme - S.frist) + ' dagar för sent. Paysandú hade redan fallit.' : 'Kolonnen nådde Colón den ' + M.datum(S, S.dagFramme) + '.';
  var html = '<div class="mh-dag">' + sc.namn + '</div><h2 class="m-' + g + '" style="font-size:30px;border:0">' + FT.GRAD[g] + '</h2>' +
    '<p class="mh-text">' + orsak + ' ' + sc.efter[g] + '</p>' +
    '<p class="m-liten">Stridsvärde ' + tal(o.stridsvarde) + ' (' + tal(S.friska) + ' friska, trötthet ' + Math.round(S.trott) + ', moral ' + Math.round(S.moral) + '). Av ' + tal(S.start) + ' man dog ' + tal(S.doda) + ', ' + tal(S.lamnade) + ' lämnades sjuka på vägen och ' + tal(S.desert) + ' föll ifrån eller deserterade.</p>' +
    '<p class="m-liten">Gränser: lysande ' + tal(sc.grans.lysande) + ', seger ' + tal(sc.grans.seger) + ', taktisk ' + tal(sc.grans.taktisk) + '. Kommer kolonnen för sent blir det som bäst taktisk seger.</p>' +
    '<button class="knapp gron" id="mh-igen">Marschera igen</button><button class="knapp" id="mh-kampanj">Till fälttåget</button>';
  ruta(html); ljud(g === 'nederlag' ? 'sorg' : 'fanfar');
  if (FT.Tal) setTimeout(function () { FT.Tal.spela('efter_' + sc.nod + '_' + g, { avbryt: true }); }, 1400);
}

// ═════════ Lägret ═════════
function oppnaLager(behall) {
  var K = M.karta(S);
  FT.UI.visa('s-lager');
  if (!behall) { lagerL = S.layout && S.layout.key === K.key ? S.layout.L.map(function (s) { return { typ: s.typ, x: s.x, y: s.y }; }) : []; valt = 'forl'; }
  hint = '';
  $('l-plats').textContent = 'Lägret, dag ' + S.dag + ' · ' + Math.round(S.km) + ' km' + (S.vidFlod ? ' · vid ' + S.vidFlod.namn : '');
  $('l-info').textContent = (S.regn ? 'Regn. ' : 'Klart. ') + 'Vinden kommer från ' + K.vindNamn + '.' + (S.blot ? ' Kläderna är blöta.' : '');
  $('l-igar').disabled = !(S.layout && S.layout.L.length);
  lagerStorlek(); lagerRendera();
}
function lagerStorlek() {
  var K = M.karta(S), box = $('l-kartbox'), w = box.clientWidth, h = box.clientHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2.5);
  cs = Math.max(18, Math.floor(Math.min(w / K.W, h / K.H)));
  var d = $('l-duk'); d.width = Math.round(K.W * cs * DPR); d.height = Math.round(K.H * cs * DPR); d.style.width = K.W * cs + 'px'; d.style.height = K.H * cs + 'px';
  var nyck = K.key + ':' + cs + ':' + DPR;
  if (nyck !== bildNyckel) { bild = malaLager(K); bildNyckel = nyck; }
}
function antal(typ) { return lagerL.filter(function (s) { return s.typ === typ; }).length; }
function maxAv(typ) { return typ === 'forl' ? M.blockKrav(S) : M.SAKER[typ].max; }
function lagerRendera() { palett(); prognos(); ritaLager(); }
function palett() {
  var h = '';
  ['forl', 'laz', 'kok', 'lat', 'vat', 'fal', 'vakt', 'tork'].forEach(function (t) {
    var n = antal(t), m = maxAv(t), full = n >= m;
    h += '<button class="l-sak' + (valt === t ? ' vald' : '') + (t === 'forl' && !full ? ' krav' : '') + '" data-typ="' + t + '"><canvas width="56" height="56" data-ikon="' + t + '"></canvas><b>' + M.SAKER[t].kort + '</b><span>' + n + '/' + m + '</span></button>';
  });
  $('l-palett').innerHTML = h;
  Array.prototype.forEach.call($('l-palett').querySelectorAll('canvas'), function (cv) { var c = cv.getContext('2d'); c.clearRect(0, 0, 56, 56); ikon(c, cv.dataset.ikon, 28, 30, 44); });
  $('l-hjalp').innerHTML = hint ? '<span class="brad">' + hint + '</span>' : M.SAKER[valt].text + (valt === 'tork' ? (S.torkQ ? ' Din ritning har betyget ' + Math.round(S.torkQ * 100) + '.' : ' Du har ingen ritning ännu: tryck på Verkstaden.') : '');
}
function prognos() {
  var B = M.bedom(S, M.karta(S), lagerL), krav = M.blockKrav(S), n = antal('forl');
  function risk(namn, v, lo, hi) { var k = Math.max(0, Math.min(1, (v - lo) / (hi - lo))), ord = k < 0.33 ? 'låg' : k < 0.66 ? 'måttlig' : 'hög', f = k < 0.33 ? '#7fb069' : k < 0.66 ? '#d9b44a' : '#d0604a'; return '<div class="l-prog"><span>' + namn + '</span>' + bar(8 + k * 92, f) + '<em>' + ord + '</em></div>'; }
  function kval(namn, v, lo, hi) { var k = Math.max(0, Math.min(1, (v - lo) / (hi - lo))), ord = k < 0.4 ? 'dålig' : k < 0.75 ? 'godtagbar' : 'god', f = k < 0.4 ? '#d0604a' : k < 0.75 ? '#d9b44a' : '#7fb069'; return '<div class="l-prog"><span>' + namn + '</span>' + bar(8 + k * 92, f) + '<em>' + ord + '</em></div>'; }
  $('l-prognos').innerHTML = '<div class="m-rubrik">Fältskärens magkänsla</div>' +
    risk('Feber', B.feber, 0.25, 1.3) + risk('Mässling', B.mass, 0.12, 1.1) + risk('Dysenteri', B.dys, 0.2, 2) +
    kval('Vila', B.vila, 0.35, 1) + kval('Säkerhet', B.sak, 0.25, 0.95) + kval('Bete', B.bete, 0.25, 1) + (S.blot ? '<div class="m-liten">Kläderna är blöta i kväll. ' + (antal('tork') ? 'Torkställningar finns.' : 'Inga torkställningar utplacerade.') + '</div>' : '');
  var k = $('l-klar'); k.disabled = n < krav; k.textContent = n < krav ? 'Placera ' + (krav - n) + ' förläggning' + (krav - n > 1 ? 'ar' : '') + ' till' : 'Slå läger för natten';
}
function giltig(K, typ, x, y, L2) {
  var t = K.t[y * K.W + x];
  if (t === '~') return 'Där är det vatten.';
  if ((L2 || lagerL).some(function (s) { return s.x === x && s.y === y; })) return 'Rutan är upptagen.';
  if (typ === 'vat') { var ok = false; for (var yy = y - 1; yy <= y + 1; yy++) for (var xx = x - 1; xx <= x + 1; xx++) if (xx >= 0 && yy >= 0 && xx < K.W && yy < K.H && K.t[yy * K.W + xx] === '~') ok = true; if (!ok) return 'Vattenplatsen måste ligga intill floden eller bäcken.'; }
  return '';
}
function verkstad() {
  FT.TorkUI.oppna(function (r) { if (r && r.q) gor({ t: 'r', q: r.q, tid: r.tid }); oppnaLager(true); });
}
function lagerTryck(ev) {
  var b = $('l-duk').getBoundingClientRect(), K = M.karta(S), x = Math.floor((ev.clientX - b.left) / cs), y = Math.floor((ev.clientY - b.top) / cs);
  if (x < 0 || y < 0 || x >= K.W || y >= K.H) return;
  hint = '';
  var i, fanns = -1;
  for (i = 0; i < lagerL.length; i++) if (lagerL[i].x === x && lagerL[i].y === y) fanns = i;
  if (fanns >= 0) { valt = lagerL[fanns].typ; lagerL.splice(fanns, 1); ljud('klick'); lagerRendera(); return; }
  if (antal(valt) >= maxAv(valt)) {
    var nasta = ['forl', 'vat', 'lat', 'kok', 'laz', 'fal', 'vakt', 'tork'].filter(function (t) { return antal(t) < maxAv(t); })[0];
    if (valt === 'forl' || !nasta) { hint = 'Alla ' + M.SAKER[valt].namn.toLowerCase() + 'ar är utplacerade. Tryck på en för att flytta den.'; lagerRendera(); ljud('fel'); return; }
  }
  var fel = giltig(K, valt, x, y);
  if (fel) { hint = fel; ljud('fel'); lagerRendera(); return; }
  if (valt === 'tork' && !S.torkQ) { verkstad(); return; }
  lagerL.push({ typ: valt, x: x, y: y }); ljud('klick');
  if (antal(valt) >= maxAv(valt) && valt === 'forl') valt = 'vat';
  lagerRendera();
}
function igar() {
  if (!S.layout) return;
  var K = M.karta(S), ny = [];
  S.layout.L.forEach(function (s) {
    for (var rr = 0; rr < 12; rr++) {
      var hittad = null;
      for (var yy = s.y - rr; yy <= s.y + rr && !hittad; yy++) for (var xx = s.x - rr; xx <= s.x + rr && !hittad; xx++) {
        if (xx < 0 || yy < 0 || xx >= K.W || yy >= K.H || Math.max(Math.abs(xx - s.x), Math.abs(yy - s.y)) !== rr) continue;
        if (!giltig(K, s.typ, xx, yy, ny)) hittad = { typ: s.typ, x: xx, y: yy };
      }
      if (hittad) { ny.push(hittad); break; }
    }
  });
  var krav = M.blockKrav(S), nf = 0; lagerL = ny.filter(function (s) { if (s.typ !== 'forl') return true; nf++; return nf <= krav; });
  hint = 'Gårdagens ordning, flyttad till närmaste lediga rutor. Se över den: kartan är ny.'; ljud('klick'); lagerRendera();
}

// ═════════ Ritning: lägret ═════════
function malaLager(K) {
  var W = K.W, H = K.H, cv = document.createElement('canvas'), c, r = M.rng(K.key * 131 + 7), x, y, i, k;
  cv.width = Math.round(W * cs * DPR); cv.height = Math.round(H * cs * DPR); c = cv.getContext('2d'); c.scale(DPR, DPR); c.lineCap = 'round'; c.lineJoin = 'round';
  var F = { '.': [141, 152, 88], l: [176, 164, 106], m: [72, 102, 56], e: [94, 120, 92], s: [156, 168, 102], '~': [150, 156, 96] };
  function T(a, b) { return (a < 0 || b < 0 || a >= W || b >= H) ? null : K.t[b * W + a]; }
  function m(a) { return (a + 0.5) * cs; }
  function rgba(f, kk, al) { return 'rgba(' + (f[0] + kk | 0) + ',' + (f[1] + kk | 0) + ',' + (f[2] + kk | 0) + ',' + al + ')'; }
  function linje(x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function cirkel(a, b, rr) { c.beginPath(); c.arc(a, b, rr, 0, 7); c.fill(); }
  c.fillStyle = rgba(F['.'], 0, 1); c.fillRect(0, 0, W * cs, H * cs);
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    var f = F[T(x, y)], kk = (r() - 0.5) * 12, g = c.createRadialGradient(m(x), m(y), cs * 0.15, m(x), m(y), cs * 0.95);
    g.addColorStop(0, rgba(f, kk, 0.95)); g.addColorStop(0.65, rgba(f, kk, 0.6)); g.addColorStop(1, rgba(f, kk, 0)); c.fillStyle = g; cirkel(m(x), m(y), cs * 0.95);
  }
  for (i = 0; i < W * H * 40; i++) { c.fillStyle = r() < 0.5 ? 'rgba(226,214,150,0.13)' : 'rgba(36,56,26,0.13)'; c.fillRect(r() * W * cs, r() * H * cs, 1.4, 1.4); }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    var t = T(x, y), cx = m(x), cy = m(y);
    if (t === 'l') {
      g = c.createRadialGradient(cx - cs * 0.22, cy - cs * 0.25, 1, cx, cy, cs * 0.75); g.addColorStop(0, 'rgba(255,244,184,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; cirkel(cx, cy, cs * 0.8);
      g = c.createRadialGradient(cx + cs * 0.28, cy + cs * 0.3, 1, cx + cs * 0.2, cy + cs * 0.2, cs * 0.6); g.addColorStop(0, 'rgba(56,46,20,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; cirkel(cx + cs * 0.1, cy + cs * 0.1, cs * 0.8);
      c.strokeStyle = 'rgba(96,78,34,0.55)'; c.lineWidth = 1; for (k = 0; k < 3; k++) { c.beginPath(); c.ellipse(cx, cy, cs * (0.22 + k * 0.17), cs * (0.16 + k * 0.13), -0.4, 0.3, 3.7); c.stroke(); }
    }
    if (t === 'e') {
      for (k = 0; k < 3; k++) { var px = cx + (r() - 0.5) * cs * 0.7, py = cy + (r() - 0.5) * cs * 0.6, rx = cs * (0.13 + r() * 0.16); c.fillStyle = 'rgba(36,58,50,0.5)'; c.beginPath(); c.ellipse(px, py, rx + 1.2, rx * 0.5 + 1, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(76,112,110,0.85)'; c.beginPath(); c.ellipse(px, py, rx, rx * 0.5, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(180,206,196,0.3)'; c.beginPath(); c.ellipse(px - rx * 0.25, py - rx * 0.12, rx * 0.4, rx * 0.12, 0, 0, 7); c.fill(); }
      c.lineWidth = 0.9; for (k = 0; k < 16; k++) { px = cx + (r() - 0.5) * cs * 0.9; py = cy + (r() - 0.5) * cs * 0.9; c.strokeStyle = r() < 0.5 ? 'rgba(170,178,98,0.85)' : 'rgba(52,80,44,0.85)'; linje(px, py, px + (r() - 0.5) * 2, py - 3 - r() * 4); }
    }
    if (t === 's') { c.fillStyle = 'rgba(190,200,140,0.22)'; c.fillRect(x * cs, y * cs, cs, cs); c.lineWidth = 0.8; for (k = 0; k < 7; k++) { px = cx + (r() - 0.5) * cs * 0.9; py = cy + (r() - 0.5) * cs * 0.9; c.strokeStyle = 'rgba(90,110,60,0.6)'; linje(px, py, px + 0.6, py - 3); } }
  }
  function vatten(farg, w, rr) {
    c.strokeStyle = farg; c.fillStyle = farg; c.lineWidth = w * cs;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      if (T(x, y) !== '~') continue;
      cirkel(m(x), m(y), rr * cs);
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if ((dx || dy) && T(x + dx, y + dy) === '~') linje(m(x), m(y), m(x + dx), m(y + dy));
      if (x === W - 1) linje(m(x), m(y), m(x) + cs * 2, m(y)); if (x === 0) linje(m(x), m(y), m(x) - cs * 2, m(y));
      if (y === 0) linje(m(x), m(y), m(x), m(y) - cs * 2); if (y === H - 1) linje(m(x), m(y), m(x), m(y) + cs * 2);
    }
  }
  vatten('rgba(80,68,36,0.5)', 1.22, 0.66); vatten('#c4b485', 1.1, 0.6); vatten('#5c8e98', 0.9, 0.48); vatten('rgba(66,114,136,0.75)', 0.5, 0.28);
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    if (T(x, y) !== '~') continue;
    c.lineWidth = 0.9; for (k = 0; k < 2; k++) { var ox = m(x) + (r() - 0.5) * cs * 0.6, oy = m(y) + (r() - 0.5) * cs * 0.6, l = cs * 0.12; c.strokeStyle = 'rgba(226,240,240,0.25)'; c.beginPath(); c.moveTo(ox - l, oy); c.quadraticCurveTo(ox, oy - 1.5, ox + l, oy); c.stroke(); }
    if ((x + y) % 2 === 0) { var fx = K.flode[0], fy = K.flode[1], ax = m(x), ay = m(y), a = cs * 0.13; c.strokeStyle = 'rgba(230,244,246,0.55)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(ax - fx * a - fy * a, ay - fy * a - fx * a); c.lineTo(ax + fx * a, ay + fy * a); c.lineTo(ax - fx * a + fy * a, ay - fy * a + fx * a); c.stroke(); }
  }
  var trad = [];
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (T(x, y) === 'm') for (k = 0; k < 9; k++) trad.push([m(x) + (r() - 0.5) * cs * 0.95, m(y) + (r() - 0.5) * cs * 0.95, cs * (0.11 + r() * 0.08), r()]);
  trad.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (p) {
    c.fillStyle = 'rgba(16,30,12,0.4)'; c.beginPath(); c.ellipse(p[0] + p[2] * 0.4, p[1] + p[2] * 0.5, p[2], p[2] * 0.8, 0, 0, 7); c.fill();
    var gg = c.createRadialGradient(p[0] - p[2] * 0.35, p[1] - p[2] * 0.4, 1, p[0], p[1], p[2]); gg.addColorStop(0, p[3] > 0.8 ? '#a3b25a' : '#7fa856'); gg.addColorStop(0.6, '#4b7a3a'); gg.addColorStop(1, '#27481f'); c.fillStyle = gg; cirkel(p[0], p[1], p[2]);
  });
  c.strokeStyle = 'rgba(30,26,10,0.18)'; c.lineWidth = 1;
  for (x = 1; x < W; x++) linje(x * cs, 0, x * cs, H * cs); for (y = 1; y < H; y++) linje(0, y * cs, W * cs, y * cs);
  return cv;
}
function ikon(c, typ, x, y, s) {
  var u = s / 40;
  c.save(); c.translate(x, y); c.scale(u, u); c.lineCap = 'round'; c.lineJoin = 'round';
  c.shadowColor = 'rgba(10,6,0,0.6)'; c.shadowBlur = 3; c.shadowOffsetY = 1;
  function talt(tx, ty, w, h, f1, f2) { c.fillStyle = f1; c.beginPath(); c.moveTo(tx - w, ty); c.lineTo(tx, ty - h); c.lineTo(tx + 1, ty); c.fill(); c.fillStyle = f2; c.beginPath(); c.moveTo(tx + 1, ty); c.lineTo(tx, ty - h); c.lineTo(tx + w + 1, ty - 1); c.fill(); }
  if (typ === 'forl') {
    talt(-9, 2, 8, 13, '#f2ead2', '#c7ba94'); talt(9, 2, 8, 13, '#f2ead2', '#c7ba94'); talt(0, 12, 9, 14, '#f7f0da', '#cdbf98');
    c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, -2); c.lineTo(0, -18); c.stroke();
    c.fillStyle = '#d52b1e'; c.fillRect(0.5, -18, 10, 2.4); c.fillStyle = '#fff'; c.fillRect(0.5, -15.6, 10, 2.2); c.fillStyle = '#0038a8'; c.fillRect(0.5, -13.4, 10, 2.4);
  } else if (typ === 'laz') {
    c.fillStyle = '#efe8d6'; c.beginPath(); c.moveTo(-16, 10); c.lineTo(-12, -4); c.lineTo(12, -4); c.lineTo(16, 10); c.closePath(); c.fill();
    c.fillStyle = '#c9bd9a'; c.fillRect(-16, 4, 32, 6); c.fillStyle = 'rgba(60,40,20,0.7)'; c.fillRect(-3, 2, 6, 8);
    c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(12, -4); c.lineTo(12, -18); c.stroke();
    c.fillStyle = '#f4d23c'; c.fillRect(12.5, -18, 9, 6);
  } else if (typ === 'kok') {
    c.fillStyle = '#e8842c'; c.beginPath(); c.moveTo(-9, 12); c.quadraticCurveTo(-4, 2, 0, 9); c.quadraticCurveTo(4, 0, 9, 12); c.fill(); c.fillStyle = '#ffd772'; c.beginPath(); c.moveTo(-4, 12); c.quadraticCurveTo(0, 5, 4, 12); c.fill();
    c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-12, 12); c.lineTo(-7, -6); c.moveTo(12, 12); c.lineTo(7, -6); c.moveTo(-9, -5); c.lineTo(9, -5); c.stroke();
    c.fillStyle = '#2a2622'; c.beginPath(); c.moveTo(-8, -1); c.lineTo(8, -1); c.quadraticCurveTo(8, 9, 0, 9); c.quadraticCurveTo(-8, 9, -8, -1); c.fill();
    c.shadowBlur = 0; c.fillStyle = 'rgba(230,226,216,0.6)'; c.beginPath(); c.arc(-2, -11, 3.5, 0, 7); c.arc(3, -16, 4.5, 0, 7); c.fill();
  } else if (typ === 'lat') {
    c.fillStyle = '#5a4126'; c.beginPath(); c.ellipse(0, 4, 15, 6, 0, 0, 7); c.fill(); c.fillStyle = '#2e2014'; c.beginPath(); c.ellipse(0, 4, 11, 3.5, 0, 0, 7); c.fill();
    c.strokeStyle = '#a3804c'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-13, 1); c.lineTo(13, 1); c.moveTo(-13, 7); c.lineTo(13, 7); c.stroke();
    c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-13, 3); c.lineTo(-13, -10); c.moveTo(13, 3); c.lineTo(13, -10); c.moveTo(-13, -8); c.lineTo(13, -8); c.stroke();
    c.fillStyle = 'rgba(200,190,150,0.8)'; c.fillRect(-12, -8, 24, 4);
  } else if (typ === 'vat') {
    c.fillStyle = '#7a5a34'; c.fillRect(-12, -6, 10, 15); c.fillRect(3, -3, 9, 12); c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.2; c.strokeRect(-12, -6, 10, 15); c.strokeRect(3, -3, 9, 12);
    c.strokeStyle = '#2c2c2c'; c.beginPath(); c.moveTo(-12, -2); c.lineTo(-2, -2); c.moveTo(-12, 5); c.lineTo(-2, 5); c.stroke();
    c.fillStyle = '#6fb3d6'; c.beginPath(); c.ellipse(-7, -6, 5, 1.6, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(7.5, -3, 4.5, 1.4, 0, 0, 7); c.fill();
    c.shadowBlur = 0; c.fillStyle = '#9fd4ee'; c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(5, -9, 0, -7); c.quadraticCurveTo(-5, -9, 0, -16); c.fill();
  } else if (typ === 'fal') {
    c.strokeStyle = '#6b4c2a'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(0, 3, 17, 11, 0, 0, 7); c.stroke(); c.lineWidth = 1; c.beginPath(); c.ellipse(0, 1, 17, 11, 0, 0, 7); c.stroke();
    [[-7, 1, '#6b4423'], [5, -2, '#2e2218'], [3, 7, '#a8693a'], [-4, 7, '#e8e0cc']].forEach(function (p) { c.fillStyle = p[2]; c.beginPath(); c.ellipse(p[0], p[1], 4.2, 2.4, 0, 0, 7); c.fill(); c.beginPath(); c.arc(p[0] + 4, p[1] - 1.2, 1.6, 0, 7); c.fill(); });
  } else if (typ === 'tork') {
    c.strokeStyle = '#7a5634'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-14, 12); c.lineTo(-10, -12); c.moveTo(14, 12); c.lineTo(10, -12); c.stroke();
    c.strokeStyle = '#a7a24e'; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -11); c.lineTo(14, -11); c.stroke();
    [[-8, '#b8322c'], [0, '#e9e2cf'], [8, '#b8322c']].forEach(function (p) { c.fillStyle = p[1]; c.fillRect(p[0] - 3.5, -10, 7, 12); });
  } else if (typ === 'vakt') {
    c.fillStyle = '#efe8d6'; c.fillRect(-3, 0, 2.6, 11); c.fillRect(0.6, 0, 2.6, 11);
    c.fillStyle = '#c2302c'; c.fillRect(-4, -11, 8, 12); c.fillStyle = '#b98b62'; c.beginPath(); c.arc(0, -14, 3.2, 0, 7); c.fill();
    c.fillStyle = '#1d1a17'; c.fillRect(-3.3, -20, 6.6, 5);
    c.strokeStyle = '#33241a'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(5, 8); c.lineTo(7, -22); c.stroke(); c.strokeStyle = '#ddd'; c.lineWidth = 1; c.beginPath(); c.moveTo(7, -22); c.lineTo(7.4, -27); c.stroke();
    c.shadowBlur = 0; c.fillStyle = '#e8842c'; c.beginPath(); c.arc(-11, 9, 3, 0, 7); c.fill(); c.fillStyle = '#ffd772'; c.beginPath(); c.arc(-11, 9, 1.4, 0, 7); c.fill();
  }
  c.restore();
}
function ritaLager() {
  var K = M.karta(S), d = $('l-duk'), c = d.getContext('2d'), W = K.W, H = K.H;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, d.width, d.height); c.drawImage(bild, 0, 0); c.setTransform(DPR, 0, 0, DPR, 0, 0);
  // fiendesidan
  var g = c.createLinearGradient(0, 0, cs * 1.4, 0); g.addColorStop(0, 'rgba(190,40,30,0.32)'); g.addColorStop(1, 'rgba(190,40,30,0)'); c.fillStyle = g; c.fillRect(0, 0, cs * 1.4, H * cs);
  c.save(); c.translate(cs * 0.22, H * cs / 2); c.rotate(-Math.PI / 2); c.font = 'italic 600 ' + Math.max(9, cs * 0.26) + 'px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(255,226,210,0.9)'; c.fillText('ryttarna kommer härifrån', 0, 0); c.restore();
  // vakternas synfält
  lagerL.forEach(function (s) {
    if (s.typ !== 'vakt') return; var n = K.t[s.y * W + s.x] === 'l' ? 4 : 2;
    c.strokeStyle = 'rgba(255,240,180,0.55)'; c.setLineDash([4, 4]); c.lineWidth = 1.2; c.strokeRect((s.x - n) * cs + 1, (s.y - n) * cs + 1, (2 * n + 1) * cs - 2, (2 * n + 1) * cs - 2); c.setLineDash([]);
  });
  lagerL.forEach(function (s) {
    c.fillStyle = 'rgba(255,248,220,0.16)'; c.fillRect(s.x * cs + 2, s.y * cs + 2, cs - 4, cs - 4);
    ikon(c, s.typ, (s.x + 0.5) * cs, (s.y + 0.52) * cs, cs * 0.92);
  });
  // vindros
  var vx = W * cs - cs * 0.62, vy = cs * 0.62, rr = cs * 0.42;
  if (K.t[0 * W + W - 1] === '~' || K.t[W - 1] === '~') vx = cs * 1.9;
  c.fillStyle = 'rgba(24,18,8,0.7)'; c.beginPath(); c.arc(vx, vy, rr + 4, 0, 7); c.fill();
  c.strokeStyle = '#ffe7a8'; c.lineWidth = 2; var ux = K.vind[0], uy = K.vind[1], l = Math.hypot(ux, uy); ux /= l; uy /= l;
  c.beginPath(); c.moveTo(vx - ux * rr, vy - uy * rr); c.lineTo(vx + ux * rr, vy + uy * rr); c.stroke();
  c.beginPath(); c.moveTo(vx + ux * rr, vy + uy * rr); c.lineTo(vx + ux * rr * 0.35 - uy * rr * 0.4, vy + uy * rr * 0.35 + ux * rr * 0.4); c.lineTo(vx + ux * rr * 0.35 + uy * rr * 0.4, vy + uy * rr * 0.35 - ux * rr * 0.4); c.closePath(); c.fillStyle = '#ffe7a8'; c.fill();
  c.fillStyle = '#ffe7a8'; c.font = 'bold ' + Math.max(8, cs * 0.2) + 'px Arial'; c.textAlign = 'center'; c.fillText('vind', vx, vy + rr + 12);
}

// ═════════ Ritning: kartan över vägen ═════════
var RP = { 'Posadas': [34, 15], 'Arroyo Chimiray': [45, 25], 'Santo Tomé': [57, 31], 'Río Aguapey': [61, 43], 'Río Miriñay': [64, 61], 'Paso de los Libres': [65, 66], 'Monte Caseros': [67, 83], 'Arroyo Mocoretá': [65, 90], 'Concordia': [64, 112], 'Colón': [61, 135] };
var URUGUAY = [[100, 4], [88, 16], [76, 25], [69, 37], [70, 52], [71, 64], [73, 78], [72, 92], [70, 108], [68, 124], [66.5, 138], [67, 156]];
var PARANA = [[-4, 26], [10, 21], [22, 16], [33, 12], [46, 10], [58, 7], [72, 4], [86, -2]];
var PARANA_V = [[-4, 26], [3, 46], [6, 80], [9, 112], [5, 156]];
var BIFLODER = [[[33, 29], [44, 26], [56, 26], [70, 28]], [[42, 37], [52, 41], [62, 44], [69, 45]], [[28, 64], [44, 63], [58, 62], [71, 63]], [[40, 97], [52, 93], [60, 90], [72, 89]], [[34, 76], [24, 92], [14, 108], [7, 116]], [[46, 102], [40, 122], [33, 156]]];
function ruttPunkt(km) {
  var r = S.sc.rutt, i;
  for (i = 1; i < r.length; i++) if (km <= r[i].km) { var a = RP[r[i - 1].namn], b = RP[r[i].namn], k = (km - r[i - 1].km) / Math.max(1, r[i].km - r[i - 1].km); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  return RP[r[r.length - 1].namn];
}
function ritaRutt() {
  var box = $('m-kartbox'), d = $('m-rutt'); if (!S || !box || !box.clientWidth) return;
  var w = box.clientWidth, h = box.clientHeight, sk = Math.min(w / 100, h / 152), ox = (w - 100 * sk) / 2, oy = (h - 152 * sk) / 2;
  var nyck = w + 'x' + h + ':' + DPR;
  if (nyck !== ruttNyckel) {
    d.width = Math.round(w * DPR); d.height = Math.round(h * DPR); d.style.width = w + 'px'; d.style.height = h + 'px';
    ruttBild = malaRutt(w, h, sk, ox, oy); ruttNyckel = nyck;
  }
  var c = d.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, d.width, d.height); c.drawImage(ruttBild, 0, 0);
  c.setTransform(DPR * sk, 0, 0, DPR * sk, DPR * ox, DPR * oy); c.lineCap = 'round'; c.lineJoin = 'round';
  // tillryggalagd väg
  var r = S.sc.rutt, p0 = RP[r[0].namn]; c.strokeStyle = '#9a1f16'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(p0[0], p0[1]);
  for (var i = 1; i < r.length && r[i].km <= kolKm; i++) c.lineTo(RP[r[i].namn][0], RP[r[i].namn][1]);
  var p = ruttPunkt(kolKm); c.lineTo(p[0], p[1]); c.stroke();
  // kolonnen
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.beginPath(); c.ellipse(p[0] + 0.5, p[1] + 1.2, 3.2, 1.3, 0, 0, 7); c.fill();
  c.fillStyle = '#c2302c'; c.strokeStyle = '#2a1408'; c.lineWidth = 0.4; c.beginPath(); c.arc(p[0], p[1], 2, 0, 7); c.fill(); c.stroke();
  c.strokeStyle = '#2a1408'; c.lineWidth = 0.4; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0], p[1] - 7); c.stroke();
  c.fillStyle = '#d52b1e'; c.fillRect(p[0], p[1] - 7, 4.5, 1); c.fillStyle = '#fff'; c.fillRect(p[0], p[1] - 6, 4.5, 1); c.fillStyle = '#0038a8'; c.fillRect(p[0], p[1] - 5, 4.5, 1);
  // Paysandú brinner
  var t = performance.now() / 1000, kvar = S.frist - S.dag + 1;
  for (i = 0; i < 4; i++) { var k = ((t * 0.25 + i / 4) % 1); c.fillStyle = 'rgba(70,64,58,' + (0.45 * (1 - k)) + ')'; c.beginPath(); c.arc(73 + k * 3 + i * 0.4, 131 - k * 9, 1.2 + k * 2.4, 0, 7); c.fill(); }
  if (kvar <= 0) { c.fillStyle = 'rgba(30,20,10,0.6)'; c.fillRect(70, 129, 8, 0.01); }
  if (S && document.getElementById('s-marsch').style.display !== 'none' && !TEST) { clearTimeout(ritaRutt._t); ritaRutt._t = setTimeout(function () { requestAnimationFrame(ritaRutt); }, 90); }
}
function malaRutt(w, h, sk, ox, oy) {
  var cv = document.createElement('canvas'); cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
  var c = cv.getContext('2d'), r = M.rng(99), i;
  c.fillStyle = '#2a2012'; c.fillRect(0, 0, cv.width, cv.height);
  c.setTransform(DPR * sk, 0, 0, DPR * sk, DPR * ox, DPR * oy); c.lineCap = 'round'; c.lineJoin = 'round';
  var g = c.createRadialGradient(50, 76, 10, 50, 76, 100); g.addColorStop(0, '#e9dcb4'); g.addColorStop(1, '#c9b483'); c.fillStyle = g; c.fillRect(0, 0, 100, 152);
  for (i = 0; i < 2600; i++) { c.fillStyle = r() < 0.5 ? 'rgba(120,90,40,0.08)' : 'rgba(255,250,230,0.12)'; c.fillRect(r() * 100, r() * 152, 0.5, 0.5); }
  // länder
  c.fillStyle = 'rgba(176,196,130,0.35)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(100, 0); c.lineTo(86, -2); PARANA.slice().reverse().forEach(function (p) { c.lineTo(p[0], p[1]); }); c.closePath(); c.fill();
  c.fillStyle = 'rgba(214,186,140,0.3)'; c.beginPath(); c.moveTo(100, 4); URUGUAY.forEach(function (p) { c.lineTo(p[0], p[1]); }); c.lineTo(100, 156); c.closePath(); c.fill();
  // Iberá
  c.save(); c.translate(33, 58); c.rotate(-0.25);
  c.fillStyle = 'rgba(96,128,104,0.45)'; c.beginPath(); c.ellipse(0, 0, 12, 21, 0, 0, 7); c.fill();
  for (i = 0; i < 120; i++) { var a = r() * 6.28, dd = Math.sqrt(r()); c.fillStyle = r() < 0.5 ? 'rgba(70,110,120,0.5)' : 'rgba(60,90,50,0.5)'; c.beginPath(); c.ellipse(Math.cos(a) * dd * 11, Math.sin(a) * dd * 19, 1.2, 0.5, 0, 0, 7); c.fill(); }
  c.restore();
  function flod(pts, bredd) { c.strokeStyle = 'rgba(60,90,110,0.35)'; c.lineWidth = bredd + 0.8; spline(pts); c.strokeStyle = '#6d98ab'; c.lineWidth = bredd; spline(pts); }
  function spline(pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var j = 1; j < pts.length - 1; j++) { var mx = (pts[j][0] + pts[j + 1][0]) / 2, my = (pts[j][1] + pts[j + 1][1]) / 2; c.quadraticCurveTo(pts[j][0], pts[j][1], mx, my); } var l = pts[pts.length - 1]; c.lineTo(l[0], l[1]); c.stroke(); }
  BIFLODER.forEach(function (b) { flod(b, 0.7); });
  flod(PARANA, 3); flod(PARANA_V, 3); flod(URUGUAY, 2.4);
  // väg
  var rt = S.sc.rutt; c.setLineDash([1.6, 1.4]); c.strokeStyle = 'rgba(90,50,20,0.75)'; c.lineWidth = 0.7; c.beginPath();
  rt.forEach(function (w2, j) { var p = RP[w2.namn]; if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); c.setLineDash([]);
  // texter
  function text(t2, x, y, stor, farg, kursiv) { c.font = (kursiv ? 'italic ' : '') + (stor ? '700 ' : '600 ') + (stor || 3) + 'px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = farg || '#3a2a14'; c.fillText(t2, x, y); }
  text('PARAGUAY', 40, 5, 4, 'rgba(60,40,10,0.65)'); text('CORRIENTES', 22, 34, 3.6, 'rgba(60,40,10,0.55)'); text('Esteros del Iberá', 33, 58, 2.6, 'rgba(30,60,50,0.8)', true);
  text('ENTRE RÍOS', 30, 120, 3.6, 'rgba(60,40,10,0.55)'); text('RIO GRANDE', 88, 50, 3, 'rgba(80,50,20,0.55)'); text('DO SUL', 88, 54, 3, 'rgba(80,50,20,0.55)'); text('URUGUAY', 86, 120, 3.6, 'rgba(80,50,20,0.55)');
  c.save(); c.translate(76, 62); c.rotate(1.4); text('río Uruguay', 0, 0, 2.6, '#2e5466', true); c.restore();
  c.save(); c.translate(52, 9.4); c.rotate(-0.2); text('río Paraná', 0, 0, 2.6, '#2e5466', true); c.restore();
  rt.forEach(function (w2) { var p = RP[w2.namn]; c.fillStyle = w2.flod ? '#2e5466' : '#3a2a14'; c.beginPath(); c.arc(p[0], p[1], w2.flod ? 0.7 : 1, 0, 7); c.fill(); text(w2.namn + (w2.flod ? '' : '') , p[0] - (w2.flod ? 0 : 1.5), p[1] + (w2.flod ? -1.4 : 3.6), w2.flod ? 2.2 : 2.7, w2.flod ? '#2e5466' : '#3a2a14', w2.flod); });
  text('Encarnación', 37, 7.6, 2.4); c.fillStyle = '#3a2a14'; c.beginPath(); c.arc(37, 9, 0.8, 0, 7); c.fill();
  c.fillStyle = '#7a1a12'; c.beginPath(); c.arc(73, 134, 1.4, 0, 7); c.fill(); text('Paysandú', 78, 138.5, 3, '#7a1a12');
  text('belägrad', 79, 141.6, 2.2, '#7a1a12', true);
  c.strokeStyle = 'rgba(60,40,10,0.5)'; c.lineWidth = 0.4; c.strokeRect(0.5, 0.5, 99, 151);
  return cv;
}

// ═════════ Händelsehantering ═════════
MU.init = function () {
  $('m-panel').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || !S) return;
    if (b.dataset.takt) { order.takt = b.dataset.takt; ljud('klick'); panel(); }
    else if (b.dataset.val) { order[b.dataset.val] = !order[b.dataset.val]; ljud('klick'); panel(); }
    else if (b.id === 'm-ga') marschera();
    else if (b.dataset.kvall) { ljud('klick'); if (b.dataset.kvall === 'lager') oppnaLager(); else if (b.dataset.kvall === 'jakt') jakta(); else natten(b.dataset.kvall); }
  });
  $('mh-ruta').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.h != null) { var r = gor({ t: 'v', i: +b.dataset.h }); dagRad = r; stang(); ljud('klick'); rendera(); }
    else if (b.id === 'mh-nydag') { stang(); FT.UI.visa('s-marsch'); storlek(); rendera(); ljud('trumma'); if (S.fas === 'handelse') visaHandelse(); }
    else if (b.id === 'mh-igen') { stang(); MU.starta(S.id); }
    else if (b.id === 'mh-kampanj') { stang(); S = null; FT.UI.tillKampanj(); }
  });
  $('l-palett').addEventListener('click', function (e) { var b = e.target.closest('[data-typ]'); if (b) { valt = b.dataset.typ; hint = ''; ljud('klick'); if (valt === 'tork' && !S.torkQ) { verkstad(); return; } palett(); } });
  $('l-verkstad').onclick = verkstad;
  $('l-duk').addEventListener('pointerup', lagerTryck);
  $('l-klar').onclick = function () { if (antal('forl') < M.blockKrav(S)) return; ljud('klick'); natten('lager', lagerL.map(function (s) { return { typ: s.typ, x: s.x, y: s.y }; })); };
  $('l-tillbaka').onclick = function () { FT.UI.visa('s-marsch'); storlek(); rendera(); };
  $('l-rensa').onclick = function () { lagerL = []; hint = ''; lagerRendera(); };
  $('l-igar').onclick = igar;
  $('m-meny-b').onclick = function () { ruta('<h2>Marschen</h2><p class="mh-text">Marschen sparas efter varje beslut. Du kan lämna och fortsätta senare från fälttåget.</p><button class="knapp gron" id="mh-stang">Fortsätt</button><button class="knapp" id="mh-hjalp">Hur det fungerar</button><button class="knapp" id="mh-kampanj">Till fälttåget</button>'); };
  $('s-mhand').addEventListener('click', function (e) {
    if (e.target.id === 'mh-stang') stang();
    if (e.target.id === 'mh-hjalp') ruta(HJALP + '<button class="knapp gron" id="mh-stang">Stäng</button>');
  });
  window.addEventListener('resize', function () { if (!S) return; if ($('s-lager').style.display !== 'none') { lagerStorlek(); lagerRendera(); } else storlek(); });
};
MU._k = function () { var K = M.karta(S); return { W: K.W, H: K.H, t: K.t, flode: K.flode, cs: cs, krav: M.blockKrav(S) }; };
MU._S = function () { return S; };
MU._slut = function () { slut(); };
var HJALP = '<h2>Så fungerar marschen</h2><ul>' +
  '<li>Varje morgon väljer du takt. Forcerad marsch ger flest kilometer men tröttar ut kolonnen, och utmattade soldater faller ifrån och blir lättare sjuka.</li>' +
  '<li>Sjuka på kärrorna gör kolonnen långsammare och dör lättare under marsch. Du kan lämna dem i ett lasarett, men då är de borta för fälttåget.</li>' +
  '<li>Varje kväll: läger, bivack eller nattmarsch. Ett läger ger bäst vila om det är väl lagt. Bivack går fort men sprider sjukdom. Nattmarsch ger kilometer men ingen vila.</li>' +
  '<li>I lägret placerar du förläggningar, lasarett, kök, latriner, vattenplats, boskapsfålla och vakter. Pilarna i vattnet visar åt vilket håll det rinner, och vindrosen varifrån det blåser.</li>' +
  '<li>Tänk på feber från mygg, mässling som smittar där folk trängs, och dysenteri från smutsigt vatten. Fältskärens magkänsla visar ungefär hur det ser ut. Varför får du veta nästa morgon.</li>' +
  '<li>Blöta kläder efter träsk, regn och vadställen ger feber. Rita en torkställning i Verkstaden och placera den i lägret, helst nära ett kök.</li>' +
  '<li>Forskning under Teknologi & Industri (grenen Fältmedicin och försörjning) följer med kolonnen: kokat vatten, karantän, charqui, apelsiner och mer.</li>' +
  '<li>Boskapen är maten: ungefär ett djur per 160 man och dag. Furagering ger mer, men gör trakten fientlig.</li>' +
  '<li>Det som räknas vid målet är stridsvärdet: friska man, hur utvilade de är och hur gott mod de har.</li></ul>';
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', MU.init); else MU.init();
})();
