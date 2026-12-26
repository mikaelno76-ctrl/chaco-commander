/* Gemensam väg till en språkmodell för sidorna i spelet.
   I claude.ai frågar sidan Claude direkt, utan nyckel. Annars används en egen nyckel, samma som i
   sjöslaget (sparas bara i webbläsaren under falttag_sjo_ai och skickas direkt till tjänsten).
   Finns ingen av dem ger AIKalla.fraga ett fel, och sidan ska klara sig ändå. */
(function () {
'use strict';
var A = window.AIKalla = {}, NYCKEL = 'falttag_sjo_ai';
A.LEV = [
  { id: 'anthropic', namn: 'Anthropic (Claude)', modell: 'claude-sonnet-5-5' }, { id: 'openai', namn: 'OpenAI', modell: '' }, { id: 'google', namn: 'Google (Gemini)', modell: '' },
  { id: 'xai', namn: 'xAI (Grok)', modell: '' }, { id: 'azure', namn: 'Microsoft Azure OpenAI', modell: '' }, { id: 'kompatibel', namn: 'Annan, OpenAI-kompatibel adress', modell: '' }
];
A.inst = (function () { var d = { leverantor: 'anthropic', nyckel: '', modell: '', adress: '', deployment: '' }; try { var s = JSON.parse(localStorage.getItem(NYCKEL)); if (s) for (var k in s) d[k] = s[k]; } catch (e) {} return d; })();
A.spara = function () { try { localStorage.setItem(NYCKEL, JSON.stringify(A.inst)); } catch (e) {} };
A.sample = null; A.dikt = null; A.vantar = false; A.stopp = null;   // stopp: 'nekad' om spelaren sagt nej
if (window.claude && typeof window.claude.use === 'function') {
  A.vantar = true;
  window.claude.use('sample').then(function (s) { A.sample = s || null; A.vantar = false; if (A.onFormaga) A.onFormaga(); }).catch(function () { A.vantar = false; if (A.onFormaga) A.onFormaga(); });
  window.claude.use('dictation').then(function (d) { A.dikt = d || null; if (A.onFormaga) A.onFormaga(); }).catch(function () {});
}
// I claude.ai kan det dröja några sekunder innan AI:n dyker upp: vänta en stund i stället för att ge upp
A.redo = function () { return new Promise(function (r) { var t0 = Date.now(); (function f() { if (!A.vantar || A.kalla() || Date.now() - t0 > 9000) return r(); setTimeout(f, 120); })(); }); };
A.kalla = function () {
  if (A.stopp === 'nekad') return null; if (A.sample) return { id: 'claude', namn: 'Claude' };
  if (A.inst.nyckel && (A.inst.modell || A.inst.leverantor === 'anthropic')) { var l = A.LEV.filter(function (x) { return x.id === A.inst.leverantor; })[0]; return { id: A.inst.leverantor, namn: l ? l.namn : A.inst.leverantor }; } return null;
};
function post(url, h, body) { return fetch(url, { method: 'POST', headers: Object.assign({ 'content-type': 'application/json' }, h), body: JSON.stringify(body) }).then(function (r) { return r.text().then(function (t) { if (!r.ok) throw new Error('HTTP ' + r.status + ': ' + t.slice(0, 160)); return JSON.parse(t); }); }); }
function oai(url, h, modell, sy, us) { var b = { messages: [{ role: 'system', content: sy }, { role: 'user', content: us }] }; if (modell) b.model = modell; return post(url, h, b).then(function (j) { return j.choices && j.choices[0] && j.choices[0].message ? j.choices[0].message.content : ''; }); }
// Ställ en fråga: instruktion + underlag → text
A.fraga = function (sy, us) {
  var I = A.inst, bas = (I.adress || '').replace(/\/+$/, ''), p;
  if (!A.kalla()) return Promise.reject(new Error('ingen AI'));
  if (A.sample) p = A.sample([{ role: 'user', content: sy + '\n\n' + us }], { cache: false }).then(function (r) { return r.text; }, function (e) { if (e && e.code === 'not_granted') A.stopp = 'nekad'; throw e; });
  else if (I.leverantor === 'anthropic') p = post('https://api.anthropic.com/v1/messages', { 'x-api-key': I.nyckel, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, { model: I.modell || 'claude-sonnet-5-5', max_tokens: 1200, system: sy, messages: [{ role: 'user', content: us }] }).then(function (j) { return (j.content || []).map(function (c) { return c.text || ''; }).join(''); });
  else if (I.leverantor === 'google') p = post('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(I.modell) + ':generateContent', { 'x-goog-api-key': I.nyckel }, { systemInstruction: { parts: [{ text: sy }] }, contents: [{ role: 'user', parts: [{ text: us }] }] }).then(function (j) { var c = j.candidates && j.candidates[0]; return c && c.content ? c.content.parts.map(function (x) { return x.text || ''; }).join('') : ''; });
  else if (I.leverantor === 'openai') p = oai('https://api.openai.com/v1/chat/completions', { authorization: 'Bearer ' + I.nyckel }, I.modell, sy, us);
  else if (I.leverantor === 'xai') p = oai('https://api.x.ai/v1/chat/completions', { authorization: 'Bearer ' + I.nyckel }, I.modell, sy, us);
  else if (I.leverantor === 'azure') p = oai(bas + '/openai/deployments/' + encodeURIComponent(I.deployment || I.modell) + '/chat/completions?api-version=2024-10-21', { 'api-key': I.nyckel }, null, sy, us);
  else p = oai(bas + '/chat/completions', { authorization: 'Bearer ' + I.nyckel }, I.modell, sy, us);
  return Promise.race([p, new Promise(function (_, nej) { setTimeout(function () { nej(new Error('tog för lång tid')); }, 75000); })]);
};
A.json = function (t) { var a = String(t || '').indexOf('{'), b = String(t || '').lastIndexOf('}'); if (a < 0 || b <= a) throw new Error('inget JSON i svaret'); return JSON.parse(t.slice(a, b + 1)); };
// Tal till text: claude.ai:s diktering om den finns, annars webbläsarens
A.kanTala = function () { return window.claude ? !!A.dikt : !!(window.SpeechRecognition || window.webkitSpeechRecognition); };
A.lyssna = function (ombyt, klar, fel) {
  if (A.dikt) { var d = A.dikt, del = []; d.onPartial(function (e) { ombyt(del.concat(e.text).join(' ')); }); d.onFinal(function (e) { del.push(e.text); ombyt(del.join(' ')); }); d.onState(function (e) { if (e.state === 'idle') klar(); }); d.start().catch(function (e) { fel(e && e.code === 'not_granted' ? 'Mikrofonen är inte tillåten.' : 'Mikrofonen gick inte att starta.'); }); return { stopp: function () { d.stop().catch(function () {}); } }; }
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) { fel('Använd mikrofonen på tangentbordet.'); return null; } var r = new SR(); r.lang = 'sv-SE'; r.interimResults = true; r.continuous = true; r.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ombyt(t); }; r.onerror = function (e) { fel(e.error === 'not-allowed' ? 'Mikrofonen är inte tillåten.' : 'Mikrofonen: ' + e.error); }; r.onend = klar; try { r.start(); } catch (e) { fel('Mikrofonen gick inte att starta.'); return null; } return { stopp: function () { try { r.stop(); } catch (e) {} } };
};
})();
