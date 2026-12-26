/* Diplomati – skärmarna: audiensen, instruktionsbrevet, väntan och genomgången efteråt. */
(function () {
'use strict';
var DP = window.DP, D = DP.D, R = DP.R, I = DP.AI, A = window.AIKalla, G = window.GameState, $ = function (i) { return document.getElementById(i); };
var FRI = document.documentElement.hasAttribute('data-fristaende'), SPAR = 'diplomati_peru', lugn = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var L = { S: null, vem: 'mercedes', brev: '', res: null, upptagen: false };
function el(t, k, txt) { var e = document.createElement(t); if (k) e.className = k; if (txt != null) e.textContent = txt; return e; }
function spara() { try { localStorage.setItem(SPAR, JSON.stringify({ S: L.S, vem: L.vem, brev: L.brev })); } catch (e) {} }
function hamta() { try { var j = JSON.parse(localStorage.getItem(SPAR)); if (j) { if (j.S && j.S.v === 1) L.S = j.S; if (D.SANDEBUD[j.vem]) L.vem = j.vem; L.brev = j.brev || ''; } } catch (e) {} }
var bt; function bubbla(t) { var b = $('bubbla'); b.textContent = t; b.classList.add('pa'); clearTimeout(bt); bt = setTimeout(function () { b.classList.remove('pa'); }, 3600); }
function visa(id) { ['start', 'audiens', 'brev', 'vantan', 'efter'].forEach(function (s) { $('s-' + s).classList.toggle('dold', s !== id); }); if (id !== 'audiens' && DP.Rum) DP.Rum.stanna(); $('bubbla').classList.remove('pa'); window.scrollTo(0, 0); if (id === 'start') start(); }
function vanta(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
// Kampanjen: resultatet räknas först när Callao har hänt i spelarens eget krig
function iKampanj() { if (FRI || !G || !G.data) return false; var d = G.data.date; return d.year * 12 + d.month >= 1866 * 12 + 5; }

// ═════════ Start ═════════
function start() {
  var pag = L.S && !L.S.slut && L.S.historik.length > 1, m = $('b-sjalv').querySelector('h2'); m.textContent = pag ? 'Fortsätt audiensen' : 'Res dit själv'; $('l-tillbaka').classList.toggle('dold', FRI);
  var n = $('kampanjnot'), k = ''; if (iKampanj()) { var ute = (G.data.beskickningar || []).filter(function (b) { return b.land === 'peru' && !b.last; })[0]; if (ute && ute.hemma) { k = ''; $('b-sand').querySelector('h2').textContent = 'Rapporten har kommit'; } else if (ute) k = D.SANDEBUD[ute.vem].kort + ' är på väg. Rapporten kommer om ' + (ute.klar - G.data.date.turn) + ' månader.'; else $('b-sand').querySelector('h2').textContent = 'Skicka ett sändebud'; }
  else if (!FRI && G && G.data) k = 'Provspel: din kampanj har inte nått maj 1866, så det som händer här påverkar den inte än.'; n.textContent = k; n.classList.toggle('dold', !k); aiLage();
}
function aiLage() { var k = A.kalla(), t = k ? (k.id === 'claude' ? 'Claude svarar i ministerns roll' : 'AI: ' + k.namn) : A.vantar ? 'Letar efter en AI…' : 'Ingen AI just nu: färdiga repliker används'; $('ai-lage').textContent = t; $('b-mik').classList.toggle('dold', !A.kanTala()); $('b-brevmik').classList.toggle('dold', !A.kanTala()); }
A.onFormaga = aiLage;
A.LEV.forEach(function (l) { var o = el('option', '', l.namn); o.value = l.id; $('n-lev').appendChild(o); });
(function () { var v = A.inst; $('n-lev').value = v.leverantor; $('n-nyckel').value = v.nyckel; $('n-modell').value = v.modell; $('n-adress').value = v.adress; var a = function () { var x = $('n-lev').value; $('n-adr').classList.toggle('dold', x !== 'azure' && x !== 'kompatibel'); $('n-modell').placeholder = (A.LEV.filter(function (l) { return l.id === x; })[0] || {}).modell || 'Modellens namn'; }; $('n-lev').onchange = a; a(); $('n-spara').onclick = function () { v.leverantor = $('n-lev').value; v.nyckel = $('n-nyckel').value.trim(); v.modell = $('n-modell').value.trim(); v.adress = $('n-adress').value.trim(); A.spara(); aiLage(); bubbla(A.kalla() ? 'Sparad i den här webbläsaren.' : 'Nyckel och modell behövs.'); }; })();
$('b-sjalv').onclick = function () { if (!L.S || L.S.slut || L.S.historik.length < 2) L.S = R.nytt(); audiens(); };
$('b-sand').onclick = function () { var u = iKampanj() && (G.data.beskickningar || []).filter(function (b) { return b.land === 'peru' && !b.last; })[0]; if (u && u.hemma) { u.last = true; G.save(); L.res = u.res; L.brev = u.brev; L.vem = u.vem; L.plan = u.plan; return rapport(Promise.resolve({ text: u.rapport })); } if (u) return bubbla('Ett sändebud är redan på väg.'); brevsida(); };
document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-till]'); if (t) visa(t.getAttribute('data-till')); });

// ═════════ Audiensen ═════════
var igang = false;
function audiens() {
  visa('audiens'); var A0 = D.PACHECO.audienser[L.S.omg]; rubrik(); if (!L.S.historik.length) { L.S.historik.push({ vem: 'han', text: A0.inled, omg: 0 }); spara(); }
  var sista = L.S.historik.slice(-1)[0]; $('prat').textContent = ''; $('lista').classList.add('dold'); inmatning(true);
  setTimeout(function () { if (!igang) { igang = DP.Rum.start($('duk')); if (igang) window.addEventListener('resize', DP.Rum.storlek); } if (igang) { DP.Rum.storlek(); DP.Rum.stamning(R.stamning(L.S)); DP.Rum.ga(); } tala(sista.text, sista.scen); }, 60);
  if (!A.kalla() && !A.vantar && !L.S.anv.fraga && L.S.historik.length < 2) tips();
}
function rubrik() { var a = D.PACHECO.audienser[L.S.omg], r = $('a-rub'); r.textContent = a.rub; r.appendChild(el('small', '', a.dat)); var k = L.S.kvar; $('kvar').textContent = k > 1 ? k + ' repliker kvar' : 'Sista repliken'; }
function inmatning(pa) { ['skriv', 'b-skicka', 'b-mik', 'b-tips', 'b-be'].forEach(function (i) { $(i).disabled = !pa; }); L.upptagen = !pa; }
var skrivTimer = null, slutfor = null;
function tala(text, scen, du) { // skriver fram repliken medan han talar
  if (slutfor) slutfor(); var p = $('prat'); p.textContent = ''; if (du) p.appendChild(el('p', 'du', du)); if (scen) p.appendChild(el('p', 'scen', scen)); var h = el('p', 'han'), syn = el('span', '', ''), dol = el('span', '', text); dol.style.opacity = 0; h.setAttribute('aria-label', text); h.appendChild(syn); h.appendChild(dol); p.appendChild(h); p.scrollTop = 0; if (igang) DP.Rum.prata(true);
  return new Promise(function (klar) { var n = 0, t0 = performance.now(); slutfor = function () { clearInterval(skrivTimer); syn.textContent = text; dol.textContent = ''; if (igang) DP.Rum.prata(false); slutfor = null; klar(); }; if (lugn) return slutfor(); skrivTimer = setInterval(function () { n = Math.floor((performance.now() - t0) / 1000 * 40); if (n >= text.length) return slutfor(); syn.textContent = text.slice(0, n); dol.textContent = text.slice(n); }, 40); });
}
$('prat').onclick = function () { if (slutfor) slutfor(); };
function lista(rader, knapp) { var l = $('lista'), oppen = $(knapp).getAttribute('aria-expanded') === 'true'; ['b-tips', 'b-be'].forEach(function (b) { $(b).setAttribute('aria-expanded', 'false'); }); if (oppen || !rader) { l.classList.add('dold'); return; } l.textContent = ''; rader.forEach(function (r) { var b = el('button', '', r.text); b.onclick = function () { stangLista(); sag(r.text, r.fardig); }; l.appendChild(b); }); l.classList.remove('dold'); $(knapp).setAttribute('aria-expanded', 'true'); }
function stangLista() { $('lista').classList.add('dold'); ['b-tips', 'b-be'].forEach(function (b) { $(b).setAttribute('aria-expanded', 'false'); }); }
function tips() { if (!L.tips || L.tipsFor !== L.S.historik.length) { L.tips = R.forslag(L.S); L.tipsFor = L.S.historik.length; } lista(L.tips.map(function (t) { return { text: t.text, fardig: { drag: [t.typ] } }; }), 'b-tips'); }
$('b-tips').onclick = tips;
$('b-be').onclick = function () { lista([{ text: 'Vi ber Peru att medla mellan oss och alliansen.', fardig: { forslag: 'medling' } }, { text: 'Vi ber Peru att protestera öppet mot fördraget.', fardig: { forslag: 'protest' } }, { text: 'Vi föreslår en öppen allians mellan Peru och Paraguay.', fardig: { forslag: 'allians' } }], 'b-be'); };
var falt = $('skriv'); function vaxa() { falt.style.height = 'auto'; falt.style.height = Math.min(118, falt.scrollHeight + 2) + 'px'; } falt.oninput = vaxa;
falt.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('b-skicka').click(); } }; falt.onfocus = stangLista;
$('b-skicka').onclick = function () { var t = falt.value.trim(); if (!t || L.upptagen) return; falt.value = ''; vaxa(); if (mik) mikStopp(); stangLista(); sag(t); };
var mik = null; function mikStopp() { var m = mik; mik = null; $('b-mik').classList.remove('pa'); $('b-brevmik').textContent = 'Tala in brevet'; if (m) m.stopp(); }
function mikStart(f, efter) { var fore = f.value ? f.value.replace(/\s*$/, ' ') : ''; mik = A.lyssna(function (t) { f.value = fore + t; if (efter) efter(); }, function () { if (mik) mikStopp(); }, function (e) { bubbla(e); mikStopp(); }); }
$('b-mik').onclick = function () { if (mik) return mikStopp(); mikStart(falt, vaxa); if (mik) $('b-mik').classList.add('pa'); };

function sag(text, fardig) {
  if (L.upptagen) return; if (slutfor) slutfor(); inmatning(false); var S = L.S, p = $('prat'); p.textContent = ''; p.appendChild(el('p', 'du', text)); var v = el('p', 'vantar', 'Han tänker'); p.appendChild(v); if (igang) DP.Rum.gest(['papper', 'fonster', 'bak'][S.steg.length % 3]);
  Promise.all([I.samtal(S, text, fardig), vanta(A.kalla() ? 300 : 900)]).then(function (ut) {
    var r = ut[0]; if (r.fel && !L.sagtFel) { L.sagtFel = true; bubbla(A.stopp === 'nekad' ? 'Utan AI: ministern svarar med färdiga repliker.' : 'AI:n svarade inte. Ministern tar en färdig replik.'); }
    var u = R.replik(S, r.tolk), svar = r.replik; if (u.ut) svar += ' ' + D.PACHECO.ut; else if (u.paus && !r.ai) svar += ' ' + D.PACHECO.slutrad[S.omg % 2];
    S.historik.push({ vem: 'du', text: text, omg: S.omg, delar: u.delar, forslag: u.forslag }); S.historik.push({ vem: 'han', text: svar, scen: r.scen, omg: S.omg }); spara(); rubrik(); if (S.slut || u.paus) $('kvar').textContent = '';
    if (igang) { DP.Rum.stamning(R.stamning(S)); if (r.gest) DP.Rum.gest(r.gest); }
    return tala(svar, r.scen, text).then(function () { if (u.forslag && u.forslag.ja) bubbla(D.BESLUT[u.forslag.vad].kort + '.'); if (S.slut) return fardigt(); if (u.paus) return paus(); inmatning(true); });
  });
}
function radKnapp(text, f) { stangLista(); var r = $('rad'), v = $('verktyg'); r.classList.add('dold'); v.classList.add('dold'); var b = el('button', 'knapp bredd', text); $('tal').appendChild(b); b.onclick = function () { b.remove(); r.classList.remove('dold'); v.classList.remove('dold'); f(); }; b.focus({ preventScroll: true }); }
function paus() { radKnapp('Lämna rummet för i dag', function () {
  var o = L.S.omg, k = kort(o === 0 ? 'Två veckor går' : 'Tio dagar till'); var t = o === 0 ? ['Ni väntar i ett hyrt rum i Lima. Dimman lättar aldrig.', iKampanj() ? 'Hemifrån kommer inga brev. Det betyder ingenting, säger alla, och ser bort.' : 'Hemma gräver båda arméerna ned sig i träsket vid Tuyutí. Nyheten är tre veckor gammal när den når er.', 'Brasiliens sändebud har varit hos ministern före er.'] : ['Ministern har läst på. Hans sekreterare bad om en karta över Corrientes, sedan om konsulernas brev.', 'Det här är sista audiensen. Vill ni ha något av Peru får ni be om det.'];
  t.forEach(function (x) { k.ruta.appendChild(el('p', '', x)); }); var b = el('button', 'knapp', 'Gå in till ministern'); b.onclick = function () { k.stang(); R.nastaAudiens(L.S); var a = D.PACHECO.audienser[L.S.omg]; L.S.historik.push({ vem: 'han', text: L.S.omg === 1 && L.S.flagg.erkant ? a.inledErkant : a.inled, omg: L.S.omg }); spara(); rubrik(); inmatning(true); if (igang) DP.Rum.stamning(R.stamning(L.S)); tala(L.S.historik.slice(-1)[0].text); }; k.ruta.appendChild(b); b.focus(); }); }
function fardigt() { radKnapp(L.S.slut === 'utkastad' ? 'Gå' : 'Res hem', efterBesok); }
function kort(rub, id) { var l = el('div', 'lager'), r = el('div', 'kort'); if (id) l.id = id; r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); r.setAttribute('aria-label', rub); r.appendChild(el('h2', '', rub)); l.appendChild(r); $('lager').appendChild(l); return { ruta: r, stang: function () { l.remove(); } }; }
$('b-hela').onclick = function () { var k = kort('Samtalet hittills', 'hela'); L.S.historik.forEach(function (h) { var p = el('p', h.vem === 'du' ? 'du' : ''); p.textContent = h.text; k.ruta.appendChild(p); }); var b = el('button', 'knapp lugn', 'Tillbaka till rummet'); b.onclick = k.stang; k.ruta.appendChild(b); var c = el('button', 'lank', 'Avbryt och gå till början'); c.onclick = function () { k.stang(); spara(); visa('start'); }; k.ruta.appendChild(c); b.focus({ preventScroll: true }); };

function papper(rader, fran) { var p = el('div', 'papper'); if (fran) p.appendChild(el('p', 'fran', fran)); rader.forEach(function (r) { p.appendChild(typeof r === 'string' ? el('p', '', r) : r); }); return p; }
function knapp(text, f, lugnK) { var b = el('button', 'knapp' + (lugnK ? ' lugn' : ''), text); b.onclick = f; return b; }
function varfor(typ, v) { var x = D.VARFOR[typ]; return Array.isArray(x) ? x[v >= 8 ? 0 : 1] : x; }
function utfallHuvud(e, u) { e.appendChild(el('h1', 'utfall', D.UTFALL[u][0])); e.appendChild(el('p', 'ingress', D.UTFALL[u][1])); }
function efterBesok() {
  var S = L.S, u = R.utfall(S), e = $('efter'); visa('efter'); e.textContent = ''; if (!S.slut) S.slut = 'tiden'; utfallHuvud(e, u);
  if (iKampanj() && !S.bokfort) { S.bokfort = true; for (var i = 0; i < 3; i++) G.nextTurn(); G.diplomatisktUtfall('peru', u); e.appendChild(el('p', 'not', 'Ni var borta i tre månader. Kampanjen har gått tre drag framåt.')); } spara();
  e.appendChild(papper([D.BREV[u]], 'Ur utrikesministeriets brev, Lima 1866')); e.appendChild(el('h2', 'rubrik', 'Så tog han det du sade'));
  var P = S.historik.filter(function (h) { return h.vem === 'du' && h.delar && h.delar.length; }).map(function (h) { var b = h.delar.slice().sort(function (a, c) { return Math.abs(c.v.t + c.v.n - c.v.s) - Math.abs(a.v.t + a.v.n - a.v.s); })[0]; return { text: h.text, typ: b.typ, v: h.delar.reduce(function (s, d) { return s + d.v.t + d.v.n - d.v.s; }, 0), w: b.v.t + b.v.n - b.v.s }; });
  var ul = el('ul', 'grepp'), ta = function (x, k) { var li = el('li', k); li.appendChild(el('q', '', x.text.length > 190 ? x.text.slice(0, 186) + ' …' : x.text)); li.appendChild(el('span', '', k === 'daligt' && D.GODA.indexOf(x.typ) >= 0 && x.typ !== 'kol' && x.typ !== 'garanti' ? D.VARFOR.igen : varfor(x.typ, x.w))); ul.appendChild(li); };
  P.filter(function (x) { return x.v < -2; }).sort(function (a, b) { return a.v - b.v; }).slice(0, 3).forEach(function (x) { ta(x, 'daligt'); }); P.filter(function (x) { return x.v >= 6; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 3).forEach(function (x) { ta(x, 'bra'); }); if (ul.children.length) e.appendChild(ul); else e.appendChild(el('p', '', 'Inget av det ni sade fastnade.'));
  if (u !== 'allians' && u !== 'protest') { var sk = R.svarPa(S, 'protest').skal; if (sk) e.appendChild(el('p', '', D.NEJSKAL[sk])); }
  var k = el('div', 'slutknappar'); k.appendChild(knapp('Skicka ett sändebud i stället', brevsida)); k.appendChild(knapp('Börja om samtalet', function () { L.S = R.nytt(); audiens(); }, true)); k.appendChild(knapp('Till början', function () { visa('start'); }, true)); e.appendChild(k);
}

// ═════════ Brevet ═════════
Object.keys(D.SANDEBUD).forEach(function (id) { var s = D.SANDEBUD[id], b = el('button', 'sand'), i = el('img'), t = el('span', 't'); i.src = 'portraits/diplomati/' + id + '.jpg'; i.alt = ''; t.appendChild(el('h3', '', s.namn)); t.appendChild(el('small', '', s.yrke)); t.appendChild(el('p', '', s.om)); b.appendChild(i); b.appendChild(t); b.dataset.id = id; b.onclick = function () { L.vem = id; valj(); spara(); }; $('sandlista').appendChild(b); });
function valj() { [].forEach.call(document.querySelectorAll('.sand'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.id === L.vem)); }); $('b-sand2').textContent = 'Försegla och skicka ' + D.SANDEBUD[L.vem].kort; }
function brevHojd() { var b = $('brev'); b.style.height = 'auto'; b.style.height = Math.max(250, b.scrollHeight + 6) + 'px'; }
function brevsida() { visa('brev'); valj(); $('brev').value = L.brev; brevHojd(); }
$('brev').oninput = function () { L.brev = this.value; brevHojd(); spara(); };
$('b-exempel').onclick = function () { var b = $('brev'); if (b.value.trim() && b.value !== D.EXEMPEL.bra && b.value !== D.EXEMPEL.dalig) { L.eget = b.value; } var nu = b.value === D.EXEMPEL.dalig ? 'bra' : 'dalig'; b.value = D.EXEMPEL[nu]; L.brev = b.value; brevHojd(); spara(); bubbla(nu === 'bra' ? 'Ett genomtänkt brev.' : 'Ett slarvigt brev. Tryck igen för ett bättre.'); };
$('b-brevmik').onclick = function () { if (mik) return mikStopp(); mikStart($('brev'), function () { L.brev = $('brev').value; brevHojd(); spara(); }); if (mik) $('b-brevmik').textContent = 'Sluta tala in'; };
$('b-sand2').onclick = function () { var t = $('brev').value.trim(); if (t.length < 12) return bubbla('Sändebudet behöver något att gå på.'); if (mik) mikStopp(); L.brev = t; spara(); vantan(); };

function skicka() { return I.lasBrev(L.brev).then(function (plan) { var kassa = iKampanj() ? G.data.resources.gold : 650; L.plan = plan; L.res = R.beskickning(L.vem, plan, { guld: kassa }, (Math.random() * 1e9) | 0); return I.rapport(L.res, L.brev); }); }
var KB = new Image(); KB.src = 'assets/karta1864.jpg'; var VAG = [[333, 500], [300, 470], [262, 440], [240, 422], [205, 418], [176, 415], [150, 398], [120, 366], [96, 338]];
function ritaKarta(u) { u = Math.max(0, Math.min(1, u)); var c = $('karta').firstElementChild, w = $('karta').clientWidth, h = $('karta').clientHeight, r = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } var x = c.getContext('2d'), k = .4094, X0 = 60, Y0 = 296, B = 330, s = w * r / B, P = function (p) { return [(p[0] - X0) * s, (p[1] - Y0) * s]; }; if (KB.complete && KB.naturalWidth) x.drawImage(KB, X0 / k, Y0 / k, B / k, B * h / w / k, 0, 0, c.width, c.height); else { x.fillStyle = '#c9b98a'; x.fillRect(0, 0, c.width, c.height); }
  var n = VAG.length - 1, m = u * n; x.lineCap = x.lineJoin = 'round'; x.setLineDash([7 * r, 6 * r]); x.lineWidth = 3 * r; x.strokeStyle = '#7a1f18'; x.beginPath(); for (var i = 0; i <= Math.min(n, Math.floor(m) + 1); i++) { var p = VAG[i]; if (i > m) { var f = m - Math.floor(m), q = VAG[i - 1]; p = [q[0] + (p[0] - q[0]) * f, q[1] + (p[1] - q[1]) * f]; } var Q = P(p); if (i) x.lineTo(Q[0], Q[1]); else x.moveTo(Q[0], Q[1]); } x.stroke(); x.setLineDash([]);
  x.font = (18 * r) + 'px "IM Fell DW Pica", Georgia, serif'; [['Asunción', VAG[0], 1], ['Lima', VAG[n], 1]].forEach(function (o) { var q = P(o[1]); x.fillStyle = '#7a1f18'; x.beginPath(); x.arc(q[0], q[1], 5 * r, 0, 7); x.fill(); x.lineWidth = 4 * r; x.strokeStyle = 'rgba(236,223,189,.85)'; x.fillStyle = '#2a1c10'; var tw = x.measureText(o[0]).width, tx = o[0] === 'Asunción' ? Math.min(q[0] - tw / 2, c.width - tw - 8 * r) : q[0] + 10 * r, ty = o[0] === 'Asunción' ? q[1] + 24 * r : q[1] + 2 * r; x.strokeText(o[0], tx, ty); x.fillText(o[0], tx, ty); });
}
function vantan() {
  var s = D.SANDEBUD[L.vem], d = $('dagbok'), k = $('v-knappar'); visa('vantan'); $('v-rub').textContent = s.kort + ' är på väg'; d.textContent = ''; k.textContent = ''; ritaKarta(0); KB.onload = function () { ritaKarta(0); }; var klar = skicka(); klar.catch(function () {});
  if (iKampanj()) { d.appendChild(el('p', '', 'Brevet förseglas.')); klar.then(function (r) { G.data.resources.gold = Math.max(0, G.data.resources.gold - L.res.guld); G.data.beskickningar.push({ land: 'peru', vem: L.vem, klar: G.data.date.turn + 3, utfall: L.res.utfall, res: L.res, brev: L.brev, plan: L.plan, rapport: r.text }); G.addLog(s.namn + ' reser till Lima med instruktioner och ' + L.res.guld + ' guld.'); d.textContent = ''; d.appendChild(el('p', '', 'Rapporten kommer om tre månader i spelet. Den syns i krigsloggen och här.')); var a = el('a', 'knapp bredd', 'Till storkartan'); a.href = 'storkarta.html'; k.appendChild(a); var t0 = performance.now(); (function f(n) { ritaKarta(Math.min(1, (n - t0) / 3000)); if (n - t0 < 3000) requestAnimationFrame(f); })(t0); }); return; }
  var M = [['Juli 1866', 'Chaco med mulor, sedan bergen. Vid Boquerón håller de våra sin linje.'], ['Augusti 1866', 'Ett skepp från kusten når Callao. I Lima sitter ' + s.kort + ' i samma stol som ni kunde ha suttit i.'], ['September 1866', 'Vid Curupaytí stoppas alliansens största anfall. En ryttare kommer med post från Lima.']], T = lugn ? 1200 : 2700, t0 = performance.now(), igen = true;
  (function f(n) { ritaKarta(Math.min(1, (n - t0) / (T * 1.9))); if (igen) requestAnimationFrame(f); })(t0);
  M.reduce(function (p, m) { return p.then(function () { d.textContent = ''; d.appendChild(el('b', '', m[0])); d.appendChild(document.createTextNode(m[1])); return vanta(T); }); }, Promise.resolve()).then(function () { igen = false; ritaKarta(1); var v = el('p', 'vantar', 'Sigillet bryts'); k.appendChild(v); return klar; }).then(function () { rapport(klar); });
}

// ═════════ Rapporten och brevet efteråt ═════════
function rapport(lofte) { var s = D.SANDEBUD[L.vem]; lofte.then(function (r) { var e = $('efter'); visa('efter'); e.textContent = ''; e.appendChild(el('h2', '', 'Rapport från ' + s.namn)); e.appendChild(papper(r.text.split(/\n+/).filter(Boolean), 'Lima, september 1866'));
  var b = knapp('Läs vad Lima själv skriver', function () { b.remove(); var h = el('div'); e.appendChild(h); utfallHuvud(h, L.res.utfall); h.appendChild(papper([D.BREV[L.res.utfall]], 'Ur utrikesministeriets brev, samma postsäck')); genomgang(h); h.scrollIntoView({ behavior: lugn ? 'auto' : 'smooth', block: 'start' }); }); b.classList.add('bredd'); e.appendChild(b); }); }
function genomgang(e) {
  var r = L.res, s = D.SANDEBUD[r.vem], plan = L.plan || { drag: [] }, t = L.brev, K = new Array(t.length).fill(0), lag = t.toLowerCase(), PRI = { hjalpte: 1, struken: 2, skadade: 3 }, NAMN = ['', 'hjalpte', 'struken', 'skadade'];
  r.logg.forEach(function (l) { if ((l.kalla !== 'brev' && l.kalla !== 'struken') || !l.citat) return; var v = l.t + l.n - l.s, k = l.kalla === 'struken' ? 'struken' : v > 2 ? 'hjalpte' : v < -2 ? 'skadade' : null, a = lag.indexOf(l.citat.toLowerCase()); if (!k || a < 0) return; for (var i = a; i < a + l.citat.length; i++) K[i] = Math.max(K[i], PRI[k]); });
  e.appendChild(el('h2', 'rubrik', 'Ditt brev, så som det togs emot')); var fk = el('div', 'forkl'); [['rgba(98,150,82,.8)', 'bar fram saken'], ['rgba(196,64,52,.85)', 'stjälpte den']].concat(K.indexOf(2) >= 0 ? [['transparent', 'överstruket: ' + s.kort + ' sade det aldrig']] : []).forEach(function (f) { var x = el('span'), i = el('i'); i.style.background = f[0]; if (f[0] !== 'transparent') x.appendChild(i); x.appendChild(document.createTextNode(f[1])); fk.appendChild(x); }); e.appendChild(fk);
  var p = el('p'), i = 0; while (i < t.length) { var j = i; while (j < t.length && K[j] === K[i]) j++; var bit = t.slice(i, j); p.appendChild(K[i] ? el('mark', NAMN[K[i]], bit) : document.createTextNode(bit)); i = j; } e.appendChild(papper([p]));
  var x = r.dalig ? r.samst : null; e.appendChild(el('h2', 'rubrik', r.dalig ? 'Det som sänkte det' : 'Det som bar')); var ul = el('ul', 'grepp'), li = el('li', r.dalig ? 'daligt' : 'bra');
  if (r.dalig && x) { if (x.kalla === 'brev' && x.citat) { li.appendChild(el('q', '', x.citat)); li.appendChild(el('span', '', varfor(x.typ, -9))); } else { li.appendChild(el('b', '', s.kort + ' på eget bevåg: ' + D.DRAG[x.typ].namn.toLowerCase())); li.appendChild(el('span', '', varfor(x.typ, -9) + ' Det stod inte i ditt brev, men det stod heller inte att ' + (r.vem === 'mercedes' ? 'hon' : 'han') + ' skulle låta bli.')); } }
  else if (r.dalig) li.appendChild(el('span', '', (r.nej && D.NEJSKAL[r.nej]) || 'Ingen enskild mening. Det saknades något att ta ställning till.'));
  else { var b = r.bast; if (b && b.citat) li.appendChild(el('q', '', b.citat)); else if (b) li.appendChild(el('b', '', s.kort + ' på eget bevåg: ' + D.DRAG[b.typ].namn.toLowerCase())); if (b) li.appendChild(el('span', '', varfor(b.typ, 12))); } ul.appendChild(li); if (!r.dalig && r.nej && r.mal && D.BESLUT[r.mal] && r.utfall !== r.mal) { var l2 = el('li', 'daligt'); l2.appendChild(el('span', '', 'Varför det inte blev ' + D.BESLUT[r.mal].namn.toLowerCase() + ': ' + D.NEJSKAL[r.nej])); ul.appendChild(l2); } e.appendChild(ul);
  if (r.luckor.length) { e.appendChild(el('h2', 'rubrik', 'Det du inte skrev')); var u2 = el('ul', 'luckor'); r.luckor.forEach(function (l) { var q = el('li'); q.appendChild(el('b', '', 'Om ' + l.om + ': ')); q.appendChild(document.createTextNode(s.kort + ' ' + l.gjorde + '.')); u2.appendChild(q); }); e.appendChild(u2); }
  e.appendChild(el('p', 'not', 'Resan kostade ' + r.guld + ' guld.'));
  var k = el('div', 'slutknappar'); if (!iKampanj()) k.appendChild(knapp('Samma brev, annat sändebud', function () { brevsida(); })); k.appendChild(knapp('Res dit själv', function () { L.S = R.nytt(); audiens(); }, true)); k.appendChild(knapp('Till början', function () { visa('start'); }, true)); e.appendChild(k);
}
window.DP_UI = { L: L, sag: sag, visa: visa }; hamta(); start();
})();
