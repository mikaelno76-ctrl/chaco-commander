// === NYA AVRÄTTNINGAR OCH RODA (elite_melee_arkad_final.js) ===
// Laddas sist. Gäller bara arkadläget och vanliga fiender (soldater och conquistadorer). Varje hjälte får sin egen slutscen:
//   Rojas   – ger klartecken till kamraterna i specialstyrkan, som kör in en gammal fältkanon och avfyrar den på nära håll.
//   Takeda  – iaido: han drar och stoppar tillbaka svärdet så fort att fienden hinner stå kvar ett ögonblick.
//   Arandú  – andejaguaren Yaguareté reser sig ur marken och river.
//   Bloom   – en spark som skickar fienden rakt genom en tegelvägg.
//   Gómez   – en spruta så stor att fienden aldrig mer behöver något läkarbesök.
//   Villalba – behåller den vanliga halshuggningen (hennes vrål räcker).
// Dessutom: en publik som klappar händer runt capoeiristen.

window.EliteMelee = window.EliteMelee || {};

(function () {
    'use strict';
    const EM = window.EliteMelee;
    if (!EM.startHeroFinisher || !EM._updateFinisher) return;
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
    const arkad = () => document.body.classList.contains('arkad');
    const rnd = (i) => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

    // ───────────── ljud ─────────────
    let AC = null;
    function ac() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { return null; } return AC; }
    function boom() {
        const c = ac(); if (!c) return; const t = c.currentTime;
        const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(28, t + 0.9); g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1.2); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 1.25);
        const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 1.2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2.2); n.buffer = b; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const g2 = c.createGain(); g2.gain.value = 0.9; n.connect(f); f.connect(g2); g2.connect(c.destination); n.start(t);
    }
    function klick() { const c = ac(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(700, t + 0.04); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.1); }
    function svisch() { const c = ac(); if (!c) return; const t = c.currentTime, n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * 0.25, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length); n.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(1200, t); f.frequency.exponentialRampToValueAtTime(5200, t + 0.2); const g = c.createGain(); g.gain.value = 0.5; n.connect(f); f.connect(g); g.connect(c.destination); n.start(t); }
    function pop() { const c = ac(); if (!c) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.15); g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.3); }

    function sag(self, id, text, lang, pitch, rate) {
        const R = window.ArkadRoster;
        if (R && R.aktiv && R.sag && R.REPLIKER[id]) R.sag(id);
        else if (self.speakLine) self.speakLine(text, lang || 'es-ES', pitch || 1, rate || 1);
    }

    // ───────────── målade figurer ─────────────
    function figur(ctx, x, y, s, o) {
        o = o || {};
        const uni = o.uni || '#4d6f94', skin = o.skin || '#c99c76';
        ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); ctx.rotate(o.rot || 0);
        ctx.fillStyle = '#2a2420'; ctx.fillRect(-23, -88, 19, 88); ctx.fillRect(4, -88, 19, 88);
        ctx.fillStyle = '#120d0a'; ctx.fillRect(-27, -12, 26, 12); ctx.fillRect(1, -12, 26, 12);
        ctx.fillStyle = uni; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-35, -176, 70, 94, 10); else ctx.rect(-35, -176, 70, 94); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-35, -100, 70, 8);
        ctx.fillStyle = uni;
        if (o.armUp) { ctx.fillRect(-50, -230, 16, 70); ctx.fillRect(34, -230, 16, 70); ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(-42, -236, 11, 0, TAU); ctx.arc(42, -236, 11, 0, TAU); ctx.fill(); }
        else { ctx.fillRect(-50, -170, 16, 78); ctx.fillRect(34, -170, 16, 78); ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(-42, -88, 11, 0, TAU); ctx.arc(42, -88, 11, 0, TAU); ctx.fill(); }
        ctx.fillStyle = o.skull ? '#d8cdaa' : skin; ctx.beginPath(); ctx.arc(0, -200, 26, 0, TAU); ctx.fill();
        if (o.skull) { ctx.fillStyle = '#0a0705'; ctx.beginPath(); ctx.ellipse(-10, -202, 7, 9, 0, 0, TAU); ctx.ellipse(10, -202, 7, 9, 0, 0, TAU); ctx.fill(); ctx.fillRect(-12, -186, 24, 6); ctx.fillStyle = '#6d4a2c'; ctx.beginPath(); ctx.ellipse(0, -214, 32, 18, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(-38, -216, 76, 5); }
        else {
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(-9, -203, 6, o.scared ? 8 : 5, 0, 0, TAU); ctx.ellipse(9, -203, 6, o.scared ? 8 : 5, 0, 0, TAU); ctx.fill();
            ctx.fillStyle = '#1b1210'; ctx.beginPath(); ctx.arc(-8 + (o.look || 0), -203, 2.5, 0, TAU); ctx.arc(10 + (o.look || 0), -203, 2.5, 0, TAU); ctx.fill();
            ctx.fillStyle = '#4a2a20'; ctx.beginPath(); ctx.ellipse(0, -188, 7, o.scared ? 7 : 2.5, 0, 0, TAU); ctx.fill();
            if (o.hat !== false) { ctx.fillStyle = o.hatCol || uni; ctx.beginPath(); ctx.ellipse(0, -218, 26, 12, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#1b1310'; ctx.fillRect(-28, -219, 56, 6); }
        }
        ctx.restore();
    }
    function kanon(ctx, x, y, rec) {
        ctx.save(); ctx.translate(x - rec, y);
        ctx.fillStyle = '#5a3a1c'; ctx.beginPath(); ctx.moveTo(-60, -20); ctx.lineTo(80, -52); ctx.lineTo(80, -30); ctx.lineTo(-60, 10); ctx.closePath(); ctx.fill();            // lavett
        const br = ctx.createLinearGradient(0, -70, 0, -30); br.addColorStop(0, '#d6a24a'); br.addColorStop(0.5, '#9a6a24'); br.addColorStop(1, '#5a3c14');
        ctx.fillStyle = br; ctx.beginPath(); ctx.moveTo(-40, -58); ctx.lineTo(150, -66); ctx.lineTo(150, -36); ctx.lineTo(-40, -30); ctx.closePath(); ctx.fill();       // pipa
        ctx.fillStyle = '#c28a38'; ctx.fillRect(140, -70, 14, 38); ctx.fillRect(40, -66, 8, 36);
        ctx.fillStyle = '#0a0705'; ctx.beginPath(); ctx.ellipse(154, -51, 5, 14, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#3a2410'; ctx.fillStyle = '#6b4423'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(10, 12, 44, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(10, 12); ctx.lineTo(10 + Math.cos(a) * 44, 12 + Math.sin(a) * 44); ctx.stroke(); }
        ctx.fillStyle = '#2a1a0c'; ctx.beginPath(); ctx.arc(10, 12, 10, 0, TAU); ctx.fill();
        ctx.restore();
    }
    function bakgrund(ctx, w, h, c1, c2, mark) {
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = mark || '#2a1c10'; ctx.fillRect(0, h * 0.78, w, h * 0.22);
    }
    function moln(ctx, x, y, r, t, a, col) { for (let i = 0; i < 14; i++) { const ang = rnd(i) * TAU, d = r * (0.2 + rnd(i + 20) * 0.9) * ease(t); ctx.fillStyle = 'rgba(' + (col || '140,130,120') + ',' + (a * (0.5 + rnd(i + 5) * 0.5)) + ')'; ctx.beginPath(); ctx.arc(x + Math.cos(ang) * d, y + Math.sin(ang) * d * 0.7, r * (0.25 + rnd(i + 40) * 0.35) * (0.5 + t * 0.6), 0, TAU); ctx.fill(); } }
    function stank(ctx, x, y, t, n, spd, col) { for (let i = 0; i < n; i++) { const a = -0.9 + rnd(i) * 1.8, v = spd * (0.4 + rnd(i + 7) * 0.9), d = v * t, g = 200 * t * t; ctx.fillStyle = col || '#a31515'; ctx.beginPath(); ctx.arc(x + Math.sin(a) * d, y - Math.cos(a) * d * 0.8 + g * 0.5, 2 + rnd(i + 3) * 4, 0, TAU); ctx.fill(); } }
    function text(ctx, str, x, y, sz, col, a) { ctx.save(); ctx.globalAlpha = a == null ? 1 : a; ctx.textAlign = 'center'; ctx.font = 'bold ' + sz + 'px Georgia'; ctx.lineWidth = 5; ctx.strokeStyle = '#000'; ctx.strokeText(str, x, y); ctx.fillStyle = col || '#ffe082'; ctx.fillText(str, x, y); ctx.restore(); }
    function skin(e) { return e.type === 'skeleton' ? { skull: true, uni: '#4a3a2a', scared: true } : { uni: e.nation === 'arg' ? '#4d6f94' : '#2f5a30', scared: true }; }

    // ───────────── scenerna ─────────────
    const SCEN = {
        rojas: { dur: 5.6, rita(ctx, w, h, t, e) {
            bakgrund(ctx, w, h, '#2a2230', '#4a3322');
            ctx.fillStyle = 'rgba(255,200,140,0.07)'; ctx.fillRect(0, 0, w, h * 0.5);
            const boomT = 2.4, rec = t > boomT ? 26 * Math.min(1, (t - boomT) * 6) * (1 - ease((t - boomT - 0.2) / 1.2)) : 0;
            const tremble = t < boomT ? Math.sin(t * 50) * 2 : 0;
            kanon(ctx, 270, h * 0.78, rec);
            const rod = '#2c3a5a';
            figur(ctx, 130, h * 0.8, 0.8, { uni: rod, hatCol: '#a33', scared: false, armUp: t < 0.8 });
            figur(ctx, 205, h * 0.8 + 10, 0.75, { uni: rod, hatCol: '#a33', scared: false, rot: t > boomT ? -0.1 : 0 });
            figur(ctx, 330, h * 0.82, 0.78, { uni: rod, hatCol: '#a33', scared: false, flip: true });
            // tändsnöret
            const fuse = clamp((t - 1.2) / 1.2, 0, 1);
            if (t > 1.2 && t < boomT) { ctx.fillStyle = 'rgba(255,200,80,' + (0.7 + 0.3 * Math.sin(t * 60)) + ')'; ctx.beginPath(); ctx.arc(236 - fuse * 4, h * 0.78 - 72, 5 + 3 * Math.sin(t * 40), 0, TAU); ctx.fill(); for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,220,120,0.8)'; ctx.fillRect(236 + (rnd(i + t * 9) - 0.5) * 26, h * 0.78 - 72 + (rnd(i + 3 + t * 9) - 0.7) * 22, 2, 2); } }
            // soldaten
            if (t < boomT) figur(ctx, 690 + tremble, h * 0.8, 0.95, Object.assign(skin(e), { armUp: t > 1.4, look: -3 }));
            else { const k = t - boomT; ctx.save(); ctx.globalAlpha = clamp(1 - k * 7, 0, 1); figur(ctx, 690 + k * 80, h * 0.8, 0.95, Object.assign(skin(e), { rot: k * 2.4 })); ctx.restore(); stank(ctx, 700, h * 0.8 - 120, k, 60, 520, '#b01515'); }
            // pipans eld och krutrök
            if (t > boomT) { const k = t - boomT; if (k < 0.5) { ctx.fillStyle = 'rgba(255,' + (150 + 100 * (1 - k * 2) | 0) + ',50,' + (1 - k * 2) + ')'; ctx.beginPath(); ctx.moveTo(270 + 150 - rec, h * 0.78 - 51); ctx.lineTo(270 + 150 + 220 * Math.min(1, k * 4) - rec, h * 0.78 - 88); ctx.lineTo(270 + 150 + 260 * Math.min(1, k * 4) - rec, h * 0.78 - 51); ctx.lineTo(270 + 150 + 220 * Math.min(1, k * 4) - rec, h * 0.78 - 14); ctx.closePath(); ctx.fill(); }
                moln(ctx, 330, h * 0.78 - 50, 190, clamp(k / 1.8, 0, 1), 0.7 * (1 - clamp((k - 1.5) / 2.2, 0, 1)), '170,160,150'); moln(ctx, 700, h * 0.78 - 100, 120, clamp(k / 1.5, 0, 1), 0.6 * (1 - clamp((k - 1.4) / 1.6, 0, 1)), '60,45,40'); }
            if (t > 0.3 && t < 1.6) text(ctx, '¡LISTO, MUCHACHOS!', w / 2, 70, 34, '#ffe082', clamp((1.6 - t) * 2, 0, 1));
            if (t > 1.6 && t < boomT) text(ctx, '...', w * 0.78, h * 0.4, 30, '#fff', 1);
            if (t > boomT && t < boomT + 1.3) text(ctx, '¡¡CAÑONAZO!!', w / 2, h * 0.3, 54 + (t - boomT) * 14, '#ff5252', clamp(1.3 - (t - boomT), 0, 1));
            if (t > 3.9 && t < 5.2) text(ctx, 'Eso no fue un truco sucio. Fue artillería.', w / 2, h - 50, 22, '#ffe9b0', 1);
            if (t > boomT && t < boomT + 0.2) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - (t - boomT) / 0.2) + ')'; ctx.fillRect(0, 0, w, h); }
        }, ev: [[0.25, (s) => sag(s, 'fin_rojas_1', '¡Listos, muchachos!', 'es-ES', 0.8, 1.05)], [1.8, (s) => sag(s, 'fin_soldat', '¿Y eso qué es...?', 'es-ES', 1.7, 0.95)],
            [2.4, (s, e) => { boom(); e.hp = 0; const inj = e.injuries || (e.injuries = s.freshInjuries()); inj.headSevered = true; inj.armSevered = true; inj.bloodCoat = 0.9; s.spawnGore(e.x, e.y - 160, 150, true, 1); s.camShake = 44; s.hitStop = 0.14; s.playBoneCrunch && s.playBoneCrunch(true); s.addLog('💥 [ARTILLERI]: Specialstyrkans fältkanon avfyras på tre meters håll. Det som var en soldat är nu mest en idé.', '#ff8a65'); }],
            [3.9, (s) => sag(s, 'fin_rojas_2', 'Eso no fue un truco sucio. Fue artillería.', 'es-ES', 0.8, 1.0)]], banner: '💥 ¡FUEGO A QUEMARROPA!', sub: 'Specialstyrkan har kört fram något tungt...' },

        takeda: { dur: 5.2, rita(ctx, w, h, t, e) {
            bakgrund(ctx, w, h, '#0e1224', '#1b1a24', '#15121a');
            ctx.fillStyle = '#e8e2c8'; ctx.beginPath(); ctx.arc(w * 0.78, 90, 36, 0, TAU); ctx.fill();
            for (let i = 0; i < 26; i++) { const x = (rnd(i) * w + t * 22 * (0.5 + rnd(i + 9))) % w, y = ((rnd(i + 3) * h) + t * 40 * (0.5 + rnd(i + 5))) % (h * 0.8); ctx.fillStyle = 'rgba(255,190,210,0.65)'; ctx.beginPath(); ctx.ellipse(x, y, 4, 2, rnd(i) * 3, 0, TAU); ctx.fill(); }
            // Takeda: kimono och hatt, hand vid svärdet
            const slashT = 1.5, drew = t > slashT && t < slashT + 0.12;
            ctx.save(); ctx.translate(210, h * 0.8); ctx.fillStyle = '#0a0a10'; ctx.fillRect(-26, -100, 52, 100); ctx.fillStyle = '#16203a'; ctx.fillRect(-30, -190, 60, 94); ctx.fillStyle = '#c99c76'; ctx.beginPath(); ctx.arc(0, -214, 22, 0, TAU); ctx.fill(); ctx.fillStyle = '#0a0a10'; ctx.fillRect(-18, -232, 36, 12); ctx.fillStyle = '#6a5a30'; ctx.fillRect(-26, -112, 4, 0);
            ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-30, -110); ctx.lineTo(34, -92 - (t > slashT + 0.3 ? 0 : 6)); ctx.stroke();    // saya
            if (drew) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(30, -118); ctx.lineTo(160, -150); ctx.stroke(); }
            ctx.restore();
            const split = clamp((t - 2.9) / 1.0, 0, 1);
            const X = 640, Y = h * 0.8;
            ctx.save();
            if (t < 2.9) figur(ctx, X, Y, 1.0, Object.assign(skin(e), { scared: false }));
            else {
                // snittet går snett från höften upp mot axeln
                ctx.save(); ctx.beginPath(); ctx.moveTo(X - 120, Y - 210); ctx.lineTo(X + 120, Y - 80); ctx.lineTo(X + 120, Y - 300); ctx.lineTo(X - 120, Y - 300); ctx.closePath(); ctx.clip(); ctx.translate(ease(split) * 70, -ease(split) * 18 + split * split * 12); ctx.rotate(ease(split) * 0.35); figur(ctx, X, Y, 1.0, Object.assign(skin(e), { scared: false })); ctx.restore();
                ctx.save(); ctx.beginPath(); ctx.moveTo(X - 120, Y - 210); ctx.lineTo(X + 120, Y - 80); ctx.lineTo(X + 120, Y + 10); ctx.lineTo(X - 120, Y + 10); ctx.closePath(); ctx.clip(); ctx.translate(-ease(split) * 12, 0); figur(ctx, X, Y, 1.0, Object.assign(skin(e), { scared: false })); ctx.restore();
                ctx.strokeStyle = 'rgba(180,10,10,0.9)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(X - 40, Y - 190); ctx.lineTo(X + 40, Y - 138); ctx.stroke();
                stank(ctx, X + 10, Y - 160, t - 2.9, 40, 260, '#b01515');
            }
            ctx.restore();
            if (t > slashT && t < slashT + 0.45) { ctx.save(); ctx.globalAlpha = 1 - (t - slashT) / 0.45; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.shadowColor = '#bfe9ff'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.moveTo(X - 150, Y - 250); ctx.lineTo(X + 140, Y - 70); ctx.stroke(); ctx.restore(); }
            if (t > 1.95 && t < 3.0) text(ctx, 'チン…', 210, h * 0.36, 36, '#e0f7fa', clamp(3.0 - t, 0, 1));
            if (t > 0.3 && t < 1.4) text(ctx, '…', w / 2, h * 0.3, 34, '#cfd8dc', 1);
            if (t > 3.4 && t < 4.9) text(ctx, 'お前は、もう斬られている。', w / 2, h - 50, 22, '#e0f7fa', 1);
            if (t > slashT && t < slashT + 0.08) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(0, 0, w, h); }
        }, ev: [[0.3, (s) => sag(s, 'fin_takeda_1', '...', 'ja-JP', 0.8, 1)], [1.5, () => svisch()], [1.95, () => klick()],
            [2.9, (s, e) => { e.hp = 0; const inj = e.injuries || (e.injuries = s.freshInjuries()); inj.spineSnapped = true; inj.bloodCoat = 0.9; s.spawnGore(e.x, e.y - 130, 90, true, 1); s.camShake = 22; s.playFleshSlice && s.playFleshSlice(); s.addLog('🏮 [IAIDO]: Svärdet fanns i slidan igen innan han hann blinka. Fienden hann tänka en hel tanke innan det gick upp för honom.', '#e0f7fa'); }],
            [3.4, (s) => sag(s, 'fin_takeda_2', 'Omae wa mou kirarete iru.', 'ja-JP', 0.8, 0.95)]], banner: '🏮 ¡IAIDO!', sub: 'Det blir mycket tyst.' },

        arandu: { dur: 5.4, rita(ctx, w, h, t, e) {
            bakgrund(ctx, w, h, '#05140c', '#0a1f10', '#08150b');
            for (let i = 0; i < 30; i++) { const x = rnd(i) * w, y = h * 0.35 + rnd(i + 8) * h * 0.5; const a = 0.4 + 0.6 * Math.sin(t * 2 + i); ctx.fillStyle = 'rgba(190,255,120,' + (0.55 * a) + ')'; ctx.beginPath(); ctx.arc(x + Math.sin(t + i) * 12, y + Math.cos(t * 1.3 + i) * 8, 2.2, 0, TAU); ctx.fill(); }
            // Arandú med uppsträckta händer
            ctx.save(); ctx.translate(180, h * 0.8); ctx.fillStyle = '#2a1f14'; ctx.fillRect(-24, -90, 48, 90); ctx.fillStyle = '#6a2f1f'; ctx.fillRect(-32, -184, 64, 96); ctx.fillStyle = '#b98660'; ctx.beginPath(); ctx.arc(0, -206, 22, 0, TAU); ctx.fill();
            ctx.fillStyle = '#e8d8a0'; for (let i = -3; i <= 3; i++) { ctx.save(); ctx.translate(i * 7, -228); ctx.rotate(i * 0.2); ctx.fillRect(-2, -26, 4, 26); ctx.restore(); }       // fjäderkrona
            ctx.fillStyle = '#6a2f1f'; ctx.fillRect(-52, -240, 14, 72); ctx.fillRect(38, -240, 14, 72);
            const gl = 0.4 + 0.6 * ease((t - 0.4) / 1.2); const gg = ctx.createRadialGradient(0, -250, 2, 0, -250, 80); gg.addColorStop(0, 'rgba(160,255,140,' + gl + ')'); gg.addColorStop(1, 'rgba(160,255,140,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, -250, 80, 0, TAU); ctx.fill();
            ctx.restore();
            const X = 650, Y = h * 0.8, clawT = 2.6;
            // andejaguaren
            const jt = ease((t - 0.8) / 1.5);
            if (jt > 0 && t < 4.6) {
                ctx.save(); ctx.translate(X + 20, Y - 90 - (1 - jt) * 60); ctx.globalAlpha = 0.85 * (1 - clamp((t - 3.9) / 0.7, 0, 1)); const s = 0.6 + 0.9 * jt;
                ctx.scale(s, s); const jg = ctx.createRadialGradient(0, 0, 10, 0, 0, 170); jg.addColorStop(0, 'rgba(120,255,160,0.55)'); jg.addColorStop(1, 'rgba(120,255,160,0)'); ctx.fillStyle = jg; ctx.beginPath(); ctx.arc(0, 0, 170, 0, TAU); ctx.fill();
                ctx.fillStyle = '#c9892a'; ctx.beginPath(); ctx.ellipse(0, 0, 96, 82, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(-70, -60); ctx.lineTo(-52, -112); ctx.lineTo(-30, -70); ctx.closePath(); ctx.moveTo(70, -60); ctx.lineTo(52, -112); ctx.lineTo(30, -70); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#2a1a08'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-70 + rnd(i) * 140, -50 + rnd(i + 11) * 100, 6 + rnd(i + 4) * 7, 0, TAU); ctx.fill(); }
                ctx.fillStyle = '#e8d6a0'; ctx.beginPath(); ctx.ellipse(0, 26, 50, 34, 0, 0, TAU); ctx.fill();
                const glow = 0.6 + 0.4 * Math.sin(t * 8); ctx.fillStyle = 'rgba(255,240,60,' + glow + ')'; ctx.beginPath(); ctx.ellipse(-34, -14, 15, 11, 0.2, 0, TAU); ctx.ellipse(34, -14, 15, 11, -0.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#000'; ctx.fillRect(-36, -22, 4, 20); ctx.fillRect(32, -22, 4, 20);
                const mo = 12 + 34 * ease((t - 1.8) / 0.6); ctx.fillStyle = '#4a0a0a'; ctx.beginPath(); ctx.ellipse(0, 36, 36, mo, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 10 - 4, 24); ctx.lineTo(i * 10 + 4, 24); ctx.lineTo(i * 10, 24 + (Math.abs(i) === 3 ? 16 : 22)); ctx.fill(); }
                ctx.restore();
            }
            const fall = ease((t - 3.0) / 0.7);
            if (t < clawT) figur(ctx, X, Y, 1.0, Object.assign(skin(e), { armUp: t > 1.6, look: 4 }));
            else figur(ctx, X + fall * 18, Y + fall * 12, 1.0, Object.assign(skin(e), { rot: fall * 1.45, scared: false }));
            if (t > clawT && t < clawT + 0.7) { ctx.save(); ctx.globalAlpha = 1 - (t - clawT) / 0.7; ctx.strokeStyle = '#c8ffd0'; ctx.shadowColor = '#7dff9a'; ctx.shadowBlur = 18; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(X - 70 + i * 24, Y - 260); ctx.lineTo(X + 20 + i * 24, Y - 70); ctx.stroke(); } ctx.restore(); stank(ctx, X, Y - 170, t - clawT, 50, 280, '#b01515'); }
            if (t > 0.5 && t < 2.0) text(ctx, 'YAGUARETÉ... LLEVÁTELO.', w / 2, 70, 28, '#c8ffd0', clamp(2.0 - t, 0, 1));
            if (t > 4.0) { for (let i = 0; i < 20; i++) { const a = clamp((t - 4.0) / 1.2, 0, 1); ctx.fillStyle = 'rgba(190,255,120,' + (0.8 * (1 - a)) + ')'; ctx.beginPath(); ctx.arc(X + (rnd(i) - 0.5) * 120, Y - 40 - a * 160 * (0.4 + rnd(i + 2)), 2.6, 0, TAU); ctx.fill(); } }
        }, ev: [[0.5, (s) => sag(s, 'fin_arandu_1', 'Yaguareté... llevátelo.', 'es-ES', 0.6, 0.9)],
            [2.6, (s, e) => { svisch(); e.hp = 0; const inj = e.injuries || (e.injuries = s.freshInjuries()); inj.neckTorn = true; inj.bloodCoat = 0.9; s.spawnGore(e.x, e.y - 170, 80, true, 1); s.camShake = 26; s.playFleshSlice && s.playFleshSlice(); s.addLog('🐆 [YAGUARETÉ]: En jaguare av grönt ljus reste sig ur marken. Det blev tre långa ränder.', '#c8ffd0'); }]],
            banner: '🌿 ¡YAGUARETÉ!', sub: 'Skogens andar kallar på sin kung.' },

        bloom: { dur: 4.8, rita(ctx, w, h, t, e) {
            bakgrund(ctx, w, h, '#2a2a30', '#3a2e24');
            // tegelvägg till höger
            const wallX = 740; ctx.fillStyle = '#7a3e2c'; ctx.fillRect(wallX, 40, w - wallX, h * 0.78 - 40); ctx.strokeStyle = '#3a1c12'; ctx.lineWidth = 2;
            for (let r = 0; r < 12; r++) { const y = 40 + r * 28; ctx.beginPath(); ctx.moveTo(wallX, y); ctx.lineTo(w, y); ctx.stroke(); for (let c = 0; c < 4; c++) { const x = wallX + c * 44 + (r % 2) * 22; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 28); ctx.stroke(); } }
            const kT = 1.3, fly = clamp((t - kT) / 0.45, 0, 1);
            // Bloom: bara en sparkande ben-silhuett som svingar in
            const bx = 180; ctx.save(); ctx.translate(bx, h * 0.8); ctx.fillStyle = '#7a1f1f'; ctx.fillRect(-30, -190, 60, 96); ctx.fillStyle = '#2a2420'; ctx.fillRect(-23, -96, 19, 96); ctx.fillStyle = '#c99c76'; ctx.beginPath(); ctx.arc(0, -214, 24, 0, TAU); ctx.fill(); ctx.fillStyle = '#1b1310'; ctx.fillRect(-26, -226, 52, 9);
            const lk = ease((t - 0.8) / 0.55);
            ctx.save(); ctx.translate(14, -96); ctx.rotate(-0.1 - lk * 1.35 + (t > kT + 0.2 ? 0.25 : 0)); ctx.fillStyle = '#2a2420'; ctx.fillRect(0, -9, 150, 19); ctx.fillStyle = '#120d0a'; ctx.fillRect(140, -12, 40, 26); ctx.restore();
            ctx.restore();
            const ex = 600 + fly * 220, ey = h * 0.8 - fly * 24 * Math.sin(fly * Math.PI) - (fly >= 1 ? 0 : 0);
            if (t < kT) figur(ctx, 600, h * 0.8, 1.0, Object.assign(skin(e), { look: -4 }));
            else if (fly < 1) figur(ctx, ex, ey, 1.0, Object.assign(skin(e), { rot: -fly * 2.0 }));
            else { const k = t - kT - 0.45; const hx = wallX + 40; ctx.fillStyle = '#12090a'; ctx.beginPath(); ctx.ellipse(hx + 10, h * 0.78 - 110, 70, 90, 0, 0, TAU); ctx.fill(); figur(ctx, hx + 6 - ease(k / 1.2) * 4, h * 0.8 + ease(k / 1.2) * 30, 1.0, Object.assign(skin(e), { rot: -1.4 + ease(k / 1.0) * 0.4, scared: false })); }
            if (t > kT && t < kT + 0.3) text(ctx, 'WHAM!', 400, h * 0.3, 60, '#ffd54f', 1 - (t - kT) / 0.3);
            if (t > kT + 0.45) { const k = t - kT - 0.45; for (let i = 0; i < 22; i++) { const a = rnd(i) * 1.6 - 0.3, v = 200 + rnd(i + 3) * 300, d = v * Math.min(k, 1.4), g = 400 * Math.min(k, 1.4) * Math.min(k, 1.4); ctx.save(); ctx.translate(wallX + Math.cos(a) * d * -0.6 - 20, h * 0.5 + Math.sin(a) * d * 0.4 + g * 0.5); ctx.rotate(rnd(i) * 6 + k * 4); ctx.fillStyle = '#7a3e2c'; ctx.fillRect(-10, -5, 20, 10); ctx.restore(); } moln(ctx, wallX, h * 0.55, 130, clamp(k / 1.2, 0, 1), 0.6 * (1 - clamp((k - 1.2) / 2, 0, 1)), '170,150,130'); }
            if (t > 0.3 && t < 1.2) text(ctx, '¡HASTA LA PARED!', w / 2, 70, 30, '#ffe082', 1);
            if (t > kT + 1.4 && t < 4.4) text(ctx, 'Elitutbildning. Lektion ett.', w / 2, h - 50, 22, '#ffe9b0', 1);
        }, ev: [[0.3, (s) => sag(s, 'fin_bloom_1', '¡Hasta la pared!', 'es-ES', 0.8, 1.05)], [0.9, () => svisch()],
            [1.75, (s, e) => { e.hp = 0; const inj = e.injuries || (e.injuries = s.freshInjuries()); inj.spineSnapped = true; inj.bloodCoat = 0.8; s.spawnGore(e.x, e.y - 160, 60, true, 1); s.camShake = 40; s.hitStop = 0.1; s.playBoneCrunch && s.playBoneCrunch(true); s.addLog('🥋 [BLOOM]: Sparken tar honom genom hela rummet. Väggen förlorar.', '#ffcc80'); }]],
            banner: '🥋 ¡A TRAVÉS DE LA PARED!', sub: 'Hela kroppen bakom sparken.' },

        gomez: { dur: 5.4, rita(ctx, w, h, t, e) {
            bakgrund(ctx, w, h, '#d6efe8', '#a9cfc6', '#8fb3aa');
            ctx.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 10; i++) ctx.fillRect(i * 100 + 10, 20, 70, 50);
            // Gómez: vit rock, väska, jätteinjektion
            ctx.save(); ctx.translate(200, h * 0.8); ctx.fillStyle = '#26303a'; ctx.fillRect(-24, -90, 48, 90); ctx.fillStyle = '#f4f4f0'; ctx.fillRect(-36, -184, 72, 100); ctx.fillStyle = '#b98660'; ctx.beginPath(); ctx.arc(0, -206, 22, 0, TAU); ctx.fill(); ctx.fillStyle = '#1b1310'; ctx.beginPath(); ctx.arc(0, -214, 24, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#c62828'; ctx.fillRect(-12, -150, 24, 6);
            const ar = ease((t - 0.8) / 0.9); ctx.save(); ctx.translate(30, -150); ctx.rotate(-0.2 + ar * 0.2);
            ctx.fillStyle = '#cfe8f0'; ctx.fillRect(0, -10, 120 + ar * 60, 20); ctx.fillStyle = '#7ad47a'; ctx.fillRect(10, -6, 90, 12); ctx.fillStyle = '#9aa'; ctx.fillRect(-14, -16, 14, 32); ctx.fillStyle = '#e0e0e0'; ctx.fillRect(120 + ar * 60, -2, 120, 4);
            ctx.restore(); ctx.restore();
            const X = 640, Y = h * 0.8, inj = t > 2.2, sw = clamp((t - 2.3) / 1.6, 0, 1), swell = 1 + 0.75 * ease(sw);
            if (t < 3.9) { ctx.save(); ctx.translate(X, Y); ctx.scale(swell, 1 + 0.25 * ease(sw)); ctx.translate(-X, -Y); figur(ctx, X + (inj ? Math.sin(t * 40) * 2 * sw : 0), Y, 1.0, Object.assign(skin(e), { scared: true, uni: inj ? (e.type === 'skeleton' ? '#4a3a2a' : '#5a7a40') : skin(e).uni })); ctx.restore(); }
            else { const k = t - 3.9; stank(ctx, X, Y - 120, k, 80, 520, '#b01515'); for (let i = 0; i < 20; i++) { const a = rnd(i) * TAU, d = (80 + rnd(i + 2) * 240) * ease(k * 2); ctx.fillStyle = ['#e63946', '#f1c40f', '#2ecc71', '#3498db'][i % 4]; ctx.fillRect(X + Math.cos(a) * d, Y - 120 + Math.sin(a) * d * 0.7 + 40 * k * k * 30, 7, 7); } }
            if (t > 2.2 && t < 3.9 && Math.floor(t * 4) % 2) text(ctx, 'ᵍʳᵒ̈ⁿ', X, Y - 280 * 1, 20, '#9ccc65', 1);
            if (t > 3.9 && t < 4.5) { ctx.fillStyle = 'rgba(255,255,255,' + (1 - (t - 3.9) / 0.6) * 0.8 + ')'; ctx.fillRect(0, 0, w, h); text(ctx, 'PLOPP!', w / 2, h * 0.4, 66, '#ff5252', 1); }
            if (t > 0.4 && t < 1.8) text(ctx, 'Det här kan svida lite.', w / 2, 70, 28, '#26303a', 1);
            if (t > 4.2) { ctx.save(); ctx.translate(w / 2, h * 0.6); ctx.rotate(-0.03); ctx.fillStyle = '#f7f1dc'; ctx.fillRect(-190, -50, 380, 100); ctx.strokeStyle = '#555'; ctx.lineWidth = 2; ctx.strokeRect(-190, -50, 380, 100); ctx.fillStyle = '#222'; ctx.font = 'bold 17px "Courier New"'; ctx.textAlign = 'left'; ctx.fillText('DÖDSORSAK: Överdos av Gómez', -176, -14); ctx.fillText('KLOCKAN: Nu', -176, 12); ctx.fillText('EFTERLEVANDE: Inga som ringer', -176, 38); ctx.restore(); }
        }, ev: [[0.5, (s) => sag(s, 'fin_gomez_1', 'Esto puede doler un poquito.', 'es-ES', 1.1, 1.0)], [1.0, () => svisch()],
            [3.9, (s, e) => { pop(); e.hp = 0; const inj = e.injuries || (e.injuries = s.freshInjuries()); inj.bloodCoat = 0.9; inj.spineSnapped = true; s.spawnGore(e.x, e.y - 150, 110, true, 1); s.camShake = 30; s.addLog('🩺 [GÓMEZ]: En dos som skulle få en vuxen att skratta och en läkare att nicka. Patienten svarade inte på behandlingen.', '#a5d6a7'); }],
            [4.2, (s) => sag(s, 'fin_gomez_2', 'Causa de muerte: sobredosis.', 'es-ES', 1.0, 1.0)]], banner: '🩺 ¡TRATAMIENTO!', sub: 'En läkares sista ord om saken.' }
    };

    // ───────────── koppling till avrättningsfasen ─────────────
    const origStart = EM.startHeroFinisher;
    EM.startHeroFinisher = function () {
        const r = origStart.apply(this, arguments);
        const e = this.enemy, k = this.hero && this.hero.key, S = SCEN[k];
        if (arkad() && S && e && (e.type === 'assassin' || e.type === 'skeleton') && this.finisher) {
            this.finisher.kind = k; this.finisher.ev = S.ev.slice(); this.finisher.dur = S.dur;
            this.targetZoom = 1.0; this.camFocusX = 440; this.camFocusY = 260;
            this.cinemaBanner = S.banner; this.cinemaSubBanner = S.sub;
        }
        return r;
    };
    const origUpd = EM._updateFinisher;
    EM._updateFinisher = function (dt) {
        const f = this.finisher;
        if (!f || !f.kind) return origUpd.apply(this, arguments);
        f.t += dt;
        while (f.ev.length && f.t >= f.ev[0][0]) { const ev = f.ev.shift(); try { ev[1](this, this.enemy); } catch (err) { /* en scen får aldrig stoppa spelet */ } }
        if (f.t >= f.dur) { this.finisher = null; this.targetZoom = 1.0; this.camFocusX = 440; this.camFocusY = 260; this.cinemaBanner = ''; this.cinemaSubBanner = ''; this.advanceGauntlet(); }
    };
    const origOverlay = EM.drawCombatOverlay;
    EM.drawCombatOverlay = function (now) {
        const f = this.finisher;
        if (arkad() && this.phase === 'hero_finisher' && f && f.kind && this.ctx && this.canvas) {
            const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height, S = SCEN[f.kind];
            const a = Math.min(clamp(f.t / 0.35, 0, 1), clamp((f.dur - f.t) / 0.7, 0, 1));
            ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
            try { S.rita(ctx, w, h, f.t, this.enemy); } catch (err) { /* rita aldrig sönder spelet */ }
            ctx.restore();
        }
        return origOverlay.apply(this, arguments);
    };

    // ───────────── publiken runt capoeiristen ─────────────
    const origOverlay2 = EM.drawCombatOverlay;
    EM.drawCombatOverlay = function (now) {
        const r = origOverlay2.apply(this, arguments);
        const e = this.enemy;
        if (arkad() && this.phase === 'fighting' && e && e.nation === 'bra' && e.type === 'assassin' && this.ctx && this.canvas) {
            const ctx = this.ctx, w = this.canvas.width, h = this.canvas.height, tt = performance.now() / 1000;
            ctx.save(); ctx.globalAlpha = 0.5;
            [[22, 0], [58, 1], [w - 22, 2], [w - 58, 3]].forEach((p, i) => {
                const bob = Math.sin(tt * 6.6 + i) * 3, x = p[0], y = h * 0.62 + (i % 2) * 8 + bob;
                ctx.fillStyle = '#0c0907'; ctx.beginPath(); ctx.arc(x, y - 38, 10, 0, TAU); ctx.fill(); ctx.fillRect(x - 12, y - 28, 24, 44); ctx.fillRect(x - 11, y + 16, 8, 24); ctx.fillRect(x + 3, y + 16, 8, 24);
                const cl = Math.abs(Math.sin(tt * 6.6 + i)) * 10; ctx.fillRect(x - 5 - cl, y - 18, 10 + cl * 2, 5);
            });
            ctx.restore();
        }
        return r;
    };
})();
