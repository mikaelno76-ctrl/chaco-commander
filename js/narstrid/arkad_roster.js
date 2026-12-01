// === RÖSTER FÖR ARKADLÄGET (svenska) ===
// Laddas bara av arkad.html. Varje replik har ett id. Finns det en inspelad ljudfil
// ljud/roster/<id>.mp3 OCH id:t står i INSPELADE nedan spelas den. Annars läser
// webbläsarens egen talsyntes upp den svenska texten, så spelet funkar redan nu.
// Manus för inspelning: docs/ROSTMANUS_arkad.md
(function () {
    'use strict';

    // ► Id:n som har en ljudfil i ljud/roster/ (pombero_sake saknas – inspelningen blev tyst)
    var INSPELADE = [
        'acabalo', 'expert_amputation_0', 'expert_amputation_1', 'expert_amputation_2', 'expert_piss_fail_0',
        'expert_piss_fail_1', 'expert_piss_fail_2', 'expert_piss_fail_3', 'expert_pombero_autopsy_0', 'expert_pombero_autopsy_1',
        'expert_pombero_autopsy_2', 'expert_pombero_autopsy_3', 'expert_pombero_autopsy_4', 'expert_sake_deal_0', 'expert_usurper_gut_0',
        'expert_usurper_gut_1', 'expert_usurper_heart_0', 'expert_usurper_heart_1', 'expert_usurper_spine_0', 'expert_usurper_spine_1',
        'expert_usurper_split_0', 'expert_usurper_split_1', 'gomez_reaktion', 'mierda_00', 'mierda_01',
        'mierda_02', 'mierda_03', 'mierda_04', 'mierda_05', 'mierda_06',
        'mierda_07', 'mierda_08', 'mierda_09', 'pombero_00', 'pombero_01',
        'pombero_02', 'pombero_03', 'pombero_04', 'pombero_05', 'pombero_06',
        'pombero_07', 'pombero_08', 'pombero_09', 'pombero_10', 'pombero_11',
        'pombero_12', 'pombero_13', 'pombero_14', 'pombero_15', 'pombero_16',
        'pombero_17', 'pombero_18', 'pombero_19', 'pombero_20', 'pombero_21',
        'soldat_minarm', 'takeda_sake'
    ];

    var REPLIKER = {
        "pombero_00": { vem: "pombero", text: "Vad i PIIIP är det här?! Var fan är mitt brännvin, din tjuv?!" },
        "pombero_01": { vem: "pombero", text: "Din mors PIIIP! Ingenting i den här grisskallen!" },
        "pombero_02": { vem: "pombero", text: "Knack, knack... Tommare än skallen på en politiker, din djävulsavföda!" },
        "pombero_03": { vem: "pombero", text: "He, he, he... din lilla PIIIP. Du gömde flaskan bra. Men jag har hela natten på mig..." },
        "pombero_04": { vem: "pombero", text: "Ett revben... Dra åt PIIIP! Torrare än en mumies röv här inne!" },
        "pombero_05": { vem: "pombero", text: "Ingen brådska. En bra obduktion ska avnjutas med svarttobak." },
        "pombero_06": { vem: "pombero", text: "Två... Var fan stoppade du min Caña, din utländska PIIIP?!" },
        "pombero_07": { vem: "pombero", text: "Tre... Klorna blir trötta. Men min strupe är torrare än Chaco-öknen!" },
        "pombero_08": { vem: "pombero", text: "Så vackert det krasar... Nu ska vi se vad som ruttnar här inne..." },
        "pombero_09": { vem: "pombero", text: "Fyra... Ruttnande PIIIP! Fortfarande inte en droppe!" },
        "pombero_10": { vem: "pombero", text: "I levern? I tarmarna? Usch! Rena håriga PIIIP. Men jag letar vidare!" },
        "pombero_11": { vem: "pombero", text: "Fem. Det sista... INGENTING?! Din tusenfaldiga PIIIP!" },
        "pombero_12": { vem: "pombero", text: "...Inte en förbannad droppe. Allt detta slit. Helt i onödan." },
        "pombero_13": { vem: "pombero", text: "Skit ner dig, tjuv! Nu får DU betala. Med ditt blod!" },
        "pombero_14": { vem: "pombero", text: "Buuuuuuuuh... Det ekar. Helt tomt där inne." },
        "pombero_15": { vem: "pombero", text: "En sked? Vem i helvete tar med sig en sked i graven?" },
        "pombero_16": { vem: "pombero", text: "”Min älskade Isabel. Jag kommer hem rik före sommaren.” ...snyft." },
        "pombero_17": { vem: "pombero", text: "Du kom aldrig hem, va? Fyrahundra år lång sommar, din stackare." },
        "pombero_18": { vem: "pombero", text: "En guldtand. Den behåller jag. För besväret." },
        "pombero_19": { vem: "pombero", text: "Och det här? Ett hjärta? Torrare än ett russin. Inte ens blod har han, den PIIIP." },
        "pombero_20": { vem: "pombero", text: "FLASKAN!! JAG VISSTE ATT DU HADE GÖMT DEN, DIN TJUV!!" },
        "pombero_21": { vem: "berattare", text: "En enda droppe." },
        "mierda_00": { vem: "hidalgo", text: "Och nu... segrarens märke." },
        "mierda_01": { vem: "berattare", text: "Stålbraguetan har suttit fastrostad i fyrahundra år." },
        "mierda_02": { vem: "hidalgo", text: "Äntligen, för fan!" },
        "mierda_03": { vem: "berattare", text: "Syrsor." },
        "mierda_04": { vem: "berattare", text: "Det kommer lite damm." },
        "mierda_05": { vem: "berattare", text: "Byxorna från femtonhundratalet förvandlas till damm." },
        "mierda_06": { vem: "berattare", text: "En mal flyger ut. Den har bott där sedan sextonhundraelva." },
        "mierda_07": { vem: "berattare", text: "En spindel vinkar från sitt nät." },
        "mierda_08": { vem: "hidalgo", text: "...Mierda." },
        "mierda_09": { vem: "berattare", text: "Han sätter tillbaka braguetan. Med värdighet." },
        "acabalo": { vem: "utropare", text: "¡ACÁBALO!" },
        "soldat_minarm": { vem: "soldat", text: "Min... arm..." },
        "gomez_reaktion": { vem: "gomez", text: "Okej, visst dras jag till killar som inte skäms för vilka de är, men du är inte riktigt min typ ändå." },
        "takeda_sake": { vem: "takeda", text: "Vänta, ande. Jag har japansk sake med mig. Ta den här." },
        "pombero_sake": { vem: "pombero", text: "Underbart! Det här är ju bättre än Caña!" },
        "expert_amputation_0": { vem: "claude", text: "Frysning av förloppet. Initial incision genom huden och fascian ned till musculus biceps brachii. Avsaknad av anestesi medför maximal smärtsignalering." },
        "expert_amputation_1": { vem: "claude", text: "Här exponeras benhinnan på humerus. Upprepade mekaniska slag genererar en splitterfraktur med blottläggning av märghålan." },
        "expert_amputation_2": { vem: "gemini", text: "Håll bilden stilla där. Vi ser här hur patienten drabbas av akut somatisk förnekelse i sitt stumma mi brazo." },
        "expert_usurper_spine_0": { vem: "claude", text: "Longitudinell traktion appliceras här mot halskotorna. Dragkraften orsakar sekventiell ruptur av ligament, diskar och ryggmärg." },
        "expert_usurper_spine_1": { vem: "gemini", text: "Frys bilden. Att hålla upp en ryggrad som en bukett snittblommor är ren kompensatorisk narcissism." },
        "expert_usurper_heart_0": { vem: "claude", text: "Dorsal punktion av bröstkorgen. Revbenen fraktureras utåt varpå aorta och hålvener slits av. Blodtrycket faller omedelbart till noll." },
        "expert_usurper_heart_1": { vem: "gemini", text: "Hjärtat slår vidare tack vare sinusknutans autonomi, helt oberört av kaoset runt omkring." },
        "expert_usurper_split_0": { vem: "claude", text: "Komplett sagittal sektionering längs medellinjen genom kranium, bröstben och ryggrad. Båda lungsäckarna är exponerade." },
        "expert_usurper_split_1": { vem: "gemini", text: "En bokstavlig gestaltning av kluven personlighet under akut arbetsmiljöpress." },
        "expert_usurper_gut_0": { vem: "claude", text: "Traumatisk öppning av bukhålan. Tunntarmen och mesenteriet extraheras under kvarstående autonom peristaltik." },
        "expert_usurper_gut_1": { vem: "gemini", text: "Rent freudianskt ser vi hur offret tvingas blotta sitt inre. En extrem form av gruppterapi." },
        "expert_piss_fail_0": { vem: "gemini", text: "Frys bilden i profil. Subjektet förbereder en arkaisk revirmarkering över den besegrade motståndaren." },
        "expert_piss_fail_1": { vem: "claude", text: "Fysiologisk anmärkning. Mjukvävnaden bryts ned inom tjugoett dygn efter döden. Patienten avled för fyrahundra år sedan. Tidsdifferens: ungefär hundrafyrtiosextusen dygn. Utfallet var förutsägbart." },
        "expert_piss_fail_2": { vem: "gemini", text: "Där stannar vi bilden. Spindeln, malen, det tomma bäckenet. En förlamande insikt om att maktmedlet dekomponerades redan under Filip den andres regering." },
        "expert_piss_fail_3": { vem: "claude", text: "Patienten har återmonterat sitt skydd. Skyddsvärde: noll. Värdigheten bedöms som delvis återställd. Spindeln är oskadd. Ärendet avslutas. Nästa patient, tack." },
        "expert_pombero_autopsy_0": { vem: "claude", text: "Avlägsnande av skalltaket. Kranialhålan är tom. Hjärnvävnaden har saknats sedan femtonhundrafyrtiotre, möjligen tidigare. Notera: undersökaren röker under ingreppet. Detta avråds från." },
        "expert_pombero_autopsy_1": { vem: "claude", text: "Undersökaren blåser nu tobaksrök direkt in i brösthålan. Metoden saknar stöd i litteraturen. Jag har sökt." },
        "expert_pombero_autopsy_2": { vem: "gemini", text: "Frys bilden på brevet. Fyrahundra år av ouppfylld längtan. Klassisk projektion: Pombero sörjer inte conquistadoren. Han sörjer sin egen Caña." },
        "expert_pombero_autopsy_3": { vem: "gemini", text: "Frys bilden på hjältinnan. En rent biologisk attraktionsimpuls i amygdala, innan hjärnan tar över och inser att man inte bör förföra en alkoholiserad skogsdemon." },
        "expert_pombero_autopsy_4": { vem: "claude", text: "Uppmätt volym: en droppe, cirka fem hundradels milliliter. Undersökaren har intagit två hundradels milliliter ren alkohol. Ingen berusning väntas. Besvikelse väntas." },
        "expert_sake_deal_0": { vem: "gemini", text: "Vi stannar bilden vid överlämningen. En briljant intervention där våldet ersätts med japanskt risbrännvin." },

        // ── Knät (hjältinnorna Gómez och Villalba sparkar nära en manlig motståndare) ──
        "knae_soldat": { vem: "soldat", text: "Aaaaj... mamma...!", pitch: 1.9, rate: 1.1 },
        "knae_pombero": { vem: "pombero", text: "Aj aj aj! Där hade jag ju tobaken!", pitch: 1.5, rate: 1.05 },
        "knae_lobizon": { vem: "lobizon", text: "Aoooouuuuu...", pitch: 1.9, rate: 0.9 },
        "knae_hidalgo_hm": { vem: "hidalgo", text: "Hm?" },
        "knae_hjaltinna": { vem: "hjaltinna", text: "Aj! Mitt knä!" },
        "expert_knae_forsta_0": { vem: "gemini", text: "Frys bilden. Hela den manliga dominansordningen viker sig på åtta hundradelar av en sekund. Notera hans ansikte: ett barn som just fått veta att jultomten inte finns." },
        "expert_knae_conq_0": { vem: "claude", text: "Anatomiskt sett ett korrekt sikte. Tyvärr upphörde målorganet att existera omkring femtonhundranittio. Patienten känner ingenting. Hjältinnans knä däremot: lätt kontusion. Hon borde ha läst journalen." },
        "expert_knae_conq_1": { vem: "gemini", text: "Fascinerande. Hon såg honom själv misslyckas med att urinera för bara en stund sedan, och ändå siktar hon exakt dit. Freud kallar det upprepningstvång. Jag kallar det slöseri med ett fullt fungerande knä." },
        "expert_knae_conq_1b": { vem: "gemini", text: "Fascinerande. Hon angriper en fallisk makt som varit rent symbolisk sedan Filip den andres regering. Freud hade kallat det förskjutning. Jag kallar det slöseri med ett fullt fungerande knä." },
        "expert_knae_conq_2": { vem: "claude", text: "Tredje försöket. Utfall: identiskt. Inom medicinen kallar vi det här ett kontrollerat experiment. Inom psykiatrin kallar vi det något helt annat." }
    };

    // Talsyntesens röstläge per karaktär (används bara när ingen ljudfil finns)
    var LAGE = {
        pombero:   { pitch: 0.35, rate: 0.95 },
        hidalgo:   { pitch: 0.15, rate: 0.75 },
        berattare: { pitch: 0.95, rate: 0.98 },
        claude:    { pitch: 0.92, rate: 0.96 },
        gemini:    { pitch: 0.55, rate: 0.92 },
        takeda:    { pitch: 0.75, rate: 0.9 },
        gomez:     { pitch: 1.05, rate: 0.98 },
        soldat:    { pitch: 0.5, rate: 0.6 },
        hjaltinna: { pitch: 1.12, rate: 1.0 },
        lobizon:   { pitch: 0.3, rate: 0.8 },
        utropare:  { pitch: 0.4, rate: 0.8 }
    };

    var MAPP = 'ljud/roster/';
    var inspelad = {}; INSPELADE.forEach(function (id) { inspelad[id] = true; });
    var synth = window.speechSynthesis || null;
    var origSpeak = synth ? synth.speak.bind(synth) : null;
    var origCancel = synth ? synth.cancel.bind(synth) : null;

    // Expertrepliker känns igen på exakt text (de läses upp av elite_melee_academics.js)
    var expertPaText = {};
    Object.keys(REPLIKER).forEach(function (id) {
        var r = REPLIKER[id];
        if (r.vem === 'claude' || r.vem === 'gemini') expertPaText[r.text] = id;
    });

    var nu = null;      // { id, typ, audio }
    var kö = [];        // väntande karaktärsrepliker [{ id, tid }], högst 3
    var expertKö = null; // expert som väntar på att karaktären pratat klart
    var svRost = null;
    function hittaSvenskRost() {
        if (!synth || svRost) return svRost;
        var v = synth.getVoices() || [];
        svRost = v.filter(function (x) { return /^sv/i.test(x.lang); })[0] || null;
        return svRost;
    }
    if (synth && 'onvoiceschanged' in synth) synth.addEventListener('voiceschanged', function () { svRost = null; hittaSvenskRost(); });

    function stoppa() {
        if (nu && nu.audio) { try { nu.audio.pause(); } catch (e) {} }
        if (origCancel) origCancel();
        nu = null;
    }

    function klar(id) {
        if (!nu || nu.id !== id) return;
        var cb = nu.onend; nu = null;
        if (cb) cb();
        if (expertKö) { var e = expertKö; expertKö = null; spela(e.id, 'expert', e.onend); return; }
        kö = kö.filter(function (k) { return performance.now() - k.tid < 8000; });
        if (kö.length) spela(kö.shift().id, 'karaktar');
    }

    function talsyntes(id, onend) {
        var r = REPLIKER[id];
        if (!origSpeak || !r) { klar(id); return; }
        var u = new SpeechSynthesisUtterance(r.text.replace(/PIIIP/g, 'piiip'));
        u.lang = 'sv-SE';
        var rost = hittaSvenskRost(); if (rost) u.voice = rost;
        var l = LAGE[r.vem] || {}; u.pitch = r.pitch || l.pitch || 1; u.rate = r.rate || l.rate || 1; u.volume = 0.98;
        u.onend = u.onerror = function () { klar(id); };
        origSpeak(u);
    }

    // Ljudfilerna laddas i förväg scen för scen: när första repliken i en grupp
    // (pombero_, mierda_, expert_piss_fail_ ...) spelas hämtas resten av gruppen.
    var cache = {}, laddadeGrupper = {};
    function grupp(id) { return id.replace(/_?\d+$/, ''); }
    function ljud(id) {
        if (!cache[id]) { cache[id] = new Audio(MAPP + id + '.mp3'); cache[id].preload = 'auto'; }
        return cache[id];
    }
    function forladdaGrupp(id) {
        var g = grupp(id);
        if (laddadeGrupper[g]) return; laddadeGrupper[g] = true;
        INSPELADE.forEach(function (x) { if (grupp(x) === g) ljud(x); });
    }

    function spela(id, typ, onend) {
        if (!REPLIKER[id]) return;
        stoppa();
        nu = { id: id, typ: typ, onend: onend || null, t0: performance.now() };
        if (inspelad[id]) {
            forladdaGrupp(id);
            var a = ljud(id);
            try { a.currentTime = 0; } catch (e) {}
            nu.audio = a;
            a.onended = function () { klar(id); };
            a.onerror = function () { if (nu && nu.id === id) { nu.audio = null; talsyntes(id); } };
            var p = a.play(); if (p && p.catch) p.catch(function () { if (nu && nu.id === id) { nu.audio = null; talsyntes(id); } });
        } else talsyntes(id);
    }

    var R = window.ArkadRoster = {
        REPLIKER: REPLIKER,
        aktiv: false,
        // Karaktärsrepliker köas så att de inte klipper av varandra (bara den senaste väntar)
        sag: function (id) {
            if (!R.aktiv || !REPLIKER[id]) return;
            if (nu || expertKö) { kö.push({ id: id, tid: performance.now() }); if (kö.length > 3) kö.shift(); return; }
            spela(id, 'karaktar');
        },
        tyst: function () { kö = []; expertKö = null; stoppa(); },
        pratar: function () { return !!nu; },
        // Har en karaktär pratat längre än ms millisekunder och pratar fortfarande?
        karaktarPratarSedan: function (ms) { return !!(nu && nu.typ === 'karaktar' && performance.now() - nu.t0 > ms); },
        // (max 25 s, ifall en telefon aldrig rapporterar att talet är klart)
        expertPratar: function () { return !!(expertKö || (nu && nu.typ === 'expert' && performance.now() - nu.t0 < 25000)); }
    };

    // Expertkommentarerna går direkt till speechSynthesis.speak – vi fångar dem här
    // och byter mot ljudfil om en sådan finns. Experter avbryter alltid karaktärerna.
    if (synth) {
        synth.speak = function (u) {
            var id = R.aktiv && u && expertPaText[u.text];
            if (!id) return origSpeak(u);
            kö = [];
            // Låt karaktären tala färdigt sin mening – bilden står ändå still under tiden
            if (nu && nu.typ === 'karaktar') { expertKö = { id: id, onend: u.onend }; return; }
            spela(id, 'expert', u.onend);
        };
        synth.cancel = function () { if (R.aktiv && nu && nu.typ === 'expert') return; origCancel(); };
    }

    // Spanska/guaraní-utrop i stridskoden → svenska repliker (null = tyst, repliken spelas via undertexten)
    R.SPEAK_MAP = {
        'mierda...': null,
        '¡Acábalo!': 'acabalo',
        'mi... brazo...': 'soldat_minarm',
        'Moõpa oĩ che káña, nde mondaha!': null,
        'je, je, je...': null,
        'Iporãiterei... je, je.': null,
        "Mba'eve...": null,
        'Nde mondaha!': null,
        'Okej, visst dras jag till killar som inte skäms för vilka de är, men du är inte riktigt min typ ändå.': 'gomez_reaktion',
        'Mate, seirei yo. Nihon no Sake ga aru. Kore wo yarou.': 'takeda_sake',
        'Iporãiterei! Kóva iporãve káñagui!': 'pombero_sake',
        // knät
        '¡Aaay... mamá!': 'knae_soldat',
        '¡Ayayay, mi tabaco!': 'knae_pombero',
        '¡Auuuuu!': 'knae_lobizon',
        '¿Hm?': 'knae_hidalgo_hm',
        '¡Ay, mi rodilla!': 'knae_hjaltinna'
    };
})();
