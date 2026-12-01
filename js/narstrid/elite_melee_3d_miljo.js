// === DEL 12: NY 3D-MILJÖ, LJUS, BLOD & BILDKÄNSLA (elite_melee_3d_miljo.js) ===
// Laddas sist (efter elite_melee_3d_figurer.js). Kopplas in via krokar i elite_melee_webgl_stage.js:
//   buildStageEnvironment(scene, renderer, camera)  – bygger katakomberna OCH pampas (växlar efter biom)
//   buildGoreSystems(scene)                         – blod, pölar, köttbitar, benflisor, blodånga
//   beforeWebGLRender(dt, now, camera)              – körs varje bildruta precis före renderingen
//
// Katakomberna: målad benhusvägg med dödskallar i nischer, stenpelare med facklor, rötter och
// kedjor uppifrån, högar av skallar, våta golvplattor med vattenpölar, damm i ljusstrålar.
// Pampas: blodröd skymning med måne, horisont med ombúträd och estancia, vajande cortaderagräs,
// lägereld, gaucho-grav med kors och hatt, koskalle.
// Ljus: varmt nyckelljus med mjuka skuggor, kallt kantljus bakifrån, fladdrande facklor.
// Blod: droppar som sträcks ut i fartriktningen och lägger sig som pölar på golvet (stannar kvar),
// köttbitar och benflisor som studsar, blodånga, och vid riktigt hårda träffar: blod på "kameran".
// Kvalitetsregulator: sänker upplösning och stänger av skuggor om telefonen inte hinner med.

window.EliteMelee = window.EliteMelee || {};

(function () {
    'use strict';
    const EM = window.EliteMelee;
    const TAU = Math.PI * 2;
    const FLOOR_Y = -2.4;
    let T = null;
    const F = () => EM._fig; // hjälpfunktioner från figurmodulen

    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    // ───────────────────────── MÅLADE TEXTURER ─────────────────────────
    function paintCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; }
    function texFrom(canvas, color, repeat) {
        const t = new T.CanvasTexture(canvas);
        if (color !== false) t.encoding = T.sRGBEncoding;
        t.wrapS = t.wrapT = repeat ? T.RepeatWrapping : T.ClampToEdgeWrapping;
        if (repeat) t.repeat.set(repeat[0], repeat[1]);
        t.anisotropy = 4;
        return t;
    }
    // Brusbild i låg upplösning (snabbt), skalas upp mjukt
    function noiseCanvas(w, h, seed, scale, oct, fn) {
        const fbm = F().fbm;
        return paintCanvas(w, h, (g) => {
            const img = g.createImageData(w, h), d = img.data;
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const n = fbm(x / w * scale, y / h * scale, seed, oct || 4);
                const c = fn ? fn(n, x / w, y / h) : [n * 255, n * 255, n * 255];
                const i = (y * w + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3] === undefined ? 255 : c[3];
            }
            g.putImageData(img, 0, 0);
        });
    }

    // En dödskalle i 2D (för benhusväggen)
    function paintSkull(g, x, y, s, r, lit) {
        g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.4);
        const base = `rgb(${190 + r() * 30 | 0},${172 + r() * 25 | 0},${132 + r() * 20 | 0})`;
        g.fillStyle = base;
        g.beginPath(); g.ellipse(0, -s * 0.1, s * 0.5, s * 0.46, 0, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(0, s * 0.25, s * 0.32, s * 0.24, 0, 0, TAU); g.fill();
        const sh = g.createRadialGradient(-s * 0.15, -s * 0.25, s * 0.05, 0, 0, s * 0.6);
        sh.addColorStop(0, `rgba(255,240,210,${0.25 * lit})`); sh.addColorStop(1, 'rgba(20,10,5,0.55)');
        g.fillStyle = sh; g.beginPath(); g.ellipse(0, 0, s * 0.52, s * 0.6, 0, 0, TAU); g.fill();
        g.fillStyle = '#0d0806';
        g.beginPath(); g.ellipse(-s * 0.18, s * 0.02, s * 0.13, s * 0.15, 0.2, 0, TAU); g.fill();
        g.beginPath(); g.ellipse(s * 0.18, s * 0.02, s * 0.13, s * 0.15, -0.2, 0, TAU); g.fill();
        g.beginPath(); g.moveTo(0, s * 0.12); g.lineTo(-s * 0.06, s * 0.26); g.lineTo(s * 0.06, s * 0.26); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(30,18,10,0.8)'; g.lineWidth = Math.max(1, s * 0.03);
        for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * s * 0.06, s * 0.32); g.lineTo(i * s * 0.06, s * 0.44); g.stroke(); }
        g.restore();
    }

    // Benhusväggen: stenblock, valv med dödskallar och ben, rötter, mossa, fuktfläckar
    function paintCatacombWall() {
        const rng = F().rng(1864);
        const W = 2048, H = 1024;
        const low = noiseCanvas(256, 128, 5, 8, 5, (n) => [40 + n * 40, 34 + n * 34, 28 + n * 28]);
        return paintCanvas(W, H, (g) => {
            g.imageSmoothingEnabled = true; g.drawImage(low, 0, 0, W, H);
            // stenblock i rader
            let y = 0;
            while (y < H) {
                const rh = 70 + rng() * 50; let x = -rng() * 120;
                while (x < W) {
                    const bw = 110 + rng() * 170;
                    const v = 44 + rng() * 30;
                    g.fillStyle = `rgb(${v + 8 | 0},${v | 0},${v - 8 | 0})`;
                    g.fillRect(x + 3, y + 3, bw - 6, rh - 6);
                    const gr = g.createLinearGradient(x, y, x + bw * 0.4, y + rh);
                    gr.addColorStop(0, 'rgba(255,235,200,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.25)');
                    g.fillStyle = gr; g.fillRect(x + 3, y + 3, bw - 6, rh - 6);
                    // fläckar och sprickor
                    for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(${rng() < 0.5 ? '0,0,0' : '90,80,60'},${0.1 + rng() * 0.15})`; g.beginPath(); g.arc(x + rng() * bw, y + rng() * rh, 2 + rng() * 9, 0, TAU); g.fill(); }
                    if (rng() < 0.35) { g.strokeStyle = 'rgba(10,6,4,0.7)'; g.lineWidth = 1.5; g.beginPath(); let cx = x + rng() * bw, cy = y + 4; g.moveTo(cx, cy); for (let k = 0; k < 4; k++) { cx += (rng() - 0.5) * 30; cy += rh / 4; g.lineTo(cx, cy); } g.stroke(); }
                    x += bw;
                }
                // fog mellan raderna
                g.fillStyle = 'rgba(12,9,7,0.9)'; g.fillRect(0, y + rh - 3, W, 5);
                y += rh;
            }
            // tre valv med ossuarium (stora mörka bågar fyllda med dödskallar)
            [[330, 440, 230], [1024, 400, 280], [1718, 440, 230]].forEach(([cx, top, rw], ai) => {
                const bottom = 900;
                g.save();
                g.beginPath(); g.moveTo(cx - rw, bottom); g.lineTo(cx - rw, top + rw * 0.55); g.quadraticCurveTo(cx - rw, top - rw * 0.25, cx, top - rw * 0.3); g.quadraticCurveTo(cx + rw, top - rw * 0.25, cx + rw, top + rw * 0.55); g.lineTo(cx + rw, bottom); g.closePath();
                g.fillStyle = '#0b0705'; g.fill();
                g.clip();
                // rader av skallar med lårben emellan
                const sr = F().rng(77 + ai);
                for (let row = 0; row < 22; row++) {
                    const yy = bottom - 16 - row * 25;
                    if (row % 3 === 2) {
                        for (let xx = cx - rw; xx < cx + rw; xx += 13) { g.fillStyle = `rgb(${120 + sr() * 30 | 0},${104 + sr() * 25 | 0},${78 + sr() * 20 | 0})`; g.beginPath(); g.ellipse(xx + 6, yy, 8, 4, sr() * 0.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(xx, yy + 2, 13, 2); }
                    } else {
                        for (let xx = cx - rw + (row % 2) * 11; xx < cx + rw; xx += 22) paintSkull(g, xx + 11, yy, 18 + sr() * 4, sr, 0.8 - row * 0.03);
                    }
                }
                // mörker uppåt i valvet
                const dg = g.createLinearGradient(0, top - rw * 0.3, 0, bottom);
                dg.addColorStop(0, 'rgba(5,3,2,0.97)'); dg.addColorStop(0.5, 'rgba(5,3,2,0.62)'); dg.addColorStop(1, 'rgba(5,3,2,0.42)');
                g.fillStyle = dg; g.fillRect(cx - rw, top - rw * 0.4, rw * 2, bottom - top + rw);
                g.restore();
                // valvbåge i huggen sten
                g.strokeStyle = '#5a5040'; g.lineWidth = 22;
                g.beginPath(); g.moveTo(cx - rw - 8, bottom); g.lineTo(cx - rw - 8, top + rw * 0.55); g.quadraticCurveTo(cx - rw - 8, top - rw * 0.28 - 10, cx, top - rw * 0.32 - 10); g.quadraticCurveTo(cx + rw + 8, top - rw * 0.28 - 10, cx + rw + 8, top + rw * 0.55); g.lineTo(cx + rw + 8, bottom); g.stroke();
                g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 4; g.stroke();
            });
            // rötter och mossa uppifrån (djungeln tränger in)
            for (let i = 0; i < 26; i++) {
                let x = rng() * W, yy = 0; const len = 150 + rng() * 420;
                g.strokeStyle = `rgba(${40 + rng() * 20 | 0},${32 + rng() * 15 | 0},${18},${0.85})`; g.lineWidth = 3 + rng() * 8; g.lineCap = 'round';
                g.beginPath(); g.moveTo(x, yy);
                for (let k = 0; k < 8; k++) { x += (rng() - 0.5) * 40; yy += len / 8; g.lineTo(x, yy); g.lineWidth *= 0.88; }
                g.stroke();
            }
            for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(${50 + rng() * 30 | 0},${70 + rng() * 40 | 0},${30 + rng() * 15 | 0},${0.12 + rng() * 0.2})`; g.beginPath(); g.arc(rng() * W, rng() * 260, 6 + rng() * 26, 0, TAU); g.fill(); }
            // fuktränder och gamla blodsmetor
            for (let i = 0; i < 30; i++) { const x = rng() * W; const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,0.0)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0.05)'); g.fillStyle = gr; g.fillRect(x, rng() * 200, 6 + rng() * 18, H); }
            for (let i = 0; i < 7; i++) { const x = rng() * W, yy = 550 + rng() * 380; g.fillStyle = 'rgba(70,6,6,0.5)'; g.beginPath(); g.ellipse(x, yy, 20 + rng() * 40, 8 + rng() * 14, rng(), 0, TAU); g.fill(); for (let k = 0; k < 4; k++) { g.fillRect(x - 20 + rng() * 40, yy, 3, 30 + rng() * 80); } }
            // golvkant (mörkt nertill)
            const fg = g.createLinearGradient(0, H * 0.82, 0, H); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = fg; g.fillRect(0, H * 0.82, W, H * 0.18);
        });
    }

    // Golvplattor i lera med pölar. Returnerar färg + grovhet (pölar = blanka)
    function paintCatacombFloor() {
        const rng = F().rng(42);
        const W = 1024, H = 1024;
        const puddles = noiseCanvas(128, 128, 9, 4, 4);
        const col = paintCanvas(W, H, (g) => {
            g.drawImage(noiseCanvas(128, 128, 3, 6, 5, (n) => [44 + n * 30, 36 + n * 24, 28 + n * 18]), 0, 0, W, H);
            // stenplattor
            for (let y = 0; y < H; y += 128) for (let x = -(y / 128 % 2) * 64; x < W; x += 128 + (rng() * 40 | 0)) {
                const v = 50 + rng() * 26;
                g.fillStyle = `rgba(${v + 6 | 0},${v | 0},${v - 6 | 0},0.85)`;
                g.beginPath(); g.moveTo(x + 6 + rng() * 6, y + 6); g.lineTo(x + 122 - rng() * 6, y + 6 + rng() * 4); g.lineTo(x + 122, y + 122 - rng() * 6); g.lineTo(x + 6, y + 122); g.closePath(); g.fill();
                const gr = g.createLinearGradient(x, y, x + 128, y + 128); gr.addColorStop(0, 'rgba(255,230,190,0.08)'); gr.addColorStop(1, 'rgba(0,0,0,0.2)'); g.fillStyle = gr; g.fill();
            }
            // lera i fogarna, fläckar
            for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${20 + rng() * 20 | 0},${14 + rng() * 14 | 0},${8},${0.25 + rng() * 0.35})`; g.beginPath(); g.arc(rng() * W, rng() * H, 2 + rng() * 10, 0, TAU); g.fill(); }
            // vattenpölar (mörkare)
            g.globalCompositeOperation = 'multiply';
            g.drawImage(paintCanvas(128, 128, (pg) => { const d = puddles.getContext('2d').getImageData(0, 0, 128, 128); const o = pg.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { const k = Math.max(0, Math.min(1, (d.data[i] - 135) / 40)); const p = 255 - k * 120; o.data[i] = p; o.data[i + 1] = p; o.data[i + 2] = p; o.data[i + 3] = 255; } pg.putImageData(o, 0, 0); }), 0, 0, W, H);
            g.globalCompositeOperation = 'source-over';
        });
        const rough = paintCanvas(256, 256, (g) => {
            const d = puddles.getContext('2d').getImageData(0, 0, 128, 128);
            const o = g.createImageData(128, 128);
            for (let i = 0; i < d.data.length; i += 4) { const k = Math.max(0, Math.min(1, (d.data[i] - 135) / 40)); const p = 215 - k * 150; o.data[i] = p; o.data[i + 1] = p; o.data[i + 2] = p; o.data[i + 3] = 255; }
            const tmp = paintCanvas(128, 128, (tg) => tg.putImageData(o, 0, 0));
            g.drawImage(tmp, 0, 0, 256, 256);
        });
        return { col, rough };
    }

    // Pampas-himmel: blodröd skymning, mörka moln, stor blek måne, stjärnor
    function paintPampasSky() {
        const rng = F().rng(1865);
        const W = 2048, H = 1024;
        return paintCanvas(W, H, (g) => {
            const gr = g.createLinearGradient(0, 0, 0, H);
            gr.addColorStop(0.0, '#07050f'); gr.addColorStop(0.35, '#1d0f24'); gr.addColorStop(0.62, '#4a1626'); gr.addColorStop(0.8, '#9a2a1c'); gr.addColorStop(0.9, '#d8582a'); gr.addColorStop(1.0, '#f08a3a');
            g.fillStyle = gr; g.fillRect(0, 0, W, H);
            for (let i = 0; i < 380; i++) { const y = rng() * H * 0.5; g.fillStyle = `rgba(255,250,235,${(0.2 + rng() * 0.7) * (1 - y / (H * 0.5))})`; g.fillRect(rng() * W, y, 1 + (rng() < 0.08 ? 1 : 0), 1 + (rng() < 0.08 ? 1 : 0)); }
            // måne
            const mx = 1520, my = 250, mr = 70;
            const halo = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 4); halo.addColorStop(0, 'rgba(255,230,200,0.35)'); halo.addColorStop(1, 'rgba(255,230,200,0)');
            g.fillStyle = halo; g.fillRect(mx - mr * 4, my - mr * 4, mr * 8, mr * 8);
            const mg = g.createRadialGradient(mx - 15, my - 15, 5, mx, my, mr); mg.addColorStop(0, '#fff6e4'); mg.addColorStop(1, '#e6cfae');
            g.fillStyle = mg; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
            for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(150,120,95,0.25)'; g.beginPath(); g.arc(mx - 40 + rng() * 80, my - 40 + rng() * 80, 6 + rng() * 14, 0, TAU); g.fill(); }
            // moln, belysta underifrån av den röda horisonten
            for (let i = 0; i < 46; i++) {
                const cx = rng() * W, cy = H * (0.3 + rng() * 0.42), w = 140 + rng() * 380, h = 18 + rng() * 40;
                const cg = g.createLinearGradient(0, cy - h, 0, cy + h);
                cg.addColorStop(0, 'rgba(20,10,22,0.0)'); cg.addColorStop(0.5, `rgba(${30 + rng() * 20 | 0},12,24,0.75)`); cg.addColorStop(1, `rgba(${150 + rng() * 60 | 0},50,30,0.55)`);
                g.fillStyle = cg; g.beginPath(); g.ellipse(cx, cy, w, h, 0, 0, TAU); g.fill();
            }
        });
    }
    // Horisont: låga kullar, ensamt ombúträd, estancia med ett tänt fönster, staketstolpar
    function paintPampasHorizon() {
        const rng = F().rng(7);
        const W = 2048, H = 256;
        return paintCanvas(W, H, (g) => {
            g.clearRect(0, 0, W, H);
            g.fillStyle = '#120709';
            g.beginPath(); g.moveTo(0, H);
            for (let x = 0; x <= W; x += 32) g.lineTo(x, 170 + Math.sin(x * 0.004) * 18 + Math.sin(x * 0.013 + 2) * 7);
            g.lineTo(W, H); g.closePath(); g.fill();
            // ombú
            const tx = 520, ty = 172;
            g.fillStyle = '#0b0406';
            g.beginPath(); g.moveTo(tx - 14, ty); g.lineTo(tx - 8, ty - 50); g.lineTo(tx + 8, ty - 50); g.lineTo(tx + 18, ty); g.fill();
            for (let i = 0; i < 26; i++) { g.beginPath(); g.ellipse(tx + (rng() - 0.5) * 150, ty - 70 - rng() * 50, 30 + rng() * 30, 16 + rng() * 16, 0, 0, TAU); g.fill(); }
            // estancia
            g.fillRect(1320, 150, 90, 26); g.beginPath(); g.moveTo(1312, 152); g.lineTo(1365, 128); g.lineTo(1418, 152); g.fill();
            g.fillStyle = '#ffb048'; g.fillRect(1352, 158, 9, 8);
            g.fillStyle = 'rgba(255,170,70,0.25)'; g.beginPath(); g.arc(1356, 162, 18, 0, TAU); g.fill();
            g.fillStyle = '#0b0406';
            for (let x = 60; x < W; x += 95 + rng() * 40) { if (x > 440 && x < 620) continue; g.fillRect(x, 168 + Math.sin(x * 0.004) * 18 - 22, 4, 26); }
        });
    }
    function paintPampasGround() {
        const rng = F().rng(99);
        const W = 1024, H = 1024;
        return paintCanvas(W, H, (g) => {
            g.drawImage(noiseCanvas(128, 128, 21, 6, 5, (n) => [34 + n * 24, 28 + n * 20, 18 + n * 10]), 0, 0, W, H);
            for (let i = 0; i < 5000; i++) {
                const x = rng() * W, y = rng() * H, l = 6 + rng() * 14;
                g.strokeStyle = `rgba(${70 + rng() * 50 | 0},${64 + rng() * 40 | 0},${30 + rng() * 18 | 0},${0.3 + rng() * 0.35})`;
                g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rng() - 0.5) * 6, y - l); g.stroke();
            }
            for (let i = 0; i < 80; i++) { g.fillStyle = `rgba(30,18,10,${0.2 + rng() * 0.3})`; g.beginPath(); g.ellipse(rng() * W, rng() * H, 10 + rng() * 40, 6 + rng() * 20, rng(), 0, TAU); g.fill(); }
        });
    }
    // Lågan på en fackla / lägereld
    function flameTexture() {
        return paintCanvas(64, 128, (g, w, h) => {
            const gr = g.createRadialGradient(32, 92, 2, 32, 80, 60);
            gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.18, 'rgba(255,210,110,0.95)'); gr.addColorStop(0.45, 'rgba(255,110,30,0.6)'); gr.addColorStop(1, 'rgba(160,20,0,0)');
            g.fillStyle = gr;
            g.beginPath(); g.moveTo(32, 4); g.bezierCurveTo(54, 50, 60, 96, 32, 124); g.bezierCurveTo(4, 96, 10, 50, 32, 4); g.fill();
        });
    }
    function softDot(r, g, b) {
        return paintCanvas(64, 64, (c) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(${r},${g},${b},1)`); gr.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = gr; c.fillRect(0, 0, 64, 64); });
    }
    // Fyra blodstänk i en 2x2-atlas (för golvpölarna)
    function splatAtlas() {
        const rng = F().rng(666);
        return paintCanvas(512, 512, (g) => {
            for (let k = 0; k < 4; k++) {
                const ox = (k % 2) * 256 + 128, oy = Math.floor(k / 2) * 256 + 128;
                g.fillStyle = '#fff';
                const n = 14 + (rng() * 8 | 0);
                g.beginPath();
                for (let i = 0; i <= n; i++) { const a = i / n * TAU, r = 46 + rng() * 34; const px = ox + Math.cos(a) * r, py = oy + Math.sin(a) * r; if (i === 0) g.moveTo(px, py); else g.lineTo(px, py); }
                g.closePath(); g.fill();
                for (let i = 0; i < 22; i++) { const a = rng() * TAU, d = 60 + rng() * 60, r = 3 + rng() * 10; g.beginPath(); g.arc(ox + Math.cos(a) * d, oy + Math.sin(a) * d, r, 0, TAU); g.fill(); }
                for (let i = 0; i < 6; i++) { const a = rng() * TAU; g.save(); g.translate(ox, oy); g.rotate(a); g.fillRect(40, -3, 70 + rng() * 40, 6); g.restore(); }
            }
        });
    }

    // ───────────────────────── MILJÖ ─────────────────────────
    EM.buildStageEnvironment = function (scene, renderer, camera) {
        T = window.THREE; F().setThree(T);
        const M = F().getMats();
        const { G, PB, sph, cyl, lathe, tube } = F();
        const env = this._env = { t: 0, biome: null };

        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = T.PCFSoftShadowMap;
        renderer.toneMappingExposure = 0.98;

        // Miljökarta för reflexer i metall, blod och ögon (mörk, varm/kall)
        try {
            const pm = new T.PMREMGenerator(renderer);
            const es = new T.Scene(); es.background = new T.Color(0x120c0a);
            const panel = (c, x, y, z, s) => { const m = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
            panel(0x9a5a24, -6, 3, 6, 5); panel(0x6a2a10, 6, 2, 5, 4); panel(0x2a2228, 0, 4, -8, 6); panel(0x4a3a30, 0, 9, 0, 8);
            env.envTex = pm.fromScene(es, 0.05).texture;
            scene.environment = env.envTex;
            pm.dispose();
        } catch (e) { console.warn('Ingen miljökarta:', e); }

        // ── LJUS (delas av båda biomen, flyttas och färgas om) ──
        env.hemi = new T.HemisphereLight(0x5a4030, 0x0c0705, 0.55); scene.add(env.hemi);
        env.key = new T.SpotLight(0xffb878, 2.6, 40, 0.5, 0.85, 1.0);
        env.key.position.set(-4.5, 6.5, 7.5); env.key.target.position.set(0, -1.6, 0);
        env.key.castShadow = true; env.key.shadow.mapSize.set(1024, 1024); env.key.shadow.bias = -0.0006; env.key.shadow.normalBias = 0.025;
        env.key.shadow.camera.near = 3; env.key.shadow.camera.far = 25;
        scene.add(env.key); scene.add(env.key.target);
        env.rim = new T.DirectionalLight(0x86a4ff, 1.1); env.rim.position.set(3, 4, -6); scene.add(env.rim);
        env.torchL = new T.PointLight(0xff8a2a, 1.8, 11, 2); scene.add(env.torchL);
        env.torchR = new T.PointLight(0xff7a20, 1.8, 11, 2); scene.add(env.torchR);
        env.flash = new T.PointLight(0xff2a1a, 0, 9, 2); env.flash.position.set(0, -0.5, 2.2); scene.add(env.flash);

        // ── KATAKOMBERNA ──
        const J = env.jungle = new T.Group(); scene.add(J);
        const wallCanvas = paintCatacombWall();
        const wallTex = texFrom(wallCanvas);
        const wallBump = texFrom(wallCanvas, false); // samma målning som relief
        const wall = new T.Mesh(new T.PlaneGeometry(30, 15), new T.MeshStandardMaterial({ color: F().C('#b8aca0'), map: wallTex, bumpMap: wallBump, bumpScale: 0.06, roughness: 0.92, metalness: 0 }));
        wall.position.set(0, 4.75, -2.7); wall.receiveShadow = true; J.add(wall);
        const fl = paintCatacombFloor();
        const floorMat = new T.MeshStandardMaterial({ color: F().C('#9a8a78'), map: texFrom(fl.col, true, [4, 2]), roughnessMap: texFrom(fl.rough, false, [4, 2]), bumpMap: texFrom(fl.col, false, [4, 2]), bumpScale: 0.05, roughness: 1.0, metalness: 0.0, envMapIntensity: 0.45 });
        const floor = new T.Mesh(new T.PlaneGeometry(40, 16), floorMat);
        floor.rotation.x = -Math.PI / 2; floor.position.set(0, FLOOR_Y, 5.2); floor.receiveShadow = true; J.add(floor);
        // pelare med facklor
        const stone = new T.MeshStandardMaterial({ color: F().C('#8a8070'), map: texFrom(noiseCanvas(128, 128, 13, 6, 5, (n) => [150 + n * 80, 140 + n * 76, 120 + n * 64]), true, [2, 4]), roughness: 0.9 });
        const colProf = [[0, 0], [0.62, 0], [0.62, 0.2], [0.52, 0.28], [0.46, 0.4], [0.42, 1.2], [0.4, 4.0], [0.42, 6.6], [0.5, 6.8], [0.62, 6.9], [0.62, 7.1], [0, 7.1]];
        env.torchPos = [];
        [[-4.9, -1.95], [4.9, -1.95]].forEach(([x, z], i) => {
            const c = new T.Mesh(lathe(colProf, 18), stone); c.position.set(x, FLOOR_Y, z); c.castShadow = true; c.receiveShadow = true; J.add(c);
            // fackelhållare + fackla
            const pb = new PB();
            pb.add(G(new T.BoxGeometry(0.06, 0.06, 0.5)).tr(0, 0.55, 0.62), M.darkIron());
            pb.add(G(new T.TorusGeometry(0.07, 0.015, 5, 12)).rx(Math.PI / 2).tr(0, 0.6, 0.85), M.darkIron());
            pb.add(G(cyl(0.035, 0.03, 0.55, 8)).rz(0.18 * (i ? -1 : 1)).tr(0, 0.82, 0.86), M.leather('#3a2414'));
            pb.add(G(sph(0.06, 8, 6)).sc(1, 1.3, 1).tr(0.05 * (i ? 1 : -1), 1.08, 0.86), M.cloth('#2a1a10'));
            const tg = new T.Group(); tg.position.set(x, 0.0, z); pb.build(tg); J.add(tg);
            env.torchPos.push([x + 0.05 * (i ? 1 : -1), 1.18, z + 0.86]);
        });
        // lågor (två lager sprites per fackla)
        const flameTex = texFrom(flameTexture());
        env.flames = [];
        env.torchPos.forEach((p) => {
            const outer = new T.Sprite(new T.SpriteMaterial({ map: flameTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: 0xffb070 }));
            outer.scale.set(0.42, 0.75, 1); outer.position.set(p[0], p[1] + 0.22, p[2]); J.add(outer);
            const inner = new T.Sprite(new T.SpriteMaterial({ map: flameTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: 0xfff0c0 }));
            inner.scale.set(0.2, 0.38, 1); inner.position.set(p[0], p[1] + 0.12, p[2] + 0.01); J.add(inner);
            const glow = new T.Sprite(new T.SpriteMaterial({ map: texFrom(softDot(255, 140, 50)), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.35 }));
            glow.scale.set(2.2, 2.2, 1); glow.position.set(p[0], p[1] + 0.2, p[2] - 0.05); J.add(glow);
            env.flames.push({ outer, inner, glow, base: p });
        });
        // högar av dödskallar och ben längs väggens fot
        const skullGeo = F().merge([G(sph(0.13, 10, 8)).sc(1.1, 1, 0.9).g, G(sph(0.085, 8, 6)).sc(0.9, 0.8, 0.85).tr(0.07, -0.08, 0).g]);
        const skulls = new T.InstancedMesh(skullGeo, M.bone(), 90);
        const boneGeo = F().merge([G(cyl(0.03, 0.03, 0.6, 6)).rz(Math.PI / 2).g, G(sph(0.055, 6, 5)).tr(0.3, 0, 0.02).g, G(sph(0.055, 6, 5)).tr(-0.3, 0, -0.02).g]);
        const bones = new T.InstancedMesh(boneGeo, M.bone(), 50);
        const rr = F().rng(3), m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
        for (let i = 0; i < 90; i++) {
            const side = i < 45 ? -1 : 1, k = (i % 45) / 45;
            const x = side * (5.6 + rr() * 3.2), h = Math.max(0, 1 - Math.abs(x - side * 7) / 2.2) * (0.9 + rr() * 0.3);
            v.set(x, FLOOR_Y + 0.1 + rr() * h, -2.55 + rr() * 0.75 * (1 - k * 0.3));
            e.set(rr() * 0.8 - 0.4, side > 0 ? Math.PI + rr() * 1.2 - 0.6 : rr() * 1.2 - 0.6, rr() * 0.6 - 0.3); q.setFromEuler(e);
            const s2 = 0.85 + rr() * 0.4; sc.set(s2, s2, s2); m4.compose(v, q, sc); skulls.setMatrixAt(i, m4);
        }
        for (let i = 0; i < 50; i++) {
            const side = i < 25 ? -1 : 1;
            v.set(side * (5.0 + rr() * 4), FLOOR_Y + 0.05 + rr() * 0.35, -2.5 + rr() * 1.4);
            e.set(rr() * 0.5, rr() * TAU, rr() * 0.6); q.setFromEuler(e); sc.set(1, 1, 1); m4.compose(v, q, sc); bones.setMatrixAt(i, m4);
        }
        skulls.castShadow = bones.castShadow = true; skulls.receiveShadow = bones.receiveShadow = true;
        J.add(skulls, bones);
        // rötter och en kedja som hänger ned i bild uppifrån
        const rootMat = M.leather('#2a1e12');
        const pr = new PB(), r2 = F().rng(11);
        [[-3.3, 0.4], [-1.2, 0.9], [2.1, 0.6], [3.9, 0.2], [0.4, -0.6], [-5.6, -0.4]].forEach(([x, z]) => {
            const pts = []; let px = x, py = 4.2, pz = z;
            const len = 1.6 + r2() * 1.6;
            for (let k = 0; k <= 6; k++) { pts.push([px, py, pz]); px += (r2() - 0.5) * 0.3; py -= len / 6; pz += (r2() - 0.5) * 0.2; }
            pr.add(tube(pts, 0.035 + r2() * 0.03, 20, 5), rootMat);
            const pts2 = pts.slice(2).map(p => [p[0] + 0.1, p[1] - 0.1, p[2]]); pts2[pts2.length - 1][0] += 0.25;
            pr.add(tube(pts2, 0.015, 12, 4), rootMat);
        });
        for (let k = 0; k < 18; k++) pr.add(G(new T.TorusGeometry(0.055, 0.012, 4, 8)).ry(k % 2 ? Math.PI / 2 : 0).tr(1.15, 4.1 - k * 0.1, -0.2), M.darkIron());
        pr.add(G(new T.TorusGeometry(0.1, 0.018, 5, 12, Math.PI * 1.4)).rz(-0.6).tr(1.2, 2.25, -0.2), M.darkIron());
        pr.build(J, { noReceive: true });
        // damm i ljuset
        const dustN = 260, dpos = new Float32Array(dustN * 3);
        for (let i = 0; i < dustN; i++) { dpos[i * 3] = (rr() - 0.5) * 14; dpos[i * 3 + 1] = FLOOR_Y + rr() * 5.5; dpos[i * 3 + 2] = -2.2 + rr() * 4.5; }
        const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dpos, 3));
        env.dust = new T.Points(dg, new T.PointsMaterial({ size: 0.035, map: texFrom(softDot(255, 220, 170)), color: 0xffd2a0, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false }));
        J.add(env.dust);
        // ljusstrålar genom sprickor i taket
        const shaftTex = texFrom(paintCanvas(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,220,170,0.55)'); gr.addColorStop(1, 'rgba(255,220,170,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const sg = g.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, 'rgba(0,0,0,1)'); sg.addColorStop(0.5, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = sg; g.fillRect(0, 0, w, h); }));
        env.shafts = [];
        [[-2.6, -1.6, 0.35], [3.0, -1.2, -0.3]].forEach(([x, z, rot]) => {
            const s = new T.Mesh(new T.PlaneGeometry(1.4, 7.5), new T.MeshBasicMaterial({ map: shaftTex, transparent: true, opacity: 0.14, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
            s.position.set(x, 1.2, z); s.rotation.z = rot; J.add(s); env.shafts.push(s);
        });
        // golvdimma
        const mistTex = texFrom(noiseCanvas(128, 64, 17, 4, 4, (n, u, v) => [255, 255, 255, Math.max(0, n - 0.35) * 255 * Math.sin(v * Math.PI) * Math.min(1, u * 4, (1 - u) * 4)]));
        env.mist = [];
        for (let i = 0; i < 3; i++) {
            const m = new T.Mesh(new T.PlaneGeometry(9, 2.2), new T.MeshBasicMaterial({ map: mistTex, color: 0x9a8a7a, transparent: true, opacity: 0.22, depthWrite: false }));
            m.position.set(-4 + i * 4, FLOOR_Y + 0.45, -1.6 + i * 0.9); J.add(m); env.mist.push(m);
        }

        // ── PAMPAS ──
        const P = env.pampas = new T.Group(); P.visible = false; scene.add(P);
        const sky = new T.Mesh(new T.PlaneGeometry(160, 80), new T.MeshBasicMaterial({ map: texFrom(paintPampasSky()), fog: false, depthWrite: false }));
        sky.position.set(0, 14, -45); P.add(sky);
        const hor = new T.Mesh(new T.PlaneGeometry(110, 13.75), new T.MeshBasicMaterial({ map: texFrom(paintPampasHorizon()), transparent: true, fog: false, depthWrite: false }));
        hor.position.set(0, 1.9, -28); P.add(hor);
        const gTex = texFrom(paintPampasGround(), true, [10, 5]);
        const ground = new T.Mesh(new T.PlaneGeometry(90, 40), new T.MeshStandardMaterial({ map: gTex, bumpMap: gTex, bumpScale: 0.04, roughness: 0.95 }));
        ground.rotation.x = -Math.PI / 2; ground.position.set(0, FLOOR_Y, -8); ground.receiveShadow = true; P.add(ground);
        // cortadera-tuvor (instansierade, vajar i vinden via shader)
        const blades = [];
        const br = F().rng(5);
        for (let b = 0; b < 16; b++) {
            const a = br() * TAU, lean = 0.2 + br() * 0.35, h = 1.0 + br() * 0.9;
            const geo = new T.PlaneGeometry(0.05, h, 1, 4); geo.translate(0, h / 2, 0);
            const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i) / h; pa.setZ(i, pa.getZ(i) + y * y * lean * h); pa.setX(i, pa.getX(i) * (1 - y * 0.9)); }
            geo.rotateY(a); blades.push(geo);
        }
        const grassGeo = F().merge(blades);
        const plumeGeo = F().merge([0, 1].map(i => { const a = i * 2.6 + 0.4, h = 1.75 + i * 0.2; return G(sph(0.06, 8, 8)).sc(1, 5.2, 1).rz(0.25 * (i ? 1 : -1)).tr(Math.cos(a) * 0.12, h, Math.sin(a) * 0.12).g; }).concat([0, 1].map(i => { const a = i * 2.6 + 0.4, h = 1.6 + i * 0.2; return G(cyl(0.007, 0.01, h, 4)).tr(Math.cos(a) * 0.1, h / 2, Math.sin(a) * 0.1).g; })));
        env.windU = { value: 0 };
        const windify = (mat, amt) => { mat.onBeforeCompile = (sh) => { sh.uniforms.uTime = env.windU; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n float wph = instanceMatrix[3].x * 0.6 + instanceMatrix[3].z * 0.4;\n transformed.x += sin(uTime * 1.6 + wph) * ${amt.toFixed(3)} * position.y * position.y;\n transformed.z += cos(uTime * 1.1 + wph) * ${(amt * 0.4).toFixed(3)} * position.y * position.y;`); }; return mat; };
        const grassMat = windify(new T.MeshStandardMaterial({ color: F().C('#6e6a3e'), roughness: 0.9, side: T.DoubleSide }), 0.06);
        const plumeMat = windify(new T.MeshStandardMaterial({ color: F().C('#b9aa8c'), roughness: 0.95 }), 0.06);
        const NG = 70;
        const grass = new T.InstancedMesh(grassGeo, grassMat, NG), plumes = new T.InstancedMesh(plumeGeo, plumeMat, NG);
        for (let i = 0; i < NG; i++) {
            let x, z;
            if (i < 8) { x = (i < 4 ? -1 : 1) * (4.3 + br() * 2.5); z = 2.4 + br() * 1.8; }
            else { x = (br() - 0.5) * 34; z = -2.2 - br() * 14; }
            const s2 = 0.8 + br() * 0.6;
            v.set(x, FLOOR_Y, z); q.setFromEuler(e.set(0, br() * TAU, 0)); sc.set(s2, s2 * (0.85 + br() * 0.4), s2); m4.compose(v, q, sc);
            grass.setMatrixAt(i, m4); plumes.setMatrixAt(i, m4);
        }
        grass.castShadow = plumes.castShadow = true;
        P.add(grass, plumes);
        // lägereld med stenar och vedträn
        const fireP = [6.2, FLOOR_Y, -3.6];
        const pf = new PB(), rockMat = new T.MeshStandardMaterial({ color: F().C('#3a3530'), roughness: 0.9 });
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; pf.add(G(sph(0.14, 8, 6)).sc(1.2, 0.7, 1).tr(fireP[0] + Math.cos(a) * 0.5, fireP[1] + 0.07, fireP[2] + Math.sin(a) * 0.5), rockMat); }
        for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; pf.add(G(cyl(0.05, 0.06, 0.8, 6)).rz(Math.PI / 2 - 0.3).ry(a).tr(fireP[0], fireP[1] + 0.15, fireP[2]), M.leather('#2a1a0e')); }
        pf.build(P);
        env.fire = [];
        for (let i = 0; i < 3; i++) {
            const s = new T.Sprite(new T.SpriteMaterial({ map: flameTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true, color: i ? 0xffa050 : 0xfff0c0 }));
            s.position.set(fireP[0] + (i - 1) * 0.15, fireP[1] + 0.45, fireP[2]); s.scale.set(0.5, 0.9, 1); P.add(s); env.fire.push(s);
        }
        env.firePos = [fireP[0], fireP[1] + 0.6, fireP[2]];
        // gaucho-grav: träkors med hatt, och en koskalle
        const pg = new PB();
        pg.add(G(new T.BoxGeometry(0.09, 1.5, 0.09)).tr(-6.6, FLOOR_Y + 0.75, -3.4), M.leather('#3a2a1a'));
        pg.add(G(new T.BoxGeometry(0.7, 0.08, 0.08)).tr(-6.6, FLOOR_Y + 1.15, -3.4), M.leather('#3a2a1a'));
        pg.add(G(cyl(0.3, 0.3, 0.015, 20)).rz(0.2).tr(-6.6, FLOOR_Y + 1.55, -3.4), M.cloth('#16110e'));
        pg.add(G(lathe([[0.13, 0], [0.12, 0.1], [0, 0.11]], 14)).rz(0.2).tr(-6.6, FLOOR_Y + 1.56, -3.4), M.cloth('#16110e'));
        pg.add(G(new T.SphereGeometry(0.6, 10, 6, 0, TAU, 0, Math.PI / 2)).sc(1.4, 0.35, 0.8).tr(-6.6, FLOOR_Y, -3.0), new T.MeshStandardMaterial({ color: F().C('#3a2a1c'), roughness: 1 }));
        pg.add(G(sph(0.16, 10, 8)).sc(1.4, 0.8, 1).tr(5.0, FLOOR_Y + 0.08, -2.0), M.bone());
        [-1, 1].forEach(s => pg.add(G(new T.ConeGeometry(0.035, 0.3, 6)).rz(s * 1.1).tr(4.85, FLOOR_Y + 0.15, -2.0 + s * 0.12), M.bone()));
        pg.build(P);
        // flygande frön/aska i vinden
        const seedN = 120, spos = new Float32Array(seedN * 3);
        for (let i = 0; i < seedN; i++) { spos[i * 3] = (rr() - 0.5) * 16; spos[i * 3 + 1] = FLOOR_Y + rr() * 4; spos[i * 3 + 2] = -3 + rr() * 5; }
        const sg2 = new T.BufferGeometry(); sg2.setAttribute('position', new T.BufferAttribute(spos, 3));
        env.seeds = new T.Points(sg2, new T.PointsMaterial({ size: 0.04, map: texFrom(softDot(255, 200, 160)), color: 0xffc8a0, transparent: true, opacity: 0.6, blending: T.AdditiveBlending, depthWrite: false }));
        P.add(env.seeds);

        // ── MJUKA KONTAKTSKUGGOR under figurerna (alltid på, även när skuggorna stängs av) ──
        const blobTex = texFrom(softDot(0, 0, 0), false);
        env.blobs = [0, 1, 2].map(() => {
            const m = new T.Mesh(new T.PlaneGeometry(1.6, 0.8), new T.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0.55, depthWrite: false, color: 0x000000 }));
            m.rotation.x = -Math.PI / 2; m.position.y = FLOOR_Y + 0.012; m.renderOrder = 1; scene.add(m); return m;
        });

        this.setStageBiome(this.campaignBiome === 'pampas' ? 'pampas' : 'jungle', scene);
        this.installStageOverlays();
    };

    EM.setStageBiome = function (biome, scene) {
        const env = this._env; if (!env || env.biome === biome) return;
        env.biome = biome;
        scene = scene || this.webglScene;
        const p = biome === 'pampas';
        env.jungle.visible = !p; env.pampas.visible = p;
        if (p) {
            scene.background = new T.Color(0x1a0c14);
            scene.fog = new T.FogExp2(0x2a1218, 0.022);
            env.hemi.color.set(0x7a4a5a); env.hemi.groundColor.set(0x1a0e08); env.hemi.intensity = 0.38;
            env.key.color.set(0xb8c6ff); env.key.intensity = 1.8; env.key.position.set(5, 8, 7);
            env.rim.color.set(0xff5a32); env.rim.intensity = 2.0; env.rim.position.set(-2, 1.5, -8);
            env.torchL.color.set(0xff8a2a); env.torchL.distance = 14; env.torchL.position.set(env.firePos[0], env.firePos[1], env.firePos[2]);
            env.torchR.intensity = 0; env.torchR.position.set(env.firePos[0] - 0.3, env.firePos[1], env.firePos[2] + 0.4);
        } else {
            scene.background = new T.Color(0x070403);
            scene.fog = new T.FogExp2(0x080504, 0.06);
            env.hemi.color.set(0x5a4030); env.hemi.groundColor.set(0x0c0705); env.hemi.intensity = 0.3;
            env.key.color.set(0xffb878); env.key.intensity = 2.5; env.key.position.set(-4.5, 6.5, 7.5);
            env.rim.color.set(0x86a4ff); env.rim.intensity = 1.5; env.rim.position.set(2.5, 1.1, -6); // lågt bakifrån: konturer, inte golvet
            env.torchL.distance = 11; env.torchL.position.set(env.torchPos[0][0], env.torchPos[0][1] + 0.3, env.torchPos[0][2] + 0.2);
            env.torchR.distance = 11; env.torchR.position.set(env.torchPos[1][0], env.torchPos[1][1] + 0.3, env.torchPos[1][2] + 0.2);
        }
    };

    // ───────────────────────── BLOD & GORE ─────────────────────────
    EM.buildGoreSystems = function (scene) {
        T = window.THREE; F().setThree(T);
        const M = F().getMats();
        const { G, sph, cyl } = F();
        const gs = this._gore = {};
        // gamla partikellistor töms (den gamla uppdateringsslingan gör då ingenting)
        this.webglBloodDrops = []; this.webglBoneChunks = []; this.webglSmokePuffs = []; this.webglClothShreds = [];
        // droppar
        const NB = 240;
        gs.drops = new T.InstancedMesh(new T.SphereGeometry(0.014, 7, 5), new T.MeshStandardMaterial({ color: F().C('#420003'), roughness: 0.1, metalness: 0.25 }), NB);
        gs.drops.frustumCulled = false; gs.drops.count = 0;
        gs.d = []; for (let i = 0; i < NB; i++) gs.d.push({ on: false, p: new T.Vector3(), v: new T.Vector3(), s: 1 });
        scene.add(gs.drops);
        // köttbitar och benflisor
        const meat = F().merge([G(sph(0.06, 7, 5)).sc(1.3, 0.8, 1).g, G(sph(0.04, 6, 4)).tr(0.05, 0.02, 0.01).g]);
        const shard = F().merge([G(cyl(0.012, 0.018, 0.18, 5)).g, G(sph(0.025, 6, 4)).tr(0, 0.09, 0).g]);
        gs.meat = new T.InstancedMesh(meat, M.viscera(), 40); gs.meat.frustumCulled = false; gs.meat.count = 0; gs.meat.castShadow = true;
        gs.shard = new T.InstancedMesh(shard, M.bone(), 40); gs.shard.frustumCulled = false; gs.shard.count = 0; gs.shard.castShadow = true;
        gs.c = []; for (let i = 0; i < 80; i++) gs.c.push({ on: false, kind: i < 40 ? 0 : 1, p: new T.Vector3(), v: new T.Vector3(), r: new T.Euler(), vr: new T.Vector3(), rest: 0 });
        scene.add(gs.meat, gs.shard);
        // golvpölar (instansierade, 2x2-atlas, en per instans)
        const NP = 90;
        const atlas = texFrom(splatAtlas(), false);
        const pmat = new T.MeshStandardMaterial({ color: F().C('#4a0205'), alphaMap: atlas, transparent: true, depthWrite: false, roughness: 0.08, metalness: 0.25, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
        const pgeo = new T.PlaneGeometry(1, 1); pgeo.rotateX(-Math.PI / 2);
        const off = new Float32Array(NP * 2);
        pgeo.setAttribute('aSplat', new T.InstancedBufferAttribute(off, 2));
        pmat.onBeforeCompile = (sh) => {
            sh.vertexShader = 'attribute vec2 aSplat;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_UV\n vUv = vUv * 0.5 + aSplat;\n#endif');
        };
        gs.pools = new T.InstancedMesh(pgeo, pmat, NP); gs.pools.frustumCulled = false; gs.pools.count = 0; gs.pools.renderOrder = 2; gs.pools.receiveShadow = true;
        gs.p = []; gs.pNext = 0; gs.NP = NP; gs.off = off;
        scene.add(gs.pools);
        // blodånga
        const mistTex = texFrom(softDot(120, 0, 4));
        gs.mist = [];
        for (let i = 0; i < 18; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: mistTex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); gs.mist.push({ s, life: 0, v: new T.Vector3() }); }
        // cigarettrök
        const smokeTex = texFrom(softDot(200, 200, 205));
        gs.smoke = [];
        for (let i = 0; i < 14; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); gs.smoke.push({ s, life: 0, v: new T.Vector3() }); }
        gs.m4 = new T.Matrix4(); gs.q = new T.Quaternion(); gs.up = new T.Vector3(0, 1, 0); gs.tmp = new T.Vector3(); gs.sc = new T.Vector3();
    };

    function addPool(gs, x, z, size, grow) {
        const i = gs.pNext; gs.pNext = (gs.pNext + 1) % gs.NP;
        const k = (Math.random() * 4) | 0;
        gs.off[i * 2] = (k % 2) * 0.5; gs.off[i * 2 + 1] = Math.floor(k / 2) * 0.5;
        gs.pools.geometry.attributes.aSplat.needsUpdate = true;
        gs.p[i] = { x, z, size, cur: grow ? 0 : size, grow: grow || 6, rot: Math.random() * TAU, dirty: true };
        gs.pools.count = Math.max(gs.pools.count, i + 1);
    }

    // Ersätter de gamla röda kulorna
    EM.spawnWebGL3DGore = function (wx, wy, count, withBones, dirX) {
        const gs = this._gore; if (!gs) return;
        const dir = dirX === -1 ? -1 : 1;
        const n = Math.min(60, Math.round((count || 10) * 2.4));
        let made = 0;
        for (let i = 0; i < gs.d.length && made < n; i++) {
            const d = gs.d[i]; if (d.on) continue;
            d.on = true; made++;
            d.p.set(wx + (Math.random() - 0.5) * 0.15, wy + (Math.random() - 0.5) * 0.15, 0.35 + (Math.random() - 0.5) * 0.3);
            const sp = 1.5 + Math.random() * 5.5;
            d.v.set(dir * sp * (0.4 + Math.random() * 0.9) + (Math.random() - 0.5) * 1.6, 1.2 + Math.random() * 5.2, (Math.random() - 0.35) * 3.2);
            d.s = Math.random() < 0.15 ? 1.8 + Math.random() * 1.2 : 0.5 + Math.random() * 1.1;
        }
        if (withBones || count >= 14) {
            let mc = 0, bc = 0;
            for (let i = 0; i < gs.c.length; i++) {
                const c = gs.c[i]; if (c.on) continue;
                if (c.kind === 0 && mc >= (withBones ? 4 : 2)) continue;
                if (c.kind === 1 && (!withBones || bc >= 3)) continue;
                c.on = true; c.rest = 0; c.kind === 0 ? mc++ : bc++;
                c.p.set(wx, wy, 0.4);
                c.v.set(dir * (1 + Math.random() * 3.5), 2.5 + Math.random() * 4, (Math.random() - 0.3) * 2.5);
                c.r.set(Math.random() * TAU, Math.random() * TAU, Math.random() * TAU);
                c.vr.set((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16);
            }
        }
        // blodånga
        let mm = Math.min(4, 1 + (count / 8 | 0));
        for (let i = 0; i < gs.mist.length && mm > 0; i++) {
            const m = gs.mist[i]; if (m.life > 0) continue;
            mm--; m.life = 1; m.s.visible = true; m.s.position.set(wx + (Math.random() - 0.5) * 0.3, wy + (Math.random() - 0.5) * 0.3, 0.5);
            m.v.set(dir * (0.4 + Math.random()), 0.3 + Math.random() * 0.5, Math.random() * 0.3);
        }
        // (count är redan nedskalat av stridskoden: vanlig träff ≈ 5–10, avrättningar och slakt 18–24)
        // stor pöl direkt under när det är mycket blod
        if (count >= 10) addPool(gs, wx + dir * 0.4, 0.3 + Math.random() * 0.5, 0.9 + Math.random() * 0.6 + (count - 10) * 0.06, 2.5);
        // blod på "kameran": alltid vid avrättningar/slakt, ibland vid riktigt hårda träffar
        if (count >= 18) this.screenBlood(Math.min(1, count / 24));
        else if (count >= 10 && Math.random() < 0.3) this.screenBlood(0.25);
        if (this._env && this._env.flash) this._env.flashT = 0.12;
    };

    function updateGore(S, gs, dt) {
        if (!gs) return;
        const m4 = gs.m4, q = gs.q, up = gs.up, tmp = gs.tmp, sc = gs.sc;
        // droppar
        let n = 0;
        for (let i = 0; i < gs.d.length; i++) {
            const d = gs.d[i]; if (!d.on) continue;
            d.v.y -= 13.5 * dt; d.v.multiplyScalar(1 - 0.25 * dt);
            d.p.addScaledVector(d.v, dt);
            if (d.p.y <= FLOOR_Y + 0.01) {
                d.on = false;
                if (Math.random() < 0.55) addPool(gs, d.p.x, d.p.z, 0.12 + d.s * 0.16 * Math.random() + 0.05, 8);
                continue;
            }
            const speed = d.v.length();
            tmp.copy(d.v).normalize(); q.setFromUnitVectors(up, tmp);
            sc.set(d.s, d.s * (1 + speed * 0.12), d.s);
            m4.compose(d.p, q, sc); gs.drops.setMatrixAt(n++, m4);
        }
        gs.drops.count = n; gs.drops.instanceMatrix.needsUpdate = true;
        // bitar
        let nm = 0, nb = 0;
        for (let i = 0; i < gs.c.length; i++) {
            const c = gs.c[i]; if (!c.on) continue;
            if (c.rest <= 0) {
                c.v.y -= 14 * dt; c.p.addScaledVector(c.v, dt);
                c.r.x += c.vr.x * dt; c.r.y += c.vr.y * dt; c.r.z += c.vr.z * dt;
                if (c.p.y <= FLOOR_Y + 0.04) {
                    c.p.y = FLOOR_Y + 0.04;
                    if (Math.abs(c.v.y) < 1.4) { c.rest = 0.001; if (c.kind === 0) addPool(gs, c.p.x, c.p.z, 0.25, 5); }
                    else { c.v.y *= -0.32; c.v.x *= 0.55; c.v.z *= 0.55; c.vr.multiplyScalar(0.6); }
                }
            } else { c.rest += dt; if (c.rest > 14) { c.on = false; continue; } }
            const fade = c.rest > 11 ? Math.max(0.01, 1 - (c.rest - 11) / 3) : 1;
            q.setFromEuler(c.r); sc.set(fade, fade, fade); m4.compose(c.p, q, sc);
            if (c.kind === 0) gs.meat.setMatrixAt(nm++, m4); else gs.shard.setMatrixAt(nb++, m4);
        }
        gs.meat.count = nm; gs.shard.count = nb; gs.meat.instanceMatrix.needsUpdate = true; gs.shard.instanceMatrix.needsUpdate = true;
        // pölar som växer ut
        let dirty = false;
        for (let i = 0; i < gs.pools.count; i++) {
            const p = gs.p[i]; if (!p) continue;
            if (p.cur < p.size) { p.cur = Math.min(p.size, p.cur + p.size * p.grow * dt * 0.35); p.dirty = true; }
            if (p.dirty) {
                p.dirty = false; dirty = true;
                tmp.set(p.x, FLOOR_Y + 0.006 + (i % 7) * 0.0006, p.z); q.setFromEuler(new T.Euler(0, p.rot, 0)); sc.set(p.cur, 1, p.cur);
                m4.compose(tmp, q, sc); gs.pools.setMatrixAt(i, m4);
            }
        }
        if (dirty) gs.pools.instanceMatrix.needsUpdate = true;
        // blodånga
        gs.mist.forEach(m => {
            if (m.life <= 0) return;
            m.life -= dt * 1.1; m.s.position.addScaledVector(m.v, dt);
            const k = 1 - m.life; m.s.scale.setScalar(0.3 + k * 1.1); m.s.material.opacity = Math.max(0, m.life) * 0.5;
            if (m.life <= 0) m.s.visible = false;
        });
    }

    // Rensa blodet när en ny strid börjar
    EM.clearStageGore = function () {
        const gs = this._gore; if (!gs) return;
        gs.d.forEach(d => { d.on = false; }); gs.c.forEach(c => { c.on = false; });
        gs.p = []; gs.pools.count = 0; gs.pNext = 0;
    };

    // ───────────────────────── BLOD PÅ KAMERAN, VINJETT, FILMKORN ─────────────────────────
    EM.installStageOverlays = function () {
        const wrap = this.canvas && this.canvas.parentElement; if (!wrap) return;
        if (!document.getElementById('mk-vignette')) {
            const v = document.createElement('div'); v.id = 'mk-vignette';
            v.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:1;background:radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 52%, rgba(0,0,0,0.5) 100%);';
            wrap.insertBefore(v, this.canvas);
            const st = document.createElement('style');
            st.textContent = '#mk-grain{position:absolute;inset:-50%;pointer-events:none;z-index:1;opacity:.07;background-image:url(' + grainURL() + ');animation:mkgrain .9s steps(5) infinite;} @keyframes mkgrain{0%{transform:translate(0,0)}20%{transform:translate(-3%,2%)}40%{transform:translate(2%,-3%)}60%{transform:translate(-2%,-1%)}80%{transform:translate(3%,3%)}100%{transform:translate(0,0)}}';
            document.head.appendChild(st);
            const gr = document.createElement('div'); gr.id = 'mk-grain'; wrap.insertBefore(gr, this.canvas);
        }
        let sb = document.getElementById('mk-screenblood');
        if (!sb) {
            sb = document.createElement('canvas'); sb.id = 'mk-screenblood'; sb.width = 880; sb.height = 480;
            sb.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;';
            wrap.insertBefore(sb, this.canvas);
        }
        this._sb = { cv: sb, ctx: sb.getContext('2d'), drops: [], alpha: 0 };
    };
    function grainURL() {
        const c = paintCanvas(128, 128, (g) => { const img = g.createImageData(128, 128); for (let i = 0; i < img.data.length; i += 4) { const v = Math.random() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; } g.putImageData(img, 0, 0); });
        return c.toDataURL();
    }
    // Förmålade stänk (oregelbunden fläck + småsprut + stråk), görs en gång
    function screenSplats() {
        if (EM._screenSplats) return EM._screenSplats;
        const out = [];
        for (let k = 0; k < 5; k++) {
            const rng = F().rng(900 + k * 17);
            out.push(paintCanvas(256, 256, (g) => {
                const cx = 128, cy = 110;
                const main = (alpha) => {
                    g.beginPath();
                    const n = 22;
                    for (let i = 0; i <= n; i++) { const a = i / n * TAU; const r = 38 + Math.sin(a * 3 + k) * 8 + rng() * 14; const px = cx + Math.cos(a) * r * 1.1, py = cy + Math.sin(a) * r * 0.9; i ? g.lineTo(px, py) : g.moveTo(px, py); }
                    g.closePath();
                };
                const gr = g.createRadialGradient(cx - 14, cy - 14, 6, cx, cy, 60);
                gr.addColorStop(0, 'rgba(165,14,18,0.92)'); gr.addColorStop(0.6, 'rgba(110,2,8,0.88)'); gr.addColorStop(1, 'rgba(70,0,4,0.7)');
                g.fillStyle = gr; main(); g.fill();
                // stråk utåt (spray)
                for (let i = 0; i < 7; i++) { const a = rng() * TAU, len = 50 + rng() * 60; g.save(); g.translate(cx, cy); g.rotate(a); const sg = g.createLinearGradient(30, 0, len + 30, 0); sg.addColorStop(0, 'rgba(110,2,8,0.85)'); sg.addColorStop(1, 'rgba(110,2,8,0)'); g.fillStyle = sg; g.beginPath(); g.moveTo(30, -5); g.lineTo(len + 30, -1); g.lineTo(len + 30, 1); g.lineTo(30, 5); g.fill(); g.restore(); }
                // småsprut
                for (let i = 0; i < 26; i++) { const a = rng() * TAU, d = 50 + rng() * 70, r = 1.5 + rng() * 6; g.fillStyle = `rgba(${100 + rng() * 50 | 0},0,6,${0.6 + rng() * 0.35})`; g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r, 0, TAU); g.fill(); }
                // blank reflex
                g.fillStyle = 'rgba(255,190,190,0.28)'; g.beginPath(); g.ellipse(cx - 16, cy - 16, 10, 6, -0.6, 0, TAU); g.fill();
            }));
        }
        EM._screenSplats = out;
        return out;
    }
    EM.screenBlood = function (k) {
        const sb = this._sb; if (!sb) return;
        const n = Math.min(8 - sb.drops.length, 1 + Math.round(k * 2));
        const splats = screenSplats();
        for (let i = 0; i < n; i++) {
            sb.drops.push({ x: 80 + Math.random() * 720, y: 40 + Math.random() * 260, size: 70 + Math.random() * 110 * (0.5 + k), rot: Math.random() * TAU, img: splats[(Math.random() * splats.length) | 0], life: 1.3 + Math.random() * 0.9, age: 0, drips: [0, 1, 2].map(() => ({ dx: (Math.random() - 0.5) * 0.5, w: 2 + Math.random() * 4, sp: 18 + Math.random() * 40 })) });
        }
    };
    function updateScreenBlood(S, dt) {
        const sb = S._sb; if (!sb) return;
        const g = sb.ctx;
        if (!sb.drops.length) { if (sb.dirty) { g.clearRect(0, 0, 880, 480); sb.dirty = false; } return; }
        g.clearRect(0, 0, 880, 480); sb.dirty = true;
        sb.drops = sb.drops.filter(d => d.age < d.life);
        sb.drops.forEach(d => {
            d.age += dt;
            const a = d.age < 0.08 ? d.age / 0.08 : Math.max(0, 1 - Math.max(0, d.age - d.life * 0.45) / (d.life * 0.55));
            g.save(); g.globalAlpha = a * 0.9;
            // rinnande droppar nedåt från fläcken
            d.drips.forEach(dr => {
                const len = Math.min(d.size * 1.3, d.age * dr.sp * (d.size / 80));
                const x = d.x + dr.dx * d.size, y0 = d.y + d.size * 0.15;
                const gr = g.createLinearGradient(0, y0, 0, y0 + len); gr.addColorStop(0, 'rgba(100,0,6,0.85)'); gr.addColorStop(1, 'rgba(100,0,6,0.55)');
                g.fillStyle = gr; g.fillRect(x - dr.w / 2, y0, dr.w, len);
                g.beginPath(); g.arc(x, y0 + len, dr.w * 0.9, 0, TAU); g.fill();
            });
            g.translate(d.x, d.y); g.rotate(d.rot);
            g.drawImage(d.img, -d.size / 2, -d.size / 2, d.size, d.size);
            g.restore();
        });
    }

    // ───────────────────────── VARJE BILDRUTA ─────────────────────────
    EM.beforeWebGLRender = function (dt, now, cam) {
        const env = this._env, R = this.webglRenderer; if (!env || !R) return;
        const realDt = Math.min(0.05, this._frameDt || 0.016);
        env.t += realDt;
        // storlek och kamera efter canvasens faktiska storlek (fyller hela mobilskärmen)
        resizeStage(this, R, cam);
        // biom
        this.setStageBiome(this.campaignBiome === 'pampas' ? 'pampas' : 'jungle');
        const t = env.t;
        // facklor/lägereld fladdrar
        const fl = 1 + Math.sin(t * 13.1) * 0.08 + Math.sin(t * 23.7) * 0.06 + (Math.random() - 0.5) * 0.08;
        const fr = 1 + Math.sin(t * 11.3 + 1) * 0.08 + Math.sin(t * 19.1) * 0.06 + (Math.random() - 0.5) * 0.08;
        if (env.biome === 'pampas') {
            env.torchL.intensity = 2.4 * fl;
            env.fire.forEach((s, i) => { s.scale.set(0.5 + Math.sin(t * 9 + i) * 0.06, 0.9 * (0.85 + Math.random() * 0.3), 1); });
            env.windU.value = t;
            const sp = env.seeds.geometry.attributes.position;
            for (let i = 0; i < sp.count; i++) { let x = sp.getX(i) + realDt * (1.2 + (i % 5) * 0.2), y = sp.getY(i) + Math.sin(t * 2 + i) * realDt * 0.2; if (x > 8) { x = -8; } sp.setX(i, x); sp.setY(i, y); }
            sp.needsUpdate = true;
        } else {
            env.torchL.intensity = 1.6 * fl; env.torchR.intensity = 1.6 * fr;
            env.flames.forEach((f, i) => {
                const k = i ? fr : fl;
                f.outer.scale.set(0.42 * (0.9 + Math.random() * 0.15), 0.75 * k, 1); f.inner.scale.set(0.2, 0.38 * k, 1);
                f.glow.material.opacity = 0.28 + (k - 1) * 0.6;
            });
            const dp = env.dust.geometry.attributes.position;
            for (let i = 0; i < dp.count; i++) { let y = dp.getY(i) + realDt * 0.05, x = dp.getX(i) + Math.sin(t * 0.3 + i) * realDt * 0.04; if (y > FLOOR_Y + 5.5) y = FLOOR_Y; dp.setY(i, y); dp.setX(i, x); }
            dp.needsUpdate = true;
            env.shafts.forEach((s, i) => { s.material.opacity = 0.11 + Math.sin(t * 0.4 + i * 2) * 0.04; });
            env.mist.forEach((m, i) => { m.position.x += Math.sin(t * 0.1 + i) * realDt * 0.15; m.material.opacity = 0.18 + Math.sin(t * 0.3 + i) * 0.05; });
        }
        // röd blixt vid träff
        if (env.flashT > 0) { env.flashT -= realDt; env.flash.intensity = Math.max(0, env.flashT) * 30; } else env.flash.intensity = 0;
        // kontaktskuggor under figurerna
        const rigs = [this.webglHeroRig, this.webglEnemyRig && this.webglEnemyRig.visible ? this.webglEnemyRig : this.webglConqRig, this.webglTakedaRig && this.webglTakedaRig.visible ? this.webglTakedaRig : (this.webglUsurperRig && this.webglUsurperRig.visible ? this.webglUsurperRig : null)];
        env.blobs.forEach((b, i) => {
            const r = rigs[i];
            if (!r || !r.visible || !r.parent) { b.visible = false; return; }
            b.visible = true; b.position.x = r.position.x; b.position.z = r.position.z + 0.05;
            const h = Math.max(0, r.position.y + 0.35);
            b.material.opacity = 0.55 * Math.max(0.2, 1 - h * 0.5);
        });
        // tarmarna vrids längs kedjan
        const props = this.webglPropsRig && this.webglPropsRig.userData;
        if (props && props.visceraRopeGroup && props.visceraRopeGroup.visible) {
            const segs = props.gutSegments;
            for (let i = 0; i < segs.length; i++) { const a = segs[i], b = segs[Math.min(segs.length - 1, i + 1)], c = segs[Math.max(0, i - 1)]; if (a === b) a.lookAt(c.position.x * 2 - a.position.x, c.position.y * 2 - a.position.y, c.position.z * 2 - a.position.z); else a.lookAt(b.position); }
        }
        // conquistadoren: käken skallrar och ögonen glöder
        const cq = this.webglConqRig;
        if (cq && cq.visible && cq.userData.jawGroup && this.phase === 'fighting') {
            cq.userData.jawGroup.rotation.z = 0.12 + Math.max(0, Math.sin(t * 17)) * 0.08 * (Math.sin(t * 0.9) > 0.3 ? 1 : 0);
        }
        // Pombero röker
        const pb = [this.webglEnemyRig, this.webglUsurperRig].find(r => r && r.visible && r.userData.cigEmber);
        if (pb && this._gore && Math.random() < 0.06) {
            const sm = this._gore.smoke.find(s => s.life <= 0);
            if (sm) { pb.userData.cigEmber.getWorldPosition(sm.s.position); sm.life = 1; sm.s.visible = true; sm.v.set((Math.random() - 0.5) * 0.15, 0.35 + Math.random() * 0.2, (Math.random() - 0.5) * 0.1); }
        }
        if (this._gore) this._gore.smoke.forEach(sm => { if (sm.life <= 0) return; sm.life -= realDt * 0.35; sm.s.position.addScaledVector(sm.v, realDt); sm.s.scale.setScalar(0.08 + (1 - sm.life) * 0.5); sm.s.material.opacity = Math.max(0, sm.life) * 0.25; if (sm.life <= 0) sm.s.visible = false; });
        if (pb && pb.userData.cigEmber) pb.userData.cigEmber.scale.setScalar(0.85 + Math.sin(t * 3) * 0.25 + 0.15);
        // ny soldat från ett annat land → ny uniform
        const en = this.enemy, er = this.webglEnemyRig;
        if (en && er && er.userData.roleKey === 'soldier' && en.nation && er.userData.nation !== en.nation && this.webglScene) {
            const nr = this.createSculptedHumanoid3D(window.THREE, 'soldier', false);
            nr.position.copy(er.position); nr.rotation.copy(er.rotation); nr.visible = er.visible;
            this.webglScene.remove(er); this.webglEnemyRig = nr; this.webglScene.add(nr);
        }
        // gore och blod
        if (!this.academicFreezeActive) updateGore(this, this._gore, dt);
        updateScreenBlood(this, realDt);
        // kvalitetsregulator
        governor(this, R, realDt);
    };

    function resizeStage(S, R, cam) {
        const cv = R.domElement; if (!cv) return;
        const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
        const q = S._quality || (S._quality = { level: 0, pr: Math.min(1.75, window.devicePixelRatio || 1) });
        if (w !== S._lastW || h !== S._lastH || q.pr !== S._lastPr) {
            S._lastW = w; S._lastH = h; S._lastPr = q.pr;
            cv.style.objectFit = 'fill';
            R.setPixelRatio(q.pr); R.setSize(w, h, false);
            const aspect = w / h, base = 880 / 480, baseFov = 38;
            cam.aspect = aspect;
            cam.fov = aspect >= base ? baseFov : 2 * Math.atan(Math.tan(baseFov * Math.PI / 360) * base / aspect) * 180 / Math.PI;
            cam.updateProjectionMatrix();
        }
    }

    // Mäter bildfrekvensen och sänker kvaliteten om telefonen inte hinner med
    function governor(S, R, dt) {
        const q = S._quality || (S._quality = { level: 0, pr: Math.min(1.75, window.devicePixelRatio || 1) });
        q.acc = (q.acc || 0) + dt; q.n = (q.n || 0) + 1;
        if (q.acc < 3) return;
        const fps = q.n / q.acc; q.acc = 0; q.n = 0; q.lastFps = fps;
        if (S.academicFreezeActive) return;
        if (fps < 40 && q.level < 3) {
            q.level++;
            const dpr = window.devicePixelRatio || 1;
            q.pr = [Math.min(1.75, dpr), Math.min(1.3, dpr), 1.0, 0.8][q.level];
            if (q.level >= 2 && S._env) { S._env.key.castShadow = false; if (S._env.dust) S._env.dust.visible = false; }
        }
    }

    // Spegla in vår krok i den vanliga striden: rensa blodet när en ny strid startar
    const origStart = EM.startAmbush;
    if (origStart) EM.startAmbush = function () { if (this.clearStageGore) this.clearStageGore(); return origStart.apply(this, arguments); };
})();
