/* Samlar allt tal i Fälttåget till ett manus.
   Källor: js/falttag/ft_tal_data.js (repliker och berättarröst) samt slagens texter
   i ft_scen.js, ft_marsch.js och ft_maskin.js (genomgångar, efterord, budbärare).
   Skriver tts/manus.json (för tts/gor_tal.py) och docs/tal/MANUS.md (för att läsa).
   Kör: node tts/exportera.js */
'use strict';
var fs = require('fs'), path = require('path');
var ROT = path.join(__dirname, '..'), JS = path.join(ROT, 'js', 'falttag');
['ft_regler.js', 'ft_ai.js', 'ft_scen.js', 'ft_marsch.js', 'ft_maskin.js', 'ft_tal_data.js'].forEach(function (f) { require(path.join(JS, f)); });
var FT = globalThis.FT, TAL = FT.TAL;
var GRAD = { lysande: 'lysande seger', seger: 'seger', taktisk: 'taktisk seger', nederlag: 'nederlag' };

var rader = TAL.rader.map(function (r) { return Object.assign({ kalla: 'ft_tal_data.js' }, r); });
function lagg(r) { rader.push(r); }
function slag(nod, sc, kalla) {
  var scen = 'Slaget: ' + sc.namn;
  if (sc.hist) lagg({ id: 'brief_' + nod, scen: scen, roll: 'berattare', sprak: 'sv', text: sc.hist, kalla: kalla, nar: 'genomgången' });
  (sc.forst_trupper || []).forEach(function (f) {
    if (f.text) lagg({ id: 'forst_' + nod + '_' + f.tur, scen: scen, roll: 'bud', sprak: 'sv', text: f.text, kalla: kalla, nar: 'tur ' + f.tur });
  });
  if (sc.efter) Object.keys(GRAD).forEach(function (g) {
    if (sc.efter[g]) lagg({ id: 'efter_' + nod + '_' + g, scen: scen, roll: 'berattare', sprak: 'sv', text: sc.efter[g], kalla: kalla, nar: 'efter slaget, ' + GRAD[g] });
  });
}
Object.keys(FT.SCEN).forEach(function (id) { slag(id, FT.SCEN[id], 'ft_scen.js'); });
if (FT.M) Object.keys(FT.M.SCEN).forEach(function (k) { var sc = FT.M.SCEN[k]; slag(sc.nod || k, sc, 'ft_marsch.js'); });
if (FT.Maskin) { var mo = FT.Maskin.MOMENT; slag(mo.nod, mo, 'ft_maskin.js'); }

// kontroller
var sett = {};
rader.forEach(function (r) {
  if (sett[r.id]) throw new Error('Dubbelt id: ' + r.id); sett[r.id] = 1;
  if (!TAL.roller[r.roll]) throw new Error('Okänd roll ' + r.roll + ' i ' + r.id);
  if (!r.text || /\s{2,}/.test(r.text.trim())) throw new Error('Tom eller trasig text i ' + r.id);
});

var tecken = rader.reduce(function (a, r) { return a + r.text.length; }, 0);
var sek = Math.round(tecken / 14);   // ungefär 14 tecken per sekund i lugnt tal
var ut = { skapad: new Date().toISOString().slice(0, 10), modell: 'gemini-3.8-flash-tts', roller: TAL.roller, rader: rader.map(function (r) {
  var rl = TAL.roller[r.roll];
  return { id: r.id, scen: r.scen, roll: r.roll, rost: rl.rost, sprak: r.sprak, stil: r.stil || rl.stil, text: r.text, sv: r.sv || null, utkast: !!r.utkast };
}) };
fs.writeFileSync(path.join(__dirname, 'manus.json'), JSON.stringify(ut, null, 1) + '\n');

// Läsbart manus
var md = [];
md.push('# Fälttåget 1864–1870: allt tal i spelet');
md.push('');
md.push('Det här manuset samlar varje replik och all berättarröst i fälttåget, utom närstriden (Elite Melee), som redan har egna röster i `ljud/roster/`. Filen skapas av `node tts/exportera.js` och ska inte redigeras för hand. Ändra i stället texten i källan som står vid varje replik och kör skriptet igen.');
md.push('');
md.push('Rollfigurerna talar spanska, och spelet visar den svenska översättningen som text. Berättaren och budbäraren talar svenska.');
md.push('');
md.push('**Omfång:** ' + rader.length + ' repliker, ' + tecken.toLocaleString('sv-SE') + ' tecken, ungefär ' + Math.round(sek / 60) + ' minuter tal. Repliker märkta *utkast* hör till delar som inte är byggda än (introt och sluten).');
md.push('');
md.push('## Röster');
md.push('');
md.push('| Roll | Röst i Gemini | Hur rösten ska låta |');
md.push('|---|---|---|');
Object.keys(TAL.roller).forEach(function (k) { var r = TAL.roller[k]; md.push('| ' + r.namn + ' | ' + r.rost + ' | ' + r.stil + ' |'); });
md.push('');
md.push('## Så gör du rösterna');
md.push('');
md.push('1. Skaffa en API-nyckel för Gemini i Google AI Studio.');
md.push('2. På GitHub, i repot chaco-commander: **Settings → Secrets and variables → Actions → New repository secret**. Namn: `GEMINI_API_KEY`, värde: nyckeln.');
md.push('3. Gå till fliken **Actions**, välj **Röster med Gemini TTS** och tryck **Run workflow**. Pröva gärna först med två repliker i rutan "Bara dessa id", till exempel `resa_samtal_01,resa_samtal_02`.');
md.push('4. När körningen är klar ligger ljudfilerna i `ljud/tal/`, och spelet börjar använda dem direkt.');
md.push('');
md.push('Skriptet gör bara om repliker vars text, röst eller stil har ändrats sedan förra gången.');
md.push('');
var scen = null;
rader.forEach(function (r) {
  if (r.scen !== scen) { scen = r.scen; md.push('## ' + scen); md.push(''); }
  var rl = TAL.roller[r.roll];
  md.push('**' + rl.namn + '**' + (r.utkast ? ' *(utkast)*' : '') + (r.forfattare ? ' *(skriven av ' + r.forfattare + ')*' : '') + ' · `' + r.id + '`' + (r.nar ? ' · ' + r.nar : ''));
  md.push('');
  if (r.regi_es) md.push('*(' + r.regi_es + ')*');
  if (r.regi_es) md.push('');
  md.push('> ' + r.text);
  if (r.sv) { md.push('>'); md.push('> *' + r.sv + '*'); }
  md.push('');
});
md.push('## Ord från 1860-talet');
md.push('');
md.push('Geminis anteckningar om uttrycken i samtalet på bryggan:');
md.push('');
TAL.ordlista.forEach(function (o) { md.push('- **' + o[0] + '**: ' + o[1]); });
md.push('');
fs.mkdirSync(path.join(ROT, 'docs', 'tal'), { recursive: true });
fs.writeFileSync(path.join(ROT, 'docs', 'tal', 'MANUS.md'), md.join('\n'));
console.log(rader.length + ' repliker, ' + tecken + ' tecken, cirka ' + Math.round(sek / 60) + ' min tal.');
