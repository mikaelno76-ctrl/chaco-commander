/* Fälttåget – Riachuelo, del 3: AI-amiralen.
   Gör om kommendörens order på fri svenska till konkreta order för flottan (beteende, mål, fart),
   med korta svar från kaptenerna. I claude.ai frågar sidan Claude direkt (ingen nyckel behövs).
   Annars används en egen nyckel (Anthropic, OpenAI, Google, xAI, Microsoft Azure eller en
   OpenAI-kompatibel adress). Nyckeln sparas bara i webbläsaren och skickas direkt till tjänsten. */
(function () {
'use strict';
var FT = window.FT, S = FT.Sjo, AI = FT.SjoAI = {};
var NYCKEL = 'falttag_sjo_ai';
AI.inst = (function () { var d = { leverantor: 'anthropic', nyckel: '', modell: '', adress: '', deployment: '' }; try { var s = JSON.parse(localStorage.getItem(NYCKEL)); if (s) for (var k in s) d[k] = s[k]; } catch (e) {} return d; })();
AI.spara = function () { try { localStorage.setItem(NYCKEL, JSON.stringify(AI.inst)); } catch (e) {} };
AI.LEV = [
  { id: 'anthropic', namn: 'Anthropic (Claude)', modell: 'claude-sonnet-5-5' },
  { id: 'openai', namn: 'OpenAI', modell: '' },
  { id: 'google', namn: 'Google (Gemini)', modell: '' },
  { id: 'xai', namn: 'xAI (Grok)', modell: '' },
  { id: 'azure', namn: 'Microsoft Azure OpenAI', modell: '' },
  { id: 'kompatibel', namn: 'Annan, OpenAI-kompatibel adress', modell: '' }
];
AI.sample = null; AI.dikt = null;
// Förmågorna i claude.ai dyker upp en stund efter att sidan laddats (eller aldrig, utanför claude.ai).
if (window.claude && typeof window.claude.use === 'function') {
  window.claude.use('sample').then(function (s) { AI.sample = s; if (AI.onFormaga) AI.onFormaga(); }).catch(function () {});
  window.claude.use('dictation').then(function (d) { AI.dikt = d; if (AI.onFormaga) AI.onFormaga(); }).catch(function () {});
}
AI.kalla = function () {
  if (AI.sample) return { id: 'claude', namn: 'Claude i claude.ai (ingen nyckel behövs)' };
  if (AI.inst.nyckel && (AI.inst.modell || AI.inst.leverantor === 'anthropic')) { var l = AI.LEV.filter(function (x) { return x.id === AI.inst.leverantor; })[0]; return { id: AI.inst.leverantor, namn: l ? l.namn : AI.inst.leverantor }; }
  return null;
};

// ═════════ Lägesrapporten ═════════
function r10(v) { return Math.round(v / 10) * 10; }
function kurs(h) { return Math.round(((h * 180 / Math.PI) % 360 + 360) % 360); }
function statusText(s) { return s.erovrad ? 'erövrad av oss' : s.status === 'sjunker' || s.status === 'sjunken' ? 'sjunker' : s.status === 'flytt' ? 'har lämnat slaget' : s.status === 'grund' ? (s.permanent ? 'fast på grund' : 'på grund') : s.ankrad ? 'för ankar' : s.aentring ? 'äntrar' : 'under gång'; }
AI.lage = function (B) {
  var tac = S.spelare(B);
  return {
    tid_s: Math.round(B.t), klocka: (function () { var m = Math.round(B.klocka0 + B.t / 60); return Math.floor(m / 60) + '.' + ('0' + (m % 60)).slice(-2); })(),
    ljus: B.ljus < 0.3 ? 'mörkt' : B.ljus < 0.7 ? 'gryning' : 'dagsljus', dimma: B.dimma > 0 ? 'dimma' : 'klart',
    tacuari: tac ? { x: r10(tac.x), y: r10(tac.y), kurs: kurs(tac.h), fart: +tac.v.toFixed(1), skrov: Math.round(tac.hp * 100) + '%', status: statusText(tac) } : null,
    vara: B.skepp.filter(function (s) { return s.sida === 'py' && !s.spelare; }).map(function (s) { return { id: s.id, namn: s.namn, x: r10(s.x), y: r10(s.y), kurs: kurs(s.h), fart: +s.v.toFixed(1), skrov: Math.round(s.hp * 100) + '%', status: statusText(s), kapten: S.kaptenOf(B, s).id, order: s.order ? (s.order.beteende + (s.order.mal ? ' ' + s.order.mal : '')) : null, aentringstrupper: Math.round(s.trupp * 100) + '%' }; }),
    fiender: B.skepp.filter(function (s) { return s.sida === 'br'; }).map(function (s) { return { id: s.id, namn: s.namn, typ: s.f.typ, x: r10(s.x), y: r10(s.y), status: statusText(s), skrov: Math.round(s.hp * 100) + '%', besattning: Math.round(s.besattning * 100) + '%' }; }),
    pramar: B.chator.filter(function (c) { return c.status === 'ok'; }).map(function (c) { return { x: r10(c.x), y: r10(c.y), skrov: Math.round(c.hp * 100) + '%' }; })
  };
};
AI.SYSTEM = [
  'Du är stabschef ombord på Tacuarí i sjöslaget vid Riachuelo den 11 juni 1865. Kommendör Meza (spelaren) styr Tacuarí själv.',
  'Din uppgift är att göra om kommendörens order, skrivna på fri svenska, till konkreta order för de andra paraguayanska fartygen. Spelet utför orderna med fartygens egen fysik. Du väljer bara beteende, mål och fart.',
  'Kartan: x ökar nedströms (0 där flottan kom in, 2700 nedre kanten). y ökar mot västra stranden. Östra stranden, med bäcken Riachuelo och det brasilianska lägret, ligger vid y 50–200. De brasilianska fartygen låg för ankar vid östra stranden, x 1180–1800. En ö ligger vid x 1680–2240, y 530–770. En sandbank ligger vid x 2140, y 262 nära östra stranden. Våra strandtrupper med kanoner står vid x 2200 på östra stranden. Våra kanonpråmar är ankrade vid x 880–1270. Kurs 0 betyder nedströms och 90 mot västra stranden.',
  'Tillåtna beteenden: bredsida (lägg dig tvärs om målet och skjut), ramma (kör bogen in i målet), aentra (lägg dig bredvid och äntra, går bara mot ankrade eller nästan stillastående fartyg), folj (följ fartyget före i linjen efter Tacuarí), skydda (stanna vid kanonpråmarna och skjut på det som kommer nära), avstand (håll 450–550 meter och skjut), retirera (gå uppströms och lämna slaget), fritt (kaptenen väljer själv).',
  'Mål anges med ett brasilianskt fartygs id, eller null. Fart är sakta, halv, full eller null (kaptenen väljer).',
  'Svara ENDAST med JSON, utan annan text, i formatet {"order":[{"skepp":"<id>","beteende":"<beteende>","mal":"<id eller null>","fart":"<fart eller null>"}],"svar":[{"skepp":"<id>","text":"<kort svar i rollen som fartygets kapten, högst 14 ord, gärna en spansk fras>"}],"kommentar":"<en kort mening till kommendören>"}.',
  'Ge order till alla våra fartyg som fortfarande kan slåss. Ta med 1 till 3 kaptensvar. Om en order är omöjlig, gör det bästa möjliga och förklara det kort i kommentaren. Hitta aldrig på fartyg som inte finns i läget.'
].join('\n');
AI.anvandare = function (B, text, forra) {
  return 'Kommendörens order: «' + (text || 'Inga särskilda order. Slåss klokt.') + '»\n' +
    (forra ? 'Förra omgångens order: ' + forra + '\n' : '') +
    'Läget just nu (JSON): ' + JSON.stringify(AI.lage(B));
};
AI.tolka = function (text, B) {
  if (!text) throw new Error('tomt svar');
  var a = text.indexOf('{'), b = text.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('inget JSON i svaret');
  var j = JSON.parse(text.slice(a, b + 1)), order = {}, svar = [];
  var vara = {}; B.skepp.forEach(function (s) { if (s.sida === 'py' && !s.spelare) vara[s.id] = s; });
  var brid = {}; B.skepp.forEach(function (s) { if (s.sida === 'br') brid[s.id] = 1; });
  (j.order || []).forEach(function (o) {
    var id = String(o.skepp || '').toLowerCase(); if (!vara[id]) return;
    var beh = String(o.beteende || '').toLowerCase().replace('ä', 'a').replace('å', 'a'); if (S.BETEENDE.indexOf(beh) < 0) return;
    var mal = o.mal ? String(o.mal).toLowerCase() : null; if (mal && !brid[mal]) mal = null;
    var fart = o.fart ? String(o.fart).toLowerCase() : null; if (['sakta', 'halv', 'full'].indexOf(fart) < 0) fart = null;
    order[id] = { beteende: beh, mal: mal, fart: fart };
  });
  (j.svar || []).slice(0, 4).forEach(function (s) { var id = String(s.skepp || '').toLowerCase(); if (vara[id] && s.text) svar.push({ skepp: id, namn: vara[id].namn, text: String(s.text).slice(0, 160) }); });
  return { order: order, svar: svar, kommentar: j.kommentar ? String(j.kommentar).slice(0, 220) : '' };
};

// ═════════ Anropen ═════════
function postJson(url, headers, body) {
  return fetch(url, { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, headers), body: JSON.stringify(body) })
    .then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error('HTTP ' + r.status + ': ' + t.slice(0, 160)); return JSON.parse(t); }); });
}
function oaiChat(url, headers, modell, system, user) {
  var body = { messages: [{ role: 'system', content: system }, { role: 'user', content: user }], temperature: 0.4 }; if (modell) body.model = modell;
  return postJson(url, headers, body).then(function (j) { return j.choices && j.choices[0] && j.choices[0].message ? j.choices[0].message.content : ''; });
}
AI.fraga = function (B, text, forra) {
  var system = AI.SYSTEM, user = AI.anvandare(B, text, forra), inst = AI.inst, p;
  if (AI.sample) {
    p = AI.sample([{ role: 'user', content: system + '\n\n' + user }], { cache: false }).then(function (r) { return r.text; });
  } else if (!inst.nyckel) {
    return Promise.reject(new Error('Ingen AI hittades. I claude.ai behövs ingen nyckel. Här måste du skriva in en egen nyckel.'));
  } else if (inst.leverantor === 'anthropic') {
    p = postJson('https://api.anthropic.com/v1/messages', { 'x-api-key': inst.nyckel, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, { model: inst.modell || 'claude-sonnet-5-5', max_tokens: 900, system: system, messages: [{ role: 'user', content: user }] })
      .then(function (j) { return (j.content || []).map(function (c) { return c.text || ''; }).join(''); });
  } else if (inst.leverantor === 'openai') {
    p = oaiChat('https://api.openai.com/v1/chat/completions', { authorization: 'Bearer ' + inst.nyckel }, inst.modell, system, user);
  } else if (inst.leverantor === 'xai') {
    p = oaiChat('https://api.x.ai/v1/chat/completions', { authorization: 'Bearer ' + inst.nyckel }, inst.modell, system, user);
  } else if (inst.leverantor === 'google') {
    p = postJson('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(inst.modell) + ':generateContent?key=' + encodeURIComponent(inst.nyckel), {}, { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: [{ text: user }] }], generationConfig: { temperature: 0.4 } })
      .then(function (j) { var c = j.candidates && j.candidates[0]; return c && c.content ? c.content.parts.map(function (x) { return x.text || ''; }).join('') : ''; });
  } else if (inst.leverantor === 'azure') {
    var bas = (inst.adress || '').replace(/\/+$/, '');
    p = oaiChat(bas + '/openai/deployments/' + encodeURIComponent(inst.deployment || inst.modell) + '/chat/completions?api-version=2024-10-21', { 'api-key': inst.nyckel }, null, system, user);
  } else {
    var bas2 = (inst.adress || '').replace(/\/+$/, '');
    p = oaiChat(bas2 + '/chat/completions', { authorization: 'Bearer ' + inst.nyckel }, inst.modell, system, user);
  }
  return p.then(function (t) { var r = AI.tolka(t, B); r.ra = t; return r; });
};

// ═════════ Röst ═════════
// Prata in order: claude.ai:s diktering om den finns, annars webbläsarens taligenkänning.
AI.kanRost = function () { return !!(AI.dikt || window.SpeechRecognition || window.webkitSpeechRecognition); };
AI.rost = function (ombyt, klar, fel) {
  if (AI.dikt) {
    var d = AI.dikt, delar = [];
    d.onPartial(function (e) { ombyt(delar.join(' ') + ' ' + e.text); });
    d.onFinal(function (e) { delar.push(e.text); ombyt(delar.join(' ')); });
    d.onState(function (e) { if (e.state === 'idle') klar(delar.join(' ')); });
    d.start().catch(function (e) { fel(e && e.code === 'not_granted' ? 'Mikrofonen är inte tillåten.' : 'Mikrofonen gick inte att starta.'); });
    return { stopp: function () { d.stop().catch(function () {}); } };
  }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { fel('Taligenkänning finns inte här. Använd mikrofonen på tangentbordet.'); return null; }
  var r = new SR(), text = ''; r.lang = 'sv-SE'; r.interimResults = true; r.continuous = false;
  r.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; text = t; ombyt(t); };
  r.onerror = function (e) { fel('Taligenkänningen: ' + e.error); };
  r.onend = function () { klar(text); };
  try { r.start(); } catch (e) { fel('Mikrofonen gick inte att starta.'); return null; }
  return { stopp: function () { try { r.stop(); } catch (e) {} } };
};
})();
