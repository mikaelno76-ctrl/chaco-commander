/* Fälttåget – Riachuelo, del 3: Sjöslaget på skärmen. Floden vid Riachuelo ovanifrån, Tacuarí som spelaren
   styr med roder, telegraf och bredsidor, resten av flottan via doktriner, kaptenstyper eller AI-amiralen.
   Reglerna ligger i ft_sjoslag.js och AI-amiralen i ft_sjoslag_ai.js. */
(function () {
'use strict';
var FT = window.FT, S = FT.Sjo, SU = FT.SjoUI = {};
function $(id) { return document.getElementById(id); }
function klamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
var TEST = /[?&]test=1/.test(location.search);
var B = null, duk, c, DPR = 1, cw = 0, ch = 0, cam = { x: 0, y: 0, z: 0.5 }, fit = 0.2, folj = true, manuell = -100;
var tid = 0, sistT = 0, loop = 0, paus = false, snabb = false, terr = null, spar = {}, rok = [], fx = [], strom = [], skak = 0, toastT = 0, prat = [];
var aiText = '', aiTimer = 0, aiFlyg = false, aiPaus = 0, aiForra = '', aiLogg = [], aiSamtycke = false, rostObj = null, panelTick = 0;
var ljudPa = (function () { try { return localStorage.getItem('falttag_resa_ljud') !== 'av'; } catch (e) { return true; } })();
var VIND = { x: 0.9, y: 0.35 };
var ZON = { eld: 'kanonerna', fart: 'skovelhjulet', man: 'rodret' };

// ═════════ Ljud ═════════
var A = null;
function ljudStart() {
  if (A || !ljudPa || TEST) return;
  var ac; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  var m = ac.createGain(); m.gain.value = 0.85; m.connect(ac.destination);
  var len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  A = { ac: ac, m: m, brus: buf };
  var s = ac.createBufferSource(); s.buffer = buf; s.loop = true; var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380; var g = ac.createGain(); g.gain.value = 0.045; s.connect(f); f.connect(g); g.connect(m); s.start();
}
function ut(node, pan) { var p = A.ac.createStereoPanner ? A.ac.createStereoPanner() : null; if (p) { p.pan.value = klamp(pan || 0, -1, 1); node.connect(p); p.connect(A.m); } else node.connect(A.m); }
function brus(t0, dur, typ, fq, q, vol, pan, svep) { var ac = A.ac, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = A.brus; f.type = typ; f.frequency.setValueAtTime(fq, t0); if (svep) f.frequency.exponentialRampToValueAtTime(svep, t0 + dur); f.Q.value = q; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.02, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(f); f.connect(g); ut(g, pan); s.start(t0, Math.random()); s.stop(t0 + dur + 0.05); }
function ton(t0, fq, dur, vol, typ, pan, till) { var ac = A.ac, o = ac.createOscillator(), g = ac.createGain(); o.type = typ || 'sine'; o.frequency.setValueAtTime(fq, t0); if (till) o.frequency.exponentialRampToValueAtTime(till, t0 + dur); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); ut(g, pan); o.start(t0); o.stop(t0 + dur + 0.05); }
function avstVol(x, y) { var s = W(x, y), d = Math.hypot(s[0] - cw / 2, s[1] - ch / 2) / Math.max(cw, ch); return klamp(1.2 - d, 0.15, 1); }
function panOf(x, y) { var s = W(x, y); return klamp(s[0] / cw * 2 - 1, -1, 1); }
function kanonljud(x, y, n, tung) { if (!A) return; var t = A.ac.currentTime, v = avstVol(x, y), p = panOf(x, y); for (var i = 0; i < n; i++) { var t0 = t + i * 0.09 + Math.random() * 0.05; brus(t0, 1.1, 'lowpass', tung ? 160 : 220, 0.7, 0.4 * v, p, 50); ton(t0, tung ? 48 : 60, 0.7, 0.3 * v, 'sine', p, 28); } }
function plaskljud(x, y) { if (!A) return; var t = A.ac.currentTime; brus(t, 0.8, 'lowpass', 1300, 0.8, 0.12 * avstVol(x, y), panOf(x, y), 260); }
function kraschljud(x, y, kraft) { if (!A) return; var t = A.ac.currentTime, v = avstVol(x, y), p = panOf(x, y); brus(t, 0.6 + kraft * 0.4, 'bandpass', 650, 1.1, (0.3 + 0.3 * kraft) * v, p, 260); ton(t, 70, 0.5, 0.3 * v, 'sine', p, 35); for (var i = 0; i < 5; i++) brus(t + Math.random() * 0.3, 0.06, 'highpass', 2600, 0.7, 0.07 * v, p); }
function klocka(n, pan) { if (!A) return; var t = A.ac.currentTime; for (var i = 0; i < n; i++) { ton(t + i * 0.22, 1320, 1, 0.08, 'sine', pan); ton(t + i * 0.22, 3640, 0.5, 0.03, 'sine', pan); } }
function hurra(x, y) { if (!A) return; var t = A.ac.currentTime; for (var i = 0; i < 6; i++) brus(t + i * 0.12, 0.5, 'bandpass', 500 + Math.random() * 400, 2, 0.08 * avstVol(x, y), panOf(x, y), 380); }

// ═════════ Start ═════════
function las(n) { try { return JSON.parse(localStorage.getItem(n)); } catch (e) { return null; } }
SU.starta = function (opt) {
  opt = opt || {};
  var resa = opt.resa !== undefined ? opt.resa : las('falttag_riachuelo_resa'), del1 = opt.del1 !== undefined ? opt.del1 : las('falttag_riachuelo_maskin');
  B = S.nytt({ seed: opt.seed != null ? opt.seed : (TEST ? 4242 : undefined), resa: resa, del1: del1 });
  B.kalla = resa ? 'resa' : del1 ? 'del1' : 'ingen';
  spar = {}; rok = []; fx = []; prat = []; aiLogg = []; aiForra = ''; aiTimer = 0; folj = true; manuell = -100; paus = false;
  B.skepp.forEach(function (s) { spar[s.id] = []; });
  if (FT.UI && FT.UI.visa) FT.UI.visa('s-sjo'); else $('s-sjo').style.display = '';
  storlek(); terr = byggTerrang(); byggStrom(); kameraTac(true);
  if (!loop) { loop = 1; requestAnimationFrame(ram); }
  visaGenomgang();
};
function overrText(o) {
  return ['Det är fullt dagsljus, precis som 1865. Den brasilianska eskadern är redo, med folk vid kanonerna och ånga i pannorna.',
    'Det ljusnar. Brasilianarna har sett er komma, och eldarna slänger in ved under pannorna. Om en stund lättar de ankar.',
    'Gryningen har inte kommit än. Besättningarna har just vaknat och tagit sig ombord, men pannorna är kalla. Det tar flera minuter innan fartygen kan röra sig.',
    'Det är fortfarande mörkt. De flesta brasilianska sjömännen sover i lägret vid Riachuelo, fartygen ligger för ankar med bara vakter ombord, och pannorna är kalla. Det tar lång tid innan de kan lätta ankar.'][B.overr];
}
function visaGenomgang() {
  var skadade = B.skepp.filter(function (s) { return s.sida === 'py' && (s.dmg.fart + s.dmg.eld + s.dmg.man) > 0.05; }).map(function (s) { return s.namn; });
  var m = Math.round(B.klocka0), kl = Math.floor(m / 60) + '.' + ('0' + (m % 60)).slice(-2);
  var kalla = B.kalla === 'resa' ? 'Läget kommer från resan nerför floden.' : B.kalla === 'del1' ? 'Du har inte spelat resan, så läget bygger på maskinrummet.' : 'Du har inte spelat del 1 och 2, så slaget börjar i gryningen med liten överraskning.';
  ruta('<div class="mh-dag">' + S.MOMENT.namn + ' · klockan ' + kl + '</div><h2 style="border:0;margin:6px 0">Vid Riachuelo</h2>' +
    '<p class="mh-text">' + overrText() + '</p>' +
    '<ul><li><b>Er flotta:</b> ' + B.skepp.filter(function (s) { return s.sida === 'py'; }).length + ' ångare' + (skadade.length ? ', varav skadade: ' + skadade.join(', ') : ', alla hela') + '. ' + B.chator.length + ' kanonpråmar är ankrade som flytande batterier' + (B.pramarFran2 ? ' (' + B.pramarFran2 + ' förlorades på vägen)' : '') + '. Strandtrupper med kanoner står vid udden nedanför ankarplatsen.</li>' +
    '<li><b>Fienden:</b> nio brasilianska fartyg under Barroso, med fregatten Amazonas som flaggskepp, för ankar längs östra stranden.</li>' +
    '<li><b>Du styr Tacuarí</b> med roder och telegraf och avfyrar bredsidorna själv när fienden är inom den gröna bågen. Kommer du nära ett brasilianskt fartyg i lagom fart dyker knappen Äntra upp, och dina soldater kastar änterhakar.</li>' +
    '<li><b>Resten av flottan</b> får en doktrin och en kaptenstyp per fartyg, eller order på fri svenska till AI-amiralen.</li></ul>' +
    '<p class="m-liten">' + kalla + ' I verkligheten kom flottan fram i dagsljus. Amazonas rammade Paraguarí, Marqués de Olinda, Salto Oriental och en pråm, och Paraguay förlorade fyra ångare. Brasilien förlorade Jequitinhonha, som gick på grund.</p>' +
    '<button class="knapp gron" data-sj="strategi">Lägg strategin ›</button><button class="knapp" data-sj="ut">Till fälttåget</button>');
}
function ruta(h) { $('sj-ruta').innerHTML = h; $('sj-ruta').style.display = ''; }
function stangRuta() { $('sj-ruta').style.display = 'none'; }

// ═════════ Flottan: doktrin, kaptener och AI-amiralen ═════════
function visaFlottan() {
  var AI = FT.SjoAI, kalla = AI ? AI.kalla() : null, arAI = B.doktrin === 'ai';
  var h = '<div class="mh-dag">' + (B.fas === 'plan' ? 'Före anfallet' : 'Slaget pågår (pausat)') + '</div><h2 style="border:0;margin:6px 0">Flottan och order</h2>';
  h += '<div class="etikett">Flottans doktrin</div><select id="sj-doktrin" class="sj-val">' + S.DOKTRIN.map(function (d) { return '<option value="' + d.id + '"' + (d.id === B.doktrin ? ' selected' : '') + '>' + d.namn + '</option>'; }).join('') + '</select>';
  h += '<p class="m-liten" id="sj-dtext">' + esc(S.DOKTRIN.filter(function (d) { return d.id === B.doktrin; })[0].text) + '</p>';
  if (arAI) {
    h += '<div class="sj-ai"><div class="etikett">Order till AI-amiralen</div><textarea id="sj-aitext" rows="3" placeholder="Till exempel: Ygureí och Paraguarí tar Amazonas från två håll. De små håller sig vid pråmarna och skjuter.">' + esc(aiText) + '</textarea>' +
      '<div class="sj-airad">' + (AI && AI.kanRost() ? '<button class="knapp liten" id="sj-mik">🎤 Prata in</button>' : '') + '<button class="knapp liten gron" id="sj-skicka">Skicka order</button></div>' +
      '<p class="m-liten" id="sj-kalla">' + (kalla ? 'AI: ' + esc(kalla.namn) + '. Nya order ungefär var 15:e sekund under slaget.' : 'Ingen AI hittades. I claude.ai behövs ingen nyckel. Här kan du skriva in en egen nyckel.') + (AI && !AI.kanRost() ? ' Vill du prata in orderna går det att använda mikrofonen på tangentbordet.' : '') + '</p>';
    if (AI && !AI.sample) {
      var inst = AI.inst;
      h += '<details class="sj-byok"' + (kalla ? '' : ' open') + '><summary>Egen nyckel</summary><select id="sj-lev" class="sj-val">' + AI.LEV.map(function (l) { return '<option value="' + l.id + '"' + (l.id === inst.leverantor ? ' selected' : '') + '>' + l.namn + '</option>'; }).join('') + '</select>' +
        '<input id="sj-nyckel" type="password" autocomplete="off" placeholder="API-nyckel" value="' + esc(inst.nyckel) + '">' +
        '<input id="sj-modell" placeholder="Modellens namn' + (inst.leverantor === 'anthropic' ? ' (claude-sonnet-5-5 om tomt)' : '') + '" value="' + esc(inst.modell) + '">' +
        '<input id="sj-adress" placeholder="Adress (för Azure eller en annan tjänst)" value="' + esc(inst.adress) + '">' +
        '<input id="sj-depl" placeholder="Deployment (bara Azure)" value="' + esc(inst.deployment) + '">' +
        '<button class="knapp liten" id="sj-sparanyckel">Spara</button><p class="m-liten">Nyckeln sparas bara i den här webbläsaren och skickas direkt till tjänsten du valt. Inne i claude.ai kan andra tjänster vara spärrade, men där behövs ingen nyckel.</p></details>';
    }
    if (aiLogg.length) h += '<div class="sj-logg">' + aiLogg.slice(-6).map(function (l) { return '<div' + (l.fel ? ' class="fel"' : '') + '><b>' + esc(l.vem) + ':</b> ' + esc(l.text) + '</div>'; }).join('') + '</div>';
  }
  h += '<div class="etikett" style="margin-top:8px">Kaptenerna</div><table class="sj-kap">' + B.skepp.filter(function (s) { return s.sida === 'py'; }).map(function (s) {
    var st = s.spelare ? 'du styr' : S.aktiv(s) ? Math.round(s.hp * 100) + ' %' : s.status === 'flytt' ? 'lämnat slaget' : 'förlorad';
    return '<tr><td>' + esc(s.namn) + '</td><td class="m-liten">' + st + '</td><td>' + (s.spelare ? '' : '<select data-kap="' + s.id + '" class="sj-val liten">' + S.KAPTEN.map(function (k) { return '<option value="' + k.id + '"' + (B.kaptener[s.id] === k.id ? ' selected' : '') + '>' + k.namn + '</option>'; }).join('') + '</select>') + '</td></tr>';
  }).join('') + '</table><p class="m-liten">Fegis håller sig långt borta och drar sig tillbaka tidigt. Hänsynslös rammar och äntrar och ger aldrig upp. Kaptenstypen gäller även för AI-amiralens order.</p>';
  h += '<button class="knapp gron" data-sj="' + (B.fas === 'plan' ? 'anfall' : 'tillbaka') + '">' + (B.fas === 'plan' ? 'Till anfall! ▶' : 'Tillbaka till slaget ▶') + '</button>';
  ruta(h);
  $('sj-doktrin').onchange = function () { B.doktrin = this.value; visaFlottan(); };
  Array.prototype.forEach.call(document.querySelectorAll('[data-kap]'), function (el) { el.onchange = function () { B.kaptener[el.dataset.kap] = el.value; }; });
  var ta = $('sj-aitext'); if (ta) ta.oninput = function () { aiText = ta.value; };
  var sk = $('sj-skicka'); if (sk) sk.onclick = function () { aiText = $('sj-aitext').value; aiSamtycke = true; anropaAI(true); };
  var mk = $('sj-mik'); if (mk) mk.onclick = function () { rostStart(mk); };
  var sn = $('sj-sparanyckel'); if (sn) sn.onclick = function () { var I = FT.SjoAI.inst; I.leverantor = $('sj-lev').value; I.nyckel = $('sj-nyckel').value.trim(); I.modell = $('sj-modell').value.trim(); I.adress = $('sj-adress').value.trim(); I.deployment = $('sj-depl').value.trim(); FT.SjoAI.spara(); visaFlottan(); };
}
function rostStart(knapp) {
  var AI = FT.SjoAI; if (rostObj) { rostObj.stopp(); rostObj = null; knapp.textContent = '🎤 Prata in'; return; }
  var bas = $('sj-aitext').value ? $('sj-aitext').value + ' ' : '';
  knapp.textContent = '■ Sluta lyssna';
  rostObj = AI.rost(function (t) { $('sj-aitext').value = bas + t; aiText = $('sj-aitext').value; }, function () { rostObj = null; var k = $('sj-mik'); if (k) k.textContent = '🎤 Prata in'; }, function (f) { rostObj = null; var k = $('sj-mik'); if (k) k.textContent = '🎤 Prata in'; aiLogg.push({ vem: 'Mikrofonen', text: f, fel: true }); });
  if (!rostObj) knapp.textContent = '🎤 Prata in';
}
function anropaAI(manuellt) {
  var AI = FT.SjoAI; if (!AI || aiFlyg || !B) return;
  if (!AI.kalla()) { if (manuellt) { aiLogg.push({ vem: 'AI-amiralen', text: 'Ingen AI hittades. Skriv in en egen nyckel under Egen nyckel.', fel: true }); visaFlottan(); } return; }
  aiFlyg = true; aiTimer = 0; setAIStatus('AI-amiralen läser läget …');
  AI.fraga(B, aiText, aiForra).then(function (r) {
    B.aiOrder = r.order; aiForra = Object.keys(r.order).map(function (id) { var o = r.order[id]; return id + ':' + o.beteende + (o.mal ? '→' + o.mal : ''); }).join(', ');
    r.svar.forEach(function (s) { prat.push({ id: s.skepp, text: s.text, t: tid }); aiLogg.push({ vem: s.namn, text: s.text }); });
    if (r.kommentar) aiLogg.push({ vem: 'Stabschefen', text: r.kommentar });
    setAIStatus(r.kommentar || (Object.keys(r.order).length + ' fartyg fick nya order.'));
    if ($('sj-ruta').style.display !== 'none' && $('sj-doktrin')) visaFlottan();
  }).catch(function (e) {
    var kod = e && e.code, msg = kod === 'rate_limited' ? 'För många frågor just nu. AI-amiralen väntar en minut.' : kod === 'not_granted' ? 'AI-amiralen fick inte tillstånd att fråga Claude. Flottan slåss fritt.' : 'AI-amiralen svarade inte: ' + ((e && (e.message || e.code)) || 'okänt fel');
    if (kod === 'rate_limited') aiPaus = 60; if (kod === 'not_granted') B.doktrin = 'fritt'; else if (!kod) aiPaus = 20;
    aiLogg.push({ vem: 'AI-amiralen', text: msg, fel: true }); setAIStatus(msg);
    if ($('sj-ruta').style.display !== 'none' && $('sj-doktrin')) visaFlottan();
  }).then(function () { aiFlyg = false; });
}
function setAIStatus(t) { var el = $('sj-ailogg'); if (el) el.textContent = t; }

// ═════════ Kamera och pek ═════════
function storlek() { duk = $('sj-duk'); var box = $('sj-box'); DPR = Math.min(2, window.devicePixelRatio || 1); cw = box.clientWidth; ch = box.clientHeight; duk.width = Math.round(cw * DPR); duk.height = Math.round(ch * DPR); duk.style.width = cw + 'px'; duk.style.height = ch + 'px'; c = duk.getContext('2d'); var b = S.KARTA.box; fit = Math.min(cw / (b.x1 - b.x0), ch / (b.y1 - b.y0)); }
function zoomTac() { return klamp(Math.min(cw, ch * 1.6) / 760, fit, fit * 6); }
function kameraTac(direkt) { var t = S.spelare(B); if (!t) return; var z = zoomTac(); if (direkt) { cam.z = z; cam.x = t.x + Math.cos(t.h) * 120; cam.y = t.y; } klampCam(); }
function klampCam() { var b = S.KARTA.box; cam.z = klamp(cam.z, fit, fit * 8); var hw = cw / 2 / cam.z, hh = ch / 2 / cam.z; cam.x = (b.x1 - b.x0) / 2 < hw ? (b.x0 + b.x1) / 2 : klamp(cam.x, b.x0 + hw, b.x1 - hw); cam.y = (b.y1 - b.y0) / 2 < hh ? (b.y0 + b.y1) / 2 : klamp(cam.y, b.y0 + hh, b.y1 - hh); }
function W(x, y) { return [(x - cam.x) * cam.z + cw / 2, (y - cam.y) * cam.z + ch / 2]; }
function V(sx, sy) { return [(sx - cw / 2) / cam.z + cam.x, (sy - ch / 2) / cam.z + cam.y]; }
var pek = {}, nyp = null, tryck = null, sistTryck = 0;
function pekNer(e) { ljudStart(); duk.setPointerCapture && duk.setPointerCapture(e.pointerId); var r = duk.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top; pek[e.pointerId] = { x: sx, y: sy }; var ids = Object.keys(pek); if (ids.length === 2) { tryck = null; var p1 = pek[ids[0]], p2 = pek[ids[1]]; nyp = { d: Math.hypot(p1.x - p2.x, p1.y - p2.y), z: cam.z, mx: (p1.x + p2.x) / 2, my: (p1.y + p2.y) / 2, cx: cam.x, cy: cam.y }; return; } tryck = { x: sx, y: sy, cx: cam.x, cy: cam.y, rorde: false }; }
function pekFlytt(e) { if (!pek[e.pointerId]) return; var r = duk.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top; pek[e.pointerId] = { x: sx, y: sy }; var ids = Object.keys(pek); if (nyp && ids.length === 2) { var p1 = pek[ids[0]], p2 = pek[ids[1]], d = Math.hypot(p1.x - p2.x, p1.y - p2.y), mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2, w0 = [(nyp.mx - cw / 2) / nyp.z + nyp.cx, (nyp.my - ch / 2) / nyp.z + nyp.cy]; cam.z = klamp(nyp.z * d / nyp.d, fit, fit * 8); cam.x = w0[0] - (mx - cw / 2) / cam.z; cam.y = w0[1] - (my - ch / 2) / cam.z; klampCam(); manuell = tid; return; } if (tryck && Math.hypot(sx - tryck.x, sy - tryck.y) > 7) { tryck.rorde = true; manuell = tid; cam.x = tryck.cx - (sx - tryck.x) / cam.z; cam.y = tryck.cy - (sy - tryck.y) / cam.z; klampCam(); } }
function pekUpp(e) { delete pek[e.pointerId]; if (nyp) { if (Object.keys(pek).length < 2) nyp = null; tryck = null; return; } if (tryck && !tryck.rorde) { var nu = performance.now(); if (nu - sistTryck < 330) { if (folj && cam.z > fit * 1.05) { folj = false; cam.z = fit; klampCam(); } else { folj = true; manuell = -100; } } sistTryck = nu; } tryck = null; }

// ═════════ Terrängen ═════════
function byggTerrang() {
  var G = S.geo(), K = S.KARTA, b = K.box, PX = 1.1, cv = document.createElement('canvas'); cv.width = Math.ceil((b.x1 - b.x0) * PX); cv.height = Math.ceil((b.y1 - b.y0) * PX);
  var g = cv.getContext('2d'), r = FT.Resa ? FT.Resa.rng(1865) : Math.random; g.setTransform(PX, 0, 0, PX, -b.x0 * PX, -b.y0 * PX); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = '#3e4a28'; g.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
  for (var i = 0; i < 2600; i++) { var x = b.x0 + r() * (b.x1 - b.x0), y = b.y0 + r() * (b.y1 - b.y0); g.fillStyle = 'rgba(' + (44 + r() * 40 | 0) + ',' + (54 + r() * 34 | 0) + ',' + (26 + r() * 22 | 0) + ',0.35)'; g.beginPath(); g.arc(x, y, 6 + r() * 30, 0, 7); g.fill(); }
  // bäcken Riachuelo
  var rx = K.riachuelo.x, top = S.stranden(rx, -1, 0); g.beginPath(); g.moveTo(top.x, top.y); for (var yy = top.y; yy > b.y0 - 20; yy -= 20) g.lineTo(rx + Math.sin(yy * 0.03) * 25 - (top.y - yy) * 0.2, yy); g.strokeStyle = '#6a5a3c'; g.lineWidth = 40; g.stroke(); g.strokeStyle = '#2f525a'; g.lineWidth = 26; g.stroke();
  // floden
  function vag() { g.beginPath(); for (var k = 0; k < G.n; k += 2) { var px = G.x[k] - G.nx[k] * G.wp[k], py = G.y[k] - G.ny[k] * G.wp[k]; k ? g.lineTo(px, py) : g.moveTo(px, py); } for (k = G.n - 1; k >= 0; k -= 2) g.lineTo(G.x[k] + G.nx[k] * G.ws[k], G.y[k] + G.ny[k] * G.ws[k]); g.closePath(); }
  vag(); g.strokeStyle = '#6a5a3c'; g.lineWidth = 22; g.stroke(); g.strokeStyle = '#857250'; g.lineWidth = 10; g.stroke();
  vag(); g.fillStyle = '#3a5a62'; g.fill();
  g.save(); vag(); g.clip();
  g.strokeStyle = 'rgba(25,45,55,0.35)'; g.beginPath(); for (var k2 = 0; k2 < G.n; k2 += 3) { k2 ? g.lineTo(G.x[k2], G.y[k2]) : g.moveTo(G.x[k2], G.y[k2]); } g.lineWidth = 520; g.stroke();
  g.strokeStyle = 'rgba(120,90,60,0.12)'; g.lineWidth = 900; g.stroke();     // Paranás slamfärg
  vag(); g.strokeStyle = 'rgba(110,140,120,0.35)'; g.lineWidth = 30; g.stroke();
  g.restore();
  // ön och sandbanken
  K.oar.forEach(function (o) { g.save(); g.translate(o.x, o.y); g.rotate(o.rot); g.fillStyle = 'rgba(120,160,140,0.35)'; g.beginPath(); g.ellipse(0, 0, o.rx + 26, o.ry + 18, 0, 0, 7); g.fill(); g.fillStyle = '#b39e70'; g.beginPath(); g.ellipse(0, 0, o.rx + 6, o.ry + 5, 0, 0, 7); g.fill(); g.fillStyle = '#44582c'; g.beginPath(); g.ellipse(0, 0, o.rx - 6, o.ry - 6, 0, 0, 7); g.fill(); g.restore(); for (var t = 0; t < 520; t++) { var a = r() * 6.283, rr = Math.sqrt(r()) * 0.9, tx = o.x + Math.cos(a) * o.rx * rr, ty = o.y + Math.sin(a) * o.ry * rr; g.fillStyle = 'rgba(15,20,8,0.4)'; g.beginPath(); g.arc(tx + 2, ty + 2, 4 + r() * 5, 0, 7); g.fill(); g.fillStyle = 'rgb(' + (34 + r() * 16 | 0) + ',' + (54 + r() * 30 | 0) + ',' + (24 + r() * 10 | 0) + ')'; g.beginPath(); g.arc(tx, ty, 4 + r() * 5, 0, 7); g.fill(); } });
  K.sand.forEach(function (o) { g.save(); g.translate(o.x, o.y); g.rotate(o.rot); g.fillStyle = 'rgba(140,170,140,0.38)'; g.beginPath(); g.ellipse(0, 0, o.rx + 24, o.ry + 16, 0, 0, 7); g.fill(); g.fillStyle = '#c3ad7c'; g.beginPath(); g.ellipse(0, 0, o.rx, o.ry, 0, 0, 7); g.fill(); g.restore(); });
  // vass längs kanterna
  for (var k3 = 0; k3 < G.n; k3 += 1) for (var sd = -1; sd <= 1; sd += 2) { if (r() > 0.45) continue; var w = sd < 0 ? G.wp[k3] : G.ws[k3], o2 = sd * (w - 3 - r() * 12); g.fillStyle = r() < 0.5 ? '#3f5e2c' : '#55753a'; g.beginPath(); g.arc(G.x[k3] + G.nx[k3] * o2, G.y[k3] + G.ny[k3] * o2, 2 + r() * 4, 0, 7); g.fill(); }
  // träd på land
  var trad = [];
  for (i = 0; i < 4200; i++) { var x2 = b.x0 + r() * (b.x1 - b.x0), y2 = b.y0 + r() * (b.y1 - b.y0); var fr = S.frihet(x2, y2); if (fr.d > -14) continue; if (Math.abs(x2 - rx) < 60 && y2 < top.y) continue; trad.push([x2, y2, 4 + r() * 7, r()]); }
  trad.forEach(function (t) { g.fillStyle = 'rgba(15,20,8,0.45)'; g.beginPath(); g.arc(t[0] + 3, t[1] + 3, t[2], 0, 7); g.fill(); });
  trad.forEach(function (t) { if (t[3] < 0.1) { g.strokeStyle = '#4f6a2c'; g.lineWidth = 1.5; for (var a3 = 0; a3 < 7; a3++) { var an = a3 * 0.9 + t[0]; g.beginPath(); g.moveTo(t[0], t[1]); g.lineTo(t[0] + Math.cos(an) * t[2] * 1.3, t[1] + Math.sin(an) * t[2] * 1.3); g.stroke(); } return; } g.fillStyle = 'rgb(' + (32 + (t[3] * 18 | 0)) + ',' + (50 + (t[3] * 40 | 0)) + ',' + (22 + (t[3] * 10 | 0)) + ')'; g.beginPath(); g.arc(t[0], t[1], t[2], 0, 7); g.fill(); g.fillStyle = 'rgba(140,170,90,0.18)'; g.beginPath(); g.arc(t[0] - t[2] * 0.3, t[1] - t[2] * 0.3, t[2] * 0.55, 0, 7); g.fill(); });
  var ljus = [];
  // brasilianska lägret: tält och lägereldar på östra stranden
  for (i = 0; i < 70; i++) { var lx = 1200 + r() * 620, sp = S.stranden(lx, -1, 25 + r() * 80); if (S.frihet(sp.x, sp.y).d > -10) continue; g.save(); g.translate(sp.x, sp.y); g.rotate((r() - 0.5) * 0.4); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-4, -3, 10, 8); g.fillStyle = '#d9d2bd'; g.beginPath(); g.moveTo(-5, 3); g.lineTo(0, -5); g.lineTo(5, 3); g.closePath(); g.fill(); g.fillStyle = '#b8b09a'; g.fillRect(-0.5, -5, 1, 8); g.restore(); if (r() < 0.18) ljus.push([sp.x, sp.y + 8, 0.7, 'eld']); }
  for (i = 0; i < 10; i++) { var bx = 1240 + i * 55, bs = S.stranden(bx, -1, -6); g.save(); g.translate(bs.x, bs.y); g.rotate(0.2); g.fillStyle = '#5b4126'; g.beginPath(); g.ellipse(0, 0, 6, 2, 0, 0, 7); g.fill(); g.restore(); }
  // strandtrupperna vid udden
  var bat = []; for (i = 0; i < 4; i++) { var sp2 = S.stranden(K.batteri.x - 60 + i * 45, -1, 22); bat.push(sp2); g.fillStyle = '#7a5a3a'; g.beginPath(); g.ellipse(sp2.x, sp2.y + 6, 20, 6, 0, 0, 7); g.fill(); g.fillStyle = '#5a4028'; g.beginPath(); g.ellipse(sp2.x, sp2.y + 8, 18, 3, 0, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; for (var gk = -10; gk <= 10; gk += 5) { g.beginPath(); g.arc(sp2.x + gk, sp2.y + 3, 1.5, 0, 7); g.fill(); } }
  var fl = bat[1]; g.strokeStyle = '#5a4028'; g.lineWidth = 1; g.beginPath(); g.moveTo(fl.x, fl.y - 2); g.lineTo(fl.x, fl.y - 18); g.stroke(); g.fillStyle = '#d52b1e'; g.fillRect(fl.x, fl.y - 18, 10, 2.2); g.fillStyle = '#fff'; g.fillRect(fl.x, fl.y - 15.8, 10, 2.2); g.fillStyle = '#0038a8'; g.fillRect(fl.x, fl.y - 13.6, 10, 2.2);
  return { cv: cv, PX: PX, ljus: ljus };
}
function byggStrom() { strom = []; var b = S.KARTA.box; for (var i = 0; i < 260; i++) strom.push(nyStrom(b.x0 + Math.random() * (b.x1 - b.x0), Math.random() * 6)); }
function nyStrom(x, liv) { var G = S.geo(), k = S.narmast(G, x, 470), lat = (Math.random() * 2 - 1) * 0.9, w = lat < 0 ? G.wp[k] : G.ws[k]; return { x: G.x[k] + G.nx[k] * lat * w, y: G.y[k] + G.ny[k] * lat * w, liv: liv || 0, l: 8 + Math.random() * 12 }; }

// ═════════ Fartygen ritas ═════════
function ritaSkepp(sk, z) {
  var f = sk.f, L = f.L, Bt = f.B, br = sk.sida === 'br', hjul = !br || f.hjul, bh = hjul ? Bt * 0.6 : Bt, g = c, s = W(sk.x, sk.y);
  var alfa = sk.status === 'sjunker' ? Math.max(0, 1 - sk.sjunkT / 22) : sk.status === 'sjunken' ? 0 : 1; if (alfa <= 0) return;
  g.save(); g.translate(s[0], s[1]); g.rotate(sk.h + (sk.status === 'sjunker' ? sk.sjunkT * 0.015 : 0)); g.scale(z, z); g.globalAlpha = alfa;
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(2, 2.5, L * 0.52, bh * 0.62, 0, 0, 7); g.fill();
  function skrov(k) { g.beginPath(); g.moveTo(-L / 2 + 3 * k, -bh / 2 * k); g.lineTo(L * 0.16, -bh / 2 * k); g.quadraticCurveTo(L * 0.4, -bh / 2 * k, L / 2 * k, 0); g.quadraticCurveTo(L * 0.4, bh / 2 * k, L * 0.16, bh / 2 * k); g.lineTo(-L / 2 + 3 * k, bh / 2 * k); g.quadraticCurveTo(-L / 2 * k - 1, bh / 2 * k, -L / 2 * k - 1, 0); g.quadraticCurveTo(-L / 2 * k - 1, -bh / 2 * k, -L / 2 + 3 * k, -bh / 2 * k); g.closePath(); }
  if (hjul) { var px = -L * 0.03, pr = L * 0.11; [-1, 1].forEach(function (sd) { g.fillStyle = br ? '#1f1f22' : '#2c2117'; g.beginPath(); g.moveTo(px - pr, sd * bh / 2); g.lineTo(px - pr * 0.8, sd * Bt / 2); g.lineTo(px + pr * 0.8, sd * Bt / 2); g.lineTo(px + pr, sd * bh / 2); g.closePath(); g.fill(); g.strokeStyle = br ? '#d8c060' : '#c4a46a'; g.lineWidth = 0.5; for (var q = -3; q <= 3; q++) { g.beginPath(); g.moveTo(px, sd * bh / 2); g.lineTo(px + q * pr * 0.26, sd * Bt / 2 * 0.98); g.stroke(); } }); }
  skrov(1); g.fillStyle = br ? '#141418' : '#211913'; g.fill(); g.strokeStyle = br ? 'rgba(235,235,225,0.6)' : 'rgba(205,215,235,0.45)'; g.lineWidth = br ? 1 : 0.7; g.stroke();
  skrov(0.86); g.fillStyle = br ? '#9a8058' : '#8a6c48'; g.fill();
  g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 0.3; for (var pl = -bh * 0.35; pl <= bh * 0.35; pl += 1.6) { g.beginPath(); g.moveTo(-L * 0.42, pl); g.lineTo(L * 0.3, pl); g.stroke(); }
  g.fillStyle = '#222'; var nk = Math.min(5, Math.ceil(f.kan.length / 2)); for (var gk = 0; gk < nk; gk++) { var gx = -L * 0.25 + gk * L * 0.13; g.fillRect(gx, -bh * 0.45, 2.4, 1.4); g.fillRect(gx, bh * 0.45 - 1.4, 2.4, 1.4); }
  g.fillStyle = '#5a4430'; g.fillRect(-L * 0.36, -bh * 0.24, L * 0.14, bh * 0.48);
  var master = br ? [L * 0.3, 0, -L * 0.28] : [L * 0.27, -L * 0.22]; master.forEach(function (mx) { g.strokeStyle = '#6a4c2a'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(mx, -bh * 0.5); g.lineTo(mx, bh * 0.5); g.stroke(); g.fillStyle = '#3a2a18'; g.beginPath(); g.arc(mx, 0, 0.9, 0, 7); g.fill(); });
  g.strokeStyle = '#6a4c2a'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(L / 2, 0); g.lineTo(L / 2 + L * 0.1, 0); g.stroke();
  var skx = br && !f.hjul ? -L * 0.08 : L * 0.05; g.fillStyle = '#0c0c0c'; g.beginPath(); g.arc(skx, 0, bh * 0.15, 0, 7); g.fill(); g.strokeStyle = '#4a4a4a'; g.lineWidth = 0.6; g.stroke();
  // flagga i aktern: Paraguays trikolor eller kejsardömet Brasiliens gröna med gul romb
  var fx3 = -L / 2 - 1, paraguay = !br || sk.erovrad;
  if (paraguay) { g.fillStyle = '#d52b1e'; g.fillRect(fx3 - 5, -1.6, 5, 1.1); g.fillStyle = '#fff'; g.fillRect(fx3 - 5, -0.5, 5, 1.1); g.fillStyle = '#0038a8'; g.fillRect(fx3 - 5, 0.6, 5, 1.1); }
  else { g.fillStyle = '#1e8a3e'; g.fillRect(fx3 - 5, -1.6, 5, 3.3); g.fillStyle = '#f2d23c'; g.beginPath(); g.moveTo(fx3 - 4.5, 0); g.lineTo(fx3 - 2.5, -1.4); g.lineTo(fx3 - 0.5, 0); g.lineTo(fx3 - 2.5, 1.4); g.closePath(); g.fill(); }
  // skador: rök och eld
  g.restore();
  g.globalAlpha = 1;
}
function ritaPram(p, z) {
  if (p.status !== 'ok' && !(p.sjunkT < 20)) return;
  var g = c, s = W(p.x, p.y), L = S.CHATA.L, Bp = S.CHATA.B; g.save(); g.translate(s[0], s[1]); g.rotate(p.h); g.scale(z, z); g.globalAlpha = p.status === 'ok' ? 1 : Math.max(0, 1 - (p.sjunkT || 0) / 20);
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(-L / 2 + 1.5, -Bp / 2 + 1.5, L, Bp); g.fillStyle = '#3b2a18'; g.fillRect(-L / 2, -Bp / 2, L, Bp); g.fillStyle = '#6b5032'; g.fillRect(-L / 2 + 2, -Bp / 2 + 1, L - 4, Bp - 2);
  g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(0, 0, 2.8, 0, 7); g.fill(); g.fillRect(0, -0.9, 7, 1.8); g.strokeStyle = '#7a6040'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(-L / 2, 0); g.lineTo(-L / 2 - 6, 0); g.stroke();
  g.restore(); g.globalAlpha = 1;
}
var upptagna = [];
function etikett(txt, x, y, farg, fet) { var g = c; g.font = (fet ? 'bold ' : '') + '11px Arial'; g.textAlign = 'center'; var w = g.measureText(txt).width + 10; var kol = upptagna.some(function (u) { return Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < 15; }); if (kol) { y += 15; kol = upptagna.some(function (u) { return Math.abs(u[0] - x) < (u[2] + w) / 2 && Math.abs(u[1] - y) < 15; }); } if (kol && !fet) return; upptagna.push([x, y, w]); g.fillStyle = 'rgba(12,10,6,0.75)'; g.beginPath(); if (g.roundRect) g.roundRect(x - w / 2, y - 8, w, 15, 4); else g.rect(x - w / 2, y - 8, w, 15); g.fill(); g.strokeStyle = farg; g.lineWidth = fet ? 1.5 : 0.8; g.stroke(); g.fillStyle = '#fff2d8'; g.fillText(txt, x, y + 3.5); }
var sprites = {};
function sprite(col) { if (sprites[col]) return sprites[col]; var cv = document.createElement('canvas'); cv.width = cv.height = 64; var g = cv.getContext('2d'), rad = g.createRadialGradient(32, 32, 0, 32, 32, 32); rad.addColorStop(0, 'rgba(' + col + ',1)'); rad.addColorStop(0.45, 'rgba(' + col + ',0.45)'); rad.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = rad; g.fillRect(0, 0, 64, 64); return (sprites[col] = cv); }
function glod(x, y, r, col, a) { var s = W(x, y), rr = r * cam.z; if (a <= 0.005 || s[0] < -rr || s[0] > cw + rr || s[1] < -rr || s[1] > ch + rr) return; c.globalAlpha = Math.min(1, a); c.drawImage(sprite(col), s[0] - rr, s[1] - rr, rr * 2, rr * 2); c.globalAlpha = 1; }

function rita() {
  if (!B || !c) return;
  var g = c, z = cam.z, b = S.KARTA.box;
  g.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (skak > 0) g.translate((Math.random() - 0.5) * skak * 8, (Math.random() - 0.5) * skak * 8);
  g.fillStyle = '#0d1208'; g.fillRect(-10, -10, cw + 20, ch + 20);
  var o = W(b.x0, b.y0); g.drawImage(terr.cv, o[0], o[1], (b.x1 - b.x0) * z, (b.y1 - b.y0) * z);
  // strömmen
  g.lineCap = 'round';
  strom.forEach(function (s) { var p1 = W(s.x, s.y); if (p1[0] < -20 || p1[0] > cw + 20 || p1[1] < -20 || p1[1] > ch + 20) return; var w = S.vatten(s.x, s.y), wl = Math.hypot(w.x, w.y) || 1, a = Math.sin(Math.PI * Math.min(1, s.liv / 6)) * 0.25, p2 = W(s.x - w.x / wl * s.l, s.y - w.y / wl * s.l); g.strokeStyle = 'rgba(170,205,215,' + a + ')'; g.lineWidth = Math.max(0.6, 0.6 * z); g.beginPath(); g.moveTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.stroke(); });
  // kölvatten
  B.skepp.forEach(function (sk) { var sp = spar[sk.id]; if (!sp || sp.length < 2) return; for (var j = 0; j < sp.length; j++) { var q = sp[j], ag = tid - q.t, s2 = W(q.x, q.y); if (q.v < 0.3) continue; g.fillStyle = 'rgba(225,238,242,' + (0.12 * (1 - ag / 16) * Math.min(1, q.v / 3)) + ')'; g.beginPath(); g.arc(s2[0], s2[1], (sk.f.B * 0.3 + ag * 0.7) * z, 0, 7); g.fill(); } });
  // natten
  var lj = B.ljus, mr = 112 + lj * 143 | 0, mg = 126 + lj * 129 | 0, mb = 172 + lj * 83 | 0;
  g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(' + Math.min(255, mr) + ',' + Math.min(255, mg) + ',' + Math.min(255, mb) + ')'; g.fillRect(-10, -10, cw + 20, ch + 20); g.globalCompositeOperation = 'source-over';
  // ljus
  g.globalCompositeOperation = 'lighter'; var natt = 1 - lj;
  terr.ljus.forEach(function (l) { glod(l[0], l[1], 18, '255,160,70', (0.25 + 0.08 * Math.sin(tid * 6 + l[0])) * natt * (B.t < 400 || B.overr >= 2 ? 1 : 0.4)); });
  B.skepp.forEach(function (sk) { if (!S.aktiv(sk) && sk.status !== 'sjunker') return; glod(sk.x, sk.y, 16, '255,190,110', 0.18 * natt); if (sk.hp < 0.3 && S.aktiv(sk)) glod(sk.x, sk.y, 26, '255,120,40', 0.35 + 0.15 * Math.sin(tid * 9 + sk.x)); });
  fx.forEach(function (f) { if (f.typ === 'blixt') glod(f.x, f.y, f.r || 40, '255,210,140', 0.9 * (1 - f.age / f.liv)); });
  g.globalCompositeOperation = 'source-over';
  // bredsidornas bågar för Tacuarí
  var tac = S.spelare(B);
  if (tac && S.aktiv(tac) && B.fas !== 'slut') ['bab', 'sty'].forEach(function (sida) {
    var dir = tac.h + (sida === 'sty' ? Math.PI / 2 : -Math.PI / 2), redo = (sida === 'sty' ? tac.laddS : tac.laddB) <= 0, mal = S.ibagen(B, tac, sida), s = W(tac.x, tac.y), r = S.RACKVIDD * z;
    g.fillStyle = redo ? (mal.length ? 'rgba(120,230,120,0.16)' : 'rgba(200,220,200,0.07)') : 'rgba(160,160,160,0.05)';
    g.beginPath(); g.moveTo(s[0], s[1]); g.arc(s[0], s[1], r, dir - S.BAG, dir + S.BAG); g.closePath(); g.fill();
    g.strokeStyle = redo ? (mal.length ? 'rgba(140,240,140,0.6)' : 'rgba(220,230,220,0.25)') : 'rgba(180,180,180,0.15)'; g.lineWidth = 1; g.stroke();
    if (redo) mal.slice(0, 3).forEach(function (m) { var ms = W(m.m.x, m.m.y); g.strokeStyle = 'rgba(140,240,140,0.9)'; g.lineWidth = 2; g.beginPath(); g.arc(ms[0], ms[1], Math.max(10, (m.m.f ? m.m.f.L : 20) * 0.6 * z), 0, 7); g.stroke(); });
  });
  // pråmar och fartyg
  B.chator.forEach(function (p) { ritaPram(p, z); });
  B.skepp.forEach(function (sk) { if (sk.status !== 'flytt') ritaSkepp(sk, z); });
  // äntring: linor mellan fartygen
  B.skepp.forEach(function (sk) { if (!sk.aentring) return; var m = S.hitta(B, sk.aentring.mal); if (!m) return; var a = W(sk.x, sk.y), bb = W(m.x, m.y); g.strokeStyle = 'rgba(255,230,170,0.8)'; g.lineWidth = 1.2; for (var i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(a[0] + i * 6 * Math.cos(sk.h), a[1] + i * 6 * Math.sin(sk.h)); g.lineTo(bb[0] + i * 6 * Math.cos(m.h), bb[1] + i * 6 * Math.sin(m.h)); g.stroke(); } var mid = [(a[0] + bb[0]) / 2, (a[1] + bb[1]) / 2], p = klamp(sk.aentring.p, 0, 1); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(mid[0] - 20, mid[1] - 18, 40, 5); g.fillStyle = '#f0c040'; g.fillRect(mid[0] - 20, mid[1] - 18, 40 * p, 5); });
  // kulor i luften
  B.kulor.forEach(function (k) { if (B.t < k.t0) return; var f = klamp((B.t - k.t0) / (k.t1 - k.t0), 0, 1), x = k.x0 + (k.x1 - k.x0) * f, y = k.y0 + (k.y1 - k.y0) * f, hojd = Math.sin(Math.PI * f) * 14, s = W(x, y); g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.arc(s[0], s[1], Math.max(1, 1.1 * z), 0, 7); g.fill(); g.fillStyle = '#151515'; g.beginPath(); g.arc(s[0], s[1] - hojd * z, Math.max(1.2, 1.3 * z), 0, 7); g.fill(); });
  // rök
  rok.forEach(function (p) { var s = W(p.x, p.y); if (s[0] < -80 || s[0] > cw + 80 || s[1] < -80 || s[1] > ch + 80) return; if (p.gnista) { g.fillStyle = 'rgba(255,170,70,' + (1 - p.age / p.liv) + ')'; g.fillRect(s[0], s[1], 1.6, 1.6); return; } var a = p.a * (1 - p.age / p.liv); g.fillStyle = 'rgba(' + p.col + ',' + a + ')'; g.beginPath(); g.arc(s[0], s[1], p.r * z, 0, 7); g.fill(); });
  // effekter
  fx.forEach(function (f) {
    var s = W(f.x, f.y), a = 1 - f.age / f.liv;
    if (f.typ === 'ring') { g.strokeStyle = 'rgba(230,240,245,' + a * 0.7 + ')'; g.lineWidth = 1.6; g.beginPath(); g.arc(s[0], s[1], (3 + f.age * (f.str || 12)) * z, 0, 7); g.stroke(); }
    else if (f.typ === 'kolumn') { var hh = Math.sin(Math.PI * Math.min(1, f.age / f.liv)); g.fillStyle = 'rgba(235,245,250,' + (0.85 * a) + ')'; g.beginPath(); g.ellipse(s[0], s[1] - hh * 5 * z, (2 + f.age * 3) * z * (f.stor || 1), (2.5 + hh * 8) * z * (f.stor || 1), 0, 0, 7); g.fill(); }
    else if (f.typ === 'flisa') { g.fillStyle = 'rgba(150,110,60,' + a + ')'; g.save(); g.translate(s[0], s[1]); g.rotate(f.age * f.rv); g.fillRect(-1.5 * z, -0.4 * z, 3 * z, 0.8 * z); g.restore(); }
    else if (f.typ === 'jord') { g.fillStyle = 'rgba(110,85,55,' + a * 0.6 + ')'; g.beginPath(); g.arc(s[0], s[1], (2 + f.age * 6) * z, 0, 7); g.fill(); }
    else if (f.typ === 'vrak') { g.fillStyle = 'rgba(90,70,45,' + a + ')'; g.fillRect(s[0], s[1], 2.5 * z, 0.8 * z); }
  });
  // dimma
  if (B.dimma > 0) { var dsp = sprite('205,210,215'); g.globalAlpha = 0.5 * B.dimma; for (var di = 0; di < 30; di++) { var fx0 = b.x0 + ((di * 233.3 + tid * (5 + di % 3)) % (b.x1 - b.x0 + 400)) - 200, fy0 = b.y0 + (di * 137.7 % (b.y1 - b.y0)), rr2 = (160 + (di * 37 % 120)) * z, s3 = W(fx0, fy0); g.drawImage(dsp, s3[0] - rr2, s3[1] - rr2, rr2 * 2, rr2 * 2); } g.globalAlpha = 1; g.fillStyle = 'rgba(190,195,200,' + (0.15 * B.dimma) + ')'; g.fillRect(-10, -10, cw + 20, ch + 20); }
  // namn och kaptenernas svar
  upptagna = [];
  if (tac && S.aktiv(tac)) { var ts = W(tac.x, tac.y); etikett('Tacuarí · ' + S.ORD[tac.ord], ts[0], ts[1] + tac.f.B * 0.7 * z + 12, '#f2c94c', true); }
  B.skepp.forEach(function (sk) { if (sk.spelare || sk.status === 'flytt' || sk.status === 'sjunken') return; var s = W(sk.x, sk.y); if (s[0] < -30 || s[0] > cw + 30 || s[1] < -30 || s[1] > ch + 30) return; var br = sk.sida === 'br'; var txt = sk.kort + (sk.erovrad ? ' (erövrad)' : sk.status === 'sjunker' ? ' (sjunker)' : sk.status === 'grund' ? ' (grund)' : sk.ankrad ? ' ⚓' : ''); etikett(txt, s[0], s[1] + sk.f.B * 0.7 * z + 12, br && !sk.erovrad ? '#7fd08a' : '#e8c070', false); });
  prat = prat.filter(function (p) { return tid - p.t < 7; });
  prat.forEach(function (p, i) { var sk = S.hitta(B, p.id); if (!sk) return; var s = W(sk.x, sk.y); bubbla(p.text, s[0], s[1] - sk.f.B * 0.6 * z - 18 - i * 4); });
  minikarta();
  g.setTransform(1, 0, 0, 1, 0, 0);
}
function bubbla(t, x, y) { var g = c; g.font = '11px Arial'; var ord = t.split(' '), rader = [], rad = ''; ord.forEach(function (w) { if ((rad + ' ' + w).length > 28) { rader.push(rad); rad = w; } else rad = rad ? rad + ' ' + w : w; }); if (rad) rader.push(rad); var w2 = Math.max.apply(null, rader.map(function (r) { return g.measureText(r).width; })) + 12, h = rader.length * 13 + 6; x = klamp(x, w2 / 2 + 4, cw - w2 / 2 - 4); y = klamp(y, h + 4, ch - 4); g.fillStyle = 'rgba(250,244,226,0.93)'; g.beginPath(); if (g.roundRect) g.roundRect(x - w2 / 2, y - h, w2, h, 6); else g.rect(x - w2 / 2, y - h, w2, h); g.fill(); g.fillStyle = '#2a1f10'; g.textAlign = 'center'; rader.forEach(function (r, i) { g.fillText(r, x, y - h + 15 + i * 13); }); }
function minikarta() {
  var g = c, b = S.KARTA.box, mw = Math.min(170, cw * 0.32), mh = mw * (b.y1 - b.y0) / (b.x1 - b.x0), x0 = 8, y0 = 8, sx = mw / (b.x1 - b.x0);
  g.fillStyle = 'rgba(10,12,8,0.7)'; g.fillRect(x0 - 2, y0 - 2, mw + 4, mh + 4);
  g.drawImage(terr.cv, x0, y0, mw, mh);
  g.fillStyle = 'rgba(10,20,40,0.35)'; g.fillRect(x0, y0, mw, mh);
  B.chator.forEach(function (p) { if (p.status !== 'ok') return; g.fillStyle = '#c09050'; g.fillRect(x0 + (p.x - b.x0) * sx - 1, y0 + (p.y - b.y0) * sx - 1, 2, 2); });
  B.skepp.forEach(function (sk) { if (sk.status === 'sjunken' || sk.status === 'flytt') return; g.fillStyle = sk.spelare ? '#ffe070' : sk.sida === 'br' && !sk.erovrad ? '#70e080' : '#ff8a60'; var r = sk.spelare ? 3 : 2; g.fillRect(x0 + (sk.x - b.x0) * sx - r / 2, y0 + (sk.y - b.y0) * sx - r / 2, r, r); });
  var v0 = V(0, 0), v1 = V(cw, ch); g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; g.strokeRect(x0 + (v0[0] - b.x0) * sx, y0 + (v0[1] - b.y0) * sx, (v1[0] - v0[0]) * sx, (v1[1] - v0[1]) * sx);
}

// ═════════ Panelen: Tacuarís roder, telegraf och kanoner ═════════
var ORDPOS = [10, 30, 50, 70, 90];
function nalPos(sk) { var v = sk.v / S.vmaxE(sk), O = S.ORD_V; if (v <= O[0]) return ORDPOS[0]; for (var k = 0; k < 4; k++) if (v <= O[k + 1]) return ORDPOS[k] + (ORDPOS[k + 1] - ORDPOS[k]) * (v - O[k]) / (O[k + 1] - O[k]); return ORDPOS[4]; }
function panelRam() {
  if (!B) return; var tac = S.spelare(B); if (!tac) return;
  var bs = $('sj-tel').querySelectorAll('button'); for (var k = 0; k < bs.length; k++) bs[k].classList.toggle('pa', k === tac.ord);
  $('sj-nal').style.left = nalPos(tac) + '%';
  var d = tac.dmg, st = !S.aktiv(tac) ? 'Tacuarí är förlorad' : tac.aentring ? 'Äntrar ' + (S.hitta(B, tac.aentring.mal) || {}).namn + ' …' : tac.status === 'grund' ? 'På grund!' : 'Skrov ' + Math.round(tac.hp * 100) + ' %' + (d.fart > 0.04 ? ' · hjul −' + Math.round(d.fart * 45) + ' %' : '') + (d.man > 0.04 ? ' · roder skadat' : '') + (d.eld > 0.04 ? ' · kanoner skadade' : '') + ' · ' + tac.v.toFixed(1).replace('.', ',') + ' m/s';
  var el = $('sj-tac'); if (el.textContent !== st) el.textContent = st;
  $('sj-hp').style.width = Math.round(tac.hp * 100) + '%';
  [['bab', 'sj-eldB', 'laddB'], ['sty', 'sj-eldS', 'laddS']].forEach(function (x) {
    var btn = $(x[1]), ladd = tac[x[2]], max = S.LADDTID * (1 + 0.8 * tac.dmg.eld), p = ladd > 0 ? 1 - ladd / max : 1, mal = S.ibagen(B, tac, x[0]).length;
    btn.style.setProperty('--p', Math.round(p * 100) + '%'); btn.classList.toggle('redo', p >= 1); btn.classList.toggle('mal', p >= 1 && mal > 0);
    btn.querySelector('em').textContent = p >= 1 ? (mal ? mal + ' mål i bågen' : 'laddad') : 'laddar …';
  });
  $('sj-loss').style.display = tac.status === 'grund' && !tac.permanent ? '' : 'none';
  var ka = B.fas === 'strid' ? S.kanAentra(B, tac) : null, ab = $('sj-aentra'); ab.style.display = ka ? '' : 'none'; if (ka) ab.textContent = 'Kasta änterhakar: äntra ' + ka.namn + '!';
  var rv = $('sj-roder'); if (document.activeElement !== rv && !rv._drar) rv.value = Math.round(tac.rodMal * 100);
  $('sj-rodvis').style.left = (50 + tac.rod * 50) + '%';
  var br = B.skepp.filter(function (s) { return s.sida === 'br'; }), brS = br.filter(function (s) { return s.status === 'sjunker' || s.status === 'sjunken'; }).length, brE = br.filter(function (s) { return s.erovrad; }).length, brG = br.filter(function (s) { return s.permanent; }).length;
  var pyF = B.skepp.filter(function (s) { return s.sida === 'py' && (s.status === 'sjunker' || s.status === 'sjunken'); }).length;
  $('sj-lage').textContent = 'Brasilien: ' + brS + ' sänkta' + (brE ? ', ' + brE + ' erövrade' : '') + (brG ? ', ' + brG + ' på grund' : '') + ' · Paraguay: ' + pyF + ' förlorade';
  var m = Math.round(B.klocka0 + B.t / 60); $('sj-klocka').textContent = Math.floor(m / 60) + '.' + ('0' + (m % 60)).slice(-2);
  $('sj-paus').textContent = paus ? '▶' : '❚❚'; $('sj-snabb').textContent = snabb ? '×2 på' : '×2'; $('sj-snabb').classList.toggle('pa', snabb); $('sj-ljud').textContent = ljudPa ? 'Ljud på' : 'Ljud av';
  var dok = S.DOKTRIN.filter(function (x) { return x.id === B.doktrin; })[0]; $('sj-flottan').textContent = 'Flottan: ' + (dok ? dok.namn : '') + ' ▾';
}

// ═════════ Huvudslingan ═════════
function ram(ts) {
  requestAnimationFrame(ram);
  var nu = ts / 1000, dtv = Math.min(0.05, sistT ? nu - sistT : 0.016); sistT = nu;
  if (!B || $('s-sjo').style.display === 'none') return;
  ramSteg(dtv); rita();
}
function ramSteg(dtv) {
  tid += dtv;
  var kor = B.fas === 'strid' && !paus && $('sj-ruta').style.display === 'none';
  if (kor) {
    var spel = dtv * S.TIDSSKALA * (snabb ? 2 : 1), n = Math.ceil(spel / 0.1);
    for (var i = 0; i < n && B.fas === 'strid'; i++) S.steg(B, spel / n);
    hantera();
    if (B.doktrin === 'ai' && aiSamtycke) { if (aiPaus > 0) aiPaus -= dtv; else { aiTimer += dtv; if (aiTimer >= 15) anropaAI(false); } }
    if (B.fas === 'slut') setTimeout(visaResultat, 1500);
  }
  var tac = S.spelare(B);
  if (tac && folj && tid - manuell > 5) { var z = zoomTac(), tx = tac.x + Math.cos(tac.h) * 140 * Math.min(1, Math.abs(tac.v) / 3), ty = tac.y + Math.sin(tac.h) * 140 * Math.min(1, Math.abs(tac.v) / 3), f = Math.min(1, dtv * 1.5); cam.z += (z - cam.z) * f; cam.x += (tx - cam.x) * f; cam.y += (ty - cam.y) * f; klampCam(); }
  var sp2 = kor ? S.TIDSSKALA * (snabb ? 2 : 1) : 0.4;
  B.skepp.forEach(function (sk) {
    var spr = spar[sk.id]; if (kor && S.aktiv(sk) && !sk.ankrad && (!spr.length || tid - spr[spr.length - 1].t > 0.3)) spr.push({ x: sk.x - Math.cos(sk.h) * sk.f.L * 0.45, y: sk.y - Math.sin(sk.h) * sk.f.L * 0.45, t: tid, v: Math.abs(sk.v) });
    while (spr.length && tid - spr[0].t > 16) spr.shift();
    if (kor && (S.aktiv(sk) || sk.status === 'sjunker')) {
      var gang = !sk.ankrad || sk.besattning > 0.6 || B.t > (sk.angaTid || 0) - 60;
      if (gang && Math.random() < dtv * (2 + 3 * Math.abs(sk.v) / sk.f.vmax) * sp2 / 4) { var skx = sk.sida === 'br' && !sk.f.hjul ? -0.08 : 0.05; rok.push({ x: sk.x + Math.cos(sk.h) * sk.f.L * skx, y: sk.y + Math.sin(sk.h) * sk.f.L * skx, vx: VIND.x, vy: VIND.y, r: 2, age: 0, liv: 10, a: 0.3, col: '48,46,44', vaxt: 1.1 }); }
      if (sk.hp < 0.5 && Math.random() < dtv * 3 * sp2 / 4) rok.push({ x: sk.x + (Math.random() - 0.5) * sk.f.L * 0.5, y: sk.y + (Math.random() - 0.5) * 6, vx: VIND.x, vy: VIND.y, r: 3, age: 0, liv: 12, a: 0.35, col: '30,28,26', vaxt: 1.4 });
      if (sk.hp < 0.3 && Math.random() < dtv * 4 * sp2 / 4) rok.push({ x: sk.x + (Math.random() - 0.5) * sk.f.L * 0.4, y: sk.y + (Math.random() - 0.5) * 6, vx: VIND.x + (Math.random() - 0.5) * 2, vy: VIND.y + (Math.random() - 0.5) * 2, gnista: true, age: 0, liv: 1 + Math.random() });
    }
  });
  rok.forEach(function (p) { p.age += dtv * Math.max(1, sp2 / 2); p.x += p.vx * dtv * sp2; p.y += p.vy * dtv * sp2; if (!p.gnista) p.r += dtv * Math.max(1, sp2 / 2) * (p.vaxt || 1); });
  rok = rok.filter(function (p) { return p.age < p.liv; }); if (rok.length > 700) rok.splice(0, rok.length - 700);
  strom.forEach(function (s, i) { var w = S.vatten(s.x, s.y); s.x += w.x * dtv * Math.max(1, sp2) * 2; s.y += w.y * dtv * Math.max(1, sp2) * 2; s.liv += dtv; if (s.liv > 6 || s.x > S.KARTA.box.x1 + 50) strom[i] = nyStrom(S.KARTA.box.x0 + Math.random() * (S.KARTA.box.x1 - S.KARTA.box.x0), 0); });
  fx.forEach(function (f) { f.age += dtv; if (f.vx) { f.x += f.vx * dtv; f.y += f.vy * dtv; f.vx *= 0.96; f.vy *= 0.96; } }); fx = fx.filter(function (f) { return f.age < f.liv; });
  B.chator.forEach(function (p) { if (p.status !== 'ok') p.sjunkT = (p.sjunkT || 0) + dtv * sp2; });
  if (skak > 0) skak = Math.max(0, skak - dtv * 2);
  panelTick += dtv; if (panelTick > 0.1) { panelTick = 0; panelRam(); }
  if (toastT && performance.now() - toastT > 3000) { $('sj-toast').classList.remove('pa'); toastT = 0; }
}
function toast(t, typ) { var el = $('sj-toast'); el.textContent = t; el.className = 'pa' + (typ ? ' ' + typ : ''); toastT = performance.now(); }
function namn(id) { var s = S.hitta(B, id); return s ? (s.namn || 'en pråm') : id; }
function synlig(x, y) { var s = W(x, y); return s[0] > -60 && s[0] < cw + 60 && s[1] > -60 && s[1] < ch + 60; }
// Rop från besättningen (ljudfiler i ljud/tal/, se ft_tal_data.js)
function rop(e) {
  if (!FT.Tal) return;
  var t = e.typ, id = null, v = 20;
  if (t === 'bredsida' && e.spelare) id = 'sjo_eld';
  else if (t === 'traff' && e.a === 'tacuari') { id = 'sjo_traff'; v = 30; }
  else if (t === 'aentring') id = 'sjo_aentring';
  else if (t === 'erovrad') { id = 'sjo_erovrad'; v = 10; }
  else if (t === 'sjunker' && e.sida === 'py' && !e.chata) { id = 'sjo_sjunker'; v = 30; }
  else if (t === 'grund' && e.a === 'tacuari') id = 'sjo_grund';
  else if (t === 'loss') { id = 'sjo_loss'; v = 90; }
  else if (t === 'barroso') { id = 'sjo_barroso'; v = 600; }
  if (id) FT.Tal.spela(id, { vanta: v, inteOver: t !== 'barroso' && t !== 'erovrad' });
}
function hantera() {
  var h = B.hand; B.hand = [];
  h.forEach(function (e) {
    var t = e.typ;
    rop(e);
    if (t === 'bredsida' || t === 'pramskott' || t === 'batteri') {
      var n = e.n || (t === 'batteri' ? 5 : 1);
      fx.push({ typ: 'blixt', x: e.x, y: e.y, age: 0, liv: 0.3, r: 30 + n * 5 });
      for (var i = 0; i < 4 + n * 2; i++) { var sp = (Math.random() - 0.5) * 30, dirx = e.dir != null ? Math.cos(e.dir) : 0, diry = e.dir != null ? Math.sin(e.dir) : 0; rok.push({ x: e.x + dirx * (8 + Math.random() * 18) - diry * sp, y: e.y + diry * (8 + Math.random() * 18) + dirx * sp, vx: VIND.x * 0.7 + dirx * 2, vy: VIND.y * 0.7 + diry * 2, r: 5 + Math.random() * 5, age: 0, liv: 14 + Math.random() * 6, a: 0.42, col: '205,200,190', vaxt: 0.9 }); }
      if (synlig(e.x, e.y)) kanonljud(e.x, e.y, Math.min(5, n), t !== 'bredsida' || n > 4);
    } else if (t === 'plask') { fx.push({ typ: 'kolumn', x: e.x, y: e.y, age: 0, liv: 1.4, stor: e.cal > 60 ? 1.3 : 1 }); fx.push({ typ: 'ring', x: e.x, y: e.y, age: 0, liv: 1.6 }); if (synlig(e.x, e.y) && Math.random() < 0.5) plaskljud(e.x, e.y); }
    else if (t === 'jord') { for (var j = 0; j < 5; j++) fx.push({ typ: 'jord', x: e.x + (Math.random() - 0.5) * 8, y: e.y + (Math.random() - 0.5) * 8, age: 0, liv: 2 }); }
    else if (t === 'traff') { for (var q = 0; q < 10; q++) fx.push({ typ: 'flisa', x: e.x, y: e.y, vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20, age: 0, liv: 1 + Math.random(), rv: (Math.random() - 0.5) * 12 }); rok.push({ x: e.x, y: e.y, vx: VIND.x, vy: VIND.y, r: 3, age: 0, liv: 6, a: 0.35, col: '60,55,50', vaxt: 1 }); if (synlig(e.x, e.y)) kraschljud(e.x, e.y, 0.3); if (e.a === 'tacuari') { skak = Math.max(skak, 0.4); toast('Träff på Tacuarí, i ' + ZON[e.zon] + '!', 'ont'); } }
    else if (t === 'panna') { fx.push({ typ: 'blixt', x: e.x, y: e.y, age: 0, liv: 0.6, r: 70 }); for (var p2 = 0; p2 < 20; p2++) rok.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 6, vy: (Math.random() - 0.5) * 6, r: 4, age: 0, liv: 8, a: 0.5, col: '230,235,240', vaxt: 2 }); toast('En kula slår igenom pannan på ' + namn(e.a) + '. Ångan väller ut.', 'ont'); if (A) kraschljud(e.x, e.y, 1); }
    else if (t === 'ramning') { for (var r = 0; r < 24; r++) fx.push({ typ: 'flisa', x: e.x, y: e.y, vx: (Math.random() - 0.5) * 28, vy: (Math.random() - 0.5) * 28, age: 0, liv: 1.4 + Math.random(), rv: (Math.random() - 0.5) * 14 }); fx.push({ typ: 'ring', x: e.x, y: e.y, age: 0, liv: 1.5, str: 20 }); kraschljud(e.x, e.y, Math.min(1, e.kraft / 3)); var A2 = S.hitta(B, e.a), B2 = S.hitta(B, e.b); if (A2 && B2 && A2.sida !== B2.sida && e.kraft > 1) toast(namn(e.a) + ' och ' + namn(e.b) + ' går ihop med ett brak!', 'ont'); if (e.a === 'tacuari' || e.b === 'tacuari') skak = Math.max(skak, Math.min(1.2, e.kraft / 2)); }
    else if (t === 'aentring') { toast(namn(e.a) + ' lägger sig långsides med ' + namn(e.b) + '. Soldaterna äntrar!'); hurra(e.x, e.y); }
    else if (t === 'erovrad') { toast(namn(e.b) + ' är erövrad av ' + namn(e.a) + '! Paraguays flagga hissas.'); hurra(e.x, e.y); klocka(3, panOf(e.x, e.y)); }
    else if (t === 'aentringBryts' && e.avvisad) toast('Äntringen av ' + namn(e.b) + ' slås tillbaka.', 'ont');
    else if (t === 'sjunker') { for (var v = 0; v < 18; v++) fx.push({ typ: 'vrak', x: e.x + (Math.random() - 0.5) * 30, y: e.y + (Math.random() - 0.5) * 20, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, age: 0, liv: 40 }); fx.push({ typ: 'ring', x: e.x, y: e.y, age: 0, liv: 3, str: 10 }); toast(e.chata ? 'En kanonpråm sjunker. Besättningen simmar mot stranden.' : namn(e.a) + ' tar in vatten och sjunker. Besättningen tar sig i land.', e.sida === 'py' ? 'ont' : ''); if (A) plaskljud(e.x, e.y); }
    else if (t === 'grund') { for (var gj = 0; gj < 6; gj++) fx.push({ typ: 'jord', x: e.x + (Math.random() - 0.5) * 16, y: e.y + (Math.random() - 0.5) * 16, age: 0, liv: 3 }); if (e.permanent) toast(namn(e.a) + ' går på grund i full fart och sitter fast!'); else if (e.a === 'tacuari') toast('Tacuarí går på grund! Backa loss när det går.', 'ont'); }
    else if (t === 'loss') { if (synlig(e.x, e.y) || e.a === 'amazonas') toast(namn(e.a) + ' lättar ankar.'); }
    else if (t === 'barroso') { toast('Barroso på Amazonas sätter full fart. Han tänker ramma!', 'ont'); klocka(2, 0); }
    else if (t === 'flytt') { if (e.sida === 'br') toast(namn(e.a) + ' drar sig tillbaka nedströms.'); }
  });
}

// ═════════ Resultat ═════════
var resultatVisat = false;
function visaResultat() {
  if (!B || !B.slut || resultatVisat) return; resultatVisat = true;
  var r = B.slut, g = r.grad;
  try { if (!TEST) localStorage.setItem('falttag_riachuelo_slag', JSON.stringify(r)); } catch (e) {}
  if (FT.UI && FT.UI.sattRes && !TEST) FT.UI.sattRes('riachuelo', g);
  if (FT.Tal && r.orsak !== 'tacuari') FT.Tal.spela('sjo_slut', { avbryt: true });
  function lista(l, tom) { return l.length ? l.join(', ') : tom; }
  var orsak = r.orsak === 'tacuari' ? 'Tacuarí är förlorad, och med henne kommendör Meza. Flottan bryter striden.' : r.orsak === 'brborta' ? 'Den brasilianska eskadern är slagen.' : r.orsak === 'pyborta' ? 'Den paraguayanska flottan är slut.' : 'Striden ebbar ut.';
  var text = g === 'lysande' ? 'Riachuelo blir Paraguays seger. Paraná ligger öppen söderut.' : g === 'seger' ? 'Paraguay vinner slaget, men blockaden är inte bruten för gott.' : g === 'taktisk' ? 'Ingen av sidorna vinner något avgörande. Båda flottorna haltar hem.' : 'Slaget är förlorat, som i verkligheten. Blockaden sluter sig om Paraguay.';
  ruta('<div class="mh-dag">' + S.MOMENT.namn + '</div><h2 class="m-' + g + '" style="border:0;font-size:28px;margin:6px 0">' + FT.GRAD[g] + '</h2>' +
    '<p class="mh-text">' + orsak + ' ' + text + '</p>' +
    '<ul><li><b>Brasilien:</b> sänkta: ' + lista(r.br.sankta, 'inga') + '. Erövrade: ' + lista(r.br.erovrade, 'inga') + '. På grund: ' + lista(r.br.grund, 'inga') + (r.br.flydda.length ? '. Flydde: ' + r.br.flydda.join(', ') : '') + '.</li>' +
    '<li><b>Paraguay:</b> förlorade: ' + lista(r.py.sankta, 'inga') + '. Kanonpråmar förlorade i slaget: ' + r.pramarForlorade + '.</li></ul>' +
    '<p class="m-liten">Skott: Paraguay ' + r.stat.skottPy + ' (' + r.stat.traffPy + ' träffar), Brasilien ' + r.stat.skottBr + ' (' + r.stat.traffBr + ' träffar). I verkligheten förlorade Paraguay fyra ångare och alla pråmar, och Brasilien förlorade Jequitinhonha. Kommendör Meza sårades och dog några dagar senare.</p>' +
    '<button class="knapp gron" data-sj="igen">Spela om slaget</button><button class="knapp" data-sj="ut">Till fälttåget</button>');
  if (FT.Ljud && !TEST) try { FT.Ljud[g === 'nederlag' || g === 'taktisk' ? 'sorg' : 'fanfar'](); } catch (e) {}
}
function klick(akt) {
  ljudStart();
  if (akt === 'strategi') visaFlottan();
  else if (akt === 'anfall') { stangRuta(); S.starta(B); resultatVisat = false; klocka(3, 0); toast('Till anfall! Kommendör Meza hissar signalen.'); if (FT.Tal) FT.Tal.spela('sjo_anfall', { avbryt: true }); if (B.doktrin === 'ai' && aiSamtycke) anropaAI(false); }
  else if (akt === 'tillbaka') { stangRuta(); if (B.doktrin === 'ai' && aiSamtycke && !aiFlyg) aiTimer = 14; }
  else if (akt === 'igen') { stangRuta(); var dok = B.doktrin, kap = B.kaptener; SU.starta({}); B.doktrin = dok; B.kaptener = kap; }
  else if (akt === 'ut') { stangRuta(); B = null; if (FT.UI && FT.UI.tillKampanj) FT.UI.tillKampanj(); }
}
function telegraf(o) { var t = S.spelare(B); if (!t || !B || B.fas === 'slut') return; if (t.ord !== o) klocka(o === 0 ? 2 : o === 1 ? 1 : o - 1, 0); t.ord = o; panelRam(); }
function roder(v) { var t = S.spelare(B); if (!t) return; t.rodMal = klamp(v, -1, 1); }

// ═════════ Koppling ═════════
function init() {
  if (!$('s-sjo')) return;
  duk = $('sj-duk');
  duk.addEventListener('pointerdown', pekNer); duk.addEventListener('pointermove', pekFlytt); duk.addEventListener('pointerup', pekUpp); duk.addEventListener('pointercancel', pekUpp);
  duk.addEventListener('wheel', function (e) { if (!B) return; e.preventDefault(); manuell = tid; var r = duk.getBoundingClientRect(), sx = e.clientX - r.left, sy = e.clientY - r.top, w = V(sx, sy); cam.z = klamp(cam.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), fit, fit * 8); cam.x = w[0] - (sx - cw / 2) / cam.z; cam.y = w[1] - (sy - ch / 2) / cam.z; klampCam(); }, { passive: false });
  $('sj-tel').innerHTML = S.ORD.map(function (o, k) { return '<button data-o="' + k + '">' + o + '</button>'; }).join('') + '<span class="rs-nal" id="sj-nal"></span>';
  $('sj-tel').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { ljudStart(); telegraf(+b.dataset.o); } });
  var rv = $('sj-roder');
  rv.addEventListener('input', function () { rv._drar = true; roder(+rv.value / 100); });
  rv.addEventListener('change', function () { rv._drar = false; });
  $('sj-bb').onclick = function () { var t = S.spelare(B); if (t) roder(Math.round((t.rodMal - 0.25) * 4) / 4); };
  $('sj-sb').onclick = function () { var t = S.spelare(B); if (t) roder(Math.round((t.rodMal + 0.25) * 4) / 4); };
  $('sj-mid').onclick = function () { roder(0); };
  $('sj-eldB').onclick = function () { ljudStart(); if (B && B.fas === 'strid') S.eld(B, S.spelare(B), 'bab'); };
  $('sj-eldS').onclick = function () { ljudStart(); if (B && B.fas === 'strid') S.eld(B, S.spelare(B), 'sty'); };
  $('sj-loss').onclick = function () { S.backaLoss(B, S.spelare(B)); };
  $('sj-aentra').onclick = function () { if (B && B.fas === 'strid') { S.aentra(B, S.spelare(B)); panelRam(); } };
  $('sj-flottan').onclick = function () { if (B && B.fas !== 'slut') visaFlottan(); };
  $('sj-ruta').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && b.dataset.sj) klick(b.dataset.sj); });
  $('sj-paus').onclick = function () { if (!B) return; paus = !paus; panelRam(); };
  $('sj-snabb').onclick = function () { snabb = !snabb; panelRam(); };
  $('sj-ljud').onclick = function () { ljudPa = !ljudPa; try { localStorage.setItem('falttag_resa_ljud', ljudPa ? 'pa' : 'av'); } catch (e) {} if (!ljudPa && A) { A.ac.close(); A = null; } else ljudStart(); panelRam(); };
  $('sj-ut').onclick = function () { klick('ut'); };
  document.addEventListener('keydown', function (e) { if (!B || $('s-sjo').style.display === 'none' || $('sj-ruta').style.display !== 'none') return; var t = S.spelare(B); if (!t) return; if (e.key === 'ArrowLeft') roder(t.rodMal - 0.25); else if (e.key === 'ArrowRight') roder(t.rodMal + 0.25); else if (e.key === 'ArrowUp') telegraf(Math.min(4, t.ord + 1)); else if (e.key === 'ArrowDown') telegraf(Math.max(0, t.ord - 1)); else if (e.key === 'q') S.eld(B, t, 'bab'); else if (e.key === 'e') S.eld(B, t, 'sty'); });
  window.addEventListener('resize', function () { if ($('s-sjo').style.display !== 'none') { storlek(); klampCam(); } });
  if (window.ResizeObserver) new ResizeObserver(function () { if ($('s-sjo').style.display !== 'none' && ($('sj-box').clientWidth !== cw || $('sj-box').clientHeight !== ch)) { storlek(); klampCam(); } }).observe($('sj-box'));
  document.addEventListener('visibilitychange', function () { if (document.hidden && B && B.fas === 'strid') { paus = true; panelRam(); } });
  if (FT.SjoAI) FT.SjoAI.onFormaga = function () { if ($('sj-ruta').style.display !== 'none' && $('sj-doktrin')) visaFlottan(); };
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

SU._test = { B: function () { return B; }, steg: function (n, dt) { for (var i = 0; i < n; i++) ramSteg(dt || 0.05); rita(); }, rita: rita, klick: klick, telegraf: telegraf, roder: roder, cam: cam, folj: function (v) { folj = v; }, ai: function (o) { B.aiOrder = o; }, prat: function (id, t) { prat.push({ id: id, text: t, t: tid }); }, resultat: function () { return B.slut; } };
})();
