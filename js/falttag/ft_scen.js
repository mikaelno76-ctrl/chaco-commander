/* Fälttåget – slagen. FT.SCEN = spelbara slag, FT.KAMPANJ = hela trädet med alla
   historiska slag och de hypotetiska grenarna.
   Kartrader: en bokstav per hexruta, se FT.TERR i ft_regler.js.
   Förband: [typ, namn, kolumn, rad, {exp, str, grav, res, karna}].
   OBS: förbandsnummer och exakta uppställningar är ungefärliga, inte en fullständig slagordning. */
(function (root) {
'use strict';
var FT = root.FT;
FT.SCEN = {};
function rad(kol, r0, r1) { var ut = []; for (var r = r0; r <= r1; r++) ut.push([kol, r]); return ut; }

// ═══════════════ ESTERO BELLACO, 2 maj 1866 ═══════════════
FT.SCEN.bellaco = {
  id: 'bellaco', kort: 'Díaz överrumplar Flores förtrupp genom passen i träsket, tar fyra kanoner och måste sedan hem igen.', namn: 'Estero Bellaco', datum: '2 maj 1866', plats: 'Ñeembucú, södra Paraguay', befal: 'diaz', befalNamn: 'Överste José Eduvigis Díaz',
  hist: 'De allierade har just gått över Paraná, och general Flores förtrupp ligger i läger på träskets södra kant. Vid middagstid bröt överste Díaz fram genom passen och överrumplade den. Fyra kanoner och flera vagnar med moderna vapen togs. Men Díaz förföljde för långt, Osórios brasilianare hann fram, och paraguayanerna pressades tillbaka med svåra förluster.',
  uppdrag: 'Ta Flores läger och La Hitte-batteriet, och för sedan divisionen hem norr om träsket igen. Slaget är slut när alla är hemma med bytet, eller när åttonde turen är över. Förband som då står kvar söder om träsket räknas som förlorade.',
  tips: 'Förtruppen sover första turen. Raketerna trycker ner fienden, sedan stormar infanteriet. Tur 3 kommer Osório, tur 5 argentinarna: stanna inte för länge.',
  turer: 8, forst: 'py', prestige: { py: 40, al: 60 },
  karta: [
    'mmmpp..pmmmpp.ppmm',
    'mmpp...ppmm...p.mm',
    'pp..p......p.....p',
    'LeeebeeeebeeeeebeL',
    'LLeebeeepbee.eebee',
    '.p..c....c.l...c.p',
    '..p....p....pp....',
    'p....pp....p....pp',
    '...p......p..m....',
    '.mm...p.....mm..p.',
    '.m..p....p....p...',
    '....pp......p.....'],
  vagar: [rad(9, 0, 11), rad(4, 2, 5), rad(15, 2, 5)],
  mal: [
    { id: 'lager', q: 9, r: 5, namn: 'Flores läger', agare: 'al', v: 30 },
    { id: 'batteri', q: 11, r: 5, namn: 'La Hitte-batteriet', agare: 'al', v: 30 }],
  etiketter: [[4, 3, 'Paso Piris'], [9, 3, 'Paso Sidra'], [15, 3, 'Paso Carreta'], [12, 4, 'ESTERO BELLACO', 1], [5, 0, 'Hem till de egna linjerna', 1]],
  enheter: [
    ['inf_py', 'Batallón 40', 9, 2, { exp: 150, karna: 'bat40' }], ['inf_py', 'Batallón 7', 8, 2], ['inf_py', 'Batallón 13', 10, 2],
    ['inf_py', 'Batallón 6', 4, 2], ['inf_py', 'Batallón 12', 15, 2],
    ['cav_py', 'Regimiento 13', 5, 2], ['cav_py', 'Regimiento 21', 14, 2], ['coh_py', 'Cohetes Congreve', 9, 1],
    ['inf_uy', 'Florida', 9, 5, { exp: 150 }], ['inf_uy', '24 de Abril', 8, 6], ['inf_uy', 'Libertad', 10, 6],
    ['art_br', 'La Hitte-batteriet', 11, 5], ['inf_br', '7º Voluntários', 4, 5], ['inf_br', '21º Voluntários', 15, 5],
    ['cav_uy', 'Flores eskort', 9, 7]],
  forst_trupper: [
    { tur: 3, sida: 'al', text: 'Osórios brasilianare kommer upp söderifrån!', enheter: [
      ['inf_br', '1º de Linha', 8, 11], ['inf_br', '13º de Linha', 9, 11], ['inf_br', '26º Voluntários', 10, 11], ['cav_br', '2º Cavalaria', 7, 11], ['art_br', 'Batteri Osório', 9, 10]] },
    { tur: 5, sida: 'al', text: 'Argentinska kolonner syns i sydost!', enheter: [
      ['inf_ar', '1º de Línea', 14, 11], ['inf_ar', 'Guardia Nacional', 15, 11], ['inf_ar', '4º de Línea', 16, 11], ['cav_ar', 'Regimiento 1', 13, 11]] }],
  ai: { al: { stans: 'anfall', sover: 1 } },
  seger: { sida: 'py', typ: 'hall', slut: [[2, 'seger']] },
  dom: function (G, helTur, x) {
    var tagna = 0, hemma = 0, borta = false;
    G.mal.forEach(function (m) { if (m.tagen) tagna++; });
    G.enh.forEach(function (u) { if (u.alive && u.sida === 'py') { if (u.r <= 2) hemma += u.str; else borta = true; } });
    if (!x.levP) return 'nederlag';
    if (!((helTur && G.tur >= G.scen.turer) || !x.levE || (helTur && tagna >= 1 && !borta))) return null;
    var andel = hemma / G.start.py;
    if (tagna === 2 && andel >= 0.7) return 'lysande';
    if (tagna === 2 && andel >= 0.45) return 'seger';
    if (tagna >= 1 && andel >= 0.45) return 'taktisk';
    return 'nederlag';
  },
  malText: function (G) { var t = 0, h = 0; G.mal.forEach(function (m) { if (m.tagen) t++; }); G.enh.forEach(function (u) { if (u.alive && u.sida === 'py' && u.r <= 2) h += u.str; }); return 'Byte ' + t + '/2 · hemma ' + Math.round(100 * h / G.start.py) + ' %'; },
  efter: {
    lysande: 'Kanonerna, vagnarna och fanorna är över passen innan Osório hinner fram, och divisionen är nästan oskadd. Det här är slaget Díaz borde ha utkämpat.',
    seger: 'Lägret och batteriet är plundrade och divisionen är hemma. Bytet är detsamma som i verkligheten, men det kostade mindre.',
    taktisk: 'Bytet kom hem, men till ett högt pris. Ungefär så gick det på riktigt: ett djärvt överfall som kostade mer än det gav.',
    nederlag: 'För mycket av divisionen blev kvar söder om träsket. Bytet var inte värt det.' },
  nasta: { lysande: 'tuyuti', seger: 'tuyuti', taktisk: 'tuyuti', nederlag: 'tuyuti' }
};

// ═══════════════ TUYUTÍ, 24 maj 1866 ═══════════════
FT.SCEN.tuyuti = {
  id: 'tuyuti', kort: 'López kastar nästan hela armén mot det allierade lägret. Sydamerikas största fältslag, och Paraguays värsta nederlag.', namn: 'Första Tuyutí', datum: '24 maj 1866', plats: 'Tuyutí, södra Paraguay', befal: 'lopez', befalNamn: 'Marskalk Francisco Solano López',
  hist: 'López kastade nästan hela armén mot det allierade lägret vid Tuyutí. Kolonnerna skulle slå till samtidigt från flera håll, men Barrios kom fram utmattad och försenad genom Sauceskogen, och signalraketen gick först strax före tolv. Anfallen maldes ner ett i taget, inte minst framför Mallets räfflade kanoner. Det blev Sydamerikas största fältslag.',
  uppdrag: 'Ta minst tre av de fem målen före tolfte turens slut. Alla fem senast tur tio ger lysande seger. Barrios kolonn bryter fram ur skogen i väster först tur 3: vänta in honom, eller slå till direkt.',
  tips: 'Storma inte Mallets batteri rakt framifrån. Tryck ner det med raketer, eller ta det från sidan. Rytteriet gör mest nytta mot förband ute på öppna fältet.',
  turer: 12, forst: 'py', prestige: { py: 80, al: 120 },
  karta: [
    'mmmmpp...pp....pp...pppp',
    'mmmmp....p......p....ppp',
    'mmmmeeeebeeeeebeeeeebeee',
    'mmmeeeeebeeeeebeepeebeee',
    'mmm.e.......p...pe....ep',
    'mmm......p..........p..e',
    'Lmm..t...fft.....p.....e',
    'LLm.p..........l.....p.e',
    'LLm........c.......c..pe',
    'eLm..p.................e',
    'eem...c....p....p....pee',
    'eemm........c.........ee',
    'eeemm.....p......p...eee',
    'eeeem....LLc.........eee',
    'eeeeeeepeLLLeeepeeebeeee',
    'eeeeeeeeeeLeeeeeeeebeeee'],
  vagar: [rad(8, 0, 4), rad(14, 0, 4), rad(20, 0, 4), rad(19, 13, 15), [[11, 13], [12, 13], [13, 13], [14, 13], [15, 13], [16, 13], [17, 13], [18, 13]], rad(11, 9, 12), [[6, 10], [7, 10], [8, 10], [9, 10], [10, 10]]],
  etiketter: [[1, 3, 'SAUCESKOGEN', 1], [4, 8, 'Potrero Piris', 1], [8, 2, 'Paso Gómez'], [14, 2, 'Paso Fernández'], [20, 2, 'Paso Yataytí Corá'], [11, 3, 'ESTERO BELLACO DEL NORTE', 1], [10, 14, 'Laguna Tuyutí', 1], [16, 15, 'ESTERO BELLACO DEL SUR', 1]],
  mal: [
    { id: 'mallet', q: 10, r: 6, namn: 'Mallets batteri', agare: 'al', v: 40 },
    { id: 'flores', q: 11, r: 8, namn: 'Flores läger', agare: 'al', v: 30 },
    { id: 'osorio', q: 6, r: 10, namn: 'Osórios läger', agare: 'al', v: 30 },
    { id: 'argentina', q: 19, r: 8, namn: 'Argentinska lägret', agare: 'al', v: 30 },
    { id: 'depan', q: 11, r: 13, namn: 'Depån vid lagunen', agare: 'al', v: 40 }],
  enheter: [
    // Díaz (mitten, Paso Gómez)
    ['inf_py', 'Batallón 40', 8, 1, { exp: 150, karna: 'bat40', kol: 'Díaz' }], ['inf_py', 'Batallón 6', 7, 1, { kol: 'Díaz' }], ['inf_py', 'Batallón 7', 8, 0, { kol: 'Díaz' }], ['inf_py', 'Batallón 9', 7, 0, { kol: 'Díaz' }],
    ['cav_py', 'Regimiento 13', 6, 1, { kol: 'Díaz' }], ['art_py', 'Batería Bruguez', 6, 0, { kol: 'Díaz' }],
    // Marcó (mitten höger)
    ['inf_py', 'Batallón 12', 14, 1, { kol: 'Marcó' }], ['inf_py', 'Batallón 13', 13, 1, { kol: 'Marcó' }], ['inf_py', 'Batallón 20', 14, 0, { kol: 'Marcó' }], ['inf_py', 'Batallón 36', 13, 0, { kol: 'Marcó' }],
    ['coh_py', 'Cohetes Marcó', 15, 1, { kol: 'Marcó' }],
    // Resquín (öster, rytteriet)
    ['cav_py', 'Acá Carayá', 20, 1, { exp: 150, karna: 'carayá', kol: 'Resquín' }], ['cav_py', 'Regimiento 3', 19, 1, { kol: 'Resquín' }], ['cav_py', 'Regimiento 8', 20, 0, { kol: 'Resquín' }], ['cav_py', 'Regimiento 21', 19, 0, { kol: 'Resquín' }],
    ['inf_py', 'Batallón 3', 18, 1, { kol: 'Resquín' }], ['inf_py', 'Batallón 38', 18, 0, { kol: 'Resquín' }], ['coh_py', 'Cohetes Resquín', 17, 1, { kol: 'Resquín' }],
    // Flores förtrupp och Mallet
    ['inf_uy', 'Florida', 8, 5, { exp: 200, grav: 1 }], ['inf_uy', '24 de Abril', 10, 5, { grav: 1 }], ['inf_br', '5º Voluntários', 12, 5, { grav: 1 }],
    ['art_br', 'Mallet I', 9, 6, { exp: 200 }], ['art_br', 'Mallet II', 10, 6, { exp: 200 }], ['inf_br', '2º Voluntários', 11, 6], ['inf_br', '4º Voluntários', 5, 6],
    // Osórios brasilianare (vänster)
    ['inf_br', '6º Voluntários', 4, 7, { grav: 1 }], ['inf_br', '1º de Linha', 6, 7, { grav: 1 }], ['inf_br', '8º de Linha', 4, 9], ['art_br', 'Batteri Sampaio', 7, 7],
    ['inf_br', '13º de Linha', 6, 10], ['cav_br', '2º Cavalaria', 5, 11, { res: true }], ['cav_br', '3º Cavalaria', 8, 10, { res: true }],
    // Mitten bakom
    ['inf_br', '9º Voluntários', 11, 8], ['inf_br', '11º Voluntários', 9, 8, { res: true }], ['inf_br', '26º Voluntários', 10, 9, { res: true }], ['inf_br', '16º de Linha', 13, 9, { res: true }],
    // Argentinarna (höger)
    ['inf_ar', '1º de Línea', 14, 6, { grav: 1 }], ['inf_ar', '4º de Línea', 16, 6, { grav: 1 }], ['inf_ar', '6º de Línea', 18, 6, { grav: 1 }], ['art_ar', 'Batería Vedia', 15, 7], ['inf_ar', 'Legión Militar', 17, 7],
    ['inf_ar', 'Guardia Nacional 1', 19, 8], ['inf_ar', 'Guardia Nacional 2', 16, 9, { res: true }], ['cav_ar', 'Regimiento 1', 20, 9, { res: true }], ['cav_ar', 'Regimiento 3', 18, 10, { res: true }],
    ['inf_ar', 'Guardia Nacional 3', 12, 11], ['inf_br', '30º Voluntários', 11, 13]],
  forst_trupper: [
    { tur: 3, sida: 'py', text: 'Barrios kolonn bryter fram ur Sauceskogen i väster!', enheter: [
      ['inf_py', 'Batallón 4', 2, 4, { kol: 'Barrios' }], ['inf_py', 'Batallón 10', 2, 5, { kol: 'Barrios' }], ['inf_py', 'Batallón 27', 2, 6, { kol: 'Barrios' }], ['inf_py', 'Batallón 30', 2, 7, { kol: 'Barrios' }], ['inf_py', 'Batallón 37', 2, 8, { kol: 'Barrios' }],
      ['cav_py', 'Regimiento 9', 2, 9, { kol: 'Barrios' }], ['coh_py', 'Cohetes Barrios', 1, 5, { kol: 'Barrios' }]] }],
  ai: { al: { stans: 'forsvar' } },
  seger: { sida: 'py', typ: 'ta', lysande: 10, seger: 12, slut: [[3, 'seger'], [2, 'taktisk']] },
  efter: {
    lysande: 'Den allierade armén är bruten. Det som i verkligheten blev Paraguays katastrof har blivit dess största seger, och resterna flyr mot Paraná och flottans kanoner.',
    seger: 'Lägret är genombrutet på flera ställen och de allierade måste dra sig tillbaka för att ordna om sig. Paraguay har köpt sig månader, och armén finns kvar.',
    taktisk: 'Två mål tagna, och armén finns kvar. Det är redan långt bättre än det som faktiskt hände, då tusentals paraguayaner blev liggande framför kanonerna.',
    nederlag: 'Kolonnerna maldes ner en i taget, precis som den 24 maj 1866. Paraguays bästa armé finns inte längre.' },
  nasta: { lysande: 'h_patria', seger: 'curupayty', taktisk: 'curupayty', nederlag: 'curupayty' }
};

// ═══════════════ CURUPAYTY, 22 september 1866 ═══════════════
FT.SCEN.curupayty = {
  id: 'curupayty', kort: 'Díaz skyttegravar mot 20 000 anfallare och flottans pansarskepp. Paraguays största seger.', namn: 'Curupayty', datum: '22 september 1866', plats: 'Curupayty vid Paraguayfloden', befal: 'diaz', befalNamn: 'General José Eduvigis Díaz',
  hist: 'Omkring 20 000 brasilianare och argentinare stormade general Díaz skyttegravar, sedan flottans pansarskepp hade beskjutit dem hela morgonen. Bakom vallarna stod 5 000 man och 49 kanoner. Anfallet bröt samman i leran framför graven: de allierade förlorade över 4 000 man, Paraguay 92. Det var Paraguays största seger i kriget.',
  uppdrag: 'Håll linjen i nio turer. Alla fem flaggorna kvar ger seger. Har du dessutom tre fjärdedelar av styrkan kvar blir det lysande seger.',
  tips: 'Batterierna stöttar grannen som anfalls, så håll dem vid liv och fyll på ammunition i lugna stunder. Reserven täpper till där linjen sviktar.',
  turer: 9, forst: 'py', lera: true, prestige: { py: 60, al: 150 },
  karta: [
    '~~.p....c.....p..mmm',
    '~~p.......p.......mm',
    '~~....p.......p..LLm',
    '~~f............pLLLL',
    '~~ttttftttttftttLLLL',
    '~~....e.......e..LLL',
    '~~e......e.......eeL',
    '~~............e...ee',
    '~~.....p....p.....pe',
    '~~p.........p...p..e',
    '~~...p..p.......p...',
    '~~.c......p....c....',
    '~~....p......p....p.'],
  vagar: [rad(8, 0, 3)],
  etiketter: [[0, 10, 'RÍO PARAGUAY', 2], [17, 4, 'Laguna Méndez', 1], [3, 11, 'Curuzú'], [8, 6, 'leråkrar', 1]],
  mal: [
    { id: 'flod', q: 2, r: 3, namn: 'Flodbatteriet', agare: 'py', v: 30 },
    { id: 'vast', q: 6, r: 4, namn: 'Västra skansen', agare: 'py', v: 30 },
    { id: 'ost', q: 12, r: 4, namn: 'Östra skansen', agare: 'py', v: 30 },
    { id: 'lagun', q: 15, r: 4, namn: 'Lagunflanken', agare: 'py', v: 30 },
    { id: 'hk', q: 8, r: 0, namn: 'Díaz högkvarter', agare: 'py', v: 40 }],
  enheter: [
    ['hart_py', 'Flodbatteriet', 2, 3, { exp: 100 }], ['inf_py', 'Batallón 4', 2, 4, { grav: 2 }], ['inf_py', 'Batallón 6', 3, 4, { grav: 2 }], ['art_py', 'Batería 3', 4, 4, { grav: 1 }],
    ['inf_py', 'Batallón 7', 5, 4, { grav: 2 }], ['hart_py', 'Västra skansen', 6, 4, { exp: 100 }], ['inf_py', 'Batallón 9', 7, 4, { grav: 2 }], ['inf_py', 'Batallón 12', 8, 4, { grav: 2 }],
    ['art_py', 'Batería 4', 9, 4, { grav: 1 }], ['inf_py', 'Batallón 13', 10, 4, { grav: 2 }], ['inf_py', 'Batallón 20', 11, 4, { grav: 2 }], ['hart_py', 'Östra skansen', 12, 4, { exp: 100 }],
    ['inf_py', 'Batallón 27', 13, 4, { grav: 2 }], ['art_py', 'Batería 5', 14, 4, { grav: 1 }], ['inf_py', 'Batallón 36', 15, 4, { grav: 2 }],
    ['coh_py', 'Cohetes Congreve', 9, 3], ['inf_py', 'Batallón 40', 8, 2, { exp: 200, karna: 'bat40' }], ['cav_py', 'Regimiento 13', 11, 1], ['cha_py', 'Chata', 1, 2],
    // Brasilien (väster, Porto Alegre)
    ['inf_br', '1º de Linha', 3, 8], ['inf_br', '11º Voluntários', 4, 9], ['inf_br', '5º Voluntários', 5, 8], ['inf_br', '29º Voluntários', 6, 9], ['inf_br', '34º Voluntários', 7, 8],
    ['inf_br', '47º Voluntários', 8, 9], ['inf_br', '8º de Linha', 4, 10], ['inf_br', '16º de Linha', 7, 10], ['art_br', 'Batteri 1', 6, 10], ['art_br', 'Batteri 2', 9, 10], ['cav_br', '2º Cavalaria', 3, 11],
    // Argentina (öster, Paunero och Emilio Mitre)
    ['inf_ar', '1º de Línea', 10, 8], ['inf_ar', '3º de Línea', 11, 9], ['inf_ar', '4º de Línea', 12, 8], ['inf_ar', '6º de Línea', 13, 9], ['inf_ar', 'Santafesino', 14, 8],
    ['inf_ar', 'Guardia Nacional 1', 15, 9], ['inf_ar', 'Guardia Nacional 2', 16, 8], ['art_ar', 'Batería Vedia', 13, 10], ['cav_ar', 'Regimiento 1', 15, 11],
    // Flottan
    ['art_br', 'Batteri 3', 4, 11], ['art_ar', 'Batería Nelson', 11, 11],
    ['enc_br', 'Brasil', 0, 6], ['enc_br', 'Barroso', 1, 7], ['enc_br', 'Tamandaré', 0, 8]],
  forst_trupper: [
    { tur: 4, sida: 'al', text: 'Andra vågen går fram ur lägret vid Curuzú!', enheter: [
      ['inf_br', '2º de Linha', 4, 12], ['inf_br', '36º Voluntários', 6, 12], ['inf_br', '41º Voluntários', 8, 12],
      ['inf_ar', '2º de Línea', 11, 12], ['inf_ar', 'Guardia Nacional 3', 13, 12], ['inf_ar', 'Guardia Nacional 4', 15, 12]] }],
  ai: { al: { stans: 'anfall', mod: 1.6 } },
  seger: { sida: 'py', typ: 'hall', slut: [[5, 'seger'], [4, 'taktisk']] },
  dom: function (G, helTur, x) {
    if (x.mina === 5 && ((helTur && G.tur >= G.scen.turer) || !x.levE) && FT.styrka(G, 'py') >= G.start.py * 0.75) return 'lysande';
    return undefined;
  },
  efter: {
    lysande: 'Inte en flagga förlorad. De allierade kolonnerna ligger kvar i leran framför graven, precis som den 22 september 1866.',
    seger: 'Linjen sviktade på ett ställe men höll. De allierade drar sig tillbaka mot Curuzú.',
    taktisk: 'Curupayty håller, men bara nätt och jämnt, och till ett pris som den verkliga segern aldrig kostade.',
    nederlag: 'Linjen är genombruten och vägen till Humaitá ligger öppen. I verkligheten höll Díaz den med 92 mans förlust.' },
  nasta: { lysande: 'h_curuzu' }
};

// ═══════════════ HYPOTETISKT: Paso de la Patria, slutet av maj 1866 ═══════════════
FT.SCEN.h_patria = {
  id: 'h_patria', kort: 'Den slagna allierade armén trängs ihop mot Paraná vid landstigningsplatsen, med flottans kanoner som enda skydd.', namn: 'Driv dem i floden', datum: 'slutet av maj 1866 (hypotetiskt)', plats: 'Paso de la Patria vid Paraná', befal: 'lopez', befalNamn: 'Marskalk Francisco Solano López', hyp: true,
  hist: 'I verkligheten slutade Tuyutí i katastrof för Paraguay. Men om kolonnerna hade slagit till samtidigt och den allierade armén hade brutits? Då hade resterna trängts ihop mot Paraná vid landstigningsplatsen, med flottans kanoner som enda skydd.',
  uppdrag: 'Ta fortet Itapirú, fältsjukhuset och byn Paso de la Patria innan armén hinner gräva ner sig eller skeppas över. Senast tur åtta ger lysande seger, tur tio seger.',
  tips: 'Flottan når två till tre rutor in från stranden. Pansarskeppet kan du inte skada, men kanonbåtarna av trä tål inte fältbatteriet.',
  turer: 11, forst: 'py', prestige: { py: 60, al: 60 },
  karta: [
    'pp...p....pp....p..m',
    'p......p.......p..mm',
    'eeeeebeeeebeeeebeeee',
    'eeeeebeeeebeeeebeeee',
    '..p.......p.....p...',
    '.....p........p.....',
    '...tt....ttt....tt..',
    '.p......p.....p....L',
    '.....l...c......LLLe',
    '..p.........pc..LLee',
    '....f.......v.....ee',
    '~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~'],
  vagar: [rad(5, 0, 5), rad(10, 0, 5), rad(15, 0, 5), [[10, 6], [10, 7], [9, 8], [10, 8], [11, 9], [12, 10]]],
  etiketter: [[9, 12, 'RÍO PARANÁ', 1], [9, 3, 'ESTERO BELLACO DEL SUR', 1], [17, 8, 'lagun', 1]],
  mal: [
    { id: 'itapiru', q: 4, r: 10, namn: 'Fortet Itapirú', agare: 'al', v: 40 },
    { id: 'sjukhus', q: 9, r: 8, namn: 'Fältsjukhuset', agare: 'al', v: 20 },
    { id: 'patria', q: 12, r: 10, namn: 'Paso de la Patria', agare: 'al', v: 40 }],
  enheter: [
    ['inf_py', 'Batallón 40', 5, 1, { exp: 250, karna: 'bat40', str: 8 }], ['inf_py', 'Batallón 6', 4, 1, { str: 8 }], ['inf_py', 'Batallón 7', 6, 1, { str: 8 }],
    ['inf_py', 'Batallón 12', 10, 1, { str: 8 }], ['inf_py', 'Batallón 13', 9, 1, { str: 8 }], ['inf_py', 'Batallón 20', 11, 1, { str: 8 }],
    ['inf_py', 'Batallón 4', 15, 1, { str: 8 }], ['inf_py', 'Batallón 27', 14, 1, { str: 8 }], ['inf_py', 'Batallón 37', 16, 1, { str: 8 }],
    ['cav_py', 'Acá Carayá', 5, 0, { exp: 250, karna: 'carayá', str: 8 }], ['cav_py', 'Regimiento 13', 10, 0, { str: 8 }], ['cav_py', 'Regimiento 3', 15, 0, { str: 8 }], ['cav_py', 'Regimiento 9', 12, 0, { str: 8 }],
    ['coh_py', 'Cohetes Marcó', 8, 0], ['coh_py', 'Cohetes Barrios', 13, 0], ['art_py', 'Batería Bruguez', 7, 0],
    ['inf_br', '4º Voluntários', 3, 6, { str: 7 }], ['inf_br', '6º Voluntários', 4, 6, { str: 8 }], ['inf_br', '2º Voluntários', 9, 6, { str: 7 }], ['inf_br', '9º Voluntários', 10, 6, { str: 8 }], ['inf_br', '1º de Linha', 11, 6, { str: 7 }],
    ['inf_ar', '1º de Línea', 16, 6, { str: 7 }], ['inf_ar', '6º de Línea', 17, 6, { str: 7 }], ['inf_ar', 'Guardia Nacional 1', 14, 7, { str: 8 }],
    ['inf_uy', 'Florida', 9, 8, { str: 6, exp: 250 }], ['art_br', 'Mallet I', 5, 8, { str: 8, exp: 200 }], ['art_br', 'Batteri Sampaio', 12, 9, { str: 7 }], ['art_ar', 'Batería Vedia', 13, 9, { str: 7 }],
    ['inf_br', '13º de Linha', 4, 10, { str: 9 }], ['inf_ar', 'Legión Militar', 12, 10, { str: 9 }], ['cav_br', '2º Cavalaria', 7, 8, { str: 7, res: true }],
    ['enc_br', 'Tamandaré', 6, 11], ['can_br', 'Araguari', 11, 11], ['can_br', 'Ivaí', 15, 11]],
  ai: { al: { stans: 'forsvar' } },
  seger: { sida: 'py', typ: 'ta', lysande: 8, seger: 10, slut: [[2, 'taktisk']] },
  efter: {
    lysande: 'Den allierade armén finns inte längre på paraguayansk mark. Flottan ligger kvar på floden, men den har ingen armé att bära.',
    seger: 'Landstigningsplatsen är tagen. Det som finns kvar av armén har räddats över till Corrientes under flottans kanoner.',
    taktisk: 'Brohuvudet har krympt till en remsa under flottans kanoner. De allierade sitter kvar, men de kan inte röra sig.',
    nederlag: 'Brohuvudet höll. Flottans kanoner och de hastigt grävda vallarna räckte, och de allierade får tid att hämta sig.' },
  nasta: {}
};

// ═══════════════ FÄLTTÅGSTRÄDET ═══════════════
// hyp = hypotetiskt slag, efter = vilket slag det grenar ut från, krav = vad som låser upp det
FT.KAMPANJ = [
  { ar: '1864–1865', rubrik: 'Offensiven', noder: [
    { id: 'coimbra', namn: 'Fort Coimbra', datum: '27–28 dec 1864', text: 'Barrios flottilj går uppför Paraguayfloden och anfaller det brasilianska fortet i Mato Grosso. Garnisonen överger det efter två dagar.' },
    { id: 'h_cuiaba', hyp: true, efter: 'coimbra', krav: 'Lysande seger vid Coimbra', namn: 'Marschen mot Cuiabá', text: 'I verkligheten stannade paraguayanerna vid Corumbá. Här fortsätter de uppför floden mot Mato Grossos huvudstad.' },
    { id: 'h_paysandu', hyp: true, efter: null, krav: 'Urquiza släpper igenom armén (elituppdrag eller diplomati)', namn: 'Undsättningen av Paysandú', text: 'Om López hade gått söderut direkt, i stället för mot Mato Grosso: ilmarsch för att rädda Uruguays belägrade Blancos innan staden faller den 2 januari 1865.' },
    { id: 'corrientes', namn: 'Corrientes', datum: '13–14 apr 1865', text: 'Paraguayanska ångare tar två argentinska örlogsfartyg i hamnen, och dagen därpå går general Robles in i staden. Argentina går med i kriget.' },
    { id: 'riachuelo', namn: 'Riachuelo', datum: '11 jun 1865', text: 'Krigets avgörande flodslag. Mezas eskader ska överraska den brasilianska flottan nedanför Corrientes men förlorar. Blockaden sluter sig om Paraguay.' },
    { id: 'h_goya', hyp: true, efter: 'riachuelo', krav: 'Seger vid Riachuelo', namn: 'Flodslaget vid Goya', text: 'Med den brasilianska eskadern slagen ligger Paraná öppen. Robles armé och flottan går söderut tillsammans.' },
    { id: 'cuevas', namn: 'Paso de Cuevas', datum: '12 aug 1865', text: 'Bruguez strandbatterier beskjuter den brasilianska flottan när den går nedför Paraná.' },
    { id: 'yatay', namn: 'Yatay', datum: '17 aug 1865', text: 'Major Duartes kolonn, omkring 3 000 man, möter Flores mångdubbelt starkare armé vid Uruguayfloden och krossas.' },
    { id: 'h_concordia', hyp: true, efter: 'yatay', krav: 'Seger vid Yatay eller Goya', namn: 'Concordia', text: 'Anfallet mot Mitres uppsamlingsläger i Entre Ríos. Urquizas ryttare har redan en gång vägrat marschera mot Paraguay. Frågan är vilken sida de väljer nu.' },
    { id: 'uruguaiana', namn: 'Uruguaiana', datum: 'aug–18 sep 1865', text: 'Estigarribias kolonn stängs in i den brasilianska staden och kapitulerar inför kejsar Pedro II, Mitre och Flores.' },
    { id: 'h_alegrete', hyp: true, efter: 'uruguaiana', krav: 'Seger vid Uruguaiana', namn: 'Vägen mot Porto Alegre', text: 'Estigarribia bryter belägringen och går djupare in i Rio Grande do Sul.' },
    { id: 'h_montevideo', hyp: true, efter: 'h_concordia', krav: 'Seger vid både Concordia och i Rio Grande', namn: 'Montevideo', text: 'Kolonnerna möts vid Uruguayfloden och går mot Montevideo för att återinsätta Blancos. Det var krigets ursprungliga mål.' }] },
  { ar: '1866', rubrik: 'Invasionen', noder: [
    { id: 'corrales', namn: 'Corrales (Pehuajó)', datum: '31 jan 1866', text: 'Paraguayansk räd över Paraná mot Buenos Aires nationalgarde.' },
    { id: 'patria', namn: 'Paso de la Patria', datum: '16–23 apr 1866', text: 'De allierade går över Paraná vid Itapirú. López drar tillbaka armén bakom Estero Bellaco.' },
    { id: 'bellaco' }, { id: 'tuyuti' },
    { id: 'h_patria', efter: 'tuyuti', krav: 'Lysande seger vid Tuyutí', kravGrad: 'lysande' },
    { id: 'h_corrientes2', hyp: true, efter: 'h_patria', krav: 'Seger vid Paso de la Patria', namn: 'Andra Corrientes', text: 'Med den allierade armén slagen går Paraguay över Paraná igen.' },
    { id: 'yatayti', namn: 'Yataytí Corá', datum: '10–11 jul 1866', text: 'Två dagars strid om en palmlund på den allierade högerflygeln.' },
    { id: 'boqueron', namn: 'Boquerón del Sauce', datum: '16–18 jul 1866', text: 'De allierade stormar skyttegravarna i Sauceskogen och slås tillbaka med stora förluster.' },
    { id: 'curuzu', namn: 'Curuzú', datum: '1–3 sep 1866', text: 'Porto Alegres kår tar batteriet vid floden med flottans hjälp. Pansarskeppet Rio de Janeiro går på minor och sjunker.' },
    { id: 'curupayty' },
    { id: 'h_curuzu', hyp: true, efter: 'curupayty', krav: 'Lysande seger vid Curupayty', namn: 'Motanfallet mot Curuzú', text: 'I verkligheten lät López segern rinna ut i sanden. Här går Díaz till motanfall mot Porto Alegres skakade kår innan den hinner hämta sig.' },
    { id: 'h_fred', hyp: true, efter: 'h_curuzu', krav: 'Seger vid Curuzú, och diplomati', namn: 'Fred med Argentina', text: 'Mitre har uppror i provinserna och en slagen armé. En andra konferens i Yataytí Corá kan ta Argentina ur kriget. Sedan står Brasilien ensamt.' }] },
  { ar: '1867–1868', rubrik: 'Humaitá', noder: [
    { id: 'laguna', namn: 'Reträtten från Laguna', datum: 'maj–jun 1867', text: 'En brasiliansk kolonn från Mato Grosso går in i norra Paraguay och jagas tillbaka av paraguayanskt rytteri, hunger och kolera.' },
    { id: 'h_bolivia', hyp: true, efter: 'laguna', krav: 'Allians med Bolivia (diplomati)', namn: 'Bolivias armé', text: 'Om alliansen går i lås kommer en boliviansk kår ner genom Chaco och öppnar en ny front i Mato Grosso.' },
    { id: 'tatayiba', namn: 'Tatayibá', datum: '21 okt 1867', text: 'Caballeros rytteri lockas i bakhåll av brasilianskt kavalleri utanför Humaitá.' },
    { id: 'tuyuti2', namn: 'Andra Tuyutí', datum: '3 nov 1867', text: 'Barrios överfaller det allierade lägret i gryningen. Lägret plundras och bränns, men motanfallet driver ut honom med svåra förluster.' },
    { id: 'humaita', namn: 'Passagen vid Humaitá', datum: '19 feb 1868', text: 'Brasilianska pansarskepp tvingar sig förbi fästningens kedja och kanoner.' },
    { id: 'h_kedjan', hyp: true, efter: 'humaita', krav: 'Seger vid passagen', namn: 'Kedjan håller', text: 'Pansarskeppen kommer inte förbi. Caxias måste ta Humaitá från landsidan.' },
    { id: 'kanoterna', namn: 'Kanoterna mot pansarskeppen', datum: '2 mar 1868', text: 'Paraguayaner i kanoter äntrar pansarskeppen Lima Barros och Cabral i mörkret och slås tillbaka.' },
    { id: 'h_pansar', hyp: true, efter: 'kanoterna', krav: 'Seger i kanotanfallet', namn: 'Andra Riachuelo', text: 'Äntringen lyckas, och Paraguay har plötsligt egna pansarskepp.' },
    { id: 'acayuaza', namn: 'Acayuazá', datum: '18 jul 1868', text: 'Paraguayansk seger i Chaco mittemot Humaitá, medan garnisonen förbereder utbrytningen.' },
    { id: 'humaitas_fall', namn: 'Humaitás fall', datum: 'jul–aug 1868', text: 'Osórios stormning den 16 juli slås tillbaka, men fästningen utryms och resterna av garnisonen ger sig på Isla Poí den 5 augusti.' }] },
  { ar: 'December 1868', rubrik: 'Dezembrada', noder: [
    { id: 'ytororo', namn: 'Ytororó', datum: '6 dec 1868', text: 'Caxias har gått runt Pikysyry-linjen genom Chaco. Caballero försöker stoppa honom vid bron över bäcken Ytororó.' },
    { id: 'h_villeta', hyp: true, efter: 'ytororo', krav: 'Seger vid Ytororó', namn: 'Fällan vid Villeta', text: 'Bron håller. Caxias armé står med ryggen mot floden, och bakom den ligger bara Chacos träskvägar.' },
    { id: 'avay', namn: 'Avay', datum: '11 dec 1868', text: 'Caballeros kår omringas på öppet fält i hällregn och förintas.' },
    { id: 'lomas', namn: 'Lomas Valentinas (Itá Ybaté)', datum: '21–27 dec 1868', text: 'Sju dagars strid om López högkvarter. Armén krossas, och López undkommer med en handfull ryttare.' },
    { id: 'h_asuncion', hyp: true, efter: 'lomas', krav: 'Seger vid Lomas Valentinas', namn: 'Försvaret av Asunción', text: 'I verkligheten föll huvudstaden utan strid. Här får den allierade armén ta den gata för gata.' }] },
  { ar: '1869–1870', rubrik: 'Cordilleran', noder: [
    { id: 'piribebuy', namn: 'Piribebuy', datum: '12 aug 1869', text: 'Den provisoriska huvudstaden stormas av greven av Eu.' },
    { id: 'acosta', namn: 'Acosta Ñu', datum: '16 aug 1869', text: 'Caballeros eftertrupp, till stor del pojkar och gamla män, håller emot den allierade armén en hel dag. I Paraguay är den 16 augusti barnens dag till minne av dem.' },
    { id: 'cerro', namn: 'Cerro Corá', datum: '1 mar 1870', text: 'Krigets sista strid. López stupar vid bäcken Aquidabán-Nigüí.' },
    { id: 'h_cerro', hyp: true, efter: 'cerro', krav: 'Seger vid Cerro Corá', namn: 'Genombrottet', text: 'Resterna av armén bryter sig ut norrut, mot Bolivia och en exilregering.' }] }
];

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
})(typeof window !== 'undefined' ? window : globalThis);
