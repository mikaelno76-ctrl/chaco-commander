// === HJÄLTARNAS PERSONLIGHETER (elite_melee_personligheter.js) ===
// Laddas allra sist. Varje hjälte får ett eget sätt att slåss:
//   Bloom    – elitutbildad närstridsinstruktör: en riktig, helkroppssvängande rundspark (S på nära håll).
//   Arandú   – payén: kastar en andeförbannelse på avstånd (D när fienden står långt bort).
//   Rojas    – fula knep: en gammal pistol ur bältet på avstånd, en näve sand i ögonen på nära håll (D).
//   Takeda   – blåser eld med sake (D på avstånd).
//   Gómez & Villalba – Furia blir ett vrål: de skriker, kastar sig över fienden och hamrar på den.
// Specialdragen har laddningstid så att de känns som just special, inte som spam.

window.EliteMelee = window.EliteMelee || {};

(function () {
    'use strict';
    const EM = window.EliteMelee;
    if (!EM.performAttack || !EM._MOTION || !EM._resolveHeroHit) return;
    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ATK = EM._MOTION.ATK;

    // ───────────── Rörelseklipp (samma nyckelformat som i elite_melee_rorelse.js) ─────────────
    Object.assign(ATK, {
        // Bloom: vrid bort överkroppen, samla ihop dig – sedan hela kroppen runt i en vid, lång båge
        roundhouse_full: [
            [0.4, { yaw: -0.45, tw: -0.55, lean: 0.14, dy: 22, fs: 0.7, fe: 1.7, bs: -0.8, be: 1.3, bh: 0.15, bk: -1.0, head: 0.1 }, 'out'],
            [0.85, { yaw: 0.85, bh: 1.25, bk: -2.2, tw: 0.62, lean: -0.3, dy: 8, fs: 1.0, fe: 1.3, bs: -1.1, be: 0.8, bhy: 0.6, fhy: 0.6, head: 0.2 }, 'io'],
            [1.0, { yaw: 1.38, bh: 1.95, bk: -0.02, tw: 0.78, lean: -0.64, dy: 3, sh: 16, head: 0.28, fs: 1.3, fe: 0.7, bs: -1.35, be: 0.6, bhy: 1.3, fhy: 0.95 }, 'in'],
            [1.7, { yaw: 1.52, bh: 2.02, bk: 0.0, tw: 0.8, lean: -0.68, dy: 2, sh: 18, head: 0.3, fs: 1.3, fe: 0.7, bs: -1.35, be: 0.6, bhy: 1.4, fhy: 1.0 }, 'out'],
            [2.5, { yaw: 0.5, bh: 0.9, bk: -1.5, tw: 0.2, lean: -0.2, dy: 12, sh: 6, bhy: 0.4, fhy: 0.36 }, 'io']
        ],
        // Arandú: händerna upp och isär, andarna kallas – sedan båda handflatorna rakt fram
        curse: [
            [0.5, { fs: 2.5, fe: 0.5, bs: 2.3, be: 0.6, lean: -0.22, dy: 10, head: -0.25, sh: -6, wpn: -0.3 }, 'out'],
            [0.9, { fs: 2.8, fe: 0.7, bs: 2.55, be: 0.8, lean: -0.3, dy: 6, head: -0.32, sh: -8, tw: 0.1 }, 'io'],
            [1.0, { fs: 1.6, fe: 0.08, bs: 1.5, be: 0.12, lean: 0.34, dy: 17, sh: 22, head: 0.16, tw: -0.12 }, 'in'],
            [1.7, { fs: 1.65, fe: 0.05, bs: 1.55, be: 0.1, lean: 0.36, dy: 18, sh: 24, head: 0.16 }, 'out'],
            [2.5, { fs: 0.8, fe: 1.5, bs: 0.8, be: 1.6, lean: 0.1, dy: 12, sh: 4 }, 'io']
        ],
        // Rojas: handen vid bältet, ryck fram pistolen, armen rakt, rekyl
        pistol: [
            [0.45, { fs: 0.15, fe: 1.7, bs: 0.7, be: 1.5, lean: -0.08, dy: 14, tw: -0.3, head: 0.06 }, 'out'],
            [0.95, { fs: 1.55, fe: 0.06, bs: 0.9, be: 1.4, lean: 0.08, dy: 14, tw: -0.28, head: 0.04, sh: 6 }, 'in'],
            [1.0, { fs: 1.62, fe: 0.04, bs: 0.9, be: 1.4, lean: 0.0, dy: 12, tw: -0.3, head: 0.0, sh: 8 }, 'lin'],
            [1.6, { fs: 1.95, fe: 0.12, bs: 0.9, be: 1.4, lean: -0.12, dy: 11, tw: -0.36, head: -0.06, sh: 8 }, 'out'],
            [2.5, { fs: 1.0, fe: 1.3, bs: 0.7, be: 1.6, lean: 0.0, dy: 13, tw: -0.1, sh: 4 }, 'io']
        ],
        // Rojas på nära håll: ner på huk, ösa upp en näve, kasta uppåt in i ansiktet
        sand: [
            [0.45, { lean: 0.5, dy: 38, fs: 0.3, fe: 1.0, bs: 0.2, be: 1.1, head: 0.2, sh: 10, tw: 0.1 }, 'out'],
            [1.0, { lean: 0.08, dy: 18, fs: 2.0, fe: 0.2, bs: 0.7, be: 1.5, head: -0.05, sh: -2, tw: -0.3 }, 'in'],
            [1.6, { lean: 0.02, dy: 16, fs: 2.1, fe: 0.1, bs: 0.7, be: 1.5, head: -0.05, tw: -0.35 }, 'out'],
            [2.4, { lean: 0.1, dy: 13, fs: 1.0, fe: 1.4, bs: 0.7, be: 1.6 }, 'io']
        ],
        // Takeda: ta en klunk sake (huvudet bakåt), sedan blås – hela kroppen framåt
        flame: [
            [0.45, { head: -0.4, lean: -0.34, fs: 0.8, fe: 2.2, bs: 0.7, be: 1.8, tw: -0.2, dy: 12, sh: -4 }, 'out'],
            [0.9, { head: -0.45, lean: -0.38, fs: 0.8, fe: 2.2, bs: 0.7, be: 1.8, tw: -0.2, dy: 10 }, 'io'],
            [1.0, { head: 0.22, lean: 0.4, fs: 1.2, fe: 0.5, bs: 1.1, be: 0.7, dy: 18, sh: 20, tw: 0.15 }, 'in'],
            [1.7, { head: 0.24, lean: 0.44, fs: 1.3, fe: 0.4, bs: 1.2, be: 0.6, dy: 19, sh: 22 }, 'out'],
            [2.5, { head: 0.0, lean: 0.12, fs: 0.8, fe: 1.7, bs: 0.7, be: 1.8, dy: 13 }, 'io']
        ],
        // Gómez / Villalba: huvudet bakåt i ett vrål – sedan en störtflod av slag
        roar: [
            [0.4, { head: -0.4, lean: -0.34, fs: 1.0, fe: 2.0, bs: 1.0, be: 2.0, dy: 7, sh: -6, tw: 0 }, 'out'],
            [0.9, { head: -0.55, lean: -0.46, fs: 0.5, fe: 1.1, bs: 0.5, be: 1.1, dy: 3, sh: -8, tw: 0 }, 'io'],
            [1.0, { head: 0.2, lean: 0.55, fs: 1.55, fe: 0.06, bs: 0.2, be: 1.9, dy: 30, sh: 26, tw: -0.4 }, 'in'],
            [1.25, { head: 0.2, lean: 0.55, fs: 0.2, fe: 1.9, bs: 1.55, be: 0.06, dy: 32, sh: 26, tw: 0.4 }, 'lin'],
            [1.5, { head: 0.2, lean: 0.58, fs: 1.55, fe: 0.06, bs: 0.2, be: 1.9, dy: 34, sh: 28, tw: -0.4 }, 'lin'],
            [1.75, { head: 0.22, lean: 0.6, fs: 0.2, fe: 1.9, bs: 1.55, be: 0.06, dy: 36, sh: 28, tw: 0.4 }, 'lin'],
            [2.5, { head: 0.0, lean: 0.3, fs: 0.8, fe: 1.4, bs: 0.7, be: 1.6, dy: 22, sh: 12 }, 'io']
        ]
    });

    // ───────────── Specialdragen ─────────────
    const BLOOM_KICK = { startup: 0.24, active: 0.11, recovery: 0.38, dmg: 24, range: 214, rage: 12, blockable: true, knock: 62, stun: 0.6, name: 'Svepande rundspark', react: 'spin', v: 'roundhouse_full', fx: 'arc', sound: 'whoosh' };
    const MOVES = {
        curse:  { startup: 0.62, active: 0.14, recovery: 0.4, dmg: 22, range: 560, rage: 10, blockable: false, knock: 34, stun: 0.7, name: 'Payé-förbannelse', react: 'up', v: 'curse', fx: 'bolt', col: '#9dff7a', shout: '¡Que el monte te trague, maldito!', cd: 4500 },
        pistol: { startup: 0.7, active: 0.1, recovery: 0.46, dmg: 26, range: 560, rage: 12, blockable: false, knock: 26, stun: 0.55, name: 'Pistolen', react: 'head', v: 'pistol', fx: 'tracer', shout: '¿Truco sucio? ¡Para nada! Es táctica. Estrategia militar avanzada. Y me enorgullece.', cd: 5000 },
        sand:   { startup: 0.5, active: 0.1, recovery: 0.34, dmg: 6, range: 190, rage: 8, blockable: false, knock: 8, stun: 1.35, name: 'Sand i ögonen', react: 'head', v: 'sand', fx: 'sand', shout: '¿Arena? No es un truco sucio, es ventaja táctica. ¡Y no me avergüenzo para nada!', cd: 4000 },
        flame:  { startup: 0.7, active: 0.2, recovery: 0.46, dmg: 20, range: 330, rage: 10, blockable: false, knock: 24, stun: 0.8, name: 'Sake-eld', react: 'up', v: 'flame', fx: 'flame', shout: '酒の火を食らえ！', cd: 4800 }
    };
    const ROAR = { startup: 0.42, active: 0.62, recovery: 0.5, dmg: 28, range: 214, rage: 0, blockable: false, knock: 40, stun: 1.1, name: 'Vrålet', react: 'up', v: 'roar', fx: 'roar' };
    const ROAR_SHOUT = { gomez: '¡¡AAAAAH!! ¡Te opero sin anestesia!', villalba: '¡¡AAAAAH!! ¡Ahora vas a conocer mi furia, hijo de puta!' };

    // ───────────── Effekter ovanpå (ritas i 2D-lagret, samma som siffrorna) ─────────────
    EM._fx = [];
    function addFx(o) { o.t = 0; o.life = o.life || 0.5; EM._fx.push(o); return o; }
    EM._addFx = addFx;
    const chest = (f, dx) => ({ x: f.x + (dx || 0), y: f.y - 190 });

    function drawFx(self, ctx, dt) {
        if (!EM._fx.length) return;
        const hero = self.hero, e = self.enemy;
        const S = (x, y) => self._toScreen(x, y);
        const k = self.canvas.width / 880;
        ctx.save();
        EM._fx.forEach(f => {
            f.t += dt; const u = clamp(f.t / f.life, 0, 1);
            if (f.type === 'arc') {                          // Blooms spark: vit halvmåne som följer benet
                const p = S(f.x, f.y);
                ctx.globalCompositeOperation = 'lighter';
                for (let i = 0; i < 3; i++) {
                    ctx.strokeStyle = 'rgba(255,248,230,' + (0.8 * (1 - u) / (1 + i * 0.7)) + ')'; ctx.lineWidth = (14 - i * 4) * k * (1 - u * 0.6);
                    ctx.beginPath(); ctx.arc(p.x - 30 * k, p.y + 40 * k, (96 + i * 16 + u * 28) * k, -1.25 + u * 0.5, 0.9 + u * 0.4); ctx.stroke();
                }
            } else if (f.type === 'handglow') {              // Arandús händer glöder grönt när andarna kallas
                const p = S(f.x, f.y), r = (30 + 40 * Math.sin(u * Math.PI)) * k;
                ctx.globalCompositeOperation = 'lighter';
                const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(190,255,150,0.85)'); g.addColorStop(0.5, 'rgba(70,200,90,0.4)'); g.addColorStop(1, 'rgba(20,120,60,0)');
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
            } else if (f.type === 'bolt') {                  // andarna flyger fram: skakiga ljusstrålar + glödande klot
                const a = S(f.x, f.y), b = S(f.tx, f.ty);
                ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
                const reach = clamp(u * 3, 0, 1);
                for (let n = 0; n < 4; n++) {
                    ctx.strokeStyle = n === 0 ? 'rgba(230,255,200,' + (1 - u) + ')' : 'rgba(110,255,120,' + (0.6 * (1 - u)) + ')'; ctx.lineWidth = (n === 0 ? 4 : 2.4) * k;
                    ctx.beginPath(); ctx.moveTo(a.x, a.y + (n - 1.5) * 6 * k);
                    const segs = 9;
                    for (let i = 1; i <= segs; i++) { const q = i / segs * reach; ctx.lineTo(a.x + (b.x - a.x) * q + Math.sin(f.t * 40 + i * 2.1 + n * 1.7) * 11 * k * (1 - q * 0.4), a.y + (b.y - a.y) * q + (n - 1.5) * 6 * k * (1 - q) + Math.cos(f.t * 37 + i * 1.3 + n) * 13 * k); }
                    ctx.stroke();
                }
                const ox = a.x + (b.x - a.x) * reach, oy = a.y + (b.y - a.y) * reach;
                const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, 46 * k); g.addColorStop(0, 'rgba(235,255,210,0.95)'); g.addColorStop(0.4, 'rgba(100,230,110,0.55)'); g.addColorStop(1, 'rgba(40,160,70,0)');
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ox, oy, 46 * k, 0, TAU); ctx.fill();
                if (u > 0.3) {   // ansikten av ande i rök runt målet
                    ctx.strokeStyle = 'rgba(150,255,150,' + (0.5 * (1 - u)) + ')'; ctx.lineWidth = 3 * k;
                    for (let r = 0; r < 3; r++) { ctx.beginPath(); ctx.arc(b.x, b.y, (24 + (u - 0.3) * 160 + r * 22) * k, 0, TAU); ctx.stroke(); }
                }
            } else if (f.type === 'gun') {                   // den gamla pistolen (flintlås-revolver) i Rojas näve
                const p = S(f.x, f.y);
                ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k * 1.9, k * 1.9); ctx.rotate(-0.05 - (f.t > 0.78 && f.t < 0.95 ? 0.35 : 0)); ctx.shadowColor = 'rgba(255,230,160,0.8)'; ctx.shadowBlur = 10;
                ctx.fillStyle = '#2a2a2e'; ctx.fillRect(-4, -6, 40, 9); ctx.fillStyle = '#4b4b52'; ctx.fillRect(30, -5, 14, 6);          // pipa
                ctx.fillStyle = '#5a3a20'; ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(-16, 8); ctx.lineTo(-22, 18); ctx.lineTo(-10, 16); ctx.lineTo(0, 4); ctx.closePath(); ctx.fill();   // kolv
                ctx.fillStyle = '#7a6a3a'; ctx.fillRect(-2, -9, 6, 4); ctx.beginPath(); ctx.arc(10, 2, 7, 0, TAU); ctx.fillStyle = '#3a3a40'; ctx.fill();   // trumma
                ctx.restore();
            } else if (f.type === 'muzzle') {                // mynningsflamma + rökmoln
                const p = S(f.x, f.y), r = 110 * k * (1 - u);
                ctx.globalCompositeOperation = 'lighter';
                const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(255,250,200,1)'); g.addColorStop(0.35, 'rgba(255,170,40,0.85)'); g.addColorStop(1, 'rgba(255,90,0,0)');
                ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
                ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(210,210,210,' + (0.35 * (1 - u)) + ')';
                for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(p.x + 20 * k + i * 12 * k * u, p.y - 10 * k * u - i * 6 * k, (8 + i * 4) * k * (0.5 + u), 0, TAU); ctx.fill(); }
            } else if (f.type === 'tracer') {                // kulans streck
                const a = S(f.x, f.y), b = S(f.tx, f.ty), q = clamp(u * 2.2, 0, 1), q0 = clamp(q - 0.35, 0, 1);
                ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,235,170,' + (1 - u) + ')'; ctx.lineWidth = 7 * k; ctx.lineCap = 'round';
                ctx.beginPath(); ctx.moveTo(a.x + (b.x - a.x) * q0, a.y + (b.y - a.y) * q0); ctx.lineTo(a.x + (b.x - a.x) * q, a.y + (b.y - a.y) * q); ctx.stroke();
            } else if (f.type === 'sandspray') {             // sand som flyger: många små korn i en båge
                ctx.globalCompositeOperation = 'source-over';
                for (let i = 0; i < 60; i++) {
                    const s = (i * 0.618) % 1, q = clamp(u * 1.5 - s * 0.25, 0, 1);
                    const x = f.x + (f.tx - f.x) * q + Math.sin(i * 12.9) * 14 * q, y = f.y + (f.ty - f.y) * q - Math.sin(q * Math.PI) * 46 + Math.cos(i * 7.3) * 10 * q;
                    const p = S(x, y); ctx.fillStyle = i % 3 ? 'rgba(206,172,110,' + (1 - u * 0.8) + ')' : 'rgba(150,118,70,' + (1 - u * 0.8) + ')';
                    ctx.beginPath(); ctx.arc(p.x, p.y, (3.2 + (i % 3) * 1.4) * k, 0, TAU); ctx.fill();
                }
            } else if (f.type === 'dust') {                  // stor sandmoln som slår upp i ansiktet och blir hängande
                const p = S(f.x, f.y);
                ctx.globalCompositeOperation = 'source-over';
                for (let i = 0; i < 16; i++) {
                    const a = i * 2.4, rr = (20 + u * 70 + (i % 4) * 12) * k, x = p.x + Math.cos(a) * rr * 0.9, y = p.y + Math.sin(a) * rr * 0.7 - u * 40 * k;
                    const g = ctx.createRadialGradient(x, y, 0, x, y, (30 + u * 26) * k); g.addColorStop(0, 'rgba(214,180,120,' + (0.55 * (1 - u)) + ')'); g.addColorStop(1, 'rgba(180,140,90,0)');
                    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, (30 + u * 26) * k, 0, TAU); ctx.fill();
                }
            } else if (f.type === 'flamecone') {             // eldkägla ur munnen
                const a = S(f.x, f.y), b = S(f.tx, f.ty);
                ctx.globalCompositeOperation = 'lighter';
                const reach = clamp(u * 2.6, 0, 1), fade = 1 - clamp((u - 0.5) * 2, 0, 1);
                for (let i = 0; i < 60; i++) {
                    const s = (i * 0.754) % 1, q = clamp(reach - s * 0.62, 0, 1);
                    const spread = (6 + q * 44) * k, ox = Math.sin(i * 5.1 + f.t * 30) * spread, oy = Math.cos(i * 3.7 + f.t * 26) * spread * 0.7;
                    const x = a.x + (b.x - a.x) * q + ox, y = a.y + (b.y - a.y) * q + oy, r = (6 + q * 22) * k * (1 - s * 0.3);
                    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
                    g.addColorStop(0, 'rgba(255,245,170,' + (0.8 * fade) + ')'); g.addColorStop(0.45, 'rgba(255,140,30,' + (0.6 * fade) + ')'); g.addColorStop(1, 'rgba(200,40,0,0)');
                    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
                }
            } else if (f.type === 'burn') {                  // eld som fastnar på målet
                const b = S(f.x, f.y);
                ctx.globalCompositeOperation = 'lighter';
                for (let i = 0; i < 16; i++) {
                    const ph = (f.t * 2.4 + i * 0.31) % 1, x = b.x + Math.sin(i * 3.3) * 34 * k, y = b.y + 50 * k - ph * 120 * k - (i % 4) * 18 * k, r = (14 - ph * 10) * k * (1 - u * 0.5);
                    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r)); g.addColorStop(0, 'rgba(255,235,140,0.8)'); g.addColorStop(0.5, 'rgba(255,120,20,0.6)'); g.addColorStop(1, 'rgba(180,30,0,0)');
                    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, Math.max(1, r), 0, TAU); ctx.fill();
                }
            } else if (f.type === 'tokkuri') {               // sakeflaskan vid Takedas mun
                const p = S(f.x, f.y);
                ctx.globalCompositeOperation = 'source-over'; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(k, k); ctx.rotate(-0.7 + (f.t > 0.5 ? (f.t - 0.5) * 0.4 : 0));
                const g = ctx.createLinearGradient(-8, 0, 8, 0); g.addColorStop(0, '#d8d4c8'); g.addColorStop(1, '#8e897a');
                ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-3, -22); ctx.lineTo(3, -22); ctx.lineTo(4, -12); ctx.quadraticCurveTo(14, -4, 11, 12); ctx.quadraticCurveTo(0, 18, -11, 12); ctx.quadraticCurveTo(-14, -4, -4, -12); ctx.closePath(); ctx.fill();
                ctx.fillStyle = '#b3202a'; ctx.fillRect(-9, 0, 18, 5);
                ctx.restore();
            } else if (f.type === 'roar') {                  // röd stötvåg runt vrålande hjältinna + rött i bildkanten
                const p = S(f.x, f.y);
                ctx.globalCompositeOperation = 'lighter';
                for (let i = 0; i < 4; i++) { const uu = clamp(u * 1.4 - i * 0.14, 0, 1); ctx.strokeStyle = 'rgba(255,70,40,' + (0.7 * (1 - uu)) + ')'; ctx.lineWidth = (10 - i * 2) * k * (1 - uu); ctx.beginPath(); ctx.arc(p.x, p.y, (30 + uu * 200) * k, 0, TAU); ctx.stroke(); }
                ctx.globalCompositeOperation = 'source-over';
                const w = self.canvas.width, h = self.canvas.height, a = 0.34 * Math.sin(Math.min(1, u * 1.5) * Math.PI);
                const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.95); g.addColorStop(0, 'rgba(160,0,0,0)'); g.addColorStop(1, 'rgba(190,10,10,' + a + ')');
                ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
            } else if (f.type === 'hit') {                   // smällar vid varje slag i flurryn
                const p = S(f.x, f.y), r = (14 + u * 36) * k;
                ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,220,160,' + (0.9 * (1 - u)) + ')'; ctx.lineWidth = 3 * k * (1 - u);
                for (let i = 0; i < 8; i++) { const an = i * 0.785 + f.rot; ctx.beginPath(); ctx.moveTo(p.x + Math.cos(an) * r * 0.4, p.y + Math.sin(an) * r * 0.4); ctx.lineTo(p.x + Math.cos(an) * r, p.y + Math.sin(an) * r); ctx.stroke(); }
            }
            ctx.globalCompositeOperation = 'source-over';
        });
        EM._fx = EM._fx.filter(f => f.t < f.life);
        ctx.restore();
    }

    let lastFxT = 0;
    const origOverlay = EM.drawCombatOverlay;
    EM.drawCombatOverlay = function (now) {
        const ctx = this.ctx;
        if (ctx && this.canvas && EM._fx.length) {
            const t = performance.now(), dt = clamp((t - lastFxT) / 1000, 0, 0.1); lastFxT = t;
            try { drawFx(this, ctx, dt); } catch (err) { EM._fx.length = 0; }
        } else lastFxT = performance.now();
        return origOverlay.apply(this, arguments);
    };

    // ───────────── Dragen sätts igång ─────────────
    function say(self, text, pitch, rate) { if (self.speakLine) self.speakLine(text, text.charCodeAt(0) > 0x3000 ? 'ja-JP' : 'es-ES', pitch, rate); }

    function startSpecial(self, key, moveName) {
        const hero = self.hero, e = self.enemy, mv = MOVES[moveName];
        hero.atk = { type: 'special', move: mv, variant: mv.v, phase: 'startup', t: mv.startup, landed: false, lungeLeft: 0 };
        hero._spec = hero._spec || {}; hero._spec[moveName] = performance.now();
        self.addFloat(hero.x + 40, hero.y - 300, mv.name.toUpperCase() + '!', mv.col || '#ffe082', 20);
        say(self, mv.shout, key === 'takeda' ? 0.8 : (key === 'arandu' ? 0.6 : 0.85), key === 'takeda' ? 0.95 : 1.0);
        if (moveName === 'curse') { addFx({ type: 'handglow', x: hero.x + 62, y: hero.y - 215, life: 0.9 }); self.addLog && self.addLog('🌿 [PAYÉ]: Arandú kallar på urskogens andar.', '#9dff7a'); }
        if (moveName === 'pistol') { addFx({ type: 'gun', x: hero.x + 96, y: hero.y - 205, life: 1.35 }); self.addLog && self.addLog('🔫 [RESERVVAPEN]: Rojas drar en gammal pistol ur bältet.', '#ffe082'); }
        if (moveName === 'flame') { addFx({ type: 'tokkuri', x: hero.x + 28, y: hero.y - 250, life: 0.85 }); self.addLog && self.addLog('🔥 [SAKE-ELD]: Takeda tar en klunk – och tänder.', '#ffab40'); }
        if (moveName === 'sand') self.addLog && self.addLog('🏜️ [FULT TRICK]: Rojas ösar upp en näve sand.', '#ffe082');
        return true;
    }

    const origPerform = EM.performAttack;
    EM.performAttack = function (type) {
        const hero = this.hero, e = this.enemy;
        if (hero && e && this.phase === 'fighting' && !hero.atk && !((hero.stun || 0) > 0)) {
            const key = hero.key, dist = e.x - hero.x, now = performance.now();
            const ready = (m) => !(hero._spec && hero._spec[m] && now - hero._spec[m] < MOVES[m].cd);
            if (type === 'grapple') {
                if (key === 'arandu' && dist > 150 && ready('curse')) return startSpecial(this, key, 'curse');
                if (key === 'takeda' && dist > 150 && ready('flame')) return startSpecial(this, key, 'flame');
                if (key === 'rojas') {
                    if (dist > 150 && ready('pistol')) return startSpecial(this, key, 'pistol');
                    if (dist <= 150 && ready('sand')) return startSpecial(this, key, 'sand');
                }
            }
        }
        const before = hero && hero.atk;
        const r = origPerform.apply(this, arguments);
        const a = hero && hero.atk;
        if (a && a !== before) {
            // Bloom: rundsparken blir en riktig, helkroppssvängande spark
            if (hero.key === 'bloom' && a.variant === 'roundhouse') {
                a.move = BLOOM_KICK; a.variant = 'roundhouse_full'; a.t = BLOOM_KICK.startup;
                if (Math.random() < 0.4 && this.speakLine) this.speakLine('¡Así se patea, carajo!', 'es-ES', 0.7, 1.0);
            }
            // Gómez och Villalba: Furia blir ett vrål
            if (a.type === 'furia' && (hero.key === 'gomez' || hero.key === 'villalba')) {
                a.move = ROAR; a.variant = 'roar'; a.t = ROAR.startup;
                this.cinemaBanner = hero.key === 'gomez' ? '🔥 ¡TE OPERO SIN ANESTESIA!' : '🔥 ¡AHORA VAS A CONOCER MI FURIA!';
                this.cinemaSubBanner = '';
                addFx({ type: 'roar', x: hero.x, y: hero.y - 170, life: 0.9 });
                if (this.speakLine) this.speakLine(ROAR_SHOUT[hero.key], 'es-ES', 1.25, 1.12);
                this.playCensorBeep && 0;                      // (inget pip: de vrålar rakt ut)
                this.camShake = Math.max(this.camShake || 0, 12);
            }
        }
        return r;
    };

    // Vid träffögonblicket: effekter + flurryn
    const origResolve = EM._resolveHeroHit;
    EM._resolveHeroHit = function (atk) {
        const hero = this.hero, e = this.enemy, m = atk && atk.move;
        const hp0 = e ? e.hp : 0;
        const r = origResolve.apply(this, arguments);
        if (!m || !m.fx || !hero || !e) return r;
        const dist = e.x - hero.x;
        const inRange = dist <= m.range;
        const hand = { x: hero.x + 96, y: hero.y - 205 }, face = { x: e.x - 10, y: e.y - 235 }, body = { x: e.x - 10, y: e.y - 190 };
        if (m.fx === 'arc') { addFx({ type: 'arc', x: hero.x + 90, y: hero.y - 160, life: 0.32 }); this.camShake = Math.max(this.camShake || 0, 16); if (inRange) this.addFloat(e.x + 20, e.y - 380, 'VIPLASH!', '#ffffff', 22); }
        else if (m.fx === 'bolt' && inRange) { addFx({ type: 'bolt', x: hero.x + 70, y: hero.y - 210, tx: body.x, ty: body.y, life: 0.7 }); addFx({ type: 'handglow', x: body.x, y: body.y, life: 0.5 }); }
        else if (m.fx === 'tracer' && inRange) { addFx({ type: 'muzzle', x: hand.x + 36, y: hand.y - 4, life: 0.22 }); addFx({ type: 'tracer', x: hand.x + 44, y: hand.y - 4, tx: face.x, ty: face.y, life: 0.3 }); this.playBlockClang && 0; this.camShake = Math.max(this.camShake || 0, 14); this.addFloat(e.x + 10, e.y - 400, '¡TÁCTICA!', '#ffe082', 24); }
        else if (m.fx === 'tracer') { addFx({ type: 'muzzle', x: hand.x + 36, y: hand.y - 4, life: 0.22 }); }
        else if (m.fx === 'sand' && inRange) { addFx({ type: 'sandspray', x: hand.x, y: hand.y + 10, tx: face.x, ty: face.y, life: 0.7 }); addFx({ type: 'dust', x: face.x, y: face.y, life: 1.3 }); addFx({ type: 'dust', x: hero.x + 40, y: hero.y - 10, life: 0.9 }); this.addFloat(e.x, e.y - 400, '¡CEGADO!', '#e6c88a', 24); this.camShake = Math.max(this.camShake || 0, 8); }
        else if (m.fx === 'flame' && inRange) { addFx({ type: 'flamecone', x: hero.x + 62, y: hero.y - 238, tx: body.x, ty: body.y - 20, life: 0.8 }); addFx({ type: 'burn', x: body.x, y: body.y, life: 1.6 }); }
        else if (m.fx === 'roar' && inRange) {
            // fem snabba slag i rad medan hon skriker
            [0.12, 0.24, 0.36, 0.48].forEach((d, i) => setTimeout(() => {
                if (this.phase !== 'fighting' || !this.enemy || this.enemy !== e) return;
                addFx({ type: 'hit', x: e.x - 20 + (i % 2 ? 22 : -14), y: e.y - 210 + (i % 3) * 16, rot: i * 0.5, life: 0.28 });
                this.hitStop = Math.max(this.hitStop || 0, 0.035); this.camShake = Math.max(this.camShake || 0, 9);
                if (this.playBoneCrunch) this.playBoneCrunch(i % 2 === 0);
                if (e.hp > 60) { e.hp = Math.max(60, e.hp - 5); this.addFloat(e.x + (i % 2 ? 40 : -30), e.y - 250 - i * 14, '-5', '#ff8a80', 18); this.updateTopBars && this.updateTopBars(); }
                if (this.spawnGore) this.spawnGore(e.x - 20, e.y - 200, 8, false, 1);
            }, d * 1000));
        }
        return r;
    };

    // När en ny strid börjar ska specialdragen vara redo igen
    const origSwitch = EM.switchFighter;
    if (origSwitch) EM.switchFighter = function () { if (this.hero) this.hero._spec = null; EM._fx.length = 0; return origSwitch.apply(this, arguments); };
})();
