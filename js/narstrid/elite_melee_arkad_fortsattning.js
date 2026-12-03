// === CAPOEIRA, JIU-JITSU OCH RIKTIGA RÖNTGENBILDER (elite_melee_arkad_fortsattning.js) ===
// Laddas sist. Gäller bara arkadläget.
//  1. Capoeira: brasilianska soldater gingar i takt med berimbau och trumma, och slåss med au-spark,
//     meia-lua, martelo och rasteira (rörelseklippen ligger här, själva gingan i elite_melee_rorelse.js).
//  2. Jiu-jitsu: sparkar en hjältinna en soldat i skrevet en gång till tar han hennes ben, fäller henne och
//     slår armbågen i ansiktet på henne. (Den argentinska soldaten gör samma sak med gauchernas grepp.)
//  3. Röntgen: stora, tydliga bilder med riktiga skelettdelar. De som utlöses av vanliga slag visas
//     högst en gång per spelomgång.

window.EliteMelee = window.EliteMelee || {};

(function () {
    'use strict';
    const EM = window.EliteMelee;
    if (!EM._MOTION || !EM._resolveHeroHit || !EM.drawXRayOverlay) return;
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    const arkad = () => document.body.classList.contains('arkad');
    const FEMALE = { gomez: true, villalba: true };

    // ───────────── 1. CAPOEIRA ─────────────
    Object.assign(EM._MOTION.ATK, {
        // Martelo: hög rundspark från ginga-ställningen
        martelo: [
            [0.4, { yaw: 0.3, bh: 0.4, bk: -1.5, tw: 0.35, lean: 0.05, dy: 24, bhy: 0.12, fhy: 0.2, fs: 0.9, fe: 1.5, bs: -0.3, be: 1.6 }, 'out'],
            [0.8, { yaw: 0.85, bh: 1.4, bk: -2.0, tw: 0.6, lean: -0.3, dy: 14, fs: 0.9, fe: 1.4, bs: -0.5, be: 1.5, bhy: 0.5, fhy: 0.5 }, 'io'],
            [1.0, { yaw: 1.15, bh: 1.85, bk: -0.05, tw: 0.62, lean: -0.5, dy: 8, sh: 14, head: 0.2, fs: 1.0, fe: 1.3, bs: -0.6, be: 1.4, bhy: 1.0, fhy: 0.8 }, 'in'],
            [1.7, { yaw: 1.2, bh: 1.9, bk: -0.02, tw: 0.64, lean: -0.52, dy: 8, sh: 16, head: 0.2, bhy: 1.05, fhy: 0.85 }, 'out'],
            [2.5, { yaw: 0.5, bh: 0.9, bk: -1.5, tw: 0.2, lean: -0.1, dy: 16, bhy: 0.4, fhy: 0.3 }, 'io']
        ],
        // Meia-lua de compasso: handen i marken, benet svepande över huvudet
        meia_lua: [
            [0.4, { dy: 40, lean: 0.8, fs: 1.6, fe: 0.2, bs: 1.4, be: 0.3, bh: 0.5, bk: -1.2, head: -0.2, tw: 0.2 }, 'out'],
            [0.85, { dy: 44, lean: 1.0, fs: 1.7, fe: 0.1, bs: 1.5, be: 0.2, bh: 1.6, bk: -0.6, yaw: 0.6, tw: 0.5, head: -0.3, bhy: 0.4 }, 'io'],
            [1.0, { dy: 42, lean: 1.05, fs: 1.7, fe: 0.1, bs: 1.5, be: 0.2, bh: 2.35, bk: -0.05, yaw: 1.0, tw: 0.6, head: -0.35, sh: 10, bhy: 0.9, fhy: 0.5 }, 'in'],
            [1.7, { dy: 42, lean: 1.05, fs: 1.7, fe: 0.1, bs: 1.5, be: 0.2, bh: 2.4, bk: -0.02, yaw: 1.1, tw: 0.6, head: -0.35, sh: 12, bhy: 1.0, fhy: 0.5 }, 'out'],
            [2.5, { dy: 26, lean: 0.4, fs: 0.8, fe: 1.4, bs: 0.8, be: 1.5, bh: 0.8, bk: -1.4 }, 'io']
        ],
        // Au-spark: hjulning med hela kroppen, båda fötterna genom luften
        au_chute: [
            [0.4, { dy: 36, lean: 0.9, fs: 2.0, fe: 0.1, bs: 2.0, be: 0.1, bh: 0.3, bk: -1.0, head: -0.3 }, 'out'],
            [0.85, { air: 1, dy: -34, yaw: 1.3, lean: -1.4, fs: 2.6, fe: 0.1, bs: 2.5, be: 0.1, bh: 1.9, bk: -0.1, fh: 1.5, fk: -0.1, head: -0.5 }, 'io'],
            [1.0, { air: 1, dy: -38, yaw: 1.55, lean: -1.7, bh: 2.0, bk: -0.02, fh: 1.2, fk: -0.1, sh: 22, head: -0.6, fs: 2.6, bs: 2.5, fe: 0.1, be: 0.1, bhy: 1.1 }, 'in'],
            [1.7, { air: 1, dy: -34, yaw: 1.6, lean: -1.7, bh: 2.0, bk: 0, fh: 1.2, fk: -0.1, sh: 24, head: -0.6 }, 'out'],
            [2.5, { air: 0, dy: 30, yaw: 0.4, lean: 0.5, fs: 0.8, fe: 1.4, bs: 0.8, be: 1.5, bh: 0.6, bk: -1.0 }, 'io']
        ],
        // Rasteira: ligger lågt och sveper undan benen
        rasteira: [
            [0.4, { dy: 52, lean: 0.62, fs: 1.1, fe: 0.8, bs: 1.0, be: 0.9, bh: 0.5, bk: -1.1, head: 0.05, tw: -0.2 }, 'out'],
            [0.85, { dy: 58, lean: 0.74, fs: 1.2, fe: 0.7, bs: 1.1, be: 0.8, bh: 0.9, bk: -0.5, yaw: 0.5, tw: 0.4, bhy: 0.5 }, 'io'],
            [1.0, { dy: 60, lean: 0.78, fs: 1.3, fe: 0.6, bs: 1.2, be: 0.7, bh: 1.35, bk: -0.04, yaw: 0.9, tw: 0.6, sh: 20, bhy: 0.9 }, 'in'],
            [1.7, { dy: 60, lean: 0.78, fs: 1.3, fe: 0.6, bs: 1.2, be: 0.7, bh: 1.4, bk: -0.02, yaw: 0.95, tw: 0.6, sh: 22, bhy: 0.95 }, 'out'],
            [2.5, { dy: 30, lean: 0.3, fs: 0.8, fe: 1.4, bs: 0.8, be: 1.5, bh: 0.6, bk: -1.0 }, 'io']
        ]
    });
    const CAPO = { thrust: 'martelo', slash: 'rasteira', frontkick: 'meia_lua', roundhouse: 'au_chute' };

    // Berimbau + atabaque + pandeiro i WebAudio, bara medan en brasiliansk soldat står framför dig
    let AC = null, tick = null, step = 0;
    function trumma(t0, f, vol) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, t0); o.frequency.exponentialRampToValueAtTime(f, t0 + 0.06); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.28); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + 0.3); }
    function berimbau(t0, f, vol) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f, t0); o.frequency.linearRampToValueAtTime(f * 0.97, t0 + 0.35); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.5); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + 0.55); }
    function skall(t0, vol) { const n = AC.createBufferSource(), b = AC.createBuffer(1, 2205, 44100), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); n.buffer = b; const f = AC.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 5000; const g = AC.createGain(); g.gain.value = vol; n.connect(f); f.connect(g); g.connect(AC.destination); n.start(t0); }
    function slag() {
        if (!AC) return; const t = AC.currentTime + 0.02, s = step++ % 8;
        if (s === 0 || s === 3 || s === 6) trumma(t, 82, 0.22);
        if (s === 2 || s === 5 || s === 7) skall(t, 0.07);
        if (s === 0) berimbau(t, 196, 0.1); else if (s === 3) berimbau(t, 196, 0.07); else if (s === 4) berimbau(t, 262, 0.09);
    }
    function rytm(på) {
        if (på && !tick) {
            try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return; }
            tick = setInterval(slag, 300);
        } else if (!på && tick) { clearInterval(tick); tick = null; }
    }

    const origAI = EM._updateEnemyAI;
    EM._updateEnemyAI = function (dt) {
        if (EM._bjj && this.phase === 'fighting') {                // under greppet står allt annat still
            tickJJ(this, dt); this.hero.stun = Math.max(this.hero.stun || 0, 0.25);
            if (this.enemy && this.enemy.ai) { this.enemy.ai.state = 'idle'; this.enemy.ai.cd = Math.max(this.enemy.ai.cd, 1.0); }
            return;
        }
        const r = origAI.apply(this, arguments);
        const e = this.enemy, ai = e && e.ai;
        if (arkad() && e && e.nation === 'bra' && e.type === 'assassin') {
            if (ai && ai.state === 'windup' && !ai._capo) { ai._capo = true; if (CAPO[ai.variant]) ai.variant = CAPO[ai.variant]; }
            else if (ai && ai.state !== 'windup') ai._capo = false;
            if (!e._ginga) { e._ginga = true; this.addLog && this.addLog('🥁 [RODA DE CAPOEIRA]: Berimbaun slår an. Den brasilianska soldaten gingar sig närmare.', '#ffd54f'); this.addFloat && this.addFloat(e.x, e.y - 360, '🥁 CAPOEIRA!', '#ffd54f', 20); }
            if (Math.random() < dt * 0.35) this.addFloat && this.addFloat(e.x + (Math.random() * 60 - 30), e.y - 330, '♪', '#ffecb3', 18);
        }
        return r;
    };
    // trumman går så länge striden pågår mot en brasilianare
    setInterval(() => {
        const bra = arkad() && EM.active && EM.phase === 'fighting' && EM.enemy && EM.enemy.nation === 'bra' && EM.enemy.type === 'assassin' && EM.enemy.hp > 0;
        rytm(!!bra);
    }, 250);

    // ───────────── 3. RÖNTGENBILDER ─────────────
    const SEEN = () => (EM._xrSeen = EM._xrSeen || {});
    const FINDINGS = {
        skull: ['SKALLE: KRAFTIG FRAKTUR', 'Fragment drivs in mot hjärnan'],
        jaw: ['UNDERKÄKE: DUBBEL FRAKTUR', 'Fyra tänder lämnar patienten'],
        ribs: ['REVBEN: FLERA FRAKTURER', 'Skarpa ändar mot lungan'],
        spine: ['RYGGRAD: KOMPRESSION', 'Kota 3 pressas mot ryggmärgen'],
        gut: ['BUK: KRAFTIG KOMPRESSION', 'Tarmslyngor ihoptryckta av slaget'],
        pelvis: ['BÄCKEN: DIREKTTRÄFF', 'Knäskålen träffar. Klockspelet ringer'],
        nose: ['NÄSBEN: FRAKTUR', 'Hjältens egen näsa. Armbågen vann'],
        knee: ['KNÄSKÅL: BLÅMÄRKE', 'Mot en conquistador. Där fanns ingenting']
    };

    function benfyll(ctx, bright) { ctx.fillStyle = 'rgba(205,230,240,' + (bright || 0.86) + ')'; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.5; }
    function skuggad(ctx, x, y, rx, ry, a) { ctx.fillStyle = 'rgba(80,120,140,' + a + ')'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); }
    function sprick(ctx, pts, w) { ctx.save(); ctx.strokeStyle = '#04080c'; ctx.lineWidth = w || 4; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.strokeStyle = 'rgba(255,60,60,0.9)'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore(); }
    function kota(ctx, x, y, w, h, rot) { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); benfyll(ctx, 0.9); ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.quadraticCurveTo(w / 2 + 3, 0, w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.quadraticCurveTo(-w / 2 - 3, 0, -w / 2, -h / 2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(40,70,90,0.55)'; ctx.fillRect(-w * 0.28, -h * 0.28, w * 0.56, h * 0.56); ctx.restore(); }
    function revben(ctx, side, i, bruten, p) {
        const y0 = -70 + i * 22, len = 92 - i * 4, sgn = side;
        const path = (a, b) => { ctx.beginPath(); for (let t = a; t <= b; t += 0.05) { const x = sgn * (10 + len * t), y = y0 + Math.sin(t * Math.PI * 0.62) * 34 + t * 28; t === a ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } };
        ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(215,238,246,0.92)'; ctx.lineWidth = 7;
        if (!bruten) { path(0, 1); ctx.stroke(); return; }
        const d = ease((p - 0.15) / 0.4) * 16;
        path(0, 0.46); ctx.stroke();
        ctx.save(); ctx.translate(sgn * d * 0.8, d); ctx.rotate(sgn * 0.22 * ease((p - 0.15) / 0.4)); path(0.5, 1); ctx.stroke(); ctx.restore();
        ctx.strokeStyle = 'rgba(255,60,60,0.9)'; ctx.lineWidth = 1.6; ctx.beginPath(); const bx = sgn * (10 + len * 0.48), by = y0 + Math.sin(0.48 * Math.PI * 0.62) * 34 + 0.48 * 28; ctx.moveTo(bx - 7, by - 7); ctx.lineTo(bx + 7, by + 7); ctx.stroke();
    }
    function klocka(ctx, x, y, sv, vol) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(sv);
        ctx.fillStyle = 'rgba(255,215,90,' + vol + ')'; ctx.strokeStyle = 'rgba(255,255,200,' + vol + ')'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-12, 8); ctx.quadraticCurveTo(-12, -14, 0, -14); ctx.quadraticCurveTo(12, -14, 12, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 11, 3.2, 0, TAU); ctx.fill(); ctx.restore();
    }

    const KIND = {
        skull(ctx, p, T) {
            const d = ease((p - 0.15) / 0.35) * 10;
            ctx.save(); ctx.translate(0, -5);
            skuggad(ctx, 0, -20, 86, 92, 0.18);
            benfyll(ctx, 0.88); ctx.beginPath(); ctx.ellipse(0, -28, 60, 66, 0, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(60,95,115,0.45)'; ctx.beginPath(); ctx.ellipse(0, -30, 50, 56, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#04080c'; ctx.beginPath(); ctx.ellipse(-22, -14, 15, 17, 0, 0, TAU); ctx.ellipse(22, -14, 15, 17, 0, 0, TAU); ctx.fill();
            ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(-7, 24); ctx.lineTo(7, 24); ctx.closePath(); ctx.fill();
            benfyll(ctx, 0.9); ctx.beginPath(); ctx.moveTo(-36, 34); ctx.quadraticCurveTo(0, 96, 36, 34); ctx.lineTo(28, 30); ctx.quadraticCurveTo(0, 70, -28, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(235,245,250,0.95)'; for (let i = -3; i <= 3; i++) ctx.fillRect(i * 8 - 3, 36, 6, 11);
            // frakturen: sprickan går från tinningen, fragmenten trycks inåt
            sprick(ctx, [[-52, -52], [-40 + d * 0.5, -44], [-44, -26], [-30 + d, -14], [-34, 4]], 3.5 + d * 0.3);
            sprick(ctx, [[-40, -44], [-22, -66]], 2.2); sprick(ctx, [[-44, -26], [-60, -20]], 2);
            ctx.fillStyle = 'rgba(235,245,250,0.95)'; [[-46, -36, 8], [-34, -24, 6], [-38, -10, 5]].forEach((s, i) => { ctx.save(); ctx.translate(s[0] + d * 0.9, s[1] + d * 0.4 * i); ctx.rotate(i + d * 0.1); ctx.beginPath(); ctx.moveTo(0, -s[2]); ctx.lineTo(s[2], s[2]); ctx.lineTo(-s[2], s[2] * 0.6); ctx.closePath(); ctx.fill(); ctx.restore(); });
            ctx.restore();
        },
        jaw(ctx, p, T) {
            const d = ease((p - 0.12) / 0.4);
            ctx.save(); ctx.translate(0, -4);
            benfyll(ctx, 0.85); ctx.beginPath(); ctx.ellipse(0, -62, 64, 40, 0, Math.PI, 0); ctx.fill();
            ctx.fillStyle = 'rgba(235,245,250,0.95)'; for (let i = -4; i <= 4; i++) ctx.fillRect(i * 9 - 3, -26, 7, 13);
            // underkäken: höger halva hel, vänster halva bruten och vriden ur led
            ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(215,238,246,0.95)'; ctx.lineWidth = 14;
            ctx.beginPath(); ctx.moveTo(60, -30); ctx.quadraticCurveTo(52, 56, 0, 70); ctx.stroke();
            ctx.save(); ctx.translate(-d * 22, d * 26); ctx.rotate(-0.45 * d); ctx.beginPath(); ctx.moveTo(-6, 68); ctx.quadraticCurveTo(-48, 58, -58, -30); ctx.stroke(); ctx.restore();
            sprick(ctx, [[-6, 62], [4, 70], [-8, 76]], 3);
            ctx.fillStyle = 'rgba(235,245,250,0.95)';
            [[-44, 34, -1], [-30, 48, 0.4], [-52, 10, -1.2], [-18, 60, 1]].forEach((t, i) => { const fl = ease((p - 0.2 - i * 0.05) / 0.5); ctx.save(); ctx.translate(t[0] - fl * 70 * (i % 2 ? 1 : 0.7), t[1] + fl * (30 + i * 14)); ctx.rotate(fl * 6 * t[2]); ctx.fillRect(-3, -6, 7, 13); ctx.restore(); });
            ctx.restore();
        },
        ribs(ctx, p, T) {
            skuggad(ctx, -58, -10, 62, 80, 0.2); skuggad(ctx, 58, -10, 62, 80, 0.2);
            for (let i = 0; i < 6; i++) kota(ctx, 0, -78 + i * 22, 22, 17);
            for (let i = 0; i < 6; i++) { revben(ctx, -1, i, i === 2 || i === 3, p); revben(ctx, 1, i, i === 3, p); }
            // brustbenet
            benfyll(ctx, 0.5); ctx.fillStyle = 'rgba(205,230,240,0.55)'; ctx.fillRect(-5, -60, 10, 60);
        },
        spine(ctx, p, T) {
            const d = ease((p - 0.1) / 0.35);
            ctx.fillStyle = 'rgba(4,8,12,0.9)'; ctx.fillRect(14, -110, 8, 220);
            for (let i = 0; i < 8; i++) {
                const y = -100 + i * 26;
                if (i === 3) kota(ctx, 6 + d * 9, y + d * 3, 40 - d * 4, 22 - d * 8, 0.18 * d);
                else kota(ctx, 0, y, 40, 22, 0);
                if (i < 7) { ctx.fillStyle = 'rgba(60,110,130,0.5)'; ctx.fillRect(-18, y + 12, 36, 4); }
            }
            ctx.strokeStyle = 'rgba(255,60,60,0.95)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(20, -50); ctx.lineTo(20 - 8 * d, -20 + 10); ctx.stroke();
        },
        gut(ctx, p, T) {
            const d = ease((p - 0.1) / 0.3);
            for (let i = 0; i < 5; i++) kota(ctx, 0, -85 + i * 26, 30, 20);
            ctx.strokeStyle = 'rgba(120,170,190,0.55)'; ctx.lineWidth = 9; ctx.lineCap = 'round';
            for (let r = 0; r < 4; r++) { ctx.beginPath(); for (let x = -70; x <= 70; x += 8) { const y = -48 + r * 26 + Math.sin(x * 0.09 + r * 2 + T * 3) * (9 - d * 4); x === -70 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
            ctx.fillStyle = 'rgba(210,235,245,0.9)'; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.5;
            ctx.save(); ctx.translate(-120 + d * 62, 10); ctx.beginPath(); ctx.moveTo(0, -34); ctx.quadraticCurveTo(46, -42, 54, -8); ctx.quadraticCurveTo(60, 30, 20, 40); ctx.lineTo(-10, 32); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
            ctx.fillStyle = 'rgba(255,255,255,' + (0.6 * (1 - d)) + ')'; ctx.beginPath(); ctx.arc(-60 + d * 60, 8, 18 + d * 20, 0, TAU); ctx.fill();
        },
        pelvis(ctx, p, T) {
            const imp = ease((p - 0.38) / 0.1), sv = Math.sin(T * 26) * 0.5 * imp * (1 - clamp((p - 0.5) / 0.5, 0, 1) * 0.6);
            // bäckenet
            benfyll(ctx, 0.82);
            [-1, 1].forEach(s => { ctx.beginPath(); ctx.moveTo(s * 12, -66); ctx.quadraticCurveTo(s * 110, -112, s * 118, -26); ctx.quadraticCurveTo(s * 104, 14, s * 60, 18); ctx.quadraticCurveTo(s * 46, -12, s * 12, -22); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(40,75,95,0.5)'; ctx.beginPath(); ctx.ellipse(s * 72, -52, 26, 20, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(205,230,240,0.82)'; });
            ctx.beginPath(); ctx.moveTo(-18, -72); ctx.lineTo(18, -72); ctx.lineTo(10, -4); ctx.lineTo(-10, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
            [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(s * 52, 24, 17, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(s * 40, 38); ctx.lineTo(s * 36, 100); ctx.lineTo(s * 60, 100); ctx.lineTo(s * 62, 38); ctx.fill(); ctx.stroke(); });
            ctx.beginPath(); ctx.ellipse(0, 14, 18, 8, 0, 0, TAU); ctx.fill(); ctx.stroke();
            // klockspelet: två mjukdelsskuggor som börjar ringa
            skuggad(ctx, -14, 52, 11, 13, 0.35); skuggad(ctx, 14, 52, 11, 13, 0.35);
            klocka(ctx, -18, 56, sv, 0.15 + 0.85 * imp); klocka(ctx, 18, 56, -sv, 0.15 + 0.85 * imp);
            // knäet kommer in från vänster nedanför
            const k = ease(p / 0.4);
            ctx.save(); ctx.translate(-150 + k * 128, 118 - k * 40); ctx.rotate(-0.35 + k * 0.2);
            benfyll(ctx, 0.95); ctx.fillRect(-54, -10, 44, 22); ctx.beginPath(); ctx.ellipse(0, 0, 22, 17, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
            if (imp > 0) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * (1 - imp * 0.6)) + ')'; ctx.lineWidth = 3; for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.arc(0, 52, 18 + r * 16 + imp * 22, 0, TAU); ctx.stroke(); } }
            ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,230,120,' + imp + ')'; ctx.fillText('DING · DONG', 0, 112 + 0 * sv);
        },
        nose(ctx, p, T) {
            const d = ease((p - 0.2) / 0.3);
            skuggad(ctx, 0, 0, 80, 100, 0.15);
            benfyll(ctx, 0.88); ctx.beginPath(); ctx.ellipse(0, -30, 68, 74, 0, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#04080c'; ctx.beginPath(); ctx.ellipse(-26, -22, 18, 20, 0, 0, TAU); ctx.ellipse(26, -22, 18, 20, 0, 0, TAU); ctx.fill();
            // näsbenet: hela, sedan avbrutet och krokigt
            ctx.save(); ctx.translate(d * 9, d * 3); ctx.rotate(d * 0.3); benfyll(ctx, 0.95); ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(-9, 30); ctx.lineTo(9, 30); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
            sprick(ctx, [[-10, 6], [4, 12], [-6, 20]], 3);
            ctx.fillStyle = 'rgba(235,245,250,0.95)'; for (let i = -3; i <= 3; i++) ctx.fillRect(i * 9 - 3, 48, 7, 12);
            ctx.fillStyle = 'rgba(255,60,60,0.8)'; for (let i = 0; i < 3; i++) { const dy = ((T * 40 + i * 18) % 50); ctx.beginPath(); ctx.arc(-4 + i * 4, 34 + dy, 2.4, 0, TAU); ctx.fill(); }
        },
        knee(ctx, p, T) {
            const d = ease((p - 0.2) / 0.3);
            benfyll(ctx, 0.88);
            ctx.save(); ctx.rotate(-0.3); ctx.fillRect(-18, -110, 44, 100); ctx.strokeRect(-18, -110, 44, 100); ctx.beginPath(); ctx.ellipse(4, -6, 32, 24, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillRect(-12, 12, 40, 96); ctx.strokeRect(-12, 12, 40, 96); ctx.restore();
            ctx.fillStyle = 'rgba(205,230,240,0.95)'; ctx.beginPath(); ctx.ellipse(26, -4, 15, 20, -0.3, 0, TAU); ctx.fill(); ctx.stroke();
            const g = ctx.createRadialGradient(26, -4, 2, 26, -4, 44); g.addColorStop(0, 'rgba(255,170,60,' + (0.8 * d) + ')'); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(26, -4, 44, 0, TAU); ctx.fill();
            sprick(ctx, [[20, -16], [28, -4], [22, 8]], 1.6);
        }
    };

    function ritaFilm(self, ctx, part) {
        const cw = self.canvas.width, ch = self.canvas.height;
        const egen = part === 'nose' || part === 'knee';
        const W = 300, H = 250, cx = egen ? 190 : cw - 190, cy = Math.min(ch - H / 2 - 10, 190);
        if (self.xrayTimer > (self._xrPrev || 0) + 0.01) self._xrStart = self.xrayTimer;
        self._xrPrev = self.xrayTimer;
        const T0 = self._xrStart || self.xrayTimer || 1, p = clamp(1 - self.xrayTimer / T0, 0, 1), T = performance.now() / 1000;
        const fadeIn = clamp(p / 0.08, 0, 1), fadeOut = clamp(self.xrayTimer / (T0 * 0.15), 0, 1), A = Math.min(fadeIn, fadeOut);
        ctx.save(); ctx.globalAlpha = A; ctx.translate(cx, cy);
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-W / 2, -H / 2, W, H, 14); else ctx.rect(-W / 2, -H / 2, W, H); ctx.clip();
        const bg = ctx.createLinearGradient(0, -H / 2, 0, H / 2); bg.addColorStop(0, '#0c202c'); bg.addColorStop(1, '#050d14'); ctx.fillStyle = bg; ctx.fillRect(-W / 2, -H / 2, W, H);
        // filmkorn och svepande skanningslinje
        ctx.fillStyle = 'rgba(160,210,230,0.05)'; for (let i = 0; i < 90; i++) ctx.fillRect(-W / 2 + Math.random() * W, -H / 2 + Math.random() * H, 2, 1);
        const sy = -H / 2 + ((T * 90) % (H + 30)); const sg = ctx.createLinearGradient(0, sy - 16, 0, sy + 16); sg.addColorStop(0, 'rgba(130,220,255,0)'); sg.addColorStop(0.5, 'rgba(130,220,255,0.12)'); sg.addColorStop(1, 'rgba(130,220,255,0)'); ctx.fillStyle = sg; ctx.fillRect(-W / 2, sy - 16, W, 32);
        ctx.save(); ctx.translate(0, 6); ctx.shadowColor = 'rgba(160,230,255,0.7)'; ctx.shadowBlur = 8;
        const fn = KIND[part] || KIND.skull; fn(ctx, p, T);
        ctx.restore();
        // chock: vitt flimmer vid själva träffögonblicket
        if (p > 0.12 && p < 0.26) { ctx.fillStyle = 'rgba(255,255,255,' + (0.55 * (1 - (p - 0.12) / 0.14)) + ')'; ctx.fillRect(-W / 2, -H / 2, W, H); }
        // texter
        const F = FINDINGS[part] || FINDINGS.skull;
        ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(-W / 2, H / 2 - 44, W, 44);
        ctx.textAlign = 'left'; ctx.font = 'bold 12px "Courier New", monospace'; ctx.fillStyle = 'rgba(255,90,90,' + (0.6 + 0.4 * Math.sin(T * 9)) + ')'; ctx.fillText('▶ ' + F[0], -W / 2 + 10, H / 2 - 26);
        ctx.font = '11px "Courier New", monospace'; ctx.fillStyle = 'rgba(170,230,250,0.95)'; ctx.fillText(F[1], -W / 2 + 10, H / 2 - 9);
        ctx.font = '10px "Courier New", monospace'; ctx.fillStyle = 'rgba(170,230,250,0.7)'; ctx.fillText('RÖNTGEN  70 kV  5 mAs', -W / 2 + 10, -H / 2 + 16); ctx.textAlign = 'right'; ctx.fillText(egen ? 'PAT: HJÄLTE' : 'PAT: SOLDAT', W / 2 - 10, -H / 2 + 16);
        ctx.restore();
        ctx.save(); ctx.globalAlpha = A; ctx.translate(cx, cy); ctx.strokeStyle = 'rgba(150,220,245,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-W / 2, -H / 2, W, H, 14); else ctx.rect(-W / 2, -H / 2, W, H); ctx.stroke(); ctx.restore();
    }
    const origXray = EM.drawXRayOverlay;
    EM.drawXRayOverlay = function (ctx, x, y, part) {
        if (part === 'arm' || !this.canvas) return origXray.apply(this, arguments);
        try { ritaFilm(this, ctx, part === 'ribs' || part === 'spine' || part === 'gut' || KIND[part] ? part : 'skull'); } catch (e) { return origXray.apply(this, arguments); }
    };

    // Visa en röntgenbild högst en gång per omgång
    function xrayEnGang(self, kind, tid, logg) {
        if (!arkad() || self.phase !== 'fighting' || SEEN()[kind]) return false;
        SEEN()[kind] = true;
        self.xrayTimer = tid || 2.5; self.xrayTargetPart = kind; self._xrStart = self.xrayTimer; self._xrPrev = 0;
        self.slowMoTimer = Math.max(self.slowMoTimer || 0, 0.7); self.slowMoFactor = 0.22;
        if (self.playTendonSnap) self.playTendonSnap();
        if (logg && self.addLog) self.addLog(logg, '#80deea');
        return true;
    }
    const origStart = EM.startAmbush;
    EM.startAmbush = function () { EM._xrSeen = {}; EM._bjj = null; return origStart.apply(this, arguments); };

    // ───────────── 2. JIU-JITSU ─────────────
    function limb(ctx, a, b, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    function ritaJJ(self, ctx, B) {
        const cw = self.canvas.width, t = B.t, W = 320, H = 200, cx = cw - 190, cy = 185;
        const heroCol = '#c9a24a', enCol = B.arg ? '#5f86ad' : '#2f7a3a', skin = '#c99c76';
        const beat = t < 0.7 ? 0 : t < 1.4 ? 1 : 2, bt = beat === 0 ? t / 0.7 : beat === 1 ? (t - 0.7) / 0.7 : (t - 1.4) / 0.9;
        ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = clamp(t / 0.1, 0, 1) * clamp((B.dur - t) / 0.2, 0, 1);
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-W / 2, -H / 2, W, H, 12); else ctx.rect(-W / 2, -H / 2, W, H); ctx.clip();
        const bg = ctx.createLinearGradient(0, -H / 2, 0, H / 2); bg.addColorStop(0, '#2b1c10'); bg.addColorStop(1, '#120a05'); ctx.fillStyle = bg; ctx.fillRect(-W / 2, -H / 2, W, H);
        ctx.fillStyle = '#3a2a18'; ctx.fillRect(-W / 2, 56, W, 50);                                     // marken
        // raster av serietidningsprickar
        ctx.fillStyle = 'rgba(255,200,120,0.06)'; for (let y = -H / 2; y < H / 2; y += 8) for (let x = -W / 2 + ((y / 8) % 2) * 4; x < W / 2; x += 8) ctx.fillRect(x, y, 2, 2);
        const huvud = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
        let hx, hy, ex, ey;
        if (beat === 0) {                               // soldaten fångar hennes knä mitt i sparken
            hx = -70; ey = 6; ex = 20 + (1 - bt) * 10;
            limb(ctx, [hx, 10], [hx, 56], 16, '#4a3a28'); limb(ctx, [hx, 10], [hx - 6, -40], 22, heroCol); huvud(hx - 8, -56, 14, skin);
            limb(ctx, [hx, 10], [hx + 54, -10 + bt * 4], 14, heroCol); limb(ctx, [hx + 54, -10], [hx + 62, 14], 12, '#4a3a28');     // knät uppe
            limb(ctx, [ex + 52, 10], [ex + 52, 56], 16, '#2a2a2a'); limb(ctx, [ex + 52, 10], [ex + 50, -40], 24, enCol); huvud(ex + 50, -58, 15, skin);
            limb(ctx, [ex + 50, -26], [hx + 60, 0], 12, skin);                                                                       // armen tar benet
            ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center'; ctx.fillText('FÅNGAR BENET', 0, -H / 2 + 24);
        } else if (beat === 1) {                        // fällningen
            const fall = ease(bt);
            hx = -60 + fall * 20; hy = 10 + fall * 40; ex = 30;
            ctx.save(); ctx.translate(hx, hy); ctx.rotate(-fall * 1.45); limb(ctx, [0, 0], [0, 46], 16, '#4a3a28'); limb(ctx, [0, 0], [-4, -44], 22, heroCol); huvud(-6, -60, 14, skin); limb(ctx, [0, -20], [-30, -36], 10, skin); ctx.restore();
            limb(ctx, [ex + 40, 10], [ex + 40, 56], 16, '#2a2a2a'); limb(ctx, [ex + 40, 10], [ex + 28, -38 + fall * 8], 24, enCol); huvud(ex + 26, -56 + fall * 8, 15, skin);
            limb(ctx, [ex + 28, -20], [hx + 20, hy - 10], 12, skin);
            ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 14, 10 + i * 8); ctx.lineTo(-6 + i * 14, 14 + i * 8); ctx.stroke(); }
            ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center'; ctx.fillText(B.arg ? '¡LLAVE GAUCHA!' : 'JIU-JITSU!', 0, -H / 2 + 24);
        } else {                                        // armbågen i ansiktet
            const sl = ease(bt * 1.4);
            limb(ctx, [-90, 40], [-20, 46], 18, heroCol); huvud(-104, 40, 14, skin);                                               // hon ligger på rygg
            limb(ctx, [-20, 46], [30, 60], 14, '#4a3a28');
            limb(ctx, [50, 20], [20, 52], 16, '#2a2a2a'); limb(ctx, [50, 20], [-4, -14 + sl * 10], 24, enCol); huvud(-10, -34 + sl * 10, 15, skin);
            const ax = -30 - (1 - sl) * 18, ay = -16 + sl * 28 - 14; limb(ctx, [-4, -4 + sl * 8], [ax - 28 * sl, ay + 12 * sl], 12, skin);
            if (sl > 0.8) { ctx.fillStyle = '#fff176'; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? 12 : 26; ctx.lineTo(-96 + Math.cos(a) * r, 22 + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.fillStyle = '#c62828'; ctx.font = 'bold 22px Georgia'; ctx.textAlign = 'center'; ctx.fillText('PANG!', -96, 28); }
            ctx.fillStyle = '#ffd54f'; ctx.font = 'bold 18px Georgia'; ctx.textAlign = 'center'; ctx.fillText('ARMBÅGE!', 20, -H / 2 + 24);
        }
        ctx.restore();
        ctx.save(); ctx.globalAlpha = clamp(t / 0.1, 0, 1) * clamp((B.dur - t) / 0.2, 0, 1); ctx.translate(cx, cy); ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 3; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-W / 2, -H / 2, W, H, 12); else ctx.rect(-W / 2, -H / 2, W, H); ctx.stroke(); ctx.restore();
    }
    const origOverlay = EM.drawCombatOverlay;
    EM.drawCombatOverlay = function (now) {
        const r = origOverlay.apply(this, arguments);
        const B = EM._bjj;
        if (B && this.ctx && this.canvas) { try { ritaJJ(this, this.ctx, B); } catch (e) { /* rita aldrig sönder spelet */ } }
        return r;
    };
    const origUpd = EM.update;
    function tickJJ(self, dt) {
        const B = EM._bjj; if (!B) return;
        B.t += dt;
        if (!B.s1 && B.t > 0.7) { B.s1 = true; self.hero._react = { kind: 'spin', at: performance.now() }; self.playWhoosh && self.playWhoosh(); self.addLog && self.addLog('🥋 [FÄLLNING]: Han vrider benet, svepar bort det andra och hjältinnan slår i marken.', '#ffcc80'); }
        if (!B.s2 && B.t > 1.55) {
            B.s2 = true; const h = self.hero; h._react = { kind: 'head', at: performance.now() };
            h.hp = Math.max(1, h.hp - 22); h.hitFlash = 0.2; self.camShake = Math.max(self.camShake || 0, 16); self.hitStop = 0.1; self.playBoneCrunch && self.playBoneCrunch(true);
            self.addFloat(h.x, h.y - 270, '-22', '#ff5252', 26); self.addFloat(h.x + 10, h.y - 330, 'AJ! MITT ANSIKTE!', '#ffab91', 18);
            self.spawnGore && self.spawnGore(h.x + 10, h.y - 220, 16, false, -1); self.updateTopBars && self.updateTopBars();
            xrayEnGang(self, 'nose', 2.4, '🩻 [RÖNTGEN]: Hjältens näsben. Armbågen vann.');
        }
        if (B.t >= B.dur) { EM._bjj = null; self.hero.stun = Math.max(self.hero.stun || 0, 0.4); }
    }
    const origHit = EM._resolveHeroHit;
    EM._resolveHeroHit = function (atk) {
        if (!arkad() || !atk || !atk.move) return origHit.apply(this, arguments);
        const hero = this.hero, e = this.enemy, move = atk.move;
        const nära = e && (e.x - hero.x) <= move.range;
        // andra knät i skrevet: motattacken
        if (move.v === 'knee_groin' && nära && e.type !== 'skeleton' && e.hp > 0 && (e._groinTräff || 0) >= 1 && !EM._bjj && ['assassin'].indexOf(e.type) >= 0) {
            atk.landed = true; this.comboHits = 0; hero.atk = null; hero.buffer = null;
            e.stun = 0; if (e.ai) { e.ai.state = 'idle'; e.ai.cd = 1.6; }
            EM._bjj = { t: 0, dur: 2.5, arg: e.nation === 'arg' };
            this.addFloat(e.x, e.y - 330, e.nation === 'arg' ? '¡OTRA VEZ NO!' : 'OJ! HAN KAN JIU-JITSU!', '#ffd54f', 22);
            this.addLog && this.addLog('🥋 [MOTATTACK]: Han hade väntat på exakt det där. Hon sparkade samma ställe två gånger.', '#ffd54f');
            (window.ArkadRoster && ArkadRoster.aktiv && ArkadRoster.REPLIKER.soldat_bjj) ? ArkadRoster.sag('soldat_bjj') : (this.speakLine && this.speakLine('¿Otra vez ahí? ¡Tomá esto!', 'es-ES', 0.7, 1.05));
            return;
        }
        const hpFore = e ? e.hp : 0;
        const r = origHit.apply(this, arguments);
        if (!e || this.phase !== 'fighting' || !atk.landed) return r;
        if (move.v === 'knee_groin' && e.type !== 'skeleton') {
            e._groinTräff = (e._groinTräff || 0) + 1;
            if (FEMALE[hero.key]) xrayEnGang(this, 'pelvis', 2.8, '🩻 [RÖNTGEN]: Knäskålen träffar. Klockspelet ringer i hela skelettet.');
        } else if (move.v === 'knee_groin' && e.type === 'skeleton') {
            xrayEnGang(this, 'knee', 2.2, '🩻 [RÖNTGEN]: Hjältinnans knäskål mot en rustning. Det blev ett blåmärke.');
        } else if (move.v === 'uppercut' || move.v === 'headbutt') xrayEnGang(this, 'jaw', 2.4, '🩻 [RÖNTGEN]: Underkäken ger vika.');
        else if (move.v === 'haymaker' || move.v === 'knee' || move.v === 'elbowLow') xrayEnGang(this, 'ribs', 2.4, '🩻 [RÖNTGEN]: Revbenen ger vika.');
        else if (move.v === 'roundhouse' || move.v === 'roundhouse_full') xrayEnGang(this, 'skull', 2.4, '🩻 [RÖNTGEN]: Kraniet tar emot hela rundsparken.');
        else if (move.v === 'frontkick' && e.hp > 0) xrayEnGang(this, 'gut', 2.2, '🩻 [RÖNTGEN]: Tarmarna trycks ihop av sparken.');
        else if (atk.type === 'grapple' && e.type !== 'skeleton') xrayEnGang(this, 'spine', 2.4, '🩻 [RÖNTGEN]: Kota nummer tre ger efter.');
        return r;
    };
})();
