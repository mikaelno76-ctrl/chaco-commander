/* Fälttåget – ljud. Allt syntetiseras med WebAudio, inga ljudfiler. */
(function () {
'use strict';
var FT = window.FT, L = FT.Ljud = { pa: true }, ac = null, brus = null;
function ctx() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    var n = ac.sampleRate, b = ac.createBuffer(1, n, n), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    brus = b;
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
L.vack = ctx;
function ton(f0, f1, dur, typ, vol, t0) {
  var a = L.pa && ctx(); if (!a) return;
  var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + (t0 || 0);
  o.type = typ || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.05);
}
function sus(dur, frek, q, vol, t0, typ) {
  var a = L.pa && ctx(); if (!a) return;
  var s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + (t0 || 0);
  s.buffer = brus; f.type = typ || 'bandpass'; f.frequency.value = frek; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(a.destination); s.start(t, Math.random() * 0.4, dur + 0.05);
}
L.klick = function () { ton(660, 520, 0.05, 'triangle', 0.08); };
L.steg = function () { sus(0.07, 300, 1, 0.1); };
L.hovar = function () { for (var i = 0; i < 4; i++) sus(0.06, 170, 2, 0.22, i * 0.07, 'lowpass'); };
L.salva = function () { for (var i = 0; i < 9; i++) sus(0.09, 1800 + Math.random() * 1400, 0.8, 0.2, Math.random() * 0.26); sus(0.4, 500, 0.5, 0.08, 0.05, 'lowpass'); };
L.kanon = function () { ton(150, 32, 0.55, 'sine', 0.55); sus(0.5, 240, 0.6, 0.45, 0, 'lowpass'); sus(0.12, 2400, 0.7, 0.18); };
L.small = function () { ton(110, 30, 0.4, 'triangle', 0.35); sus(0.45, 600, 0.5, 0.3, 0, 'lowpass'); };
L.raket = function () { ton(500, 1500, 0.5, 'sawtooth', 0.045); sus(0.55, 2600, 1.5, 0.18); };
L.klang = function () { ton(1900, 1200, 0.12, 'square', 0.05); ton(2600, 1700, 0.1, 'square', 0.04, 0.03); };
L.flagga = function () { [523, 659, 784].forEach(function (f, i) { ton(f, f, 0.16, 'triangle', 0.14, i * 0.11); }); };
L.trumma = function () { for (var i = 0; i < 5; i++) { sus(0.07, 240, 1.5, 0.28, i * 0.11, 'lowpass'); ton(130, 80, 0.07, 'sine', 0.18, i * 0.11); } };
L.signal = function () { [392, 523, 659, 523, 784].forEach(function (f, i) { ton(f, f, 0.2, 'square', 0.055, i * 0.17); }); };
L.fanfar = function () { [392, 523, 659, 784, 659, 784, 1047].forEach(function (f, i) { ton(f, f, i === 6 ? 0.7 : 0.2, 'square', 0.06, i * 0.19); ton(f / 2, f / 2, 0.2, 'triangle', 0.08, i * 0.19); }); };
L.sorg = function () { [392, 370, 330, 294, 262].forEach(function (f, i) { ton(f, f * 0.98, 0.5, 'triangle', 0.12, i * 0.42); }); };
L.fel = function () { ton(180, 120, 0.15, 'square', 0.05); };
})();
