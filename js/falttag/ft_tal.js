/* Fälttåget – spelar upp tal från ljud/tal/. Vilka repliker som har en ljudfil står i
   ljud/tal/manifest.json, som tts/gor_tal.py skriver. Saknas manifestet händer ingenting,
   så spelet fungerar likadant innan rösterna är gjorda.
   Knappar: FT.Tal.knapp(id) ger en dold "Läs upp"-knapp, FT.Tal.visaKnappar(rot) visar de
   knappar vars ljud finns. */
(function () {
'use strict';
var FT = window.FT = window.FT || {}, T = FT.Tal = {};
var q = location.search, TEST = /[?&]test=1/.test(q) && !/[?&]tal=1/.test(q);
var MAPP = 'ljud/tal/', sist = {}, aktiv = null, aktivId = null, foljdNu = null, lyss = [];
var manifest = null;
var laddat = TEST ? Promise.resolve({}) : fetch(MAPP + 'manifest.json', { cache: 'no-cache' })
  .then(function (r) { return r.ok ? r.json() : {}; })
  .catch(function () { return {}; })
  .then(function (m) { manifest = (m && m.rader) || {}; return manifest; });
function ljudPa() { try { return localStorage.getItem('falttag_resa_ljud') !== 'av'; } catch (e) { return true; } }
function fil(id) { var r = manifest && manifest[id]; return r ? MAPP + (r.fil || (id + '.mp3')) : null; }
function meddela() { lyss.forEach(function (f) { try { f(aktivId); } catch (e) {} }); }
T.klar = laddat;
T.finns = function (id) { return laddat.then(function () { return !!fil(id); }); };
T.finnsNu = function (id) { return !!fil(id); };
T.spelar = function () { return aktivId; };
T.lyssna = function (f) { lyss.push(f); };
T.tyst = function () {
  if (foljdNu) { foljdNu.stopp = true; foljdNu = null; }
  if (aktiv) { try { aktiv.pause(); } catch (e) {} aktiv = null; }
  if (aktivId) { aktivId = null; meddela(); }
};
// Spela en replik. opt.vanta = minsta antal sekunder innan samma replik får spelas igen,
// opt.avbryt = tysta det som spelas nu, opt.inteOver = hoppa över om något redan spelas.
T.spela = function (id, opt) {
  opt = opt || {};
  return laddat.then(function () {
    var src = fil(id);
    if (!src || !ljudPa()) return false;
    var nu = Date.now() / 1000;
    if (opt.vanta && sist[id] && nu - sist[id] < opt.vanta) return false;
    if (aktiv && opt.inteOver) return false;
    sist[id] = nu;
    if (aktiv) { try { aktiv.pause(); } catch (e) {} }
    return new Promise(function (ok) {
      var a = new Audio(src), klar = false;
      function slut(v) { if (klar) return; klar = true; if (aktiv === a) { aktiv = null; aktivId = null; meddela(); } ok(v); }
      a.volume = opt.volym != null ? opt.volym : 1;
      aktiv = a; aktivId = id; meddela();
      a.onended = function () { slut(true); }; a.onerror = function () { slut(false); }; a.onpause = function () { if (!a.ended) slut(false); };
      a.play().catch(function () { slut(false); });
    });
  });
};
// Spela flera repliker i följd. vid(i, id) anropas när replik i börjar.
T.foljd = function (ids, vid) {
  T.tyst();
  var f = { stopp: false }; foljdNu = f;
  var i = 0;
  function nasta() {
    if (f.stopp || i >= ids.length) { if (foljdNu === f) foljdNu = null; return Promise.resolve(!f.stopp); }
    if (vid) vid(i, ids[i]);
    return T.spela(ids[i]).then(function (ok) { if (!ok) f.stopp = true; i++; return new Promise(function (r) { setTimeout(r, 380); }); }).then(nasta);
  }
  f.klar = nasta();
  return f;
};
T.knapp = function (id, text) { return '<button class="tal-knapp" data-tal="' + id + '" style="display:none">🔊 ' + (text || 'Läs upp') + '</button>'; };
T.visaKnappar = function (rot) {
  laddat.then(function () {
    (rot || document).querySelectorAll('[data-tal]').forEach(function (b) { b.style.display = fil(b.getAttribute('data-tal')) ? '' : 'none'; });
  });
};
document.addEventListener('click', function (ev) {
  var b = ev.target.closest && ev.target.closest('[data-tal]'); if (!b) return;
  ev.stopPropagation();
  var id = b.getAttribute('data-tal');
  if (aktivId === id) T.tyst(); else T.spela(id, { avbryt: true });
}, true);
T.lyssna(function (id) {
  document.querySelectorAll('[data-tal]').forEach(function (b) { var pa = b.getAttribute('data-tal') === id; b.classList.toggle('pa', pa); b.textContent = pa ? '⏹ Tyst' : '🔊 Läs upp'; });
});
})();
