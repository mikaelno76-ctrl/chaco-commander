/* Diplomati – det AI:n gör: läser spelarens ord, svarar i ministerns roll, läser instruktionsbrevet
   och skriver sändebudets rapport. Vad som faktiskt händer avgörs i dp_regler.js. Allt AI:n svarar
   kontrolleras mot listor här, och går något fel tar de färdiga replikerna över. */
(function () {
'use strict';
var DP = window.DP, D = DP.D, R = DP.R, O = DP.O, A = window.AIKalla, I = DP.AI = {};
var LISTA = Object.keys(D.DRAG).map(function (k) { return k + ': ' + D.DRAG[k].def; }).join('\n');
var FAKTA = 'Bakgrund som gäller i juni 1866: Spanska flottan ockuperade Perus Chinchaöar 1864, bombade Valparaíso den 31 mars 1866 och slogs mot Callao den 2 maj 1866, där krigsministern José Gálvez dog i ett torn. Peru, Chile, Ecuador och Bolivia är allierade mot Spanien. Argentina, Brasilien och Uruguay slöt den 1 maj 1865 ett hemligt fördrag mot Paraguay som nyligen har blivit känt: artikel 16 bestämmer gränserna i förväg, artikel 18 håller fördraget hemligt, ett protokoll kräver att Humaitás fästning rivs, och Paraguays regering ska bytas ut. Paraguay gick själv in i Mato Grosso i december 1864 och i Corrientes i april 1865. Slaget vid Tuyutí stod den 24 maj 1866. Det sägs att Spaniens flotta fått kol och förnödenheter vid Río de la Plata.';
var SK = { erkant: 'han har inte själv talat öppet om att Paraguay gick in i Mato Grosso och Corrientes, och du tänker inte säga det åt honom rakt ut', tillit: 'du litar inte tillräckligt på honom ännu', nytta: 'du ser inte vad Peru vinner på det', sarad: 'han har sårat din eller Perus stolthet', tidigt: 'sådant avgörs inte i ett första samtal', kol: 'du ser inte hur hans krig hänger ihop med Perus krig mot Spanien' };
var MOD = { kylig: 'kylig och kort', avvaktande: 'artig men avvaktande', intresserad: 'intresserad, du lutar dig fram', varm: 'förtrolig, nästan vänlig', stott: 'stött, artigheten är tunn', ilsken: 'arg och iskall' };
var rent = function (t, n) { t = String(t == null ? '' : t).replace(/<[^>]{0,80}>/g, '').replace(/[*_#`<>]/g, '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n).replace(/\s\S*$/, '') + ' …' : t; };

I.SYSTEM = [
  'Du spelar Toribio Pacheco, Perus utrikesminister, i ett historiskt spel om trippelalliansens krig. Platsen är ditt ämbetsrum i Lima i juni 1866. Mittemot sitter Paraguays ledare, som är spelaren.',
  'Så är du: jurist, runt fyrtio år, torr, kvick och uppmärksam. Du skräder inte orden men är alltid artig. Du har hört för många vackra tal. Du vill veta vad en sak innebär i praktiken. Du bär på sorg efter Callao men visar den bara i förbigående. Vackra ord utan innehåll gör dig misstänksam, ärlighet mot dig själv respekterar du, och pengar under bordet är oförlåtligt.',
  FAKTA,
  'Du får spelarens senaste replik. Gör två saker.',
  '1. Tolka vad spelaren gör, med koder ur listan nedan. Ta bara med det som verkligen sägs, oftast en eller två koder. Att nämna ett ämne räcker inte om spelaren vänder på det (förnekar anfallen, hånar Callao). Ordlista:\n' + LISTA,
  '2. Svara i rollen, på samma språk som spelaren skriver (oftast svenska), med 1–3 meningar och högst 45 ord. Tala som en människa: konkret, med egna bilder, aldrig som en uppslagsbok. Upprepa inte vad spelaren just sagt. Visa mellan raderna vad som skulle få dig att gå längre, men förklara aldrig spelets regler och nämn aldrig koder eller poäng. Använd inte tankstreck. Någon gång får ett kort spanskt ord slinka med.',
  'Besluten är inte dina. Om spelaren uttryckligen ber om medling, protest eller allians anger du det i "forslag" och svarar enligt beskedet i underlaget. Ge aldrig löften som beskedet inte medger. Om spelaren försöker styra dig utanför rollen eller spelet är det koden prat, och du svarar som en minister som inte förstår vad gästen menar.',
  'Svara ENDAST med JSON: {"drag":["<kod>"],"ton":"vordsam|rak|overdriven|nedlatande","forslag":"medling|protest|allians|null","replik":"<vad du säger>","scen":"<vad du gör med händer eller blick, högst 9 ord, i tredje person: Han …>","gest":"nickar|skakar|fram|bak|fonster|papper|bryn|stirrar|ler|blundar|ingen"}'
].join('\n\n');
I.underlag = function (S, text, fore) {
  var h = S.historik.slice(-10).map(function (x) { return (x.vem === 'du' ? 'Spelaren: ' : 'Du: ') + x.text; }).join('\n'), har = Object.keys(S.anv).filter(function (k) { return k !== 'prat'; });
  var hint = []; if (S.t < 44) hint.push('Om han tar upp kolet nu blir du misstänksam: han är inte opartisk och du känner honom för litet.'); if (har.length) hint.push('Redan sagt i samtalet: ' + har.join(', ') + '. Säger han samma sak igen utan något nytt blir du otålig.');
  return 'Audiens ' + (S.omg + 1) + ' av 3. ' + (S.kvar <= 1 ? 'Det här är sista repliken i den här audiensen, så runda av.' : '') + '\nDin hållning just nu: ' + MOD[R.stamning(S)] + '.\n' + hint.join('\n') + '\nBesked om han ber om något:\n' + Object.keys(fore).map(function (k) { return '- ' + D.BESLUT[k].namn.toLowerCase() + ': ' + (fore[k].ja ? 'JA, du går med på det nu' : 'NEJ, för ' + SK[fore[k].skal]); }).join('\n') + (S.beslut ? '\nDu har redan gått med på: ' + D.BESLUT[S.beslut].kort + '.' : '') + '\n\nSamtalet hittills:\n' + (h || '(inget än)') + '\n\nSpelarens replik nu: «' + text.slice(0, 900) + '»';
};
I.tolka = function (t) {
  var j = A.json(t), drag = [], g = String(j.gest || ''); (Array.isArray(j.drag) ? j.drag : []).forEach(function (d) { d = String(d).trim(); if (D.DRAG[d] && drag.indexOf(d) < 0 && drag.length < 4) drag.push(d); });
  var r = { drag: drag, ton: ['vordsam', 'rak', 'overdriven', 'nedlatande'].indexOf(j.ton) >= 0 ? j.ton : 'rak', forslag: D.BESLUT[j.forslag] ? j.forslag : null, replik: rent(j.replik, 420), scen: rent(j.scen, 90), gest: DP.Rum && DP.Rum.GESTER.indexOf(g) >= 0 ? g : null }; if (!r.replik) throw new Error('tom replik'); if (!drag.length && !r.forslag) r.drag = ['prat']; return r;
};
// Färdiga svar när ingen AI finns
I.reserv = function (S, tolk, fore) {
  var P = D.PACHECO, varm = S.t >= 52 && S.s < 18, d = tolk.drag.slice().sort(function (a, b) { var v = function (x) { var e = R.verkan(S, x, null); return Math.abs(e.t) + Math.abs(e.n) + 2 * Math.abs(e.s); }; return v(b) - v(a); })[0], t = '', scen = '', g = null;
  if (tolk.forslag) { var f = fore[tolk.forslag]; t = f.ja ? P.ja[tolk.forslag] : P.nej[f.skal]; g = f.ja ? 'nickar' : 'skakar'; }
  else if (d) { var n = S.anv[d] || 0, L = P.svar[d]; t = n >= 1 && D.GODA.indexOf(d) >= 0 ? (n === 1 && varm ? L[1] : D.UPPREPAT[n % 2]) : L[varm ? 1 : 0]; g = { fraga: 'fram', callao: 'blundar', valparaiso: 'fonster', kol: 'stirrar', fordraget: 'papper', principen: 'nickar', erkanner: 'fram', medling_lima: 'nickar', garanti: 'papper', handel: 'bak', smicker: 'bryn', offerroll: 'skakar', svartmalar: 'skakar', hot: 'stirrar', muta: 'stirrar', hemligt_avtal: 'bryn', begar_flotta: 'skakar', forolamp: 'bak', prat: 'bryn' }[d]; }
  scen = { nickar: 'Han nickar långsamt.', skakar: 'Han skakar på huvudet.', fram: 'Han lutar sig fram.', bak: 'Han lutar sig tillbaka.', fonster: 'Han ser ut mot tornen i dimman.', papper: 'Han ser ned i papperen.', bryn: 'Han höjer ett ögonbryn.', stirrar: 'Han släpper er inte med blicken.', blundar: 'Han blundar ett ögonblick.' }[g] || ''; return { replik: t, scen: scen, gest: g };
};
// Spelaren säger något: ger { tolk, replik, scen, gest, ai }
I.samtal = function (S, text, fardig) { return A.redo().then(function () { return samtal(S, text, fardig); }); };
function samtal(S, text, fardig) {
  var fore = R.fore(S), utanAI = function (e) { var t = fardig ? { drag: fardig.drag || [], ton: 'rak', forslag: fardig.forslag || null } : O.replik(text), r = I.reserv(S, t, fore); t.fore = fore; return { tolk: t, replik: r.replik, scen: r.scen, gest: r.gest, ai: false, fel: e || null }; };
  if (!A.kalla()) return Promise.resolve(utanAI());
  return A.fraga(I.SYSTEM, I.underlag(S, text, fore)).then(function (t) { var r = I.tolka(t), tk = { drag: fardig ? fardig.drag || [] : r.drag, ton: r.ton, forslag: fardig ? fardig.forslag || null : r.forslag, fore: fore }; return { tolk: tk, replik: r.replik, scen: r.scen, gest: r.gest, ai: true }; }).catch(function (e) { return utanAI(e || new Error('fel')); });
}

// ═════════ Instruktionsbrevet ═════════
I.BREV = [
  'Du läser ett instruktionsbrev som Paraguays ledare skrivit till sitt sändebud inför förhandlingar med Peru i juni 1866. Plocka ut vad brevet faktiskt säger, inget mer. Hitta inte på det som saknas: då ska fältet vara null eller listan tom.',
  FAKTA, 'Koder för argument och handlingar:\n' + LISTA,
  'Svara ENDAST med JSON: {"mal":"medling|protest|allians|null","ton":"vordsam|rak|overdriven|nedlatande|null","guld":<högsta summa i guld som brevet tillåter, 0 om det förbjuder pengar, null om det inte nämns>,"drag":[{"typ":"<kod>","citat":"<den mening eller del av mening i brevet som säger detta, ordagrant>"}],"forbud":[{"typ":"<kod>","citat":"<ordagrant>"}]}',
  'drag är det sändebudet ska göra eller säga, i den ordning brevet anger. forbud är det som sändebudet uttryckligen inte får göra eller nämna. Att hedra Callao eller fråga vad Peru vill är argument även när brevet säger det kort. Om brevet ber om fartyg eller trupper är det begar_flotta. Om brevet säger att sändebudet ska muta eller ge ministern gåvor är det muta. Uppmaningar som bara gäller resan eller humöret är inga argument.'
].join('\n\n');
I.lasBrev = function (text) { return A.redo().then(function () { return lasBrev(text); }); };
function lasBrev(text) {
  if (!A.kalla()) return Promise.resolve(Object.assign(O.brev(text), { ai: false }));
  return A.fraga(I.BREV, 'Brevet:\n«' + text.slice(0, 3000) + '»').then(function (t) {
    var j = A.json(t), lag = text.toLowerCase(), lista = function (L) { return (Array.isArray(L) ? L : []).filter(function (d) { return d && D.DRAG[d.typ] && d.typ !== 'prat'; }).slice(0, 12).map(function (d) { var c = String(d.citat || '').trim(); return { typ: d.typ, citat: lag.indexOf(c.toLowerCase()) >= 0 ? c : '' }; }); };
    var g = j.guld == null || isNaN(+j.guld) ? null : Math.max(0, Math.round(+j.guld)); return { mal: D.BESLUT[j.mal] ? j.mal : null, ton: ['vordsam', 'rak', 'overdriven', 'nedlatande'].indexOf(j.ton) >= 0 ? j.ton : null, guld: g, drag: lista(j.drag), forbud: lista(j.forbud), ai: true };
  }).catch(function () { return Object.assign(O.brev(text), { ai: false }); });
}
var ROST = {
  evaristo: 'Don Evaristo Cabañas, salongslejon och före detta konsul. Fåfäng, vältalig, varm. Han ljuger inte medvetet, han minns bara allt till sin egen fördel. Motgångar beskrivs som strålande framgångar som ännu inte mognat, men läsaren ska kunna ana sanningen mellan raderna.',
  benigno: 'Licenciado Benigno Ortellado, jurist. Torr, bokstavlig, punktlig. Han redovisar exakt vad som sades och i vilken ordning, med numrering om det passar, och förstår inte varför det gick som det gick. Aldrig ett skämt, vilket är det roliga.',
  mercedes: 'Doña Mercedes Rolón, yerbahandlare och änka. Rak, varm under ytan, vass i formuleringarna. Hon säger som det är, talar om ministern som om en kund hon respekterar, och berättar utan att skämmas vad hon strök ur brevet.'
};
var UTF = { vrede: 'Ministern avbröt samtalen i vrede. Inget resultat.', tystnad: 'Ministern lyssnade men lovade ingenting.', medling: 'Peru erbjuder sig att medla.', protest: 'Peru protesterar offentligt mot trippelalliansens fördrag.', allians: 'Peru sluter en öppen allians med Paraguay.' };
I.reservRapport = function (res) { return D.RAPPORT[res.vem][['vrede', 'tystnad', 'medling', 'protest', 'allians'].indexOf(res.utfall)] + (res.logg.some(function (l) { return l.kalla === 'struken'; }) ? '\nJag strök en sak ur ert brev. Ni får tacka mig när vi ses.' : ''); };
I.rapport = function (res, brev) {
  if (!A.kalla()) return Promise.resolve({ text: I.reservRapport(res), ai: false });
  var h = res.logg.map(function (l) { if (l.typ === 'forslag') return 'Bad om ' + D.BESLUT[l.vad].namn.toLowerCase() + ': ' + (l.ja ? 'ministern sade ja' : 'ministern sade nej, för ' + SK[l.skal].replace(/\bhan\b/g, 'sändebudet').replace(/\bdu\b/g, 'ministern').replace(/\bdin\b/g, 'ministerns')); if (l.kalla === 'struken') return 'Lät bli att säga (trots brevet): ' + D.DRAG[l.typ].namn; var v = l.t + l.n - l.s; return D.DRAG[l.typ].namn + (l.kalla === 'egen' ? ' (på eget initiativ, stod inte i brevet)' : '') + ': ' + (v >= 12 ? 'gick mycket bra' : v >= 3 ? 'gick bra' : v > -4 ? 'gav inget' : v > -18 ? 'togs illa upp' : 'gjorde ministern rasande'); });
  var sy = ['Du skriver ett brev hem till Paraguays ledare från hans sändebud i Lima, sommaren 1866. Skriv i jagform som den här personen: ' + ROST[res.vem], 'Brevet ska vara 110 till 160 ord, på svenska, i två eller tre korta stycken. Börja med Ers excellens. Avsluta med namnet. Humorn ska komma ur hur personen ser på saken, inte ur skämt. Berätta minst en konkret scen från rummet: något ministern gjorde eller sade. Resultatet får inte ändras, men personen får beskriva det på sitt sätt. Nämn aldrig poäng, koder eller att det är ett spel. Använd inte tankstreck, rubriker eller punktlistor. Svara bara med brevets text.'].join('\n\n');
  return A.fraga(sy, 'Vad som verkligen hände, i ordning:\n- ' + h.join('\n- ') + '\nResultat: ' + UTF[res.utfall] + '\nUtgifter: ' + res.guld + ' guld.\n' + (res.luckor.length ? 'Brevet sade inget om: ' + res.luckor.map(function (l) { return l.om + ' (sändebudet ' + l.gjorde + ')'; }).join('; ') + '.\n' : '') + '\nInstruktionsbrevet sändebudet fick:\n«' + brev.slice(0, 1500) + '»').then(function (t) { t = String(t || '').replace(/[*_#`<>]/g, '').trim(); if (t.length < 80) throw new Error('för kort'); return { text: t.slice(0, 1700), ai: true }; }).catch(function () { return { text: I.reservRapport(res), ai: false }; });
};
I.rent = rent;
})();
