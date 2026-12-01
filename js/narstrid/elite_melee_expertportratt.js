// === DEL 13: NYA EXPERTPORTRÄTT (elite_melee_expertportratt.js) ===
// Laddas sist. Ersätter de enkla cirkelansiktena i expertrutan med målade porträtt i samma
// oljemålningsstil som hjälteporträtten:
//  • ÖVERLÄKARE DR. CLAUDE: grått sidbenat hår, pannspegel, halvmånglasögon långt ned på näsan,
//    tunga ögonlock (noll känslor), vit rock, slips och stetoskop.
//  • PSYKIATRIPROFESSOR GEMINI: blank flint med vita tofsar, buskiga ögonbryn (det ena höjt),
//    runda guldglasögon, vitt Freud-skägg, tweedkavaj, väst, röd fluga och pipa som ryker.
// Porträtten målas EN gång i minnet. Ögonen blinkar och munnen rör sig bara när experten
// faktiskt pratar (inspelad röst eller talsyntes).

window.EliteMelee = window.EliteMelee || {};

(function () {
    'use strict';
    const EM = window.EliteMelee;
    const TAU = Math.PI * 2;
    const PW = 200, PH = 250; // porträttets storlek i minnet (ritas ned skalat)

    function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
    function rnd(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function ell(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); }

    // Mörk oljemålningsbakgrund med penseldrag
    function backdrop(g, w, h, tint, seed) {
        const r = rnd(seed);
        const bg = g.createRadialGradient(w * 0.45, h * 0.35, 10, w * 0.5, h * 0.5, w * 0.85);
        bg.addColorStop(0, tint); bg.addColorStop(1, '#070504');
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 160; i++) {
            g.save(); g.translate(r() * w, r() * h); g.rotate((r() - 0.5) * 0.8);
            g.fillStyle = r() < 0.5 ? 'rgba(255,230,190,0.035)' : 'rgba(0,0,0,0.08)';
            g.fillRect(-12, -2, 24 + r() * 20, 3 + r() * 4); g.restore();
        }
    }
    // Hudton med ljus från vänster: radiell gradient
    function skinFill(g, x, y, r, base, light, dark) {
        const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r * 1.15);
        gr.addColorStop(0, light); gr.addColorStop(0.55, base); gr.addColorStop(1, dark);
        return gr;
    }
    // Penseldrag för struktur (hud, tyg)
    function strokes(g, x, y, w, h, n, col, seed, len) {
        const r = rnd(seed);
        g.save(); g.fillStyle = col;
        for (let i = 0; i < n; i++) { g.save(); g.translate(x + r() * w, y + r() * h); g.rotate((r() - 0.5) * 1.2); g.fillRect(0, 0, (len || 6) + r() * (len || 6), 1.2 + r()); g.restore(); }
        g.restore();
    }

    // ─────────── DR. CLAUDE ───────────
    function paintClaude() {
        const c = canvas(PW, PH), g = c.getContext('2d');
        backdrop(g, PW, PH, '#2a3a3e', 11);
        const cx = 100;
        // vit rock med slag
        g.fillStyle = '#d9d6ce'; g.beginPath(); g.moveTo(14, PH); g.bezierCurveTo(20, 200, 50, 178, cx, 176); g.bezierCurveTo(150, 178, 180, 200, 186, PH); g.closePath(); g.fill();
        const coat = g.createLinearGradient(0, 180, PW, PH); coat.addColorStop(0, 'rgba(255,255,255,0.35)'); coat.addColorStop(1, 'rgba(40,50,55,0.45)'); g.fillStyle = coat; g.fill();
        // skjorta, slips
        g.fillStyle = '#9fb6c8'; g.beginPath(); g.moveTo(cx - 26, 178); g.lineTo(cx, 228); g.lineTo(cx + 26, 178); g.closePath(); g.fill();
        g.fillStyle = '#242838'; g.beginPath(); g.moveTo(cx - 7, 184); g.lineTo(cx + 7, 184); g.lineTo(cx + 10, 236); g.lineTo(cx, 246); g.lineTo(cx - 10, 236); g.closePath(); g.fill();
        // rockslag (veck)
        g.strokeStyle = 'rgba(60,70,75,0.6)'; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(cx - 28, 178); g.lineTo(cx - 6, 240); g.lineTo(cx - 40, PH); g.stroke();
        g.beginPath(); g.moveTo(cx + 28, 178); g.lineTo(cx + 6, 240); g.lineTo(cx + 40, PH); g.stroke();
        // stetoskop
        g.strokeStyle = '#1c1e22'; g.lineWidth = 4; g.lineCap = 'round';
        g.beginPath(); g.moveTo(cx - 34, 174); g.bezierCurveTo(cx - 52, 205, cx - 40, 232, cx - 22, 238); g.stroke();
        g.beginPath(); g.moveTo(cx + 34, 174); g.bezierCurveTo(cx + 50, 200, cx + 44, 214, cx + 40, 226); g.stroke();
        const chest = g.createRadialGradient(cx - 24, 238, 1, cx - 22, 240, 9); chest.addColorStop(0, '#ffffff'); chest.addColorStop(1, '#6a7076');
        g.fillStyle = chest; ell(g, cx - 22, 240, 8, 8); g.fill();
        // hals
        g.fillStyle = skinFill(g, cx, 160, 26, '#c99b78', '#e3bc98', '#8a6046'); g.fillRect(cx - 17, 140, 34, 40);
        g.fillStyle = 'rgba(60,30,20,0.25)'; g.fillRect(cx - 17, 160, 34, 20);
        // öron
        g.fillStyle = '#c4916c'; ell(g, cx - 47, 104, 9, 15, 0.1); g.fill(); ell(g, cx + 47, 104, 9, 15, -0.1); g.fill();
        // långsmalt ansikte
        g.fillStyle = skinFill(g, cx, 98, 50, '#d2a581', '#efcaa6', '#94684c');
        g.beginPath(); g.moveTo(cx - 44, 80); g.bezierCurveTo(cx - 48, 120, cx - 34, 152, cx, 158); g.bezierCurveTo(cx + 34, 152, cx + 48, 120, cx + 44, 80); g.bezierCurveTo(cx + 42, 38, cx - 42, 38, cx - 44, 80); g.closePath(); g.fill();
        strokes(g, cx - 40, 50, 80, 100, 60, 'rgba(120,70,50,0.05)', 3, 4);
        g.fillStyle = 'rgba(200,90,80,0.12)'; ell(g, cx - 26, 118, 10, 7); g.fill(); ell(g, cx + 26, 118, 10, 7); g.fill(); // lite färg på kinderna
        g.fillStyle = 'rgba(60,30,20,0.18)'; ell(g, cx, 156, 30, 6); g.fill(); // skugga under hakan
        // rynkor: panna, näsveck
        g.strokeStyle = 'rgba(110,70,50,0.45)'; g.lineWidth = 1.2;
        [56, 63].forEach(y => { g.beginPath(); g.moveTo(cx - 20, y); g.quadraticCurveTo(cx, y - 3, cx + 20, y); g.stroke(); });
        g.beginPath(); g.moveTo(cx - 14, 116); g.quadraticCurveTo(cx - 24, 130, cx - 20, 142); g.stroke();
        g.beginPath(); g.moveTo(cx + 14, 116); g.quadraticCurveTo(cx + 24, 130, cx + 20, 142); g.stroke();
        // grått sidbenat hår, vikande vid tinningarna
        g.fillStyle = '#8e8e8a';
        g.beginPath(); g.moveTo(cx - 46, 86); g.bezierCurveTo(cx - 52, 40, cx - 20, 26, cx + 8, 30); g.bezierCurveTo(cx + 38, 32, cx + 52, 52, cx + 46, 86); g.lineTo(cx + 40, 72); g.bezierCurveTo(cx + 30, 50, cx + 8, 46, cx - 18, 52); g.lineTo(cx - 40, 74); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(200,200,195,0.5)'; g.lineWidth = 1;
        for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(cx - 12 + i * 3, 34); g.quadraticCurveTo(cx + 10 + i * 2, 38, cx + 36, 56 + i); g.stroke(); }
        g.strokeStyle = '#5a5a58'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 14, 31); g.lineTo(cx - 18, 52); g.stroke(); // bena
        // pannspegel på pannband
        g.strokeStyle = '#1e1c1a'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx - 45, 72); g.quadraticCurveTo(cx, 56, cx + 45, 72); g.stroke();
        const mir = g.createRadialGradient(cx - 22, 52, 2, cx - 18, 58, 18); mir.addColorStop(0, '#ffffff'); mir.addColorStop(0.45, '#c8d4da'); mir.addColorStop(1, '#4e5a62');
        g.fillStyle = mir; ell(g, cx - 18, 58, 17, 17); g.fill();
        g.strokeStyle = '#3a4046'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#0d0f10'; ell(g, cx - 18, 58, 3, 3); g.fill();
        // spikraka ögonbryn
        g.fillStyle = '#6e6e6a'; g.fillRect(cx - 32, 84, 22, 3.5); g.fillRect(cx + 10, 84, 22, 3.5);
        // ögon (tunga lock ritas live)
        [cx - 21, cx + 21].forEach(x => {
            g.fillStyle = '#e8e2d6'; ell(g, x, 95, 9, 4.6); g.fill();
            g.fillStyle = '#5f7488'; ell(g, x + 1, 95.5, 3.8, 3.8); g.fill();
            g.fillStyle = '#0d0d0e'; ell(g, x + 1, 95.5, 1.8, 1.8); g.fill();
        });
        // lång rak näsa
        g.fillStyle = 'rgba(120,75,55,0.35)'; g.beginPath(); g.moveTo(cx - 3, 92); g.lineTo(cx - 8, 124); g.lineTo(cx + 2, 127); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,230,205,0.35)'; g.fillRect(cx + 1, 92, 3, 28);
        g.fillStyle = 'rgba(90,50,35,0.5)'; ell(g, cx - 6, 126, 3.2, 2); g.fill(); ell(g, cx + 6, 126, 3.2, 2); g.fill();
        // halvmånglasögon långt ned på näsan
        g.strokeStyle = '#8c9296'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(cx - 34, 106); g.quadraticCurveTo(cx - 21, 122, cx - 7, 106); g.lineTo(cx - 34, 106); g.stroke();
        g.beginPath(); g.moveTo(cx + 34, 106); g.quadraticCurveTo(cx + 21, 122, cx + 7, 106); g.lineTo(cx + 34, 106); g.stroke();
        g.beginPath(); g.moveTo(cx - 7, 106); g.quadraticCurveTo(cx, 103, cx + 7, 106); g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(cx - 30, 107); g.quadraticCurveTo(cx - 21, 116, cx - 12, 107); g.fill();
        return c;
    }

    // ─────────── PROF. GEMINI ───────────
    function paintGemini() {
        const c = canvas(PW, PH), g = c.getContext('2d');
        backdrop(g, PW, PH, '#3a2a1e', 21);
        const cx = 100;
        // tweedkavaj med fiskbensmönster
        g.fillStyle = '#5e4430'; g.beginPath(); g.moveTo(10, PH); g.bezierCurveTo(16, 198, 50, 176, cx, 174); g.bezierCurveTo(150, 176, 184, 198, 190, PH); g.closePath(); g.fill();
        g.save(); g.clip();
        const r = rnd(5);
        for (let y = 170; y < PH; y += 6) for (let x = 0; x < PW; x += 8) { g.strokeStyle = (Math.floor(x / 8) % 2) ? 'rgba(30,20,12,0.35)' : 'rgba(150,115,80,0.3)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y + ((Math.floor(x / 8) % 2) ? 4 : -4) + 4); g.stroke(); }
        strokes(g, 0, 170, PW, 80, 80, 'rgba(200,160,110,0.12)', 6, 4);
        g.restore();
        // väst och skjorta
        g.fillStyle = '#3c2e22'; g.beginPath(); g.moveTo(cx - 30, 178); g.lineTo(cx, 250); g.lineTo(cx + 30, 178); g.closePath(); g.fill();
        g.fillStyle = '#eeeae0'; g.beginPath(); g.moveTo(cx - 20, 172); g.lineTo(cx, 204); g.lineTo(cx + 20, 172); g.closePath(); g.fill();
        g.fillStyle = '#c9a548'; [214, 230].forEach(y => { ell(g, cx, y, 2.5, 2.5); g.fill(); });
        // röd fluga
        g.fillStyle = '#8e1414';
        g.beginPath(); g.moveTo(cx, 186); g.lineTo(cx - 20, 176); g.lineTo(cx - 20, 196); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(cx, 186); g.lineTo(cx + 20, 176); g.lineTo(cx + 20, 196); g.closePath(); g.fill();
        g.fillStyle = '#6a0c0c'; ell(g, cx, 186, 5, 6); g.fill();
        // hals, öron
        g.fillStyle = '#b98a68'; g.fillRect(cx - 18, 140, 36, 36);
        g.fillStyle = '#c4916c'; ell(g, cx - 50, 102, 10, 16, 0.15); g.fill(); ell(g, cx + 50, 102, 10, 16, -0.15); g.fill();
        // runt huvud med blank flint
        g.fillStyle = skinFill(g, cx, 92, 54, '#d0a07c', '#f2cfae', '#8e6248');
        ell(g, cx, 94, 50, 58); g.fill();
        g.fillStyle = 'rgba(255,250,240,0.5)'; ell(g, cx - 16, 52, 16, 9, -0.4); g.fill(); // glans på flinten
        strokes(g, cx - 44, 50, 88, 90, 50, 'rgba(120,70,50,0.05)', 8, 4);
        g.fillStyle = 'rgba(210,90,80,0.16)'; ell(g, cx - 30, 108, 10, 7); g.fill(); ell(g, cx + 30, 108, 10, 7); g.fill();
        // vita hårtofsar vid sidorna
        g.fillStyle = '#ece9e2';
        [[-1, cx - 48], [1, cx + 48]].forEach(([s, x]) => { for (let i = 0; i < 7; i++) { ell(g, x + s * (2 + i % 3 * 2), 70 + i * 6, 8, 6, s * 0.4); g.fill(); } });
        // buskiga ögonbryn – det vänstra höjt (intresserad)
        g.fillStyle = '#f2efe8';
        for (let i = 0; i < 9; i++) { ell(g, cx - 34 + i * 3, 74 - Math.sin(i / 8 * Math.PI) * 7 - i * 0.6, 4, 2.6, -0.3); g.fill(); }
        for (let i = 0; i < 9; i++) { ell(g, cx + 10 + i * 3, 82 - Math.sin(i / 8 * Math.PI) * 3, 4, 2.6, 0.2); g.fill(); }
        // ögon (ritas live: blink)
        [[cx - 21, 90], [cx + 21, 92]].forEach(([x, y]) => {
            g.fillStyle = '#ece6da'; ell(g, x, y, 8.5, 6); g.fill();
            g.fillStyle = '#4a3a24'; ell(g, x + 1, y, 4.2, 4.2); g.fill();
            g.fillStyle = '#0d0d0e'; ell(g, x + 1, y, 2, 2); g.fill();
            g.fillStyle = 'rgba(255,255,255,0.8)'; ell(g, x - 1, y - 2, 1.2, 1.2); g.fill();
        });
        // potatisnäsa
        g.fillStyle = skinFill(g, cx, 112, 14, '#cc8e6c', '#ecb896', '#9a5e44'); ell(g, cx, 112, 12, 11); g.fill();
        // runda guldglasögon
        g.strokeStyle = '#d6a845'; g.lineWidth = 2.4;
        ell(g, cx - 21, 91, 14, 13); g.stroke(); ell(g, cx + 21, 92, 14, 13); g.stroke();
        g.beginPath(); g.moveTo(cx - 7, 90); g.quadraticCurveTo(cx, 86, cx + 7, 90); g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.15)'; ell(g, cx - 25, 87, 6, 4, -0.5); g.fill(); ell(g, cx + 17, 88, 6, 4, -0.5); g.fill();
        // vitt Freud-skägg och mustasch (munnen ritas live)
        g.fillStyle = '#e8e4dc';
        g.beginPath(); g.moveTo(cx - 40, 112); g.bezierCurveTo(cx - 44, 150, cx - 20, 168, cx, 170); g.bezierCurveTo(cx + 20, 168, cx + 44, 150, cx + 40, 112); g.bezierCurveTo(cx + 30, 126, cx - 30, 126, cx - 40, 112); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(150,140,125,0.6)'; g.lineWidth = 1;
        for (let i = 0; i < 26; i++) { const x = cx - 34 + i * 2.7; g.beginPath(); g.moveTo(x, 122); g.quadraticCurveTo(x + 2, 148, cx + (x - cx) * 0.4, 168); g.stroke(); }
        return c;
    }

    function portraits() {
        if (EM._expertPortraits) return EM._expertPortraits;
        EM._expertPortraits = { claude: paintClaude(), gemini: paintGemini() };
        return EM._expertPortraits;
    }

    // Pratar experten just nu? (inspelad röst, talsyntes) – annars stilla mun
    function speaking() {
        if (window.ArkadRoster && window.ArkadRoster.aktiv) return window.ArkadRoster.expertPratar();
        try { return !!(window.speechSynthesis && window.speechSynthesis.speaking); } catch (e) { return false; }
    }

    // Ritar porträttet med levande detaljer (blink, mun, pipans rök) i rutan x,y,w,h
    function drawPortrait(ctx, who, x, y, w, h, now) {
        const P = portraits()[who];
        const k = w / PW;
        ctx.save();
        ctx.beginPath(); roundRect(ctx, x, y, w, h, 10); ctx.clip();
        ctx.drawImage(P, x, y, w, h);
        ctx.translate(x, y); ctx.scale(k, h / PH);
        const talk = speaking();
        const mouth = talk ? 0.25 + 0.75 * Math.abs(Math.sin(now * 0.021) * Math.sin(now * 0.0067 + 1)) : 0;
        const blink = (now % 4200) < 140;
        const cx = 100;
        if (who === 'claude') {
            // tunga, halvslutna ögonlock – helt uttryckslös
            ctx.fillStyle = '#c99c78';
            [cx - 21, cx + 21].forEach(ex => { ctx.beginPath(); ctx.ellipse(ex, 93.5, 10, blink ? 6.5 : 3.6, 0, Math.PI, 0); ctx.fill(); });
            ctx.strokeStyle = 'rgba(70,40,30,0.7)'; ctx.lineWidth = 1.2;
            [cx - 21, cx + 21].forEach(ex => { ctx.beginPath(); ctx.moveTo(ex - 9, blink ? 99 : 95); ctx.lineTo(ex + 9, blink ? 99 : 95); ctx.stroke(); });
            // spikrak mun – öppnas knappt
            ctx.fillStyle = '#5a2a22'; ctx.fillRect(cx - 12, 138, 24, 2.4);
            if (mouth > 0.05) { ctx.fillStyle = '#2a0c0a'; ctx.beginPath(); ctx.ellipse(cx, 139.5, 10, 1.2 + mouth * 3.2, 0, 0, TAU); ctx.fill(); }
        } else {
            if (blink) { ctx.fillStyle = '#d0a07c'; [[cx - 21, 90], [cx + 21, 92]].forEach(([ex, ey]) => { ctx.beginPath(); ctx.ellipse(ex, ey, 9.5, 7, 0, 0, TAU); ctx.fill(); }); }
            // mustaschen lyfts när han pratar; mun skymtar
            ctx.fillStyle = '#2a0c0a'; ctx.beginPath(); ctx.ellipse(cx - 4, 131, 9, 1 + mouth * 5, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#f0ece4';
            ctx.beginPath(); ctx.moveTo(cx - 30, 126 - mouth); ctx.quadraticCurveTo(cx - 14, 118 - mouth, cx, 124 - mouth); ctx.quadraticCurveTo(cx + 14, 118 - mouth, cx + 30, 126 - mouth); ctx.quadraticCurveTo(cx, 131 - mouth, cx - 30, 126 - mouth); ctx.fill();
            // pipa i mungipan
            ctx.save(); ctx.translate(cx + 12, 133 + mouth * 2); ctx.rotate(0.25);
            ctx.fillStyle = '#1e140e'; ctx.fillRect(0, -2.5, 34, 5);
            const bowl = ctx.createLinearGradient(30, -16, 46, 8); bowl.addColorStop(0, '#6a3e22'); bowl.addColorStop(1, '#2a160c');
            ctx.fillStyle = bowl; ctx.beginPath(); ctx.moveTo(30, -2); ctx.lineTo(30, -18); ctx.lineTo(46, -18); ctx.lineTo(44, 4); ctx.quadraticCurveTo(38, 8, 30, -2); ctx.fill();
            ctx.fillStyle = 'rgba(255,120,40,0.85)'; ctx.fillRect(32, -19, 12, 2.5);
            ctx.restore();
            for (let i = 0; i < 3; i++) {
                const t = ((now * 0.0006 + i / 3) % 1);
                ctx.fillStyle = 'rgba(200,205,215,' + (0.32 * (1 - t)).toFixed(3) + ')';
                ctx.beginPath(); ctx.arc(cx + 52 + Math.sin(t * 6 + i) * 6, 112 - t * 90, 5 + t * 14, 0, TAU); ctx.fill();
            }
        }
        ctx.restore();
        // ram
        ctx.save(); ctx.strokeStyle = who === 'claude' ? '#4dd0e1' : '#ffd54f'; ctx.lineWidth = 2; ctx.beginPath(); roundRect(ctx, x, y, w, h, 10); ctx.stroke(); ctx.restore();
        // "pratar"-indikator
        if (talk) { ctx.save(); ctx.fillStyle = who === 'claude' ? '#4dd0e1' : '#ffd54f'; for (let i = 0; i < 3; i++) { const bh = 3 + Math.abs(Math.sin(now * 0.02 + i * 1.3)) * 9; ctx.fillRect(x + w - 22 + i * 6, y + h - 6 - bh, 4, bh); } ctx.restore(); }
    }
    function roundRect(ctx, x, y, w, h, r) { ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

    // ─────────── EXPERTRUTAN (ersätter den gamla) ───────────
    EM.drawAcademicCommentators = function (ctx, w, h, realNow) {
        if (!this.academicFreezeActive || !this.activeAcademicCue) return;
        const cue = this.activeAcademicCue;
        const isClaude = cue.speaker === 'claude';
        const accent = isClaude ? '#4dd0e1' : '#ffd54f';
        ctx.save();
        // tunn ram runt bilden = frysbild
        ctx.strokeStyle = isClaude ? 'rgba(77,208,225,0.5)' : 'rgba(255,213,79,0.5)'; ctx.lineWidth = 3; ctx.strokeRect(3, 3, w - 6, h - 6);
        const painted = (this.phase === 'takeover_anim' && this.usurper && this.usurper.stage === 'pombero_cana_autopsy') || this.phase === 'enemy_fatality_anim';
        const boxW = 560, boxH = 142;
        const boxX = isClaude ? 14 : (w - boxW - 14);
        const boxY = painted ? 40 : (h - boxH - 12);
        // pekare mot det experten pratar om
        const tx = isClaude ? (w * 0.52 + Math.cos(realNow * 0.005) * 14) : (w * 0.44 + Math.cos(realNow * 0.004) * 10);
        const ty = isClaude ? (h * 0.5 + Math.sin(realNow * 0.005) * 14) : (h * 0.36 + Math.sin(realNow * 0.004) * 10);
        ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = accent; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(isClaude ? boxX + boxW * 0.5 : boxX + boxW * 0.5, painted ? boxY + boxH : boxY); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.setLineDash([]); ctx.beginPath(); ctx.arc(tx, ty, 10 + Math.sin(realNow * 0.015) * 3, 0, TAU); ctx.stroke(); ctx.restore();
        // rutan
        const bg = ctx.createLinearGradient(0, boxY, 0, boxY + boxH);
        bg.addColorStop(0, isClaude ? 'rgba(10,26,32,0.95)' : 'rgba(30,18,26,0.95)'); bg.addColorStop(1, isClaude ? 'rgba(4,12,16,0.97)' : 'rgba(14,8,12,0.97)');
        ctx.fillStyle = bg; ctx.beginPath(); roundRect(ctx, boxX, boxY, boxW, boxH, 12); ctx.fill();
        ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
        // porträtt
        const pw = 104, ph = 130;
        const px = isClaude ? boxX + 6 : boxX + boxW - pw - 6;
        drawPortrait(ctx, isClaude ? 'claude' : 'gemini', px, boxY + 6, pw, ph, realNow);
        // namnskylt och text
        const textX = isClaude ? boxX + pw + 18 : boxX + 16;
        const maxW = boxW - pw - 34;
        ctx.textAlign = 'left';
        ctx.font = 'bold 14px Georgia'; ctx.fillStyle = accent;
        ctx.fillText(cue.title, textX, boxY + 24, maxW);
        ctx.font = 'italic 13.5px Georgia'; ctx.fillStyle = '#f4efe6';
        const words = String(cue.text || '').split(' ');
        let line = '', ly = boxY + 46;
        for (let i = 0; i < words.length; i++) {
            const test = line + words[i] + ' ';
            if (ctx.measureText(test).width > maxW && line.length > 0) { ctx.fillText(line, textX, ly); line = words[i] + ' '; ly += 18; if (ly > boxY + boxH - 20) { line += '…'; break; } }
            else line = test;
        }
        if (line) ctx.fillText(line, textX, ly);
        ctx.font = '10.5px monospace'; ctx.fillStyle = 'rgba(255,213,79,0.85)';
        ctx.fillText('⏸ FRYSBILD – tryck för att fortsätta', textX, boxY + boxH - 9);
        ctx.restore();
    };
})();
