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
    EM._EPILOG_STEPS = STEPS; EM._EPILOG_GEMINI = GEMINI;

    function busy(self) {
        const R = window.ArkadRoster;
        return !!(self.academicFreezeActive || (R && R.aktiv && R.pratar && R.pratar()));
    }
    function say(self, st) {
        const R = window.ArkadRoster;
        if (R && R.aktiv && R.sag && R.REPLIKER[st.id]) R.sag(st.id);
        else if (self.speakLine) self.speakLine(st.text, st.id.indexOf('takeda') === 0 ? 'ja-JP' : (st.id.indexOf('pombero') === 0 ? 'es-PY' : 'es-ES'), st.id.indexOf('pombero') === 0 ? 0.3 : 1.0, 0.95);
    }

    function runEpi(self, dt) {
        const e = self._epi, R = window.ArkadRoster, live = !!(R && R.aktiv);
        e.t += dt;
        if (e.wait > 0) { e.wait -= dt; return; }
        if (busy(self)) return;
        if (e.step >= STEPS.length) { e.done = true; return; }
        const st = STEPS[e.step++];
        if (st.cue) { if (self.startAcademicCue) self.startAcademicCue(GEMINI); e.wait = 0.6; return; }
        self._villa = { pip: true, mood: st.mood, line: 3, rader: st.rader };
        if (st.banner !== undefined) self.cinemaBanner = st.banner;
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
        if (this.hero && this.hero.key === 'villalba' && !this._epiDone && this.sakeDiplomacyTimer + rawDt >= SLUT) {
            if (!this._epi) { this._epi = { t: 0, step: 0, wait: 0.8, done: false }; this.artifactBanner = ''; }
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
