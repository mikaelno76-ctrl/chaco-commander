// === VILLALBA OCH EL POMBERO (elite_melee_villalba.js) ===
// Laddas efter elite_melee_cinema_v7.js. Ger Cabo Juana Villalba en egen avslutning på
// Pombero-scenen (där han river upp liket i jakt på sin Caña):
//   1. Hon drabbas av en omedelbar, oemotståndlig, djurisk åtrå och bekänner den – vackert,
//      aldrig vulgärt, med mörk barytonstämma. Han rotar vidare i liket.
//   2. När han lyssnat en stund: "Kan du inte hjälpa mig att leta efter spriten i stället för att prata?"
//   3. Prof. Gemini fryser bilden, djupt tacksam för att hon blev nobbad.
//   4. Proppen går. Poesin är slut. Hon flyger på honom – striden börjar med HENNES anfall.
// Gómez och de manliga hjältarna får scenen precis som förut.

window.EliteMelee = window.EliteMelee || {};

(function () {
    'use strict';
    const EM = window.EliteMelee;
    if (!EM.startPomberoCanaSearchCutscene || !EM._cine) return;
    const TAU = Math.PI * 2;
    const C = EM._cine, SFX = C.SFX;

    // Repliker (samma texter står i arkad_roster.js – där får de svensk undertext och röst)
    const T = {
        v1: 'Dios mío... mirá esos hombros... como raíces salvajes en tierra fértil. Nunca vi a un hombre meter las manos en un muerto con tanta convicción. Algo se me mueve adentro, algo muy hondo.',
        v2: 'Siento un fuego que me sube desde las plantas de los pies, me atraviesa el vientre y me quema la garganta. Quiero hundir mis dedos en esos hombros peludos y no soltarte nunca más.',
        v3: 'Tu olor a tabaco negro y a monte me enciende la sangre. Quiero perder toda la razón, entregarme a esa bestia hermosa, sin freno, sin vergüenza, sin mañana.',
        v4: 'Quiero que nos abracemos hasta desmayarnos, hasta que el corazón se pare. Y cuando despierte, quiero empezar otra vez desde el principio. Y otra vez. Y otra vez. Hasta que el mundo entero se haya quemado hasta las cenizas.',
        nobb: "...¿Ndaikatúipa chepytyvõ aheka hag̃ua che káña, reñe'ẽ rangue?",
        ilska: '¿Que te ayude a buscar tu caña? ¿Te abro el alma de par en par y vos me pedís eso? ¡Se acabó la poesía, peludo de mierda! ¡Ahora vas a ver!',
        anfall: '¡Vení acá, mi amor!'
    };
    EM._VILLALBA_TEXT = T;

    // Undertextrader för det stora spelet (rad 22–27 i Pombero-scenen)
    const LINES = [
        /*22*/ { g: '', e: '«' + T.v1 + '»', s: 'Herregud... se på de där axlarna... som vilda rötter i bördig jord. Jag har aldrig sett en man sänka händerna i ett lik med sådan övertygelse. Något rör sig inuti mig, något mycket djupt.' },
        /*23*/ { g: '', e: '«' + T.v2 + '»', s: 'Jag känner en eld som stiger från fotsulorna, genom magen och bränner i halsen. Jag vill borra ner fingrarna i de där lurviga axlarna och aldrig någonsin släppa taget.' },
        /*24*/ { g: '', e: '«' + T.v3 + '»', s: 'Din doft av svarttobak och vildmark sätter eld på mitt blod. Jag vill förlora allt förnuft, ge mig hän åt det där vackra odjuret, utan broms, utan skam, utan i morgon.' },
        /*25*/ { g: '', e: '«' + T.v4 + '»', s: 'Jag vill att vi omfamnar varandra tills vi svimmar, tills hjärtat stannar. Och när jag vaknar vill jag börja om från början. Och igen. Och igen. Tills hela världen har brunnit ner till aska.' },
        /*26*/ { g: '"' + T.nobb + '"', e: '"...¿No podés ayudarme a buscar mi caña en vez de hablar?"', s: '...Kan du inte hjälpa mig att leta efter spriten i stället för att prata?' },
        /*27*/ { g: '', e: '«' + T.ilska + '»', s: 'Att jag ska hjälpa dig leta efter ditt brännvin?! Jag öppnar hela min själ för dig, och det är vad du ber om? Slut med poesin, din lurviga jävel! Nu jävlar ska du få se!' }
    ];
    const base = (EM.pomberoLinesData || []).slice(0, 22);
    while (base.length < 22) base.push({ g: '', e: '', s: '' });
    EM.pomberoLinesData = base.concat(LINES);

    const SH = EM.POMB_SHIFT || 0;   // rökpausen i den vanliga scenen flyttar allt efter den
    const SLUT = 81.0 + SH;          // Villalbas version av scenen är längre än de vanliga 60 sekunderna

    function villalbaEvents(S) {
        const ps = () => S._pomb, V = () => S._villa || {};
        const say = (line, text, pitch, rate) => { S.pomberoLine = line; if (S.speakLine) S.speakLine(text, 'es-ES', pitch, rate); };
        const gräv = (k) => () => { const st = ps(); if (!st) return; st.dig = k; if (SFX && SFX.squelch) SFX.squelch(S); };
        return [
            // Hon ser honom. Allt annat försvinner.
            { t: 41.0, run: () => {
                V().pip = true; V().mood = 'love'; V().line = 1;
                S.pomberoHeroReact = false;            // han märker ingenting – han letar
                S.cinemaBanner = '💘 ¡AMOR A PRIMERA VISTA!';
                say(22, T.v1, 0.25, 0.76);
                ps().dig = 1.3;
                S.addLog('💘 [VILLALBA]: Cabo Juana Villalba har slutat blinka.', '#ff80ab');
            } },
            { t: 44.2, run: gräv(1.4) },
            { t: 47.6, run: () => { V().line = 2; S.cinemaBanner = ''; say(23, T.v2, 0.2, 0.8); ps().dig = 1.1; } },
            { t: 50.8, run: gräv(1.4) },
            { t: 54.0, run: () => {
                V().line = 3; say(24, T.v3, 0.16, 0.84);
                const st = ps(); if (st) { st.puff = 1; st.blowSmoke = 1.8; }
                if (S.playCigarettePuff) S.playCigarettePuff();
            } },
            { t: 57.6, run: gräv(1.3) },
            { t: 60.6, run: () => { V().line = 4; say(25, T.v4, 0.12, 0.9); ps().dig = 1.0; } },
            { t: 64.2, run: gräv(1.4) },
            // Han slutar gräva. Tittar upp. Lång paus.
            { t: 67.8, run: () => { S.pomberoHeroReact = true; S.pomberoPauseUntil = 74.5 + SH; } },
            { t: 69.4, run: () => { S.pomberoLine = 26; if (S.speakLine) S.speakLine(T.nobb, 'es-PY', 0.3, 0.8); } },
            // (74.0: Prof. Gemini fryser bilden – se elite_melee_academics.js)
            { t: 74.4, run: () => {
                V().mood = 'rage';
                say(27, T.ilska, 1.3, 1.12);
                const st = ps(); if (st) st.sad = true;    // cigarren sjunker
                S.camShake = 20;
                if (S.playCensorBeep) S.playCensorBeep(0.25);
                S.cinemaBanner = '💔🔥 ¡SE ACABÓ LA POESÍA!';
                S.addLog('💔🔥 [VILLALBA]: Poesin är slut.', '#ff5252');
            } },
            { t: 80.4, run: () => { S.camShake = 10; } }
        ];
    }

    const origStart = EM.startPomberoCanaSearchCutscene;
    EM.startPomberoCanaSearchCutscene = function () {
        const r = origStart.apply(this, arguments);
        this.pomberoDuration = 60 + SH;
        this._villa = null;
        if (this.hero && this.hero.key === 'villalba' && Array.isArray(this._pomberoEv)) {
            this._villa = { pip: false, mood: null, line: 0, leap: true };
            this._pomberoEv = this._pomberoEv.filter(e => e.t < 41.0 + SH).concat(villalbaEvents(this).map(e => ({ t: e.t + SH, run: e.run })));
            this.pomberoDuration = SLUT;
        }
        return r;
    };

    // När scenen tar slut börjar striden – med HENNES anfall
    const origUpdate = EM.updatePomberoCanaSearch;
    EM.updatePomberoCanaSearch = function () {
        const villa = this._villa;
        const r = origUpdate.apply(this, arguments);
        if (villa && villa.leap && this.phase === 'fighting') {
            villa.leap = false;
            this._villa = null;
            this.pomberoDuration = 60 + SH;
            const h = this.hero, e = this.enemy;
            if (h && e) {
                e.x = Math.min(720, h.x + 330);
                this.cinemaBanner = '💥 ¡VILLALBA ATACA!';
                this.hudBannerFade = 2.2;
                if (this.startHeroLeap) this.startHeroLeap();
                if (this.speakLine) this.speakLine(T.anfall, 'es-ES', 1.35, 1.1);
                this.addLog('💥 [VILLALBA ATACA]: Den här gången är det hon som flyger på honom.', '#ff5252');
            }
        }
        return r;
    };

    // ───────── Hennes ansikte i rutan nere till höger ─────────
    function heart(ctx, x, y, s, col) {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
        ctx.fillStyle = col; ctx.beginPath();
        ctx.moveTo(0, 3);
        ctx.bezierCurveTo(-7, -3, -4, -9, 0, -5);
        ctx.bezierCurveTo(4, -9, 7, -3, 0, 3);
        ctx.fill(); ctx.restore();
    }

    function drawVillalbaPiP(ctx, now, V) {
        const boxX = 36, boxY = 86, boxW = 365, boxH = 148;
        const rage = V.mood === 'rage';
        ctx.save();
        if (rage) ctx.translate((Math.random() - 0.5) * 3, (Math.random() - 0.5) * 2);
        ctx.fillStyle = rage ? 'rgba(44,6,6,0.96)' : 'rgba(34,10,28,0.96)';
        ctx.strokeStyle = rage ? '#ff3d3d' : '#ff80ab'; ctx.lineWidth = 3;
        ctx.fillRect(boxX, boxY, boxW, boxH); ctx.strokeRect(boxX, boxY, boxW, boxH);

        const cx = boxX + 68, cy = boxY + 80;
        // hår bakom, ansikte, lugg och det röda pannbandet
        ctx.fillStyle = '#120e0c'; ctx.beginPath(); ctx.ellipse(cx, cy + 8, 50, 56, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = rage ? '#c8684a' : '#b8835c';
        ctx.beginPath(); ctx.arc(cx, cy, 42, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#000'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#120e0c'; ctx.beginPath(); ctx.arc(cx, cy - 12, 42, Math.PI * 0.86, Math.PI * 2.14); ctx.fill();
        ctx.fillStyle = '#7a1814'; ctx.fillRect(cx - 40, cy - 30, 80, 6);

        if (!rage) {
            const pulse = 1 + Math.sin(now * 0.012) * 0.16;
            ctx.fillStyle = 'rgba(255,90,140,0.42)';
            ctx.beginPath(); ctx.ellipse(cx - 25, cy + 12, 11, 6, 0, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx + 25, cy + 12, 11, 6, 0, 0, TAU); ctx.fill();
            [-14, 14].forEach(dx => {
                ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(cx + dx, cy - 4, 10, 7, 0, 0, TAU); ctx.fill();
                heart(ctx, cx + dx, cy - 2, 1.05 * pulse, '#e0103f');
                // tunga, halvslutna ögonlock
                ctx.fillStyle = '#b8835c';
                ctx.beginPath(); ctx.ellipse(cx + dx, cy - 9, 11, 5, 0, Math.PI, TAU); ctx.fill();
                ctx.strokeStyle = '#1a0f0a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx + dx, cy - 6, 10, 3.5, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
            });
            // drömska ögonbryn (inre ändarna uppåt)
            ctx.strokeStyle = '#120e0c'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(cx - 25, cy - 17); ctx.quadraticCurveTo(cx - 14, cy - 21, cx - 5, cy - 25); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + 25, cy - 17); ctx.quadraticCurveTo(cx + 14, cy - 21, cx + 5, cy - 25); ctx.stroke();
            // munnen: lätt öppen, andas
            const m = 4 + Math.sin(now * 0.008) * 1.5;
            ctx.fillStyle = '#5a1020'; ctx.beginPath(); ctx.ellipse(cx, cy + 22, 6, m, 0, 0, TAU); ctx.fill();
            ctx.strokeStyle = '#9c2a3c'; ctx.lineWidth = 2; ctx.stroke();
            // hjärtan som stiger
            for (let i = 0; i < 4; i++) {
                const ph = ((now * 0.00045) + i * 0.25) % 1;
                ctx.globalAlpha = 1 - ph;
                heart(ctx, cx + 46 + Math.sin(ph * 9 + i) * 8, cy + 10 - ph * 78, 0.9 + ph * 0.7, '#ff4f8b');
            }
            ctx.globalAlpha = 1;
        } else {
            // ögonbryn i V, smala ögon, sammanbitna tänder, ånga ur öronen
            ctx.fillStyle = '#fff';
            ctx.beginPath(); ctx.ellipse(cx - 14, cy - 3, 9, 4, 0, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.ellipse(cx + 14, cy - 3, 9, 4, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx - 12, cy - 3, 2.6, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(cx + 12, cy - 3, 2.6, 0, TAU); ctx.fill();
            ctx.strokeStyle = '#120e0c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(cx - 27, cy - 18); ctx.lineTo(cx - 5, cy - 9); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(cx + 27, cy - 18); ctx.lineTo(cx + 5, cy - 9); ctx.stroke();
            ctx.fillStyle = '#fff'; ctx.fillRect(cx - 14, cy + 16, 28, 10);
            ctx.strokeStyle = '#3a1410'; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 14, cy + 16, 28, 10);
            ctx.beginPath(); ctx.moveTo(cx - 14, cy + 21); ctx.lineTo(cx + 14, cy + 21);
            for (let k = -10; k <= 10; k += 5) { ctx.moveTo(cx + k, cy + 16); ctx.lineTo(cx + k, cy + 26); }
            ctx.stroke();
            for (let i = 0; i < 6; i++) {
                const ph = ((now * 0.0011) + i / 6) % 1, sd = i % 2 ? 1 : -1;
                ctx.fillStyle = 'rgba(235,235,235,' + (0.55 * (1 - ph)) + ')';
                ctx.beginPath(); ctx.arc(cx + sd * (46 + ph * 20), cy - 2 - ph * 40, 5 + ph * 9, 0, TAU); ctx.fill();
            }
        }

        ctx.textAlign = 'left';
        ctx.font = 'bold 13px Georgia'; ctx.fillStyle = rage ? '#ff6e6e' : '#ff8fb8';
        ctx.fillText('CABO JUANA VILLALBA:', boxX + 125, boxY + 32);
        ctx.font = 'italic 13px Georgia'; ctx.fillStyle = '#ffffff';
        const rader = V.rader ? V.rader : rage
            ? ['Har just blivit nobbad', 'för en flaska brännvin.', 'Ingen pardon längre.']
            : (V.line >= 3 ? ['Pulsen: 160.', 'Pupillerna: hjärtformade.', 'Knäna: opålitliga.'] : ['Andas tungt.', 'Har slutat blinka.', 'Ser bara axlarna.']);
        ctx.fillText(rader[0], boxX + 125, boxY + 58);
        ctx.fillText(rader[1], boxX + 125, boxY + 80);
        ctx.fillStyle = rage ? '#ff8a80' : '#ffd54f';
        ctx.fillText(rader[2], boxX + 125, boxY + 104);
        ctx.restore();
    }

    // Scenen ritar själv rutan när hjälten "reagerar"; under bekännelsen ritar vi den även när
    // El Pombero inte tittar upp (han ska fortsätta rota i liket, helt oberörd).
    const origPiP = EM.drawHeroReactionPiP;
    EM.drawHeroReactionPiP = function (ctx, w, h, now) {
        if (this._villa && this._villa.pip) return drawVillalbaPiP(ctx, now, this._villa);
        return origPiP ? origPiP.apply(this, arguments) : undefined;
    };
    const origDraw = EM.drawPomberoCanaSearchScene;
    EM.drawPomberoCanaSearchScene = function (ctx, w, h, now) {
        const r = origDraw.apply(this, arguments);
        const V = this._villa;
        if (V && V.pip && !this.pomberoHeroReact) {
            ctx.save(); ctx.translate(560, 222); ctx.scale(0.8, 0.8); ctx.translate(-36, -86);
            drawVillalbaPiP(ctx, now, V);
            ctx.restore();
        }
        return r;
    };
})();
