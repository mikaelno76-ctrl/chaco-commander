/* Fälttåget – kajmanjakt en kväll vid lagunen. Tre roller som måste samarbeta:
   facklan bländar kajmanen, lazon fångar den, fisgan (harpunen) avslutar dragkampen.
   FT.Jakt.starta(klar) – klar({ fangst, skadade }) anropas när jakten är slut. */
(function () {
'use strict';
var FT = window.FT, JA = FT.Jakt = {};
function $(id) { return document.getElementById(id); }
function ljud(n) { if (FT.Ljud && FT.Ljud[n]) FT.Ljud[n](); }
var TEST = /[?&]test=1/.test(location.search);
var J = null, klar = null, dpr = 1, cw = 0, ch = 0, senast = 0, rnd = Math.random;

function nyKajman() { return { x: 0.15 + rnd() * 0.75, d: 0.18 + rnd() * 0.55, vx: (rnd() - 0.5) * 0.02, liv: 5 + rnd() * 5, t: 0, bland: 0, morkTid: 0, stat: 'simmar', id: rnd() }; }
JA.starta = function (cb) {
  klar = cb;
  J = { tid: 0, fackla: 75, sikte: 0.5, kaj: [nyKajman()], fas: 'sok', mal: null, kast: null, spann: 0.5, slack: 0, yta: 0, ytaFonster: 0, traffar: 0, fangst: 0, skadade: 0, meddelande: 'Rikta facklan mot vattnet. Leta efter röda ögon.', medT: 0, stat: { blandade: 0, kast: 0, satt: 0, fisga: 0, fisgaTraff: 0, tappadeLjus: 0 }, fx: [], slut: false };
  FT.UI.visa('s-jakt'); storlek(); knappar(); senast = performance.now();
  if (!TEST) requestAnimationFrame(loop);
};
function medd(t) { J.meddelande = t; J.medT = J.tid; }
function storlek() {
  var box = $('j-box'); dpr = Math.min(window.devicePixelRatio || 1, 2.5); cw = box.clientWidth; ch = box.clientHeight;
  var d = $('j-duk'); d.width = Math.round(cw * dpr); d.height = Math.round(ch * dpr); d.style.width = cw + 'px'; d.style.height = ch + 'px';
}
// vattnet: y från 0.12 (bortre stranden) till 0.8 (vår strand) av höjden
function vy(d) { return ch * (0.16 + d * 0.62); }
function vx(x, d) { return cw * (0.5 + (x - 0.5) * (0.7 + d * 0.5)); }
function belyst(k) { return Math.abs(k.x - J.sikte) < 0.075 + k.d * 0.03; }

JA.steg = function (dt) {
  if (!J || J.slut) return;
  J.tid += dt; J.fackla -= dt;
  if (J.fas === 'sok' || J.fas === 'kast') {
    J.kaj.forEach(function (k) {
      k.t += dt;
      if (k.stat === 'simmar' || k.stat === 'bland') {
        if (belyst(k)) { k.bland = Math.min(1, k.bland + dt / 1.1); k.morkTid = 0; if (k.bland >= 1 && k.stat !== 'bland') { k.stat = 'bland'; J.stat.blandade++; medd('Ögonen lyser röda. Den ligger stilla! Kasta lazon.'); ljud('klick'); } }
        else { k.morkTid += dt; if (k.stat === 'bland' && k.morkTid > 0.5) { k.stat = 'dyker'; k.t = 0; J.stat.tappadeLjus++; medd('Facklan gled undan. Kajmanen vaknade och dök.'); } else if (k.stat === 'simmar') k.bland = Math.max(0, k.bland - dt * 0.5); }
        if (k.stat === 'simmar') { k.x += k.vx * dt; if (k.t > k.liv) { k.stat = 'dyker'; k.t = 0; } }
      } else if (k.stat === 'dyker' && k.t > 0.6) k.stat = 'borta';
    });
    J.kaj = J.kaj.filter(function (k) { return k.stat !== 'borta'; });
    if (J.kaj.length < 3 && rnd() < dt * 0.35) J.kaj.push(nyKajman());
    if (J.kast) {
      J.kast.t += dt;
      if (J.kast.t > 1.1) { J.kast = null; J.fas = 'sok'; medd('Lazon kastades för sent och föll platt i vattnet.'); ljud('fel'); }
    }
  } else if (J.fas === 'drag') {
    var drag = 0.25 + 0.35 * Math.max(0, Math.sin(J.tid * 2.3)) + (rnd() < dt * 2 ? 0.6 : 0);
    J.spann = Math.max(0, Math.min(1.1, J.spann - drag * dt * 0.9 + 0.02 * dt));
    if (J.spann < 0.15) J.slack += dt; else J.slack = 0;
    if (J.slack > 1.1) { slapp('Repet slackade och kajmanen slet sig loss.'); return; }
    if (J.spann > 1) {
      if (rnd() < 0.4) { J.skadade++; slapp('Lazomannen drogs ut i vattnet och blev biten i armen innan de andra fick upp honom.'); ljud('fel'); }
      else slapp('Ni drog för hårt. Caraguatárepet brast.');
      return;
    }
    J.yta -= dt;
    if (J.yta <= 0 && J.ytaFonster <= 0) { J.ytaFonster = 0.7; J.yta = 1.4 + rnd() * 1.4; J.fx.push({ t: 'plask', x: J.mal.x, d: J.mal.d, t0: J.tid }); ljud('klang'); }
    if (J.ytaFonster > 0) J.ytaFonster -= dt;
  }
  if (J.fackla <= 0 || J.fangst >= 3 || J.skadade >= 2) avsluta();
};
function slapp(t) { J.kaj = J.kaj.filter(function (k) { return k !== J.mal; }); J.fas = 'sok'; J.mal = null; J.spann = 0.5; medd(t); knappar(); }
function avsluta() {
  if (J.slut) return; J.slut = true; J.fas = 'slut';
  var s = J.stat, rad = [];
  rad.push('Facklan bländade ' + s.blandade + (s.blandade === 1 ? ' kajman' : ' kajmaner') + (s.tappadeLjus ? ', men tappade ljuset ' + s.tappadeLjus + ' gånger' : '') + '.');
  rad.push('Lazon kastades ' + s.kast + ' gånger och satt ' + s.satt + '.');
  rad.push('Fisgan stöttes ' + s.fisga + ' gånger och träffade ' + s.fisgaTraff + '.');
  rad.push(J.fangst ? 'Utan ljuset ingen lazo, utan lazon ingen fisga. Tre man, ett jobb.' : 'Tre man som inte jobbar ihop är tre man som kommer hem leriga och hungriga.');
  $('j-res').innerHTML = '<div class="m-rubrik">' + (J.fangst ? J.fangst + (J.fangst === 1 ? ' kajman' : ' kajmaner') + ' i natt' : 'Tomhänta') + '</div>' + rad.map(function (r) { return '<div class="m-liten">' + r + '</div>'; }).join('') + (J.skadade ? '<div class="m-liten brad">' + J.skadade + ' man bitna.</div>' : '');
  knappar(); ljud(J.fangst ? 'fanfar' : 'sorg');
}
// ── Handlingar ──
JA.kasta = function () {
  if (!J || J.slut) return;
  if (J.fas === 'sok') {
    var k = J.kaj.filter(function (x) { return x.stat === 'bland'; })[0]; if (!k) return;
    J.fas = 'kast'; J.kast = { k: k, t: 0 }; J.stat.kast++; medd('Lazon snurrar … släpp när ringen är som minst!'); knappar(); ljud('klick');
  } else if (J.fas === 'kast') {
    var tt = J.kast.t, bra = Math.abs(tt - 0.65) < 0.17, k2 = J.kast.k, ljus = k2.stat === 'bland' && belyst(k2);
    J.kast = null;
    if (bra && ljus) { J.fas = 'drag'; J.mal = k2; k2.stat = 'fast'; J.kaj = J.kaj.filter(function (x) { return x === k2; }); J.spann = 0.55; J.yta = 1.2; J.ytaFonster = 0; J.traffar = 0; J.stat.satt++; medd('Lazon satt runt käften! Håll emot, och stöt med fisgan när den bryter ytan.'); ljud('klang'); }
    else { J.fas = 'sok'; k2.stat = 'dyker'; k2.t = 0; medd(!ljus ? 'Lazon flög ut i mörkret. Facklan lyste inte längre på kajmanen.' : tt < 0.65 ? 'För tidigt. Lazon gick över huvudet på den.' : 'För sent. Lazon slog i vattnet och kajmanen dök.'); ljud('fel'); }
    knappar();
  }
};
JA.hall = function () { if (J && J.fas === 'drag') { J.spann = Math.min(1.1, J.spann + 0.11); ljud('klick'); } };
JA.fisga = function () {
  if (!J || J.fas !== 'drag') return;
  J.stat.fisga++;
  if (J.ytaFonster > 0 && J.spann > 0.3 && J.spann < 0.9) {
    J.traffar++; J.stat.fisgaTraff++; J.ytaFonster = 0; J.fx.push({ t: 'traff', x: J.mal.x, d: J.mal.d, t0: J.tid }); ljud('small');
    if (J.traffar >= 2) { J.fangst++; J.kaj = J.kaj.filter(function (k) { return k !== J.mal; }); J.fas = 'sok'; J.mal = null; medd('Fångad! Kajmanen dras upp på stranden. ' + (J.fangst < 3 && J.fackla > 8 ? 'Facklan räcker en stund till.' : '')); ljud('flagga'); knappar(); }
    else medd('Träff! En gång till när den bryter ytan.');
  } else if (J.ytaFonster > 0) { medd('Repet var inte spänt. Fisgan gled av pansaret.'); J.spann -= 0.1; }
  else { medd('Fisgan slog i tomma vattnet. Vänta tills den bryter ytan.'); J.spann -= 0.12; ljud('fel'); }
};
function knappar() {
  var f = J.fas;
  $('j-kasta').style.display = f === 'sok' || f === 'kast' ? '' : 'none';
  $('j-kasta').textContent = f === 'kast' ? 'Släpp!' : 'Kasta lazon';
  $('j-hall').style.display = $('j-fisga').style.display = f === 'drag' ? '' : 'none';
  $('j-klar').style.display = f === 'slut' ? '' : 'none';
  $('j-res').style.display = f === 'slut' ? '' : 'none';
  $('j-avbryt').style.display = f === 'slut' ? 'none' : '';
}
function loop() {
  if (!J) return;
  var nu = performance.now(), dt = Math.min(0.05, (nu - senast) / 1000); senast = nu;
  JA.steg(dt); rita();
  if ($('j-kasta').style.display !== 'none') $('j-kasta').disabled = J.fas === 'sok' && !J.kaj.some(function (k) { return k.stat === 'bland'; });
  if ($('s-jakt').style.display !== 'none') requestAnimationFrame(loop);
}

// ── Ritning ──
function rita() {
  var d = $('j-duk'), c = d.getContext('2d'), t = J.tid, i;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  var g = c.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#05070f'); g.addColorStop(0.18, '#0c1424'); g.addColorStop(0.2, '#0a1018'); g.addColorStop(0.8, '#0d1a22'); g.addColorStop(0.81, '#1a140c'); g.addColorStop(1, '#0e0a06');
  c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  c.fillStyle = '#f4ecd0'; c.beginPath(); c.arc(cw * 0.82, ch * 0.08, ch * 0.04, 0, 7); c.fill();
  for (i = 0; i < 40; i++) { c.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.3 * Math.sin(t * 2 + i)) + ')'; c.fillRect((i * 97) % cw, (i * 53) % (ch * 0.14), 1.2, 1.2); }
  c.fillStyle = '#04060a'; c.beginPath(); c.moveTo(0, ch * 0.17); for (var x = 0; x <= cw; x += 10) c.lineTo(x, ch * 0.16 - Math.abs(Math.sin(x * 0.07)) * ch * 0.04 - Math.abs(Math.sin(x * 0.013)) * ch * 0.03); c.lineTo(cw, ch * 0.17); c.fill();
  c.strokeStyle = 'rgba(244,236,208,0.25)'; c.lineWidth = 2; for (i = 0; i < 8; i++) { var yy = ch * (0.22 + i * 0.05), xx = cw * 0.82 + Math.sin(t * 1.5 + i) * 8; c.beginPath(); c.moveTo(xx - 14 + i * 2, yy); c.lineTo(xx + 14 - i * 2, yy); c.stroke(); }
  // facklans ljuskägla
  var fx = cw * 0.18, fy = ch * 0.84, mx = vx(J.sikte, 0.45), my = vy(0.45);
  c.save(); c.globalCompositeOperation = 'lighter';
  var lg = c.createRadialGradient(mx, my, 4, mx, my, cw * 0.14); lg.addColorStop(0, 'rgba(255,190,90,0.38)'); lg.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = lg; c.beginPath(); c.ellipse(mx, my, cw * 0.14, ch * 0.3, 0, 0, 7); c.fill();
  var tx = fx + 15 * Math.max(0.9, ch / 360), ty = fy - 50 * Math.max(0.9, ch / 360), dx = mx - tx, dy = my - ty, dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, br = cw * 0.11;
  var kg = c.createLinearGradient(tx, ty, mx, my); kg.addColorStop(0, 'rgba(255,180,80,0.16)'); kg.addColorStop(1, 'rgba(255,160,70,0.04)');
  c.fillStyle = kg; c.beginPath(); c.moveTo(tx, ty); c.lineTo(mx + nx * br, my + ny * br); c.lineTo(mx - nx * br, my - ny * br); c.closePath(); c.fill();
  c.restore();
  // vass
  c.strokeStyle = '#1d2a18'; c.lineWidth = 2; for (x = 0; x < cw; x += 7) { var h = 10 + (x * 13 % 23); c.beginPath(); c.moveTo(x, ch * 0.81); c.lineTo(x + Math.sin(t + x) * 3, ch * 0.81 - h); c.stroke(); }
  // kajmaner
  J.kaj.forEach(function (k) {
    var px = vx(k.x, k.d), py = vy(k.d), s = 0.5 + k.d * 0.8, lit = belyst(k), syn = k.stat === 'dyker' ? Math.max(0, 1 - k.t / 0.6) : 1;
    if (k.stat === 'fast') { px += Math.sin(t * 14) * 6 * s; py += ch * 0.05 * Math.min(1, (J.tid % 100) * 0); }
    if (lit || k.stat === 'fast') { c.fillStyle = 'rgba(86,96,58,' + 0.9 * syn + ')'; c.beginPath(); c.ellipse(px, py + 3 * s, 40 * s, 6 * s, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(px + 30 * s, py + 1 * s); c.lineTo(px + 64 * s, py + 3 * s); c.lineTo(px + 30 * s, py + 7 * s); c.fill(); }
    var gl = (lit ? 1 : 0.25 + 0.15 * Math.sin(t * 3 + k.id * 9)) * syn;
    c.fillStyle = 'rgba(255,' + (lit ? 60 : 110) + ',30,' + gl + ')'; c.shadowColor = 'rgba(255,60,20,' + gl + ')'; c.shadowBlur = lit ? 14 : 6;
    c.beginPath(); c.arc(px - 6 * s, py - 2 * s, 2.6 * s, 0, 7); c.arc(px + 6 * s, py - 2 * s, 2.6 * s, 0, 7); c.fill(); c.shadowBlur = 0;
    if (k.stat === 'bland' || (k.stat === 'simmar' && k.bland > 0)) { c.strokeStyle = '#ffe07a'; c.lineWidth = 3; c.beginPath(); c.arc(px, py - 2 * s, 18 * s, -Math.PI / 2, -Math.PI / 2 + k.bland * 6.283); c.stroke(); }
    if (J.kast && J.kast.k === k) { var rr = Math.max(4, (1.1 - J.kast.t) * 70 * s), ok = Math.abs(J.kast.t - 0.65) < 0.17; c.strokeStyle = ok ? '#8fe07a' : '#f4ecd0'; c.lineWidth = 2.5; c.beginPath(); c.arc(px, py - 2 * s, rr, 0, 7); c.stroke(); }
    if (k.stat === 'fast') {
      c.strokeStyle = '#d8c79a'; c.lineWidth = 2; c.beginPath(); c.moveTo(cw * 0.3, ch * 0.8); c.quadraticCurveTo((cw * 0.3 + px) / 2, Math.max(py, ch * 0.8) + 30 * (1 - J.spann), px, py); c.stroke();
      if (J.ytaFonster > 0) { c.strokeStyle = 'rgba(255,240,200,0.9)'; c.lineWidth = 3; c.beginPath(); c.arc(px, py, 30 * s + Math.sin(t * 20) * 4, 0, 7); c.stroke(); }
    }
  });
  J.fx.forEach(function (f) { var a = J.tid - f.t0; if (a > 0.8) return; var px = vx(f.x, f.d), py = vy(f.d); c.strokeStyle = f.t === 'traff' ? 'rgba(255,220,120,' + (1 - a / 0.8) + ')' : 'rgba(220,240,250,' + (1 - a / 0.8) + ')'; c.lineWidth = 2; for (var k = 0; k < 3; k++) { c.beginPath(); c.ellipse(px, py + 4, 10 + a * 70 + k * 10, 3 + a * 12, 0, 0, 7); c.stroke(); } });
  // vår strand och de tre männen
  c.fillStyle = '#0c0905'; c.fillRect(0, ch * 0.81, cw, ch * 0.19);
  function man(x, y, s, roll) {
    c.fillStyle = '#050403'; c.beginPath(); c.arc(x, y - 34 * s, 5 * s, 0, 7); c.fill(); c.fillRect(x - 5 * s, y - 29 * s, 10 * s, 18 * s); c.fillRect(x - 5 * s, y - 11 * s, 4 * s, 11 * s); c.fillRect(x + 1 * s, y - 11 * s, 4 * s, 11 * s);
    c.fillStyle = 'rgba(255,230,180,0.75)'; c.font = Math.max(10, 11 * s) + 'px Georgia'; c.textAlign = 'center'; c.fillText(roll, x, y + 12 * s);
  }
  var ms = Math.max(0.9, ch / 360);
  man(fx, fy, ms, 'Facklan'); man(cw * 0.3, fy, ms, 'Lazon'); man(cw * 0.42, fy, ms, 'Fisgan');
  c.strokeStyle = '#3a2a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(fx + 4, fy - 24 * ms); c.lineTo(fx + 14 * ms, fy - 46 * ms); c.stroke();
  var fl = 1 + Math.sin(t * 17) * 0.15; c.fillStyle = '#ffb347'; c.beginPath(); c.ellipse(fx + 15 * ms, fy - 50 * ms, 5 * ms * fl, 9 * ms * fl, 0, 0, 7); c.fill(); c.fillStyle = '#fff1a8'; c.beginPath(); c.ellipse(fx + 15 * ms, fy - 49 * ms, 2.5 * ms, 5 * ms, 0, 0, 7); c.fill();
  c.strokeStyle = '#6b5233'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(cw * 0.42 + 4, fy - 22 * ms); c.lineTo(cw * 0.42 + 30 * ms, fy - 70 * ms); c.stroke();
  // fackla, spänning, meddelande
  c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(10, 10, 150, 22); c.fillStyle = J.fackla > 20 ? '#ffb347' : '#d0604a'; c.fillRect(12, 12, 146 * Math.max(0, J.fackla / 75), 18);
  c.fillStyle = '#1a1208'; c.font = 'bold 12px Arial'; c.textAlign = 'left'; c.fillText('Facklan · ' + J.fangst + ' fångade', 16, 25);
  if (J.fas === 'drag') {
    var bx = cw - 40, by = ch * 0.2, bh = ch * 0.5; c.fillStyle = 'rgba(0,0,0,0.55)'; c.fillRect(bx, by, 22, bh);
    c.fillStyle = 'rgba(110,200,110,0.35)'; c.fillRect(bx, by + bh * (1 - 0.9), 22, bh * 0.6);
    c.fillStyle = J.spann > 0.9 ? '#d0604a' : J.spann < 0.3 ? '#d9b44a' : '#8fe07a'; var yS = by + bh * (1 - Math.min(1, J.spann)); c.fillRect(bx - 4, yS - 3, 30, 6);
    c.fillStyle = '#fff2cf'; c.font = '11px Arial'; c.textAlign = 'center'; c.fillText('rep', bx + 11, by + bh + 14);
  }
  c.fillStyle = 'rgba(0,0,0,0.55)'; var mw = Math.min(cw - 20, 560); c.fillRect((cw - mw) / 2, ch - 34, mw, 26);
  c.fillStyle = '#fff2cf'; c.font = Math.max(12, Math.min(15, cw / 50)) + 'px Georgia'; c.textAlign = 'center'; c.fillText(J.meddelande, cw / 2, ch - 16);
}
function sikta(e) {
  if (!J || J.slut) return;
  var b = $('j-duk').getBoundingClientRect(), px = (e.clientX - b.left) / cw;
  J.sikte = Math.max(0.05, Math.min(0.95, 0.5 + (px - 0.5) / 0.92));
}
JA.init = function () {
  var d = $('j-duk'); if (!d) return;
  d.addEventListener('pointerdown', function (e) { try { d.setPointerCapture(e.pointerId); } catch (x) {} sikta(e); });
  d.addEventListener('pointermove', function (e) { if (e.buttons || e.pointerType === 'touch') sikta(e); });
  $('j-kasta').onclick = JA.kasta; $('j-hall').onclick = JA.hall; $('j-fisga').onclick = JA.fisga;
  $('j-klar').onclick = function () { var r = { fangst: J.fangst, skadade: J.skadade }, cb = klar; J = null; if (cb) cb(r); };
  $('j-avbryt').onclick = function () { if (J && !J.slut) avsluta(); };
  window.addEventListener('resize', function () { if (J) storlek(); });
};
JA._J = function () { return J; };
JA._rita = function () { rita(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', JA.init); else JA.init();
})();
