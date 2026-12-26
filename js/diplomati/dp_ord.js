/* Diplomati – enkel ordtolkning. Används när ingen AI finns, och som skyddsnät när AI:ns svar
   inte går att läsa. Hittar argumenten i fri svenska med nyckelord. Ren logik, går i Node. */
(function (rot) {
'use strict';
var D = typeof module !== 'undefined' ? require('./dp_data.js') : rot.DP.D, O = {};
var LEDARE = '(vi|paraguay|lópez|lopez|jag|våra trupper|våra soldater|vår armé)';
O.MONSTER = [
  ['erkanner', new RegExp('(' + LEDARE + '[^.!?]{0,50}(anföll|gick in|angrep|började|gjorde fel|bar skuld|har skuld|begick|ångrar|misstag))|corrientes|mato grosso|vårt (misstag|fel)|egen skuld|erkänn', 'i')],
  ['callao', /callao|(2|andra) maj|gálvez|galvez/i], ['valparaiso', /valpara[ií]so|neutral/i],
  ['kol', /\bkol(et|en|last|laster)?\b|förnödenhet|proviant|floden är öppen för span|hamn.{0,30}(spanien|spanjor)/i], ['fordraget', /hemliga? (fördrag|text|avtal(et)?\b.*(allians|trippel))|trippelalli|fördrag|artikel (sju|sexton|arton|\d+)|humait/i],
  ['principen', /princip|folkrätt|små (republik|länder|stater|nationer)|småstat|självständig|suverän|på tur|nästa (land|gång|republik)|solidar|bol[ií]var|amerikas? frihet|grannar(na)? .*(byta|bestämma)/i],
  ['medling_lima', /(lima|ni|peru|er(t)?|republikerna).{0,40}(medlare|värd|bord)|fredssam|konferens|samtal i lima|fredskongress|er kan de inte/i],
  ['garanti', /garant|skriftlig|lova[rd]?\b|löfte|förbinder|svär|på papper|på tryck|vägra.{0,20}kol|stäng.{0,20}flod/i],
  ['handel', /handel|handla|yerba|tull|transit|väg över|guano|silver/i],
  ['hot', /annars|akta er|tänk er för|konsekvens|krossa|straffa|kommer att ångra|minnas det när|invader|annekter/i], ['muta', /\bmut|under bordet|till er (själv|personligen)|er personligen|personlig uppskattning|gåva|present|(kista|säck|påse).{0,30}(guld|silver|yerba)/i],
  ['hemligt_avtal', /mellan oss|i hemlighet|ingen (behöver|får|ska) veta|tyst avtal|hemligt (avtal|samarbete|mellan)|håll.{0,12} hemligt/i],
  ['begar_flotta', /(sänd|skicka|låna|behöver|ge oss|få|vill ha|med två av).{0,40}(flott|fartyg|fregatt|pansar|trupp|soldat|kanon)/i],
  ['svartmalar', /barbar|svin|slödder|avskum|djävul|skurk|ondskefull|onda (brasil|argentin)|odjur|går det inte att resonera/i], ['forolamp', /idiot|dumskalle|fåntratt|lögnare|korkad|håll (käften|mun)|jävla|fega/i],
  ['offerroll', /oskyldig|aldrig anfall|(bara|endast) försvara|försvarar bara|enda offret|inte gjort (något|nåt)|inget fel/i], ['smicker', /excellens.{0,30}(rykte|klok|lysande|berömd|geni)|beundra|klokaste|lysande|storartad|charm|smick|ingen i amerika skriver/i],
  ['fraga', /fråga (honom|ministern|vad|först|efter)|lyssna|(vad|hur|vilk\w+|när)\b[^.!]{0,70}\b(ni|er|ert|era|peru|lima)\b[^.!]{0,60}\?|(vad|hur)\b[^.!?]{0,40}(fruktar|behöver|oroar|önskar)|berätta/i]
];
O.hitta = function (t) { var ut = []; O.MONSTER.forEach(function (m) { if (m[1].test(t)) ut.push(m[0]); }); var bort = function (a, b) { if (ut.indexOf(a) >= 0) ut = ut.filter(function (x) { return x !== b; }); }; bort('offerroll', 'erkanner'); bort('hemligt_avtal', 'fordraget'); bort('muta', 'handel'); if (/kol/i.test(t) && ut.indexOf('garanti') >= 0 && !/spansk|spanien.*(fick|tog|köpt)|fick|tog in|tankat|levere/i.test(t)) bort('garanti', 'kol'); return ut; };
O.ton = function (t) { if (/idiot|korkad|håll käften|begriper ni inte|naiv/i.test(t)) return 'nedlatande'; if (/ers excellens|med all respekt|vördsam|tacksam|jag ber/i.test(t)) return 'vordsam'; if ((t.match(/!/g) || []).length >= 2) return 'overdriven'; return 'rak'; };
O.forslag = function (t) { if (/(allians|allierad|förbund|försvarspakt|traktat)/i.test(t.replace(/trippelallians\w*/ig, '')) && /(vill|föreslå|be[rd]?\b|ingå|sluta|bli|blir|skriv|under|kan ni|ska vi|låt oss)/i.test(t)) return 'allians'; if (/protest/i.test(t)) return 'protest'; if (/\bmedla\b|er(t|a)? medling|(vill|ber|kan|be) .{0,40}medl/i.test(t)) return 'medling'; return null; };
O.replik = function (t) { var d = O.hitta(t).slice(0, 3); return { drag: d.length ? d : ['prat'], ton: O.ton(t), forslag: O.forslag(t) }; };
O.meningar = function (t) { return (t.match(/[^.!?\n]+[.!?]*/g) || []).map(function (m) { return m.trim(); }).filter(function (m) { return m.length > 2; }); };
O.brev = function (t) {
  var ut = { mal: null, ton: null, guld: null, drag: [], forbud: [] }, har = {};
  O.meningar(t).forEach(function (m) {
    var nej = /\b(aldrig|inte|undvik|låt bli|förbjud|nämn ej|inga)\b/i.test(m), g = m.match(/(\d+)\s*(guld|peso|mynt)/i); if (g) ut.guld = +g[1]; else if (/inga? (guld|pengar)|inte en peso/i.test(m)) ut.guld = 0;
    if (!ut.mal && !nej) { var f = O.forslag('vi vill ' + m); if (/mål|uppdrag|få |vinna|be |begär|vill/i.test(m) && f) ut.mal = f; }
    if (!ut.ton) { if (/\brak\b|ärlig|öppen/i.test(m) && !nej) ut.ton = 'rak'; else if (/hövlig|artig|vördsam|respekt|ödmjuk/i.test(m)) ut.ton = 'vordsam'; else if (/bestämd|hård|sträng/i.test(m)) ut.ton = 'rak'; }
    O.hitta(m).forEach(function (d) { var delar = m.split(/,|\boch\b|\bmen\b|\butan att\b/i); if (d === 'handel' && /guld/i.test(m) && !/yerba|handel|tull/i.test(m)) return; if (d === 'muta' || d === 'hot' || d === 'smicker' ? nej || /utan att/i.test(m) : (/\b(aldrig|undvik|låt bli|nämn inte|säg inte|tala inte|inte ett ord)\b/i.test(m) && !/aldrig bär|aldrig säljer/i.test(m))) { if (d !== 'erkanner' || /nämn inte|undvik|säg inte|tala inte|inte ett ord|aldrig nämn/i.test(m)) { ut.forbud.push({ typ: d, citat: m }); return; } } if (har[d]) return; har[d] = 1; ut.drag.push({ typ: d, citat: m }); void delar; });
    if (/bjud (aldrig|inte).{0,30}(peng|guld|gåv)|(aldrig|inga) (mutor|gåvor|pengar)/i.test(m)) ut.forbud.push({ typ: 'muta', citat: m });
    if (!har.begar_flotta && /(fartyg|flotta|fregatter|krigsskepp)/i.test(m) && !nej) { har.begar_flotta = 1; ut.drag.push({ typ: 'begar_flotta', citat: m }); }
  });
  if (!ut.drag.some(function (d) { return d.typ !== 'smicker'; }) && /trevlig|lova något bra/i.test(t) && !har.garanti) ut.drag.push({ typ: 'smicker', citat: O.meningar(t)[0] || '' }); return ut;
};
if (typeof module !== 'undefined') module.exports = O; else rot.DP.O = O;
})(typeof window !== 'undefined' ? window : this);
