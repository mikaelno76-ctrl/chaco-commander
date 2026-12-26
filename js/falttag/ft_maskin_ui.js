/* Fälttåget – maskinrummet på skärmen: genomskärning av Yberás ångmaskin, zoom in på delarna,
   syntetiserat ljud med riktning (gnissel, knaster, pys, knack, pumpens klick), ljudtexter,
   läroläge med förklaringar och ljudprov. Reglerna ligger i ft_maskin.js. */
(function () {
'use strict';
var FT = window.FT, MK = FT.Maskin, MU = FT.MaskinUI = {};
function $(id) { return document.getElementById(id); }
var TEST = /[?&]test=1/.test(location.search), SEK_PER_MIN = 1.5;
var S = null, lage = 'lara', zon = null, cam = { x: 0, y: 0, z: 1 }, camMal = null, dpr = 1, cw = 0, ch = 0, senast = 0, fas = 0, varv = 0, tid = 0;
var ljudtext = false, rad = [], toastT = 0, klarCb = null, lyssnar = null;
var VW = 1000, VH = 560;
var ZON = { eld: { x: 0, y: 330, w: 290, h: 220 }, panna: { x: 270, y: 80, w: 240, h: 280 }, pump: { x: 400, y: 360, w: 150, h: 150 }, cyl: { x: 545, y: 235, w: 200, h: 160 }, glid: { x: 705, y: 265, w: 160, h: 130 }, vev: { x: 835, y: 225, w: 170, h: 200 } };
var PAN = { eld: -0.8, panna: -0.4, pump: -0.15, cyl: 0.25, glid: 0.5, vev: 0.85 };

// ═════════ Ljud ═════════
var A = null;
function ljudStart() {
  if (A) { if (A.ac.state === 'suspended') A.ac.resume(); return; }
  var ac; try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  var n = ac.sampleRate * 2, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), last = 0;
  for (var i = 0; i < n; i++) { var w = Math.random() * 2 - 1; d[i] = w; }
  var bb = ac.createBuffer(1, n, ac.sampleRate), dd = bb.getChannelData(0);
  for (i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; dd[i] = last * 3.5; }
  var master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
  function slinga(buf, typ, f, q, pan) {
    var s = ac.createBufferSource(); s.buffer = buf; s.loop = true;
    var fl = ac.createBiquadFilter(); fl.type = typ; fl.frequency.value = f; fl.Q.value = q;
    var g = ac.createGain(); g.gain.value = 0; var p = ac.createStereoPanner ? ac.createStereoPanner() : null;
    s.connect(fl); fl.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(master); } else g.connect(master);
    s.start(); return g;
  }
  A = { ac: ac, b: b, master: master,
    mull: slinga(bb, 'lowpass', 140, 0.7, 0), pysPack: slinga(b, 'highpass', 3200, 0.5, PAN.cyl), pysFlans: slinga(b, 'highpass', 2800, 0.5, -0.35),
    ventil: slinga(b, 'bandpass', 1400, 0.6, -0.45), eld: slinga(bb, 'bandpass', 500, 0.8, PAN.eld), koka: slinga(b, 'bandpass', 380, 3, -0.4), nasta: 0 };
}
function knall(t, f, dur, vol, pan, typ) {
  var ac = A.ac, o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null;
  o.type = typ || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f * 0.5), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(A.master); } else g.connect(A.master); o.start(t); o.stop(t + dur + 0.05);
}
function brus(t, f, q, dur, vol, pan, typ) {
  var ac = A.ac, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null;
  s.buffer = A.b; fl.type = typ || 'bandpass'; fl.frequency.value = f; fl.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(A.master); } else g.connect(A.master);
  s.start(t, Math.random() * 1.5, dur + 0.05);
}
function gnissel(t, f, vol, pan) {
  var ac = A.ac, o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null;
  o.type = 'triangle'; o.frequency.value = f; lfo.frequency.value = 23; lg.gain.value = f * 0.06; lfo.connect(lg); lg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.05); g.gain.linearRampToValueAtTime(vol * 0.7, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
  o.connect(g); if (p) { p.pan.value = pan; g.connect(p); p.connect(A.master); } else g.connect(A.master);
  o.start(t); lfo.start(t); o.stop(t + 0.4); lfo.stop(t + 0.4);
}
// Ljudbilden följer maskinens tillstånd. L = MK.ljud(S) eller ett ljudprov.
function ljudUppdatera(L, rpm) {
  if (!A) return;
  var ac = A.ac, nu = ac.currentTime, k = 0.15;
  A.mull.gain.setTargetAtTime(0.05 + 0.25 * L.fart, nu, k);
  A.pysPack.gain.setTargetAtTime(0.11 * L.pysPack, nu, k); A.pysFlans.gain.setTargetAtTime(0.09 * L.pysFlans, nu, k);
  A.ventil.gain.setTargetAtTime(L.ventil ? 0.22 : 0, nu, 0.08); A.eld.gain.setTargetAtTime(0.06 + 0.04 * L.knaster, nu, k); A.koka.gain.setTargetAtTime(L.koka ? 0.05 : 0, nu, k);
  // händelser per varv: planera en bit framåt
  var period = rpm > 0 ? 60 / rpm : 0;
  if (!period) { A.nasta = nu + 0.2; }
  else {
    if (A.nasta < nu) A.nasta = nu + 0.05;
    while (A.nasta < nu + 0.25) {
      var t = A.nasta;
      brus(t, 520, 0.8, 0.22, 0.22 * L.fart, 0.3, 'lowpass'); brus(t + period / 2, 520, 0.8, 0.22, 0.2 * L.fart, 0.3, 'lowpass');
      brus(t + period * 0.3, 900, 0.6, 0.18, 0.12 * L.fart, 0.9, 'lowpass');
      if (L.gnisselGlid > 0.05) { gnissel(t + period * 0.02, 2350, 0.07 * L.gnisselGlid, PAN.glid); gnissel(t + period * 0.52, 2450, 0.07 * L.gnisselGlid, PAN.glid); }
      if (L.gnisselVev > 0.05) gnissel(t + period * 0.25, 1350, 0.09 * L.gnisselVev, PAN.vev);
      if (L.knack > 0.05) { knall(t + period * 0.75, 95, 0.12, 0.45 * L.knack, PAN.vev); brus(t + period * 0.75, 1800, 1, 0.05, 0.2 * L.knack, PAN.vev); }
      if (L.pump) { brus(t + period * 0.1, 2600, 4, 0.035, 0.18, PAN.pump); knall(t + period * 0.1, 700, 0.04, 0.05, PAN.pump, 'square'); }
      A.nasta += period;
    }
  }
  var pops = L.knaster > 0.5 ? 7 : 1.2;
  for (var i = 0; i < 3; i++) if (Math.random() < pops * 0.03) { var tt = nu + Math.random() * 0.1; brus(tt, 2500 + Math.random() * 2500, 1, 0.03 + Math.random() * 0.04, L.knaster > 0.5 ? 0.35 : 0.12, PAN.eld); if (L.knaster > 0.5 && Math.random() < 0.3) brus(tt, 6000, 0.6, 0.25, 0.08, PAN.eld, 'highpass'); }
  if (L.knarr > 0 && Math.random() < 0.02 * L.knarr) knall(nu + 0.05, 55 + Math.random() * 20, 0.7, 0.25 * L.knarr, -0.4, 'sawtooth');
}
function ljudTyst() { if (A) ljudUppdatera({ fart: 0, pysPack: 0, pysFlans: 0, ventil: false, knaster: 0, koka: 0, gnisselGlid: 0, gnisselVev: 0, knack: 0, pump: false, knarr: 0 }, 0); }

// ═════════ Start ═════════
MU.starta = function (klar) {
  klarCb = klar || null; lage = 'lara'; S = MK.nytt({ niva: FT.UI.niva(), seed: TEST ? 4242 : undefined }); zon = null; rad = []; ljudtext = TEST;
  FT.UI.visa('s-maskin'); storlek(); cam = helCam(); camMal = null; panel();
  senast = performance.now(); if (!TEST) requestAnimationFrame(loop);
};
function storlek() {
  var box = $('mk-box'); dpr = Math.min(window.devicePixelRatio || 1, 2.5); cw = box.clientWidth; ch = box.clientHeight;
  var d = $('mk-duk'); d.width = Math.round(cw * dpr); d.height = Math.round(ch * dpr); d.style.width = cw + 'px'; d.style.height = ch + 'px';
}
function helCam() { var z = Math.min(cw / VW, ch / VH); return { x: VW / 2, y: VH / 2, z: z }; }
function zonCam(r) { var z = Math.min(cw / r.w, ch / r.h) * 0.92; return { x: r.x + r.w / 2, y: r.y + r.h / 2, z: z }; }
function tittaPa(z) { zon = z; camMal = z ? zonCam(ZON[z]) : helCam(); panel(); }

// ═════════ Loop ═════════
function loop() {
  if ($('s-maskin').style.display === 'none') { ljudTyst(); return; }
  var nu = performance.now(), dt = Math.min(0.1, (nu - senast) / 1000); senast = nu;
  MU.steg(dt); rita(); requestAnimationFrame(loop);
}
MU.steg = function (dt) {
  tid += dt;
  var L;
  if (lage === 'spel' && !S.over) {
    var n0 = S.logg.length;
    MK.steg(S, dt / SEK_PER_MIN);
    for (var i = n0; i < S.logg.length; i++) toast(S.logg[i].text, S.logg[i].typ);
    if (S.over) slut();
    L = MK.ljud(S);
  } else if (lage === 'lara' && lyssnar) { L = lyssnar.L; if (tid > lyssnar.till) lyssnar = null; }
  else L = { fart: lage === 'lara' ? 0.8 : 0, pysPack: 0, pysFlans: 0, ventil: false, knaster: 0.12, koka: 0, gnisselGlid: 0, gnisselVev: 0, knack: 0, pump: lage === 'lara', knarr: 0 };
  var rpm = 26 * (L.fart || 0);
  varv += dt * rpm / 60; fas = (varv % 1) * Math.PI * 2;
  ljudUppdatera(L, rpm);
  if (camMal) { var k = Math.min(1, dt * 6); cam.x += (camMal.x - cam.x) * k; cam.y += (camMal.y - cam.y) * k; cam.z += (camMal.z - cam.z) * k; if (Math.abs(camMal.z - cam.z) < 0.001) camMal = null; }
  if (lage === 'spel' && Math.floor(tid * 4) % 2 === 0) { hud(); if (zon) panel(); }
  MU._L = L;
};
function toast(text, typ) { var t = $('mk-toast'); t.textContent = text; t.className = 'pa ' + (typ || ''); clearTimeout(toastT); toastT = setTimeout(function () { t.className = ''; }, 4200); }

// ═════════ Panel och HUD ═════════
function hud() {
  if (!S) return;
  var eta = MK.eta(S), f = MK.forsening(S);
  $('mk-klocka').textContent = MK.klocka(S.t);
  $('mk-eta').textContent = lage === 'spel' ? 'Framme ≈ ' + (eta > 600 ? '—' : MK.klocka(eta)) : 'Avgång 02.00';
  $('mk-eta').className = eta <= 180 ? 'gron' : eta <= 240 ? 'gul' : 'rod';
  $('mk-forsen').textContent = f > 1 ? 'Försenad ' + Math.round(f) + ' min' + (f > MK.LAMNAS - 20 ? ' · Meza otålig!' : '') : 'I tid';
  $('mk-forsen').className = f > MK.LAMNAS - 20 ? 'rod' : '';
  $('mk-farg').style.width = Math.min(100, S.km / MK.STRACKA * 100) + '%';
  var l = MU._L || {}, lt = [];
  if (ljudtext && lage === 'spel') {
    if (l.gnisselGlid > 0.05) lt.push('♪ gnissel två gånger per varv, från maskinsidan');
    if (l.gnisselVev > 0.05) lt.push('♪ gnissel en gång per varv, längst till höger');
    if (l.knaster > 0.5) lt.push('♪ fräsande knaster från eldstaden');
    if (l.pysPack > 0.05) lt.push('♪ pysande vid cylindern');
    if (l.pysFlans > 0.05) lt.push('♪ pysande högt upp till vänster');
    if (l.knack > 0.05) lt.push('♪ dunkande knack till höger');
    if (!l.pump && l.fart > 0.02) lt.push('♪ … pumpens klick hörs inte');
    if (l.ventil) lt.push('♪ ventilen blåser av');
    if (l.knarr > 0) lt.push('♪ pannan knakar');
  }
  $('mk-ljudtext').innerHTML = lt.map(function (x) { return '<div>' + x + '</div>'; }).join('');
}
function panel() {
  var h = '';
  if (lage === 'lara') {
    if (zon) {
      h += '<div class="m-rubrik">' + MK.ZON[zon].namn + '</div><div class="mk-text">' + MK.ZON[zon].text + '</div>';
      h += '<button class="knapp liten" data-mk="tillbaka">‹ Hela maskinen</button>';
    } else {
      h += '<div class="m-rubrik">Lär känna maskinen</div><div class="mk-text">Tryck på en del av maskinen för att se hur den fungerar. Lyssna på hur felen låter. Med hörlurar hör du också varifrån ljudet kommer.</div><div class="mk-prov">';
      [['torr_glid', 'Torra glidbanor'], ['torr_vev', 'Torrt vevlager'], ['blot_ved', 'Blöt ved'], ['lacka_pack', 'Läckande packbox'], ['knack', 'Lös kil i vevlagret'], ['pump', 'Pumpen har stannat']].forEach(function (p) { h += '<button class="knapp liten" data-prov="' + p[0] + '">▶ ' + p[1] + '</button>'; });
      h += '</div><button class="knapp gron" data-mk="start">Kasta loss från Humaitá</button>';
    }
  } else if (lage === 'spel') {
    if (zon) {
      h += '<div class="m-rubrik">' + MK.ZON[zon].namn + '</div><div class="m-rapport">' + MK.titta(S, zon).map(function (x) { return '<div class="r' + (x[0] === '+' ? 'p' : x[0] === '-' ? 'm' : 'n') + '">' + x[1] + '</div>'; }).join('') + '</div>';
      for (var id in MK.ATGARD) if (MK.ATGARD[id].zon === zon) h += '<button class="mk-atg" data-atg="' + id + '"' + (MK.kan(S) ? '' : ' disabled') + '>' + MK.ATGARD[id].namn + (MK.ATGARD[id].tid >= 2 ? ' <i>(' + MK.ATGARD[id].tid + ' min)</i>' : '') + '</button>';
      h += '<button class="knapp liten" data-mk="tillbaka">‹ Hela maskinen</button>';
    } else h += '<div class="mk-text">Lyssna. Tryck på den del av maskinen där du tror att felet sitter.</div>';
    if (S.pagaende) h += '<div class="mk-arbete">Arbetar: ' + MK.ATGARD[S.pagaende.id].namn.toLowerCase() + ' …</div>';
  }
  if (h !== panel._sist) { $('mk-panel').innerHTML = h; panel._sist = h; if (lage === 'spel' && zon === 'eld' && S.blot && FT.Tal) FT.Tal.spela('maskin_eldare', { vanta: 90, inteOver: true }); }
  $('mk-lt').textContent = 'Ljudtexter: ' + (ljudtext ? 'på' : 'av');
}
function slut() {
  var b = MK.betyg(S), g = b.grad; zon = null; camMal = helCam();
  if (FT.UI.sparaRes) FT.UI.sparaRes('riachuelo_maskin', g);
  try { localStorage.setItem('falttag_riachuelo_maskin', JSON.stringify(b)); } catch (e) {}
  var text = b.typ === 'explosion' ? (b.orsak === 'tryck' ? 'Pannan på Yberá sprängdes. Någon hade hängt extra vikt på säkerhetsventilen, och ingen märkte att trycket steg förbi det röda strecket.' : 'Pannan på Yberá kokade torr och sprängdes. Matarpumpen hade stannat utan att någon hörde att den tystnat.') :
    b.typ === 'lamnad' ? 'Yberá låg still för länge. Kommendör Meza fortsatte med de andra åtta ångarna, precis som i verkligheten. Flottan kom fram i fullt dagsljus, och elden öppnades 9.25.' :
    'Yberá och flottan når Riachuelo ' + b.ankomst + '. ' + (b.overraskning === 3 ? 'Det är fortfarande mörkt. De brasilianska besättningarna sover i land, och fartygen ligger med kalla pannor. Äntring är möjlig.' : b.overraskning === 2 ? 'Gryningen har inte kommit än. Brasilianarna har just börjat vakna, men pannorna är kalla.' : b.overraskning === 1 ? 'Det ljusnar. Brasilianarna ser er komma och springer till fartygen.' : 'Det är fullt dagsljus. Ingen överraskning, precis som i verkligheten.');
  var s = b.stat, snitt = s.sekunderTillFix.length ? Math.round(s.sekunderTillFix.reduce(function (a, c) { return a + c; }, 0) / s.sekunderTillFix.length) : 0;
  $('mk-res').innerHTML = '<div class="mh-dag">Riachuelo, del 1: Maskinrummet</div><h2 class="m-' + g + '" style="border:0;font-size:28px">' + FT.GRAD[g] + '</h2><p class="mh-text">' + text + '</p>' +
    '<p class="m-liten">Fel som uppstod: ' + s.fel + ' · rätt åtgärdade: ' + s.ratt + (s.ratt ? ' · i snitt efter ' + snitt + ' minuter' : '') + ' · onödiga åtgärder: ' + s.fel_atgard + '.</p>' +
    '<p class="m-liten">Ankomst senast 05.00 ger full överraskning, senast 06.00 god, senast 07.15 liten. I verkligheten gick Yberás maskin sönder och elden öppnades först 9.25. I del 2 styr du flottan genom flodkrökarna, och tiden ni tappar där läggs till.</p>' +
    (FT.ResaUI ? '<button class="knapp gron" data-mk="del2">Vidare till del 2: Resan nerför floden ›</button>' : '') + '<button class="knapp' + (FT.ResaUI ? '' : ' gron') + '" data-mk="igen">Försök igen</button><button class="knapp" data-mk="ut">Till fälttåget</button>';
  $('mk-res').style.display = ''; ljudTyst();
  if (FT.Ljud) FT.Ljud[g === 'nederlag' ? 'sorg' : 'fanfar']();
  if (FT.Tal && b.typ !== 'explosion' && b.typ !== 'lamnad' && (g === 'lysande' || g === 'seger')) setTimeout(function () { FT.Tal.spela('maskin_framme'); }, 1800);
}

// ═════════ Ritning ═════════
function W(x, y) { return [(x - cam.x) * cam.z + cw / 2, (y - cam.y) * cam.z + ch / 2]; }
function rita() {
  var d = $('mk-duk'), c = d.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#120c06'; c.fillRect(0, 0, cw, ch);
  c.save(); c.translate(cw / 2, ch / 2); c.scale(cam.z, cam.z); c.translate(-cam.x, -cam.y); c.lineCap = 'round'; c.lineJoin = 'round';
  scen(c);
  c.restore();
  if (lage === 'lara' && !zon) etiketter(c);
}
var L0 = { gnisselGlid: 0, gnisselVev: 0, knaster: 0.12, pysPack: 0, pysFlans: 0, knack: 0, pump: true, ventil: false, knarr: 0, koka: 0, fart: 0.8 };
function scen(c) {
  var L = MU._L || L0, st = S || {}, t = tid, i;
  // skrov: plankor, spant, däcksbalkar
  var g = c.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#2c1d10'); g.addColorStop(1, '#1d130a'); c.fillStyle = g; c.fillRect(-200, -100, VW + 400, VH + 200);
  c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1.5; for (var y = 40; y < VH; y += 26) { c.beginPath(); c.moveTo(-200, y); c.lineTo(VW + 200, y); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,0.25)'; for (var x = 30; x < VW; x += 110) c.fillRect(x, 0, 16, VH);
  c.fillStyle = '#3a2614'; c.fillRect(-200, -100, VW + 400, 130); c.fillStyle = '#2a1a0c'; for (x = 0; x < VW; x += 90) c.fillRect(x, 0, 24, 40);
  // lampan
  var sv = Math.sin(t * 0.9) * 0.08, lx = 520 + Math.sin(sv) * 60, ly = 30 + Math.cos(sv) * 60;
  var lg = c.createRadialGradient(lx, ly + 10, 5, lx, ly + 10, 420); lg.addColorStop(0, 'rgba(255,200,120,0.22)'); lg.addColorStop(1, 'rgba(255,170,80,0)'); c.fillStyle = lg; c.fillRect(-200, -100, VW + 400, VH + 200);
  c.strokeStyle = '#111'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(520, 30); c.lineTo(lx, ly); c.stroke(); c.fillStyle = '#ffd88a'; c.beginPath(); c.arc(lx, ly + 8, 7, 0, 7); c.fill(); c.strokeStyle = '#4a3a20'; c.lineWidth = 2; c.strokeRect(lx - 8, ly - 2, 16, 20);
  // golv och slagvatten
  c.fillStyle = '#2e1f10'; c.fillRect(-200, 500, VW + 400, 120); c.strokeStyle = 'rgba(0,0,0,0.4)'; for (x = -200; x < VW + 200; x += 40) { c.beginPath(); c.moveTo(x, 500); c.lineTo(x, 620); c.stroke(); }
  c.fillStyle = 'rgba(70,90,90,0.35)'; c.beginPath(); c.ellipse(60, 512, 70, 6, 0, 0, 7); c.fill();
  // hjulhuset med flodvatten
  c.save(); c.beginPath(); c.rect(780, 120, 260, 400); c.clip();
  g = c.createLinearGradient(0, 120, 0, 520); g.addColorStop(0, '#0b1418'); g.addColorStop(0.75, '#0f2026'); g.addColorStop(0.76, '#173038'); g.addColorStop(1, '#0c1a1f'); c.fillStyle = g; c.fillRect(780, 120, 260, 400);
  var vinkel = -varv * Math.PI * 2 * 0.5;
  c.strokeStyle = '#4a3420'; c.lineWidth = 9; c.beginPath(); c.arc(920, 330, 180, 0, 7); c.stroke(); c.lineWidth = 5; c.beginPath(); c.arc(920, 330, 110, 0, 7); c.stroke();
  for (i = 0; i < 12; i++) { var a = vinkel + i * Math.PI / 6, cx = 920 + Math.cos(a) * 185, cy = 330 + Math.sin(a) * 185; c.strokeStyle = '#3a2816'; c.lineWidth = 5; c.beginPath(); c.moveTo(920 + Math.cos(a) * 40, 330 + Math.sin(a) * 40); c.lineTo(cx, cy); c.stroke(); c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = '#5a3e22'; c.fillRect(-6, -26, 18, 52); c.restore(); if (cy > 470 && L.fart > 0.05) { c.fillStyle = 'rgba(210,230,235,0.5)'; c.beginPath(); c.arc(cx + 10, 478 - Math.random() * 8, 6 + Math.random() * 8, 0, 7); c.fill(); } }
  c.restore();
  c.strokeStyle = '#1a1008'; c.lineWidth = 8; c.strokeRect(780, 120, 260, 400);
  // skorstenen
  c.fillStyle = '#26221e'; c.fillRect(170, -100, 44, 280); c.fillStyle = '#3a342e'; c.fillRect(176, -100, 8, 280);
  // pannan
  var px = 140, py = 170, pw = 290, ph = 300;
  g = c.createLinearGradient(px, 0, px + pw, 0); g.addColorStop(0, '#3a3430'); g.addColorStop(0.5, '#56504a'); g.addColorStop(1, '#2e2a26');
  c.fillStyle = g; rundRekt(c, px, py, pw, ph, 30); c.fill(); c.strokeStyle = '#1c1916'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#7a7268'; for (x = px + 18; x < px + pw - 10; x += 22) { c.beginPath(); c.arc(x, py + 14, 2.4, 0, 7); c.fill(); c.beginPath(); c.arc(x, py + ph - 14, 2.4, 0, 7); c.fill(); }
  for (y = py + 40; y < py + ph - 30; y += 22) { c.beginPath(); c.arc(px + 12, y, 2.4, 0, 7); c.fill(); }
  c.fillStyle = '#4a443e'; c.fillRect(260, 128, 52, 48); c.strokeStyle = '#1c1916'; c.strokeRect(260, 128, 52, 48);
  // eldstaden
  var flamma = st.blot ? 0.45 : st.spjall ? 0.55 : 1, fx = 150, fy = 375;
  c.fillStyle = '#100a06'; rundRekt(c, fx, fy, 110, 72, 8); c.fill();
  for (i = 0; i < 9; i++) { var fh = (24 + Math.sin(t * 9 + i * 1.7) * 9) * flamma + 8, fxx = fx + 12 + i * 11; var fg = c.createLinearGradient(0, fy + 70, 0, fy + 70 - fh); fg.addColorStop(0, st.blot ? '#d0401a' : '#ffcc55'); fg.addColorStop(0.6, st.blot ? '#a02a10' : '#ff7a20'); fg.addColorStop(1, 'rgba(255,60,10,0)'); c.fillStyle = fg; c.beginPath(); c.moveTo(fxx - 7, fy + 70); c.quadraticCurveTo(fxx + Math.sin(t * 7 + i) * 4, fy + 70 - fh * 1.2, fxx + 7, fy + 70); c.fill(); }
  var gl = c.createRadialGradient(fx + 55, fy + 40, 10, fx + 55, fy + 40, 170); gl.addColorStop(0, 'rgba(255,140,40,' + 0.28 * flamma + ')'); gl.addColorStop(1, 'rgba(255,100,20,0)'); c.fillStyle = gl; c.fillRect(fx - 150, fy - 130, 410, 300);
  if (st.blot) for (i = 0; i < 5; i++) { var k = (t * 0.4 + i / 5) % 1; c.fillStyle = 'rgba(60,56,52,' + (0.5 * (1 - k)) + ')'; c.beginPath(); c.arc(fx + 20 + i * 18 - k * 40, fy - 4 - k * 90, 8 + k * 20, 0, 7); c.fill(); }
  c.fillStyle = '#1e1a16'; c.save(); c.translate(fx, fy); c.rotate(-0.9); c.fillRect(-4, 0, 6, 72); c.restore();
  c.strokeStyle = '#6a625a'; c.lineWidth = 3; c.strokeRect(fx, fy, 110, 72);
  // vedlårar
  c.fillStyle = '#3a2a18'; c.fillRect(0, 410, 120, 90); c.fillStyle = '#4a3820'; c.fillRect(0, 404, 120, 8);
  for (i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#a07a48' : '#8a6438'; c.beginPath(); c.ellipse(16 + (i % 3) * 32, 425 + Math.floor(i / 3) * 18, 14, 7, 0, 0, 7); c.fill(); c.fillStyle = '#c89a62'; c.beginPath(); c.ellipse(16 + (i % 3) * 32, 425 + Math.floor(i / 3) * 18, 6, 4, 0, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(200,190,160,0.5)'; c.fillRect(0, 398, 120, 8);
  c.fillStyle = '#f2e6c0'; c.font = 'italic 11px Georgia'; c.textAlign = 'center'; c.fillText('torr ved', 60, 395);
  c.fillStyle = '#2a2a24'; c.fillRect(0, 462, 120, 38);
  for (i = 0; i < 4; i++) { c.fillStyle = '#4e4a38'; c.beginPath(); c.ellipse(18 + i * 28, 478, 13, 6, 0, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(150,180,200,0.8)'; for (i = 0; i < 4; i++) { var dk = (t * 0.8 + i * 0.27) % 1; c.beginPath(); c.arc(20 + i * 28, 484 + dk * 18, 1.8, 0, 7); c.fill(); }
  c.fillStyle = '#c8d8e0'; c.fillText('blöt ved', 60, 458);
  // eldaren
  var shuv = Math.sin(t * 2.2), ex = 100, ey = 500;
  c.fillStyle = '#16100a'; c.fillRect(ex - 9, ey - 40, 8, 40); c.fillRect(ex + 2, ey - 40, 8, 40);
  c.fillStyle = '#6a2a22'; c.fillRect(ex - 12, ey - 88, 26, 50); c.fillStyle = '#b07a52'; c.beginPath(); c.arc(ex + 1, ey - 100, 11, 0, 7); c.fill(); c.fillStyle = '#e8e0c8'; c.fillRect(ex - 11, ey - 112, 24, 7);
  c.strokeStyle = '#5a4026'; c.lineWidth = 4; c.beginPath(); c.moveTo(ex + 10, ey - 70); c.lineTo(ex + 50 + shuv * 10, ey - 60 - shuv * 25); c.stroke();
  c.fillStyle = '#3a3430'; c.beginPath(); c.ellipse(ex + 55 + shuv * 10, ey - 58 - shuv * 25, 10, 5, -0.3, 0, 7); c.fill();
  if (st.blot) { c.fillStyle = '#4e4a38'; c.beginPath(); c.ellipse(ex + 55 + shuv * 10, ey - 63 - shuv * 25, 9, 4, 0, 0, 7); c.fill(); }
  // manometer
  var P = st.P == null ? 1.8 : st.P, mx = 335, my = 240;
  c.fillStyle = '#b8902e'; c.beginPath(); c.arc(mx, my, 30, 0, 7); c.fill(); c.fillStyle = '#f4ecd6'; c.beginPath(); c.arc(mx, my, 25, 0, 7); c.fill();
  for (i = 0; i <= 6; i++) { var aa = Math.PI * 0.75 + i * Math.PI * 1.5 / 6; c.strokeStyle = i >= 5 ? '#c0281e' : '#2a2a2a'; c.lineWidth = i >= 5 ? 3 : 1.5; c.beginPath(); c.moveTo(mx + Math.cos(aa) * 19, my + Math.sin(aa) * 19); c.lineTo(mx + Math.cos(aa) * 24, my + Math.sin(aa) * 24); c.stroke(); }
  c.strokeStyle = 'rgba(192,40,30,0.7)'; c.lineWidth = 4; c.beginPath(); c.arc(mx, my, 21, Math.PI * 0.75 + Math.PI * 1.5 * 2.5 / 3, Math.PI * 0.75 + Math.PI * 1.5); c.stroke();
  var na = Math.PI * 0.75 + Math.PI * 1.5 * Math.min(1.05, P / 3) + (P > 2.4 ? Math.sin(t * 30) * 0.02 : 0);
  c.strokeStyle = '#111'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + Math.cos(na) * 21, my + Math.sin(na) * 21); c.stroke();
  c.fillStyle = '#111'; c.beginPath(); c.arc(mx, my, 3, 0, 7); c.fill(); c.font = 'bold 6px Arial'; c.fillText('atm', mx, my + 13);
  // vattenståndsglas
  var Wv = st.W == null ? 72 : st.W, gx = 392, gy = 215, gh = 100;
  c.fillStyle = '#8a7030'; c.fillRect(gx - 7, gy - 8, 14, 8); c.fillRect(gx - 7, gy + gh, 14, 8);
  c.fillStyle = 'rgba(200,220,230,0.25)'; c.fillRect(gx - 4, gy, 8, gh); c.fillStyle = Wv < 30 ? 'rgba(220,100,80,0.8)' : 'rgba(110,170,210,0.85)'; c.fillRect(gx - 4, gy + gh * (1 - Wv / 100), 8, gh * Wv / 100);
  if (Wv < 25) { c.fillStyle = 'rgba(255,90,40,' + (0.25 + 0.2 * Math.sin(t * 8)) + ')'; c.fillRect(px + 20, py + 150, pw - 40, 20); }
  // säkerhetsventil
  var lyft = L.ventil ? 3 + Math.sin(t * 40) * 1.5 : 0;
  c.fillStyle = '#8a7030'; c.fillRect(352, 150, 20, 22); c.strokeStyle = '#2a2420'; c.lineWidth = 5; c.beginPath(); c.moveTo(340, 146 - lyft * 0.3); c.lineTo(450, 140 - lyft); c.stroke();
  c.fillStyle = '#2a2420'; c.beginPath(); c.arc(340, 146, 5, 0, 7); c.fill(); c.fillRect(428, 140 - lyft, 18, 20);
  if (st.pset > 2.5) { c.strokeStyle = '#8a7a5a'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(440, 158 - lyft); c.lineTo(440, 180); c.stroke(); c.fillStyle = '#7a6a48'; c.beginPath(); c.ellipse(440, 192, 16, 13, 0, 0, 7); c.fill(); c.strokeStyle = '#555'; c.lineWidth = 2; for (i = 0; i < 3; i++) { c.beginPath(); c.arc(434 + i * 6, 200, 3, 0, 7); c.stroke(); } }
  if (L.ventil) for (i = 0; i < 6; i++) { var vk = (t * 2 + i / 6) % 1; c.fillStyle = 'rgba(235,235,235,' + (0.6 * (1 - vk)) + ')'; c.beginPath(); c.arc(362 + vk * 10, 140 - vk * 90, 6 + vk * 18, 0, 7); c.fill(); }
  // ångrör med fläns
  c.strokeStyle = '#4a443e'; c.lineWidth = 12; c.beginPath(); c.moveTo(286, 128); c.lineTo(286, 108); c.lineTo(630, 108); c.lineTo(630, 262); c.stroke();
  c.strokeStyle = '#6a625a'; c.lineWidth = 3; c.beginPath(); c.moveTo(286, 104); c.lineTo(630, 104); c.stroke();
  c.fillStyle = '#5a524a'; c.fillRect(474, 96, 10, 24); c.fillStyle = '#2a2622'; c.fillRect(477, 98, 4, 4); c.fillRect(477, 114, 4, 4);
  if (L.pysFlans > 0.05) for (i = 0; i < 5; i++) { var fk = (t * 3 + i / 5) % 1; c.fillStyle = 'rgba(240,240,240,' + (0.55 * (1 - fk)) + ')'; c.beginPath(); c.arc(479 + fk * 30, 96 - fk * 40, 4 + fk * 14, 0, 7); c.fill(); }
  // matarpumpen
  var pumpUpp = L.pump ? Math.sin(fas) * 8 : 0, qx = 455, qy = 420;
  c.fillStyle = '#4a443e'; c.fillRect(qx, qy, 34, 60); c.strokeStyle = '#1c1916'; c.lineWidth = 2; c.strokeRect(qx, qy, 34, 60);
  c.fillStyle = '#8a8278'; c.fillRect(qx + 12, qy - 26 + pumpUpp, 10, 30); c.fillStyle = '#2a2622'; c.fillRect(qx + 4, qy - 30 + pumpUpp, 26, 6);
  c.strokeStyle = '#4a443e'; c.lineWidth = 8; c.beginPath(); c.moveTo(qx, qy + 45); c.lineTo(px + pw, qy + 45); c.stroke();
  c.fillStyle = st.pumpOK === false ? '#a0522d' : '#8a7030'; c.beginPath(); c.arc(qx - 14, qy + 45, 9, 0, 7); c.fill();
  // maskinbädd
  c.fillStyle = '#4a3218'; c.fillRect(540, 372, 330, 20); c.fillRect(560, 392, 20, 108); c.fillRect(820, 392, 20, 108);
  // cylindern (genomskuren)
  var kol = Math.cos(fas), kx = 630 + kol * 42;
  c.fillStyle = '#4e4842'; rundRekt(c, 560, 292, 150, 80, 10); c.fill(); c.strokeStyle = '#1c1916'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#25211d'; c.fillRect(572, 304, 126, 56);
  c.fillStyle = 'rgba(230,230,230,' + (0.12 + 0.1 * Math.max(0, kol)) + ')'; c.fillRect(572, 304, kx - 572 - 8, 56);
  c.fillStyle = 'rgba(230,230,230,' + (0.12 + 0.1 * Math.max(0, -kol)) + ')'; c.fillRect(kx + 8, 304, 698 - kx - 8, 56);
  c.fillStyle = '#9a928a'; c.fillRect(kx - 8, 306, 16, 52); c.fillStyle = '#c8c0b6'; c.fillRect(kx - 8, 306, 4, 52);
  // glidventilens kammare
  c.fillStyle = '#5a544e'; c.fillRect(585, 262, 100, 30); c.strokeStyle = '#1c1916'; c.lineWidth = 2; c.strokeRect(585, 262, 100, 30);
  var sl = Math.cos(fas + Math.PI / 2) * 10; c.fillStyle = '#8a8278'; c.fillRect(620 + sl, 270, 30, 14);
  // kolvstång, packbox, korshuvud
  var kh = 760 + kol * 42;
  c.strokeStyle = '#b8b0a6'; c.lineWidth = 7; c.beginPath(); c.moveTo(kx, 332); c.lineTo(kh, 332); c.stroke(); c.strokeStyle = '#e8e0d6'; c.lineWidth = 2; c.beginPath(); c.moveTo(kx, 330); c.lineTo(kh, 330); c.stroke();
  c.fillStyle = '#8a7030'; c.fillRect(708, 318, 18, 28); c.fillStyle = '#6a5420'; c.fillRect(712, 316, 10, 32);
  if (L.pysPack > 0.05) for (i = 0; i < 6; i++) { var pk = (t * 3.5 + i / 6) % 1; c.fillStyle = 'rgba(240,240,240,' + (0.6 * (1 - pk)) + ')'; c.beginPath(); c.arc(724 + pk * 12, 322 - pk * 50 + (i % 2) * 20, 4 + pk * 12, 0, 7); c.fill(); }
  var torrG = st.torr ? st.torr.glid : 0.05;
  c.fillStyle = torrG > 0.33 ? '#6a5040' : '#3a3632'; c.fillRect(726, 312, 120, 7); c.fillRect(726, 345, 120, 7);
  if (torrG <= 0.33) { c.fillStyle = 'rgba(255,240,200,0.35)'; c.fillRect(726, 312, 120, 2); c.fillRect(726, 345, 120, 2); }
  else if (torrG > 0.7) { c.fillStyle = 'rgba(255,120,40,' + (0.25 + 0.2 * Math.sin(t * 6)) + ')'; c.fillRect(726, 311, 120, 9); c.fillRect(726, 344, 120, 9); }
  c.fillStyle = '#7a726a'; c.fillRect(kh - 16, 319, 32, 26); c.strokeStyle = '#1c1916'; c.lineWidth = 2; c.strokeRect(kh - 16, 319, 32, 26);
  // vevstake och vev
  var vx = 920 + Math.cos(fas) * 48 * 0 , ang = fas, cpx = 920 + Math.cos(ang) * 50, cpy = 330 + Math.sin(ang) * 50;
  var skak = st.knack > 0 ? Math.sin(t * 50) * 1.5 * (0.5 + st.knack) * (L.fart > 0.02 ? 1 : 0) : 0;
  c.fillStyle = '#4a3218'; c.fillRect(890 + skak, 360, 60, 30);
  c.fillStyle = '#5a544e'; c.beginPath(); c.arc(920 + skak, 330, 62, 0, 7); c.fill(); c.strokeStyle = '#1c1916'; c.lineWidth = 3; c.stroke();
  c.strokeStyle = '#8a8278'; c.lineWidth = 14; c.beginPath(); c.moveTo(920 + skak, 330); c.lineTo(cpx + skak, cpy); c.stroke();
  c.strokeStyle = '#a8a096'; c.lineWidth = 10; c.beginPath(); c.moveTo(kh, 332); c.lineTo(cpx + skak, cpy); c.stroke(); c.strokeStyle = '#d0c8be'; c.lineWidth = 2; c.beginPath(); c.moveTo(kh, 329); c.lineTo(cpx + skak, cpy - 3); c.stroke();
  c.fillStyle = '#3a3632'; c.beginPath(); c.arc(cpx + skak, cpy, 9, 0, 7); c.fill(); c.fillStyle = '#2a2622'; c.beginPath(); c.arc(920 + skak, 330, 14, 0, 7); c.fill();
  var torrV = st.torr ? st.torr.vev : 0.05;
  c.fillStyle = '#8a7030'; c.fillRect(912 + skak, 254, 16, 16); c.fillStyle = torrV > 0.33 ? '#2a1a0a' : '#d8b048'; c.fillRect(915 + skak, 257, 10, torrV > 0.33 ? 3 : 10);
  if (torrV > 0.7) { c.fillStyle = 'rgba(255,120,40,' + (0.2 + 0.2 * Math.sin(t * 6)) + ')'; c.beginPath(); c.arc(920, 330, 20, 0, 7); c.fill(); }
  if (st.knack > 0) { c.fillStyle = '#a0522d'; c.fillRect(940 + skak, 300, 10, 6); }
  // smörjaren vid maskinen
  var sx2 = 760, sy2 = 500; c.fillStyle = '#16100a'; c.fillRect(sx2 - 9, sy2 - 40, 8, 40); c.fillRect(sx2 + 2, sy2 - 40, 8, 40); c.fillStyle = '#e8e0c8'; c.fillRect(sx2 - 12, sy2 - 86, 26, 48); c.fillStyle = '#9a6a48'; c.beginPath(); c.arc(sx2 + 1, sy2 - 98, 11, 0, 7); c.fill(); c.fillStyle = '#b8322c'; c.fillRect(sx2 - 11, sy2 - 110, 24, 6);
  c.strokeStyle = '#3a2a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx2 + 12, sy2 - 70); c.lineTo(sx2 + 30, sy2 - 85); c.stroke(); c.fillStyle = '#8a7030'; c.beginPath(); c.moveTo(sx2 + 26, sy2 - 92); c.lineTo(sx2 + 40, sy2 - 86); c.lineTo(sx2 + 28, sy2 - 80); c.fill();
  // markering av zonerna i läroläget
  if (lage === 'lara' && !zon) for (var z in ZON) { var r = ZON[z]; c.strokeStyle = 'rgba(255,224,130,' + (0.25 + 0.2 * Math.sin(t * 3)) + ')'; c.setLineDash([8, 6]); c.lineWidth = 2; c.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8); c.setLineDash([]); }
}
function rundRekt(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
function etiketter(c) {
  var lista = [['eld', 'Eldstaden', 140, 360], ['panna', 'Pannan', 390, 150], ['pump', 'Matarpumpen', 475, 390], ['cyl', 'Cylindern', 635, 250], ['glid', 'Korshuvudet', 785, 300], ['vev', 'Veven', 920, 245]];
  lista.forEach(function (e) {
    var p = W(e[2], e[3]); c.font = 'bold 13px Georgia'; c.textAlign = 'center';
    var w = c.measureText(e[1]).width + 14; c.fillStyle = 'rgba(20,14,6,0.8)'; c.fillRect(p[0] - w / 2, p[1] - 12, w, 20); c.strokeStyle = '#d9b45a'; c.lineWidth = 1; c.strokeRect(p[0] - w / 2, p[1] - 12, w, 20);
    c.fillStyle = '#ffe9b0'; c.fillText(e[1], p[0], p[1] + 3);
  });
}
function traff(px, py) {
  var x = (px - cw / 2) / cam.z + cam.x, y = (py - ch / 2) / cam.z + cam.y, b = null, bA = 1e9;
  for (var z in ZON) { var r = ZON[z]; if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h && r.w * r.h < bA) { b = z; bA = r.w * r.h; } }
  return b;
}

MU.init = function () {
  var d = $('mk-duk'); if (!d) return;
  d.addEventListener('pointerup', function (e) {
    ljudStart();
    if ($('mk-res').style.display !== 'none') return;
    var b = d.getBoundingClientRect(), z = traff(e.clientX - b.left, e.clientY - b.top);
    if (zon) { if (!z || z !== zon) tittaPa(null); return; }
    if (z) { tittaPa(z); if (FT.Ljud) FT.Ljud.klick(); }
  });
  $('mk-panel').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; ljudStart();
    if (b.dataset.mk === 'tillbaka') tittaPa(null);
    else if (b.dataset.mk === 'start') { lage = 'spel'; S = MK.nytt({ niva: FT.UI.niva(), seed: TEST ? 4242 : undefined }); tittaPa(null); toast('02.00. Flottan kastar loss från Humaitá. Kommendör Meza vill vara framme medan det är mörkt.', 'bra'); hud(); }
    else if (b.dataset.prov) { var L = { fart: 0.8, pysPack: 0, pysFlans: 0, ventil: false, knaster: 0.12, koka: 0, gnisselGlid: 0, gnisselVev: 0, knack: 0, pump: true, knarr: 0 }, p = b.dataset.prov;
      if (p === 'torr_glid') L.gnisselGlid = 1; if (p === 'torr_vev') L.gnisselVev = 1; if (p === 'blot_ved') L.knaster = 1; if (p === 'lacka_pack') L.pysPack = 1; if (p === 'knack') L.knack = 1; if (p === 'pump') L.pump = false;
      lyssnar = { L: L, till: tid + 5 }; toast('Lyssna: ' + MK.FEL[p].ljud.toLowerCase() + '.', ''); }
    else if (b.dataset.atg) { if (MK.atgard(S, b.dataset.atg)) { if (FT.Ljud) FT.Ljud.klick(); panel(); var vant = setInterval(function () { if (!S || !S.pagaende) { clearInterval(vant); panel(); } }, 250); } }
  });
  $('mk-res').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; $('mk-res').style.display = 'none'; if (b.dataset.mk === 'igen') MU.starta(klarCb); else if (b.dataset.mk === 'del2') { ljudTyst(); S = null; FT.ResaUI.starta(); } else { ljudTyst(); S = null; FT.UI.tillKampanj(); } });
  $('mk-lt').onclick = function () { ljudtext = !ljudtext; panel(); hud(); };
  $('mk-ut').onclick = function () { ljudTyst(); S = null; $('mk-res').style.display = 'none'; FT.UI.tillKampanj(); };
  window.addEventListener('resize', function () { if ($('s-maskin').style.display !== 'none') { storlek(); camMal = zon ? zonCam(ZON[zon]) : helCam(); } });
};
MU._test = { S: function () { return S; }, titta: tittaPa, rita: rita, steg: function (n, dt) { for (var i = 0; i < n; i++) MU.steg(dt); }, start: function () { $('mk-panel').querySelector('[data-mk=start]').click(); }, kamera: function () { if (camMal) { cam.x = camMal.x; cam.y = camMal.y; cam.z = camMal.z; camMal = null; } } };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', MU.init); else MU.init();
})();
