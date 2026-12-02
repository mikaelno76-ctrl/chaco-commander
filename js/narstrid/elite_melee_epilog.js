// === VILLALBAS DESPEDIGA (elite_melee_epilog.js) ===
// Laddas efter elite_melee_pombero_paus.js. När Sake-diplomatin är avklarad och truppen ska gå
// stannar Cabo Villalba kvar ett steg bakom de andra. Hon försöker låta världsvan och oberörd,
// men rösten spricker, och alla i rummet förstår att hon planerar att korsa kontinenter för att hitta honom igen.
// El Pombero rycker på axlarna: "Ta med egen sprit." Prof. Gemini kallar hennes färdplan för logistik.
// Gäller bara Villalba. Allt är kärlek, längtan och komik, inget grovt.

window.EliteMelee = window.EliteMelee || {};

(function () {
    'use strict';
    const EM = window.EliteMelee;
    if (!EM.updatePomberoSakeDiplomacy || !EM.startPomberoSakeDiplomacyCutscene) return;
    const SLUT = 10.2;     // där den vanliga scenen annars stängs

    // Replik-id (samma id står i arkad_roster.js), vad som sägs i loggen om rösterna saknas, och vad som visas i hennes ruta
    const STEPS = [
        { id: 'villalba_ep1', mood: 'love', banner: '💘 ¡LA DESPEDIDA!', rader: ['"Rent praktiskt."', 'Låtsas vara oberörd.', 'Rösten: lite för hög.'],
          log: '💘 [VILLALBA]: Hon stannar kvar ett steg bakom de andra och försöker låta oberörd.', text: 'Che... o sea... solo por una cuestión práctica, por la misión y eso... si uno llegara a pasar por estos lados otra vez. Digamos... la semana que viene. O mañana. O esta noche, si me da por cruzar el río a nado... ¿vos seguís por acá, no?' },
        { id: 'pombero_ep1', mood: 'love', banner: '', rader: ['Väntar på svar.', 'Hjärtat: i halsgropen.', 'Andas inte.'],
          log: '😏 [EL POMBERO]: Han rycker på axlarna och tar en klunk sake.', text: 'Eju, eju. Ha katu egueru nde káña, che ndame\'ẽi ni peteĩ gota.' },
        { id: 'villalba_ep2', mood: 'love', banner: '', rader: ['Planerar en "slumpmässig"', 'omväg. Fyra stycken.', 'Pulsen: 180.'],
          log: '💘 [VILLALBA]: Det blir allt mindre diskret.', text: 'Es que... como obviamente necesitás a alguien que te ordene tus cosas... no es imposible que pierda a la tropa y aparezca justo acá en unos días. O en unas horas. Por pura casualidad, claro. Si estás libre.' },
        { id: 'pombero_ep2', mood: 'love', banner: '', rader: ['Ordet "buske"', 'räknas som ett ja.', 'Pupillerna: hjärtformade.'],
          log: '😏 [EL POMBERO]: Han har redan slutat lyssna.', text: 'Ejapo ne rembipota. Che aime peteĩ yvyra guýpe. Ani nderesarái pe káña, térã ereke okápe.' },
        { cue: true },
        { id: 'villalba_ep3', mood: 'love', banner: '', rader: ['Har tappat all värdighet.', 'Simmar vid behov.', 'Pupillerna: hjärtformade.'],
          log: '💘 [VILLALBA]: "...Jag simmar om det behövs."', text: '...Nado, si hace falta. Juro que nado.' },
        { id: 'takeda_ep', mood: 'love', banner: '', rader: ['Sensei Takeda suckar.', 'Det här kommer', 'sluta illa.'],
          log: '🏮 [SENSEI TAKEDA]: Suck.', text: 'やれやれ。' }
    ];

    const GEMINI = {
        speaker: 'gemini', duration: 12,
        title: '🧠 PROF. GEMINI (Rutt- och logistikanalys):',
        text: '«Frys bilden. Det vi bevittnar är ingen kärlekshistoria. Det är en färdplan. Hon har just planerat tre oavsiktliga återkomster, en simtur över en flod och ett strategiskt bortglömt förband. Vi ska inte kalla det förföljelse. Vi ska kalla det logistik. Och vi ska föra till protokollet att han inte har en aning.»',
        voice: 'Frys bilden. Det vi bevittnar är ingen kärlekshistoria. Det är en färdplan. Hon har just planerat tre oavsiktliga återkomster, en simtur över en flod och ett strategiskt bortglömt förband. Vi ska inte kalla det förföljelse. Vi ska kalla det logistik. Och vi ska föra till protokollet att han inte har en aning.'
    };
    const OTHERS = {
 "bloom": {
  "banner": "🥋 ¡LA LECCIÓN!",
  "steps": [
   {
    "id": "ep_bloom_1",
    "text": "Pombero, esas patadas... ¿cómo hacés para sacar tanta energía de un solo golpe? Mostrame, aunque sea una vez.",
    "log": "🥋 [BLOOM]: Eliteutbildad, men ödmjuk för en gångs skull.",
    "who": "bloom"
   },
   {
    "id": "ep_pombero_bloom_1",
    "text": "Ikatu, ikatu. Ha katu peteĩ botella káña rehe. Káña ndaipóri, ndaipóri patada.",
    "log": "😏 [EL POMBERO]: Axelryckning. En flaska, inte en droppe mindre.",
    "who": "pombero"
   },
   {
    "id": "ep_bloom_2",
    "text": "Dale, dale. ¿Y si te pago la mitad ahora y la otra mitad cuando me salga el giro completo?",
    "log": "🥋 [BLOOM]: Försöker förhandla.",
    "who": "bloom"
   },
   {
    "id": "ep_pombero_bloom_2",
    "text": "Che ndaikuaái crédito. Pe káña, ko'ágã.",
    "log": "😏 [EL POMBERO]: Han känner inte till kredit.",
    "who": "pombero"
   },
   {
    "cue": true,
    "gem": {
     "title": "🧠 PROF. GEMINI (Rutt- och logistikanalys):",
     "text": "«Frys bilden. En eliteutbildad närstridsman köper just sparkteknik av en varelse utan skor, och betalar i sprit. Vi noterar att detta är världens första kampsportsskola med alkohol som terminsavgift, och att eleven inte ser något problem i det.»",
     "voice": "Frys bilden. En eliteutbildad närstridsman köper just sparkteknik av en varelse utan skor, och betalar i sprit. Vi noterar att detta är världens första kampsportsskola med alkohol som terminsavgift, och att eleven inte ser något problem i det."
    }
   },
   {
    "id": "ep_bloom_3",
    "text": "Trato hecho. Pero que conste: la patada voladora ya casi me salía.",
    "log": "🥋 [BLOOM]: Skriver på. Ömsint stolthet.",
    "who": "bloom"
   },
   {
    "id": "takeda_ep",
    "text": "やれやれ。",
    "log": "🏮 [SENSEI TAKEDA]: Suck.",
    "who": "takeda"
   }
  ]
 },
 "arandu": {
  "banner": "🌿 ¡EL HECHIZO!",
  "steps": [
   {
    "id": "ep_arandu_1",
    "text": "Pombero, vos que mandás en el monte... ¿me enseñarías un hechizo? Uno chiquito, nada serio. Que las moscas se aparten, por ejemplo.",
    "log": "🌿 [ARANDÚ]: Ber ödmjukt om en liten trolldom.",
    "who": "arandu"
   },
   {
    "id": "ep_pombero_arandu_1",
    "text": "Ikatu, ikatu. Ha katu peteĩ botella káña rehe. Káña ndaipóri, ndaipóri magia.",
    "log": "😏 [EL POMBERO]: Magi kostar. Per flaska.",
    "who": "pombero"
   },
   {
    "id": "ep_arandu_2",
    "text": "Los espíritus del monte aceptan ofrendas de maíz, de miel... ¿el aguardiente también cuenta como ofrenda?",
    "log": "🌿 [ARANDÚ]: Prövar om brännvin går som offergåva.",
    "who": "arandu"
   },
   {
    "id": "ep_pombero_arandu_2",
    "text": "Che ha'e pe espíritu. Ha che ahayhu káña.",
    "log": "😏 [EL POMBERO]: Han är själva anden. Han tar emot.",
    "who": "pombero"
   },
   {
    "cue": true,
    "gem": {
     "title": "🧠 PROF. GEMINI (Rutt- och logistikanalys):",
     "text": "«Frys bilden. En shaman förhandlar om ett trolldomsavtal med en varelse som tar betalt i sprit. Vi påpekar att detta historiskt sett är hur många ritualer har finansierats, och att prisnivån här åtminstone är tydlig.»",
     "voice": "Frys bilden. En shaman förhandlar om ett trolldomsavtal med en varelse som tar betalt i sprit. Vi påpekar att detta historiskt sett är hur många ritualer har finansierats, och att prisnivån här åtminstone är tydlig."
    }
   },
   {
    "id": "ep_arandu_3",
    "text": "Está bien, está bien. Pero que quede claro: la ofrenda es para el monte, no para tu garganta.",
    "log": "🌿 [ARANDÚ]: Vet redan hur det här slutar.",
    "who": "arandu"
   },
   {
    "id": "takeda_ep",
    "text": "やれやれ。",
    "log": "🏮 [SENSEI TAKEDA]: Suck.",
    "who": "takeda"
   }
  ]
 },
 "rojas": {
  "banner": "🎩 ¡TRUCOS SUCIOS!",
  "steps": [
   {
    "id": "ep_rojas_1",
    "text": "Che, Pombero... ¿cómo hacés para acercarte por detrás y quebrarle las costillas a uno sin que se dé cuenta? Es pura curiosidad profesional. Táctica, nada más.",
    "log": "🎩 [ROJAS]: Ställer en ren taktisk fråga.",
    "who": "rojas"
   },
   {
    "id": "ep_pombero_rojas_1",
    "text": "Ikatu. Peteĩ botella káña rehe. Ha pe truco primero: ani ehechauka nde py.",
    "log": "😏 [EL POMBERO]: Ger lektion ett: fötterna.",
    "who": "pombero"
   },
   {
    "id": "ep_rojas_2",
    "text": "¿Y algo todavía más sucio? Con arena, con barro... algo de lo que uno se avergüence... digo, se enorgullezca.",
    "log": "🎩 [ROJAS]: Slinker över till stolthet.",
    "who": "rojas"
   },
   {
    "id": "ep_pombero_rojas_2",
    "text": "Pe káña ha'e pe precio. Opa.",
    "log": "😏 [EL POMBERO]: Priset är detsamma för alla.",
    "who": "pombero"
   },
   {
    "cue": true,
    "gem": {
     "title": "🧠 PROF. GEMINI (Rutt- och logistikanalys):",
     "text": "«Frys bilden. En man som enligt egen utsago aldrig fuskat tar nu privatlektioner i fusk. Vi noterar att Pombero är den ende i rummet som inte ens låtsas att det är en moralfråga.»",
     "voice": "Frys bilden. En man som enligt egen utsago aldrig fuskat tar nu privatlektioner i fusk. Vi noterar att Pombero är den ende i rummet som inte ens låtsas att det är en moralfråga."
    }
   },
   {
    "id": "ep_rojas_3",
    "text": "Esto no es trampa, es doctrina militar. Y la pago con orgullo... y con aguardiente.",
    "log": "🎩 [ROJAS]: Alltid taktik. Aldrig fusk.",
    "who": "rojas"
   },
   {
    "id": "takeda_ep",
    "text": "やれやれ。",
    "log": "🏮 [SENSEI TAKEDA]: Suck.",
    "who": "takeda"
   }
  ]
 },
 "gomez": {
  "banner": "🩺 ¡CONSULTA ANATÓMICA!",
  "steps": [
   {
    "id": "ep_gomez_1",
    "text": "Pombero, ¿cómo hacés para partir una costilla limpia, sin astillas? Como médica, es de un interés... anatómico.",
    "log": "🩺 [GÓMEZ]: Kliniskt allvarlig. Tar fram anteckningsblocket.",
    "who": "gomez"
   },
   {
    "id": "ep_pombero_gomez_1",
    "text": "Ikatu. Peteĩ botella káña rehe. Anestesia ndaipóri.",
    "log": "😏 [EL POMBERO]: Ingen bedövning. Han har hört talas om henne.",
    "who": "pombero"
   },
   {
    "id": "ep_gomez_2",
    "text": "En mi consultorio la anestesia es opcional, de todos modos. ¿Me mostrás el ángulo del codo?",
    "log": "🩺 [GÓMEZ]: Ber om armbågsvinkeln.",
    "who": "gomez"
   },
   {
    "id": "ep_pombero_gomez_2",
    "text": "Primero pe káña. Upéi pe codo.",
    "log": "😏 [EL POMBERO]: Först betalning. Sedan anatomi.",
    "who": "pombero"
   },
   {
    "cue": true,
    "gem": {
     "title": "🧠 PROF. GEMINI (Rutt- och logistikanalys):",
     "text": "«Frys bilden. En läkare begär en demonstration av ett rent revbensbrott, rent anatomiskt, och betalar i sprit. Vi noterar att kunskapsutbyte mot alkohol är ett ämne som flera akutmottagningar känner igen.»",
     "voice": "Frys bilden. En läkare begär en demonstration av ett rent revbensbrott, rent anatomiskt, och betalar i sprit. Vi noterar att kunskapsutbyte mot alkohol är ett ämne som flera akutmottagningar känner igen."
    }
   },
   {
    "id": "ep_gomez_3",
    "text": "Anotado. Y ojo: si me mentís con el ángulo, el próximo paciente sos vos.",
    "log": "🩺 [GÓMEZ]: Hotar vänligt med journalen.",
    "who": "gomez"
   },
   {
    "id": "takeda_ep",
    "text": "やれやれ。",
    "log": "🏮 [SENSEI TAKEDA]: Suck.",
    "who": "takeda"
   }
  ]
 },
 "takeda": {
  "banner": "🏮 ¡EL SECRETO DEL SAKE!",
  "steps": [
   {
    "id": "ep_takeda_1",
    "text": "ポンベロ殿。酒が尽きない瓶の秘密を、教えてはもらえぬか。",
    "log": "🏮 [TAKEDA]: Ber om en hemlighet, mycket formellt.",
    "who": "takeda"
   },
   {
    "id": "ep_pombero_takeda_1",
    "text": "Ikatu. Ha katu peteĩ botella káña rehe. Nde sake ndaha'éi káña.",
    "log": "😏 [EL POMBERO]: Sake räknas inte som sprit. Tydligen.",
    "who": "pombero"
   },
   {
    "id": "ep_takeda_2",
    "text": "無礼な。これは千年の伝統ぞ。……では、二本でどうだ。",
    "log": "🏮 [TAKEDA]: Sårad. Förhandlar ändå.",
    "who": "takeda"
   },
   {
    "id": "ep_pombero_takeda_2",
    "text": "Mokõi botella. Ojapo.",
    "log": "😏 [EL POMBERO]: Två flaskor. Affär.",
    "who": "pombero"
   },
   {
    "cue": true,
    "gem": {
     "title": "🧠 PROF. GEMINI (Rutt- och logistikanalys):",
     "text": "«Frys bilden. En samuraj betalar två flaskor för att få veta hur en flaska kan sluta ta slut. Vi lämnar den ekonomiska logiken därhän och noterar bara att ingen i rummet verkar bekymrad.»",
     "voice": "Frys bilden. En samuraj betalar två flaskor för att få veta hur en flaska kan sluta ta slut. Vi lämnar den ekonomiska logiken därhän och noterar bara att ingen i rummet verkar bekymrad."
    }
   },
   {
    "id": "ep_takeda_3",
    "text": "……武士道とは、時に交渉でもある。",
    "log": "🏮 [TAKEDA]: Bushido, tolkat flexibelt.",
    "who": "takeda"
   }
  ]
 }
};
    EM._EPILOG_STEPS = STEPS; EM._EPILOG_GEMINI = GEMINI;

    function busy(self) {
        const R = window.ArkadRoster;
        return !!(self.academicFreezeActive || (R && R.aktiv && R.pratar && R.pratar()));
    }
    function say(self, st) {
        const R = window.ArkadRoster;
        if (R && R.aktiv && R.sag && R.REPLIKER[st.id]) R.sag(st.id);
        else if (self.speakLine) self.speakLine(st.text, st.id.indexOf('takeda') >= 0 ? 'ja-JP' : (st.id.indexOf('pombero') >= 0 ? 'es-PY' : 'es-ES'), st.id.indexOf('pombero') >= 0 ? 0.3 : 1.0, 0.95);
    }

    function runEpi(self, dt) {
        const e = self._epi, R = window.ArkadRoster, live = !!(R && R.aktiv);
        e.t += dt;
        if (e.wait > 0) { e.wait -= dt; return; }
        if (busy(self)) return;
        if (e.step >= e.steps.length) { e.done = true; return; }
        const st = e.steps[e.step++];
        if (st.cue) { if (self.startAcademicCue) self.startAcademicCue(st.gem || GEMINI); e.wait = 0.6; return; }
        self._villa = e.villalba ? { pip: true, mood: st.mood, line: 3, rader: st.rader } : null;
        if (e.step === 1 && e.banner) self.cinemaBanner = e.banner;
        else if (st.banner !== undefined) self.cinemaBanner = st.banner;
        if (st.log && self.addLog) self.addLog(st.log, '#ff80ab');
        self.cinemaSubBanner = '';
        say(self, st);
        e.wait = live ? 1.0 : 5.5;
    }

    const origStart = EM.startPomberoSakeDiplomacyCutscene;
    EM.startPomberoSakeDiplomacyCutscene = function () {
        this._epi = null; this._epiDone = false;
        return origStart.apply(this, arguments);
    };

    const origUpdate = EM.updatePomberoSakeDiplomacy;
    EM.updatePomberoSakeDiplomacy = function (rawDt, now) {
        const hk = this.hero && this.hero.key, plan = hk === 'villalba' ? { steps: STEPS, villalba: true } : OTHERS[hk];
        if (plan && !this._epiDone && this.sakeDiplomacyTimer + rawDt >= SLUT) {
            if (!this._epi) { this._epi = { t: 0, step: 0, wait: 0.8, done: false, steps: plan.steps, banner: plan.banner, villalba: !!plan.villalba }; this.artifactBanner = ''; }
            runEpi(this, rawDt);
            if (this._epi.done) { this._epiDone = true; this._epi = null; this._villa = null; this.cinemaBanner = ''; this.sakeDiplomacyTimer = SLUT; }
            else this.sakeDiplomacyTimer = SLUT - 0.01 - rawDt;      // scenen väntar tills hon pratat färdigt
        }
        return origUpdate.apply(this, arguments);
    };

    // 2D-läget: scenen ritar själv bara Takeda och Pombero – lägg till hennes ruta
    const origDraw = EM.drawPomberoSakeDiplomacyScene;
    EM.drawPomberoSakeDiplomacyScene = function (ctx, w, h, now) {
        const r = origDraw.apply(this, arguments);
        if (this._epi && this._villa && this._villa.pip && this.drawHeroReactionPiP) this.drawHeroReactionPiP(ctx, w, h, now);
        return r;
    };
})();
