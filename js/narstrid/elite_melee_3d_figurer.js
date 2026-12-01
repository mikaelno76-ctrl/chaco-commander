// === DEL 11: NYA 3D-FIGURER (elite_melee_3d_figurer.js) ===
// Laddas sist i närstriden (efter combat). Ersätter de gamla figurerna av cylindrar och klot
// med riktigt formade kroppar:
//  • Människor med svarvade (lathe) bålar och lemmar: muskler, axlar, midja, händer, stövlar.
//  • Ansikten med ögon, ögonlock, bryn, näsa, öron, mun – hår, skägg och huvudbonader per figur,
//    efter porträtten (Bloom, Gómez, Villalba, Rojas, Arandú, Takeda) och fienderna
//    (brasiliansk/argentinsk soldat med kepi, gaucho med poncho och bredbrättad hatt).
//  • El Pombero och El Lobizón med päls (tusentals hårtofsar via InstancedMesh, ett ritanrop per kroppsdel).
//  • Conquistadoren som riktigt skelett: dödskalle med ögonhålor och tänder, käke, revbenskorg,
//    ryggrad, rostig morionhjälm, pösbyxor, kavallerstövlar och värja.
//  • Ny gore-rekvisita: ryggrad med kotor, anatomiskt hjärta, tarmar, avhuggen arm, sakeflaska, guldidol.
// Samma userData-namn som de gamla riggarna, så alla scener och animationer fungerar som förut.
// Varje kroppsdel slås ihop per material (få ritanrop = snabbt på mobilen).

window.EliteMelee = window.EliteMelee || {};

(function () {
    'use strict';
    const EM = window.EliteMelee;
    const TAU = Math.PI * 2;
    let T = null; // THREE, sätts vid första anropet

    // ───────────────────────── SLUMP & BRUS ─────────────────────────
    function rng(seed) {
        let s = (seed >>> 0) || 1;
        return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    }
    function hash2(x, y, s) {
        let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0;
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    }
    // Värdebrus som kan kakla (period p) – för texturer som upprepas
    function vnoise(x, y, s, p) {
        const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
        const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
        const m = (a) => p ? ((a % p) + p) % p : a;
        const a = hash2(m(xi), m(yi), s), b = hash2(m(xi + 1), m(yi), s), c = hash2(m(xi), m(yi + 1), s), d = hash2(m(xi + 1), m(yi + 1), s);
        return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    }
    function fbm(x, y, s, oct, p) {
        let f = 0, amp = 0.5, fr = 1;
        for (let i = 0; i < (oct || 4); i++) { f += amp * vnoise(x * fr, y * fr, s + i * 31, p ? p * fr : 0); amp *= 0.5; fr *= 2; }
        return f / (1 - Math.pow(0.5, oct || 4));
    }

    // ───────────────────────── TEXTURER ─────────────────────────
    function canvasTex(w, h, draw, opts) {
        const c = document.createElement('canvas'); c.width = w; c.height = h;
        draw(c.getContext('2d'), w, h);
        const t = new T.CanvasTexture(c);
        t.wrapS = t.wrapT = T.RepeatWrapping;
        if (!opts || opts.color !== false) t.encoding = T.sRGBEncoding;
        if (opts && opts.repeat) t.repeat.set(opts.repeat[0], opts.repeat[1]);
        t.anisotropy = 4;
        return t;
    }
    // Fyll en canvas pixel för pixel: fn(u, v) -> [r, g, b] (0–255)
    function pixels(g, w, h, fn) {
        const img = g.createImageData(w, h), d = img.data;
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const c = fn(x / w, y / h, x, y), i = (y * w + x) * 4;
            d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3] === undefined ? 255 : c[3];
        }
        g.putImageData(img, 0, 0);
    }

    function makeTextures() {
        const tx = {};
        // Vävt tyg: ljus bas (färgen kommer från materialet) med trådar och lite smuts
        tx.weave = canvasTex(256, 256, (g, w, h) => pixels(g, w, h, (u, v, x, y) => {
            const n = fbm(u * 8, v * 8, 3, 4, 8);
            const thread = ((x >> 1) % 2 === 0 ? 0.035 : -0.02) + ((y >> 1) % 2 === 0 ? 0.03 : -0.02);
            const dirt = Math.max(0, fbm(u * 3, v * 3, 9, 3, 3) - 0.55) * 0.9;
            const k = Math.max(0, Math.min(1, 0.80 + n * 0.16 + thread - dirt));
            return [k * 255, k * 252, k * 248];
        }), { repeat: [3, 3] });
        tx.weaveBump = canvasTex(128, 128, (g, w, h) => pixels(g, w, h, (u, v, x, y) => {
            const k = 0.5 + ((x % 4 < 2) ? 0.18 : -0.18) * ((y % 4 < 2) ? 1 : -1) + (fbm(u * 6, v * 6, 4, 3, 6) - 0.5) * 0.4;
            const c = Math.max(0, Math.min(255, k * 255)); return [c, c, c];
        }), { color: false, repeat: [10, 10] });
        // Hud: nästan vit med svaga fläckar (porer, rodnad) – färgen kommer från materialet
        tx.skin = canvasTex(128, 128, (g, w, h) => pixels(g, w, h, (u, v) => {
            const n = fbm(u * 6, v * 6, 11, 4, 6), m = fbm(u * 20, v * 20, 12, 2, 20);
            return [235 + n * 20, 228 + n * 18 - m * 8, 226 + n * 16 - m * 10];
        }), { repeat: [2, 2] });
        // Läder: veck och nötning
        tx.leather = canvasTex(256, 256, (g, w, h) => {
            pixels(g, w, h, (u, v) => { const n = fbm(u * 10, v * 10, 21, 5, 10); const k = 0.62 + n * 0.38; return [k * 255, k * 245, k * 235]; });
            const r = rng(77); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1;
            for (let i = 0; i < 40; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 30; y += (r() - 0.5) * 12; g.lineTo(x, y); } g.stroke(); }
        }, { repeat: [2, 2] });
        // Hår: strån på längden (v längs håret)
        tx.hair = canvasTex(64, 256, (g, w, h) => pixels(g, w, h, (u, v, x) => {
            const s = hash2(x, 0, 5) * 0.5 + fbm(u * 16, v * 2, 6, 3, 16) * 0.5;
            const k = 0.55 + s * 0.45; return [k * 255, k * 255, k * 255];
        }), { repeat: [4, 1] });
        // Rost: mörkt stål med orange rostfläckar och gropar
        tx.rust = canvasTex(256, 256, (g, w, h) => pixels(g, w, h, (u, v) => {
            const n = fbm(u * 5, v * 5, 31, 5, 5), pit = fbm(u * 30, v * 30, 32, 2, 30);
            const rust = Math.max(0, Math.min(1, (n - 0.42) * 3.2));
            const base = [40 + pit * 18, 42 + pit * 16, 46 + pit * 14];
            const ru = [92 + n * 40, 44 + n * 22, 22 + n * 8];
            return [base[0] + (ru[0] - base[0]) * rust, base[1] + (ru[1] - base[1]) * rust, base[2] + (ru[2] - base[2]) * rust];
        }), { repeat: [1.5, 1.5] });
        // Ben: elfenben med bruna fläckar och sprickor
        tx.bone = canvasTex(256, 256, (g, w, h) => {
            pixels(g, w, h, (u, v) => {
                const n = fbm(u * 6, v * 6, 41, 5, 6), st = Math.max(0, fbm(u * 3, v * 3, 42, 3, 3) - 0.5) * 1.6;
                return [214 - st * 90 + n * 30, 200 - st * 100 + n * 26, 168 - st * 110 + n * 20];
            });
            const r = rng(43); g.strokeStyle = 'rgba(60,40,20,0.45)'; g.lineWidth = 1;
            for (let i = 0; i < 18; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * 22; y += (r() - 0.5) * 22; g.lineTo(x, y); } g.stroke(); }
        }, { repeat: [1, 1] });
        // Inälvor: blankt rött med ådror
        tx.viscera = canvasTex(256, 256, (g, w, h) => {
            pixels(g, w, h, (u, v) => { const n = fbm(u * 7, v * 7, 51, 5, 7); return [110 + n * 90, 14 + n * 22, 20 + n * 22]; });
            const r = rng(52); g.strokeStyle = 'rgba(40,0,20,0.55)'; g.lineWidth = 1.4;
            for (let i = 0; i < 26; i++) { g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 26; y += (r() - 0.5) * 26; g.lineTo(x, y); } g.stroke(); }
        }, { repeat: [1, 1] });
        // Halm (Pomberos hatt)
        tx.straw = canvasTex(128, 128, (g, w, h) => pixels(g, w, h, (u, v, x, y) => {
            const weave = ((Math.floor(x / 6) + Math.floor(y / 6)) % 2 === 0) ? (x % 6) / 6 : (y % 6) / 6;
            const n = fbm(u * 8, v * 8, 61, 3, 8);
            const k = 0.6 + weave * 0.25 + n * 0.15; return [k * 222, k * 186, k * 120];
        }), { repeat: [4, 2] });
        // Poncho: tvärgående ränder och "guarda pampa"-mönster
        tx.poncho = canvasTex(128, 256, (g, w, h) => {
            g.fillStyle = '#8f1d16'; g.fillRect(0, 0, w, h);
            const bands = [[0.00, 0.06, '#120c0a'], [0.08, 0.10, '#e9dcc0'], [0.12, 0.17, '#120c0a'], [0.62, 0.66, '#e9dcc0'], [0.68, 0.80, '#120c0a'], [0.82, 0.84, '#e9dcc0'], [0.86, 0.90, '#120c0a']];
            bands.forEach(b => { g.fillStyle = b[2]; g.fillRect(0, b[0] * h, w, (b[1] - b[0]) * h); });
            g.fillStyle = '#e9dcc0';
            for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0.74 * h); g.lineTo(x + 8, 0.70 * h); g.lineTo(x + 16, 0.74 * h); g.lineTo(x + 8, 0.78 * h); g.closePath(); g.fill(); }
        }, { repeat: [3, 1] });
        // Pösbyxor (conquistadorens "calzas acuchilladas"): lodräta slitsar i blekt rött över mörkt foder
        tx.hose = canvasTex(256, 128, (g, w, h) => {
            g.fillStyle = '#1c1210'; g.fillRect(0, 0, w, h);
            for (let x = 0; x < w; x += 16) {
                const grd = g.createLinearGradient(x, 0, x + 12, 0); grd.addColorStop(0, '#2a0f0c'); grd.addColorStop(0.5, '#4e1d16'); grd.addColorStop(1, '#22100c');
                g.fillStyle = grd; g.fillRect(x + 1, 0, 11, h);
            }
            const r = rng(71); // mal-hål och mögel
            for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? 'rgba(10,6,4,0.9)' : 'rgba(90,96,60,0.35)'; g.beginPath(); g.arc(r() * w, r() * h, 1 + r() * 4, 0, TAU); g.fill(); }
        }, { repeat: [3, 1] });
        // Kimonons mönster (Takeda): diskreta ränder
        tx.kimono = canvasTex(64, 64, (g, w, h) => pixels(g, w, h, (u, v, x) => {
            const k = 0.85 + ((x % 8) < 1 ? 0.12 : 0) + fbm(u * 4, v * 4, 81, 3, 4) * 0.08; return [k * 255, k * 255, k * 255];
        }), { repeat: [6, 6] });
        return tx;
    }

    // ───────────────────────── MATERIAL ─────────────────────────
    function C(hex) { return new T.Color(hex).convertSRGBToLinear(); }
    function getMats() {
        if (EM._figMats && EM._figMats.T === T) return EM._figMats;
        const tx = makeTextures();
        const cache = {};
        const get = (k, mk) => cache[k] || (cache[k] = mk());
        const M = {
            T, tx,
            skin: (hex) => get('skin' + hex, () => new T.MeshStandardMaterial({ color: C(hex), map: tx.skin, roughness: 0.58, metalness: 0.0 })),
            cloth: (hex, rough) => get('cloth' + hex + (rough || ''), () => new T.MeshStandardMaterial({ color: C(hex), map: tx.weave, bumpMap: tx.weaveBump, bumpScale: 0.015, roughness: rough || 0.86, metalness: 0.0 })),
            kimono: (hex) => get('kim' + hex, () => new T.MeshStandardMaterial({ color: C(hex), map: tx.kimono, roughness: 0.75, metalness: 0.0 })),
            leather: (hex) => get('lea' + hex, () => new T.MeshStandardMaterial({ color: C(hex), map: tx.leather, bumpMap: tx.leather, bumpScale: 0.02, roughness: 0.52, metalness: 0.05 })),
            hair: (hex) => get('hair' + hex, () => new T.MeshStandardMaterial({ color: C(hex), map: tx.hair, roughness: 0.62, metalness: 0.05 })),
            gold: () => get('gold', () => new T.MeshStandardMaterial({ color: C('#d4a548'), roughness: 0.32, metalness: 0.9 })),
            steel: () => get('steel', () => new T.MeshStandardMaterial({ color: C('#c9d0d6'), roughness: 0.22, metalness: 0.95 })),
            darkIron: () => get('diron', () => new T.MeshStandardMaterial({ color: C('#2a2826'), roughness: 0.45, metalness: 0.8 })),
            rust: () => get('rust', () => new T.MeshStandardMaterial({ color: C('#ffffff'), map: tx.rust, bumpMap: tx.rust, bumpScale: 0.03, roughness: 0.62, metalness: 0.55 })),
            brassOld: () => get('brassOld', () => new T.MeshStandardMaterial({ color: C('#8a6a2a'), roughness: 0.48, metalness: 0.75 })),
            bone: () => get('bone', () => new T.MeshStandardMaterial({ color: C('#c9b896'), map: tx.bone, bumpMap: tx.bone, bumpScale: 0.02, roughness: 0.66, metalness: 0.0 })),
            teeth: () => get('teeth', () => new T.MeshStandardMaterial({ color: C('#d8c99a'), roughness: 0.35, metalness: 0.0 })),
            blood: () => get('blood', () => new T.MeshStandardMaterial({ color: C('#5e0306'), roughness: 0.16, metalness: 0.15 })),
            viscera: () => get('visc', () => new T.MeshStandardMaterial({ color: C('#ffffff'), map: tx.viscera, roughness: 0.2, metalness: 0.12 })),
            cap: () => get('cap', () => new T.MeshStandardMaterial({ color: C('#ffffff'), map: tx.viscera, roughness: 0.25, metalness: 0.1, side: T.DoubleSide })),
            eyeWhite: () => get('eyeW', () => new T.MeshStandardMaterial({ color: C('#cfc5b4'), roughness: 0.25, metalness: 0.0 })),
            iris: (hex) => get('iris' + (hex || ''), () => new T.MeshStandardMaterial({ color: C(hex || '#2a1a10'), roughness: 0.15, metalness: 0.0 })),
            black: () => get('black', () => new T.MeshBasicMaterial({ color: 0x050303 })),
            glow: (hex) => get('glow' + hex, () => new T.MeshBasicMaterial({ color: C(hex) })),
            straw: () => get('straw', () => new T.MeshStandardMaterial({ color: C('#ffffff'), map: tx.straw, roughness: 0.85, metalness: 0.0, side: T.DoubleSide })),
            poncho: () => get('poncho', () => new T.MeshStandardMaterial({ color: C('#ffffff'), map: tx.poncho, roughness: 0.9, metalness: 0.0, side: T.DoubleSide })),
            hose: () => get('hose', () => new T.MeshStandardMaterial({ color: C('#ffffff'), map: tx.hose, roughness: 0.92, metalness: 0.0 })),
            paint: () => get('paint', () => new T.MeshStandardMaterial({ color: C('#ece6da'), roughness: 0.7 })),
            cloth2: (hex) => get('c2' + hex, () => new T.MeshStandardMaterial({ color: C(hex), roughness: 0.9, metalness: 0, side: T.DoubleSide })),
            fur: () => get('fur', () => new T.MeshStandardMaterial({ color: C('#ffffff'), roughness: 0.9, metalness: 0.0 })),
            furDS: () => get('furDS', () => new T.MeshStandardMaterial({ color: C('#ffffff'), roughness: 0.82, metalness: 0.0, side: T.DoubleSide })),
            ceramic: () => get('ceramic', () => new T.MeshStandardMaterial({ color: C('#efece4'), roughness: 0.18, metalness: 0.0 })),
            glaze: () => get('glaze', () => new T.MeshStandardMaterial({ color: C('#1f2f6b'), roughness: 0.15, metalness: 0.0 })),
            idolGold: () => get('igold', () => new T.MeshStandardMaterial({ color: C('#e8b93c'), roughness: 0.25, metalness: 0.95 }))
        };
        EM._figMats = M;
        return M;
    }

    // ───────────────────────── GEOMETRI ─────────────────────────
    // Kedjebara transformationer på en geometri (utförs i den ordning de skrivs)
    function G(g) {
        return {
            g,
            rx(a) { g.rotateX(a); return this; }, ry(a) { g.rotateY(a); return this; }, rz(a) { g.rotateZ(a); return this; },
            sc(x, y, z) { g.scale(x, y === undefined ? x : y, z === undefined ? x : z); return this; },
            tr(x, y, z) { g.translate(x || 0, y || 0, z || 0); return this; },
            face(fd) { if (fd < 0) g.rotateY(Math.PI); return this; } // byggs mot +X, vänds om figuren tittar åt -X
        };
    }
    const sph = (r, ws, hs) => new T.SphereGeometry(r, ws || 14, hs || 10);
    const cyl = (rt, rb, h, s, open) => new T.CylinderGeometry(rt, rb, h, s || 12, 1, !!open);
    const box = (x, y, z) => new T.BoxGeometry(x, y, z);
    function lathe(pts, segs, phiStart, phiLen) {
        return new T.LatheGeometry(pts.map(p => new T.Vector2(Math.max(0, p[0]), p[1])), segs || 16, phiStart || 0, phiLen === undefined ? TAU : phiLen);
    }
    // Lem som hänger nedåt från leden (y=0) till y=-len, rundade ändar och muskelbulor [läge 0–1 (0=nere), mängd, bredd]
    function limbProfile(len, rTop, rBot, bulges) {
        const pts = [];
        for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; pts.push([Math.sin(a) * rBot, -len - Math.cos(a) * rBot]); }
        const N = 12;
        for (let i = 1; i < N; i++) {
            const t = i / N; let r = rBot + (rTop - rBot) * t;
            (bulges || []).forEach(b => { r += b[1] * Math.exp(-Math.pow((t - b[0]) / b[2], 2)); });
            pts.push([r, -len + len * t]);
        }
        for (let i = 0; i <= 5; i++) { const a = i / 5 * Math.PI / 2; pts.push([Math.cos(a) * rTop, Math.sin(a) * rTop]); }
        return pts;
    }
    const limb = (len, rTop, rBot, bulges, segs) => lathe(limbProfile(len, rTop, rBot, bulges), segs || 14);
    // Rör längs punkter (för revben, tarmar, rötter)
    function tube(points, radius, tubSeg, radSeg) {
        const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(p[0], p[1], p[2])));
        return new T.TubeGeometry(curve, tubSeg || 16, radius, radSeg || 6, false);
    }
    // Veck i ett draperat tyg: skalar ut/in runt varvet, mer ju längre ned (y0 = överkant, y1 = fåll)
    function folds(geo, amp, freq, y0, y1, hemAmp) {
        const pa = geo.attributes.position;
        for (let i = 0; i < pa.count; i++) {
            const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i);
            const t = Math.max(0, Math.min(1, (y0 - y) / (y0 - y1)));
            if (t <= 0) continue;
            const ph = Math.atan2(x, z);
            const k = 1 + amp * t * Math.sin(ph * freq) + amp * 0.4 * t * Math.sin(ph * freq * 2.3 + 1.3);
            pa.setX(i, x * k); pa.setZ(i, z * k);
            if (hemAmp && t > 0.85) pa.setY(i, y + hemAmp * (Math.sin(ph * freq * 0.5 + 0.7) * 0.5 + 0.5) * (t - 0.85) / 0.15);
        }
        geo.computeVertexNormals();
        return geo;
    }
    // Radie på en profil vid höjden y (för att placera knappar m.m. på ytan)
    function rAt(profile, y) {
        for (let i = 0; i < profile.length - 1; i++) {
            const a = profile[i], b = profile[i + 1];
            if ((y >= a[1] && y <= b[1]) || (y <= a[1] && y >= b[1])) { const t = (y - a[1]) / ((b[1] - a[1]) || 1); return a[0] + (b[0] - a[0]) * t; }
        }
        return profile[0][0];
    }

    // Slår ihop många geometrier till en (per material) – färre ritanrop
    function merge(list) {
        let n = 0;
        const parts = list.map(g => {
            const ng = g.index ? g.toNonIndexed() : g;
            if (!ng.attributes.normal) ng.computeVertexNormals();
            n += ng.attributes.position.count; return ng;
        });
        const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
        let o = 0;
        parts.forEach((ng, i) => {
            const c = ng.attributes.position.count;
            pos.set(ng.attributes.position.array, o * 3);
            nor.set(ng.attributes.normal.array, o * 3);
            if (ng.attributes.uv) uv.set(ng.attributes.uv.array, o * 2);
            o += c;
            ng.dispose(); if (list[i] !== ng) list[i].dispose();
        });
        const out = new T.BufferGeometry();
        out.setAttribute('position', new T.BufferAttribute(pos, 3));
        out.setAttribute('normal', new T.BufferAttribute(nor, 3));
        out.setAttribute('uv', new T.BufferAttribute(uv, 2));
        out.computeBoundingSphere();
        return out;
    }
    // Samlar delar per material och bygger en mesh per material
    function PB() { this.m = new Map(); }
    PB.prototype.add = function (geo, mat) { const g = geo.g || geo; if (!this.m.has(mat)) this.m.set(mat, []); this.m.get(mat).push(g); return this; };
    PB.prototype.build = function (parent, opts) {
        const out = [];
        this.m.forEach((list, mat) => {
            const mesh = new T.Mesh(merge(list), mat);
            mesh.castShadow = !(opts && opts.noShadow);
            mesh.receiveShadow = !(opts && opts.noReceive);
            parent.add(mesh); out.push(mesh);
        });
        return out;
    };

    // ───────────────────────── PÄLS ─────────────────────────
    // Lägger hårtofsar på en yta. sampler(r) -> { p:[x,y,z], n:[x,y,z] } i förälderns koordinater.
    function addFur(parent, count, sampler, opts) {
        const M = getMats();
        const len = opts.len, wid = opts.wid || len * 0.1;
        const geo = new T.ConeGeometry(1, 1, 3, 1, true).translate(0, 0.5, 0);
        const im = new T.InstancedMesh(geo, M.furDS(), count);
        const r = rng(opts.seed || 7);
        const m4 = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), dir = new T.Vector3(), pos = new T.Vector3(), scl = new T.Vector3();
        const cols = (opts.colors || ['#2a1d14', '#1a120c', '#3a2a1c', '#120c08']).map(C);
        const col = new T.Color();
        for (let i = 0; i < count; i++) {
            const s = sampler(r);
            // strået börjar en bit innanför ytan och lägger sig nedåt längs kroppen
            const nl = Math.hypot(s.n[0], s.n[1], s.n[2]) || 1;
            pos.set(s.p[0] - s.n[0] / nl * len * 0.25, s.p[1] - s.n[1] / nl * len * 0.25, s.p[2] - s.n[2] / nl * len * 0.25);
            const out = opts.out === undefined ? 0.45 : opts.out;
            dir.set(s.n[0] / nl * out + (r() - 0.5) * 0.35, s.n[1] / nl * out + (r() - 0.5) * 0.3 - (opts.droop === undefined ? 1.0 : opts.droop), s.n[2] / nl * out + (r() - 0.5) * 0.35).normalize();
            q.setFromUnitVectors(up, dir);
            const k = 0.6 + r() * 0.8;
            scl.set(wid * (0.6 + r() * 0.8), len * k, wid * (0.6 + r() * 0.8));
            m4.compose(pos, q, scl);
            im.setMatrixAt(i, m4);
            col.copy(cols[(r() * cols.length) | 0]).multiplyScalar(0.8 + r() * 0.4);
            im.setColorAt(i, col);
        }
        im.instanceMatrix.needsUpdate = true;
        if (im.instanceColor) im.instanceColor.needsUpdate = true;
        im.castShadow = true; im.receiveShadow = true;
        parent.add(im);
        return im;
    }
    // Provtagare för en lem (hänger nedåt från 0 till -len), skalad i x/z
    function limbSampler(len, rTop, rBot, sx, sz, t0, t1) {
        return (r) => {
            const t = (t0 || 0) + r() * ((t1 === undefined ? 1 : t1) - (t0 || 0)); const a = r() * TAU;
            const rad = (rBot + (rTop - rBot) * t) * 1.02;
            return { p: [Math.sin(a) * rad * (sx || 1), -len + len * t, Math.cos(a) * rad * (sz || 1)], n: [Math.sin(a) * (sx || 1), 0.1, Math.cos(a) * (sz || 1)] };
        };
    }

    // ───────────────────────── FIGURBESKRIVNINGAR ─────────────────────────
    // Färger och stil per roll. Hjältarna följer porträtten i portraits/elite/.
    function specFor(roleKey, isHero) {
        const base = {
            key: roleKey, size: 1, skin: '#b07c58', hair: '#120d0a', hairStyle: 'short', facial: null,
            tunic: '#172033', trim: '#8c1d1b', trousers: '#262321', boots: '#16100c', gold: true, epaulettes: true,
            weapon: { type: 'saber', len: 1.0 }, shoulder: 1.0, chest: 1.0, female: false, collar: 'red', belt: '#2a1c12', buttons: true
        };
        const S = {
            bloom: { skin: '#3f261a', hairStyle: 'short', shoulder: 1.08, chest: 1.06, weapon: { type: 'saber', len: 0.92 }, scar: 'neck' },
            gomez: { skin: '#a8714c', hairStyle: 'braid', female: true, shoulder: 0.92, blouse: '#8e1814', weapon: { type: 'saber', len: 1.02 } },
            villalba: { skin: '#c08c64', hairStyle: 'messy', female: true, shoulder: 0.93, crossbelt: '#4a2e1a', weapon: { type: 'short', len: 0.82 }, scar: 'cheek', tunic: '#141b2b' },
            rojas: { skin: '#c48e6a', hairStyle: 'wavy', facial: 'beard', scar: 'brow', weapon: { type: 'sword', len: 1.22 }, collar: 'gold' },
            arandu: { skin: '#8a573a', hairStyle: 'long', facePaint: true, scarf: '#8c1a18', weapon: { type: 'machete', len: 0.9 }, feathers: true },
            takeda: { skin: '#c09670', hair: '#8f8a84', hairStyle: 'topknot', facial: 'goatee', kimono: true, tunic: '#16140f', trim: '#3d3a36', trousers: '#2e2c29', boots: '#1a1714', gold: false, epaulettes: false, buttons: false, collar: 'none', belt: '#0e0d0c', weapon: { type: 'katana', len: 1.15 } },
            soldier: { hairStyle: 'kepi', facial: 'mustache', gold: false, epaulettes: false, collar: 'trim', weapon: { type: 'saber', len: 1.1 } },
            gaucho: { skin: '#a36d47', hairStyle: 'gauchoHat', facial: 'bigMustache', gold: false, epaulettes: false, buttons: false, collar: 'none', poncho: true, tunic: '#d9cdb4', trousers: '#2b211b', boots: '#c6b49b', belt: '#3a2416', weapon: { type: 'facon', len: 0.75 } },
            pombero: { beast: 'pombero' },
            lobizon: { beast: 'lobizon' }
        };
        return Object.assign({}, base, S[roleKey] || S.soldier, { key: roleKey, isHero });
    }
    // Fiendesoldatens uniform efter nation (kan bytas utan att bygga om riggen)
    const NATION = {
        bra: { tunic: '#2b3a22', trim: '#c09a32', trousers: '#cdc6b2', kepi: '#2b3a22', skin: '#9a6a46' },
        arg: { tunic: '#4c6f96', trim: '#e3ddd0', trousers: '#d6d0c0', kepi: '#3a587a', skin: '#c49270' },
        def: { tunic: '#3d3b33', trim: '#9a8a5a', trousers: '#b8ae98', kepi: '#3d3b33', skin: '#b07c58' }
    };

    // ───────────────────────── VAPEN ─────────────────────────
    // Bladet pekar framåt (+X·fd) från handen, platta sidan mot kameran
    function buildWeapon(w, fd) {
        const M = getMats();
        const grp = new T.Group();
        const len = w.len || 1;
        const pb = new PB();
        const bladeShape = (L, W, curve, tipLen, straightTip) => {
            const s = new T.Shape();
            const N = 18;
            const top = [], bot = [];
            for (let i = 0; i <= N; i++) {
                const u = i / N, x = u * L, c = curve * u * u;
                let wv = W * (u < 1 - tipLen ? 1 : Math.max(0, (1 - u) / tipLen));
                if (straightTip && u > 1 - tipLen) wv = W * Math.max(0, (1 - u) / tipLen) * 0.9;
                top.push([x, c + wv * 0.5]); bot.push([x, c - wv * 0.5 * (straightTip ? 1 : 0.85)]);
            }
            s.moveTo(top[0][0], top[0][1]);
            top.forEach(p => s.lineTo(p[0], p[1]));
            for (let i = bot.length - 1; i >= 0; i--) s.lineTo(bot[i][0], bot[i][1]);
            s.closePath();
            return s;
        };
        const ext = (shape, depth) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: depth * 0.3, bevelSize: depth * 0.3, bevelSegments: 1, curveSegments: 4, steps: 1 }).translate(0, 0, -depth / 2);
        let L = len, W = 0.05, curve = 0.06, tip = 0.12, straight = false, guard = 'saber';
        if (w.type === 'sword') { W = 0.045; curve = 0.0; tip = 0.1; guard = 'cross'; }
        else if (w.type === 'katana') { W = 0.042; curve = 0.07; tip = 0.06; straight = true; guard = 'tsuba'; }
        else if (w.type === 'machete') { W = 0.085; curve = -0.02; tip = 0.18; guard = 'none'; }
        else if (w.type === 'facon') { W = 0.04; curve = 0.0; tip = 0.2; guard = 'S'; }
        else if (w.type === 'short') { W = 0.045; curve = 0.03; tip = 0.15; }
        const x0 = 0.075; // bladet börjar framför näven
        pb.add(G(ext(bladeShape(L, W, curve, tip, straight), 0.008)).tr(x0, 0, 0).face(fd), M.steel());
        // Blod längs eggens yttre del
        const bs = new T.Shape(); const N = 10;
        const pts = [];
        for (let i = 0; i <= N; i++) { const u = 0.45 + 0.5 * i / N, c = curve * u * u, wv = W * (u < 1 - tip ? 1 : Math.max(0, (1 - u) / tip)); pts.push([u * L, c - wv * 0.42]); }
        bs.moveTo(pts[0][0], pts[0][1] + 0.012); pts.forEach(p => bs.lineTo(p[0], p[1])); for (let i = N; i >= 0; i--) bs.lineTo(pts[i][0] - 0.02, pts[i][1] + 0.016 + Math.sin(i * 1.7) * 0.006); bs.closePath();
        pb.add(G(ext(bs, 0.0105)).tr(x0, 0, 0).face(fd), M.blood());
        // Fäste
        const leatherGrip = M.leather('#2a1a10');
        pb.add(G(cyl(0.017, 0.019, 0.13, 8)).rz(Math.PI / 2).tr(-0.005 * fd, 0, 0), w.type === 'katana' ? M.cloth('#15120f', 0.7) : leatherGrip);
        pb.add(G(sph(0.024, 8, 6)).tr(-0.075 * fd, 0, 0), w.type === 'katana' ? M.darkIron() : M.gold());
        if (guard === 'saber') {
            pb.add(G(box(0.016, 0.11, 0.03)).tr(0.068 * fd, 0, 0), M.gold());
            // knogbåge
            pb.add(G(new T.TorusGeometry(0.072, 0.007, 5, 14, Math.PI)).rz(Math.PI).tr(0, -0.005, 0).sc(1, 0.75, 1).face(fd), M.gold());
        } else if (guard === 'cross') {
            pb.add(G(box(0.02, 0.2, 0.035)).tr(0.068 * fd, 0, 0), M.gold());
            pb.add(G(sph(0.018, 8, 6)).tr(0.068 * fd, 0.1, 0), M.gold()); pb.add(G(sph(0.018, 8, 6)).tr(0.068 * fd, -0.1, 0), M.gold());
        } else if (guard === 'tsuba') {
            pb.add(G(cyl(0.055, 0.055, 0.012, 16)).rz(Math.PI / 2).tr(0.07 * fd, 0, 0), M.darkIron());
        } else if (guard === 'S') {
            pb.add(G(new T.TorusGeometry(0.03, 0.006, 5, 10, Math.PI)).tr(0.07 * fd, 0.03, 0), M.steel());
            pb.add(G(new T.TorusGeometry(0.03, 0.006, 5, 10, Math.PI)).rz(Math.PI).tr(0.07 * fd, -0.03, 0), M.steel());
        }
        pb.build(grp);
        return grp;
    }

    // ───────────────────────── HÄNDER ─────────────────────────
    function buildFist(pb, skin, fd, S, open, clawMat) {
        // handflata + knogar + tumme; näven sitter under handleden
        pb.add(G(sph(0.058 * S, 12, 9)).sc(1.12, 1.18, 0.92).tr(0.012 * fd * S, -0.07 * S, 0), skin);
        for (let i = 0; i < 4; i++) {
            pb.add(G(sph(0.022 * S, 8, 6)).tr(0.05 * fd * S, -0.04 * S - i * 0.024 * S, 0.012 * S), skin);
        }
        pb.add(G(cyl(0.017 * S, 0.02 * S, 0.06 * S, 8)).rz(fd * 0.9).tr(0.045 * fd * S, -0.035 * S, 0.04 * S), skin);
        if (open && clawMat) {
            for (let i = 0; i < 4; i++) {
                pb.add(G(new T.ConeGeometry(0.013 * S, 0.11 * S, 5)).rz(Math.PI + fd * 0.25).tr((0.03 + i * 0.008) * fd * S, -0.16 * S, (i - 1.5) * 0.024 * S), clawMat);
            }
        }
    }

    // ───────────────────────── HUVUD ─────────────────────────
    function buildHead(head, sp, fd, S, M) {
        const skin = M.skin(sp.skin);
        const lip = M.skin(shade(sp.skin, sp.skin === '#3f261a' ? 0.75 : 0.82, 0.08));
        const hairM = M.hair(sp.hair);
        const pb = new PB();
        // hals, kranium, ansikte, haka, kindben
        pb.add(G(cyl(0.074 * S, 0.086 * S, 0.22 * S, 12)).tr(0.008 * fd * S, 0.07 * S, 0), skin);
        pb.add(G(sph(0.162 * S, 18, 14)).sc(1.08, 1.0, 0.87).tr(-0.012 * fd * S, 0.315 * S, 0), skin);
        pb.add(G(sph(0.122 * S, 16, 12)).sc(0.94, 1.05, 0.9).tr(0.045 * fd * S, 0.215 * S, 0), skin);
        pb.add(G(sph(0.058 * S, 10, 8)).sc(1.0, 0.85, 1.25).tr(0.105 * fd * S, 0.135 * S, 0), skin);
        [-1, 1].forEach(sz => {
            pb.add(G(sph(0.045 * S, 10, 8)).tr(0.098 * fd * S, 0.262 * S, sz * 0.072 * S), skin);
            // öra
            pb.add(G(sph(0.04 * S, 10, 8)).sc(0.7, 1.2, 0.38).tr(-0.012 * fd * S, 0.27 * S, sz * 0.14 * S), skin);
        });
        // ögonbrynsbåge
        pb.add(G(cyl(0.024 * S, 0.024 * S, 0.17 * S, 8)).rx(Math.PI / 2).tr(0.133 * fd * S, 0.322 * S, 0), skin);
        // näsa (rygg + spets + näsvingar)
        const noseK = sp.key === 'bloom' ? 1.15 : (sp.key === 'arandu' ? 1.1 : 1);
        pb.add(G(sph(0.03 * S, 10, 8)).sc(1.1, 1.8, 0.75).rz(-fd * 0.32).tr(0.168 * fd * S, 0.262 * S, 0), skin);
        pb.add(G(sph(0.026 * S * noseK, 10, 8)).tr(0.188 * fd * S, 0.228 * S, 0), skin);
        [-1, 1].forEach(sz => pb.add(G(sph(0.018 * S * noseK, 8, 6)).tr(0.176 * fd * S, 0.222 * S, sz * 0.022 * S * noseK), skin));
        // läppar
        pb.add(G(cyl(0.011 * S, 0.011 * S, 0.068 * S, 8)).rx(Math.PI / 2).tr(0.158 * fd * S, 0.176 * S, 0), lip);
        pb.add(G(cyl(0.012 * S, 0.012 * S, 0.06 * S, 8)).rx(Math.PI / 2).tr(0.153 * fd * S, 0.158 * S, 0), lip);
        // ögonlock (skuggar ögat uppifrån – ger en hård blick)
        [-1, 1].forEach(sz => pb.add(G(sph(0.026 * S, 10, 8)).sc(1.05, 0.62, 1.12).tr(0.141 * fd * S, 0.3 * S, sz * 0.054 * S), skin));
        pb.build(head);

        // ögon (vita + iris)
        const pe = new PB();
        [-1, 1].forEach(sz => {
            pe.add(G(sph(0.021 * S, 10, 8)).tr(0.14 * fd * S, 0.288 * S, sz * 0.054 * S), M.eyeWhite());
        });
        pe.build(head, { noShadow: true });
        const pi = new PB();
        [-1, 1].forEach(sz => pi.add(G(sph(0.0115 * S, 8, 6)).tr(0.156 * fd * S, 0.287 * S, sz * 0.057 * S), M.iris(sp.irisHex)));
        pi.build(head, { noShadow: true });

        // hår, bryn, skägg
        const ph = new PB();
        [-1, 1].forEach(sz => ph.add(G(box(0.034 * S, 0.016 * S, 0.064 * S)).rz(fd * 0.15).rx(sz * -0.18).tr(0.152 * fd * S, 0.322 * S, sz * 0.056 * S), hairM));
        // hårkalott: bakhuvudet täcks ned till nacken, hårfästet högt i pannan
        const cap = (thetaLen, tilt, k) => G(new T.SphereGeometry(0.163 * S * (k || 1.015), 22, 14, 0, TAU, 0, Math.PI * (thetaLen + 0.05))).rz(fd * (tilt + 0.2)).sc(1.08, 1.0, 0.885).tr(-0.012 * fd * S, 0.315 * S, 0);
        const st = sp.hairStyle;
        if (st === 'short') {
            ph.add(cap(0.5, 0.45), hairM);
        } else if (st === 'messy') {
            ph.add(cap(0.52, 0.4, 1.03), hairM);
            const r = rng(91);
            for (let i = 0; i < 9; i++) ph.add(G(new T.ConeGeometry(0.035 * S, 0.09 * S, 5)).rz(fd * (0.6 + r() * 0.8)).rx((r() - 0.5) * 1.2).tr((0.06 - r() * 0.16) * fd * S, (0.43 + r() * 0.03) * S, (r() - 0.5) * 0.22 * S), hairM);
        } else if (st === 'wavy') {
            ph.add(cap(0.55, 0.38, 1.04), hairM);
            const r = rng(92);
            for (let i = 0; i < 7; i++) ph.add(G(sph(0.06 * S, 8, 6)).sc(1.3, 0.75, 1).tr((0.0 - r() * 0.14) * fd * S, (0.42 + r() * 0.04) * S, (r() - 0.5) * 0.2 * S), hairM);
        } else if (st === 'braid') {
            ph.add(cap(0.58, 0.32, 1.04), hairM);
            ph.add(G(sph(0.15 * S, 12, 10)).sc(0.8, 1.1, 0.95).tr(-0.08 * fd * S, 0.27 * S, 0), hairM);
            // flätan över höger axel, ned mot bröstet
            for (let i = 0; i < 9; i++) {
                const t = i / 8;
                ph.add(G(sph(0.045 * S * (1 - t * 0.35), 8, 6)).sc(1, 1.35, 1).rz(fd * 0.25).tr((-0.05 + t * 0.11) * fd * S, (0.17 - t * 0.6) * S, (0.13 + t * 0.06) * S), hairM);
            }
            ph.add(G(cyl(0.028 * S, 0.028 * S, 0.03 * S, 8)).tr(0.06 * fd * S, -0.42 * S, 0.19 * S), M.cloth('#8e1814'));
        } else if (st === 'long') {
            ph.add(cap(0.55, 0.3, 1.04), hairM);
            // rakt långt hår som en ridå bakom huvudet ned till axlarna
            const prof = [[0.0, -0.22], [0.15, -0.2], [0.158, -0.05], [0.15, 0.08], [0.165, 0.2], [0.18, 0.3], [0.178, 0.38], [0.15, 0.45], [0.08, 0.49], [0.0, 0.5]];
            const phiFace = fd > 0 ? Math.PI / 2 : -Math.PI / 2;
            ph.add(G(lathe(prof.map(p => [p[0] * S, p[1] * S]), 16, phiFace + 0.75, TAU - 1.5)).sc(1.02, 1, 0.92).tr(-0.018 * fd * S, 0, 0), hairM);
        } else if (st === 'topknot') {
            ph.add(cap(0.5, 0.5, 1.01), hairM);
            ph.add(G(sph(0.05 * S, 10, 8)).sc(1.3, 0.9, 0.9).tr(-0.05 * fd * S, 0.5 * S, 0), hairM);
            ph.add(G(cyl(0.022 * S, 0.028 * S, 0.13 * S, 8)).rz(-fd * Math.PI / 2).tr(0.03 * fd * S, 0.515 * S, 0), hairM);
            ph.add(G(cyl(0.03 * S, 0.03 * S, 0.02 * S, 8)).rz(-fd * Math.PI / 2).tr(-0.015 * fd * S, 0.515 * S, 0), M.cloth('#d8d2c8'));
        } else if (st === 'kepi' || st === 'gauchoHat') {
            ph.add(cap(0.42, 0.55), hairM); // kort hår under huvudbonaden
        }
        // skägg
        if (sp.facial === 'beard') {
            ph.add(G(new T.SphereGeometry(0.13 * S, 16, 8, 0, TAU, Math.PI * 0.56, Math.PI * 0.44)).rz(-fd * 0.45).sc(0.96, 1.08, 0.94).tr(0.045 * fd * S, 0.215 * S, 0), hairM);
            ph.add(G(cyl(0.014 * S, 0.014 * S, 0.1 * S, 6)).rx(Math.PI / 2).tr(0.168 * fd * S, 0.196 * S, 0), hairM);
        } else if (sp.facial === 'goatee') {
            ph.add(G(new T.ConeGeometry(0.035 * S, 0.11 * S, 8)).rz(Math.PI).tr(0.12 * fd * S, 0.09 * S, 0), hairM);
            [-1, 1].forEach(sz => ph.add(G(cyl(0.007 * S, 0.004 * S, 0.08 * S, 5)).rz(fd * 0.3).tr(0.16 * fd * S, 0.17 * S, sz * 0.03 * S), hairM));
        } else if (sp.facial === 'mustache' || sp.facial === 'bigMustache') {
            const big = sp.facial === 'bigMustache' ? 1.5 : 1;
            ph.add(G(cyl(0.014 * S * big, 0.014 * S * big, 0.095 * S * big, 6)).rx(Math.PI / 2).tr(0.17 * fd * S, 0.197 * S, 0), hairM);
            if (big > 1) [-1, 1].forEach(sz => ph.add(G(cyl(0.012 * S, 0.006 * S, 0.07 * S, 5)).tr(0.165 * fd * S, 0.16 * S, sz * 0.07 * S), hairM));
        }
        ph.build(head);

        // ärr, ansiktsmålning, fjädrar
        const pd = new PB();
        if (sp.scar === 'cheek') pd.add(G(box(0.006 * S, 0.075 * S, 0.008 * S)).rz(fd * 0.5).tr(0.135 * fd * S, 0.25 * S, 0.085 * S), M.skin('#7a2a24'));
        if (sp.scar === 'brow') pd.add(G(box(0.006 * S, 0.07 * S, 0.008 * S)).rz(-fd * 0.6).tr(0.15 * fd * S, 0.37 * S, 0.035 * S), M.skin('#7a2a24'));
        if (sp.scar === 'neck') pd.add(G(box(0.005 * S, 0.08 * S, 0.006 * S)).rz(0.3).tr(0.03 * fd * S, 0.07 * S, 0.084 * S), M.skin('#2a170f'));
        if (sp.facePaint) {
            [-1, 1].forEach(sz => {
                for (let i = 0; i < 3; i++) pd.add(G(box(0.008 * S, 0.075 * S, 0.006 * S)).tr((0.118 - i * 0.022) * fd * S, 0.235 * S, sz * (0.078 + i * 0.006) * S), M.paint());
                pd.add(G(box(0.006 * S, 0.006 * S, 0.08 * S)).tr(0.15 * fd * S, 0.34 * S, sz * 0.03 * S), M.paint());
            });
        }
        if (sp.feathers) {
            const fm = M.cloth('#5a4632', 0.7), ft = M.cloth('#e8e0d0', 0.7);
            [[-0.1, 0.5, -0.06, 0.6], [-0.14, 0.47, -0.02, 0.35], [-0.12, 0.44, -0.1, 0.85]].forEach((f, i) => {
                pd.add(G(sph(0.032 * S, 8, 6)).sc(0.35, 3.2, 1).rz(fd * f[3]).tr(f[0] * fd * S, f[1] * S + 0.06 * S, f[2] * S), i === 1 ? ft : fm);
                pd.add(G(sph(0.02 * S, 6, 5)).sc(0.35, 1.6, 1).rz(fd * f[3]).tr((f[0] - 0.05 * f[3]) * fd * S, f[1] * S + 0.17 * S, f[2] * S), M.cloth('#1a1410', 0.7));
            });
        }
        if (pd.m.size) pd.build(head);

        // huvudbonader
        if (sp.hairStyle === 'kepi') {
            const kc = M.cloth(sp.kepi || sp.tunic, 0.8);
            const pk = new PB();
            pk.add(G(cyl(0.148 * S, 0.172 * S, 0.15 * S, 18)).rz(-fd * 0.16).tr(-0.012 * fd * S, 0.455 * S, 0), kc);
            pk.add(G(cyl(0.175 * S, 0.175 * S, 0.035 * S, 18)).tr(0.0, 0.392 * S, 0), M.cloth(sp.trim, 0.7));
            pk.add(G(new T.CylinderGeometry(0.13 * S, 0.13 * S, 0.012 * S, 16, 1, false, 0, Math.PI)).sc(0.8, 1, 1.05).face(fd).rz(-fd * 0.25).tr(0.13 * fd * S, 0.395 * S, 0), M.leather('#0c0908'));
            pk.add(G(sph(0.018 * S, 8, 6)).tr(0.17 * fd * S, 0.44 * S, 0), M.brassOld());
            pk.build(head);
        } else if (sp.hairStyle === 'gauchoHat') {
            const pk = new PB(), hm = M.cloth('#16110e', 0.75);
            pk.add(G(cyl(0.36 * S, 0.36 * S, 0.016 * S, 28)).rz(-fd * 0.07).tr(0, 0.43 * S, 0), hm);
            pk.add(G(lathe([[0.15, 0], [0.148, 0.08], [0.14, 0.13], [0.0, 0.135]], 20)).sc(S).rz(-fd * 0.07).tr(-0.01 * fd * S, 0.43 * S, 0), hm);
            pk.add(G(cyl(0.152 * S, 0.152 * S, 0.025 * S, 20)).tr(-0.004 * fd * S, 0.452 * S, 0), M.leather('#5a3a20'));
            pk.build(head);
        }
    }

    // Mörkare/ljusare nyans av en hexfärg (k<1 mörkare), rött tillägg r
    function shade(hex, k, red) {
        const c = new T.Color(hex);
        c.r = Math.min(1, c.r * k + (red || 0)); c.g *= k; c.b *= k;
        return '#' + c.getHexString();
    }

    // ───────────────────────── GORE-GRUPPER (samma namn som förut) ─────────────────────────
    function buildGoreGroups(torso, head, ud, fd, S, M, neckY) {
        // Öppen bröstkorg med utstickande revben och bultande hjärta
        const chest = new T.Group(); chest.visible = false; chest.position.set(fd * 0.2 * S, 0.34 * S, 0.02 * S);
        const pc = new PB();
        pc.add(G(sph(0.2 * S, 14, 10)).sc(0.35, 1.0, 0.85), M.viscera());
        pc.add(G(sph(0.16 * S, 12, 8)).sc(0.3, 0.9, 0.75).tr(fd * 0.02 * S, 0, 0), M.blood());
        for (let r = 0; r < 4; r++) [-1, 1].forEach(sd => {
            pc.add(G(cyl(0.013 * S, 0.018 * S, 0.22 * S, 6)).rx(sd * 0.7).rz(-fd * 0.6).tr(fd * 0.06 * S, (0.16 - r * 0.1) * S, sd * 0.1 * S), M.bone());
        });
        pc.build(chest);
        const heart = new T.Mesh(heartGeo(0.085 * S), M.viscera()); heart.position.set(fd * 0.04 * S, 0.0, 0.0); heart.castShadow = true; chest.add(heart);
        torso.add(chest);
        // Öppen buk med tarmar
        const gut = new T.Group(); gut.visible = false; gut.position.set(fd * 0.2 * S, -0.08 * S, 0);
        const pg = new PB();
        pg.add(G(sph(0.17 * S, 12, 8)).sc(0.4, 1.0, 1.0), M.blood());
        const r = rng(5), coil = [];
        for (let i = 0; i < 26; i++) { const a = i * 0.9; coil.push([fd * (0.06 + Math.sin(a) * 0.05 + i * 0.004) * S, (0.08 - i * 0.012) * S, Math.cos(a) * 0.09 * S]); }
        pg.add(tube(coil, 0.035 * S, 60, 7), M.viscera());
        pg.build(gut);
        torso.add(gut);
        // Halsstump
        const neck = new T.Group(); neck.visible = false; neck.position.set(0, neckY, 0);
        const pn = new PB();
        pn.add(G(cyl(0.085 * S, 0.095 * S, 0.06 * S, 12)).tr(0, 0.01 * S, 0), M.viscera());
        pn.add(G(cyl(0.03 * S, 0.034 * S, 0.12 * S, 8)).tr(-fd * 0.02 * S, 0.06 * S, 0), M.bone());
        pn.add(G(sph(0.032 * S, 8, 6)).tr(-fd * 0.02 * S, 0.12 * S, 0), M.bone());
        pn.build(neck);
        torso.add(neck);
        // Boleadoras runt halsen
        const bol = new T.Group(); bol.visible = false; bol.position.set(0, neckY + 0.04 * S, 0);
        const pbl = new PB();
        for (let w = 0; w < 3; w++) pbl.add(G(new T.TorusGeometry(0.1 * S, 0.011 * S, 6, 18)).rx(Math.PI / 2 + (w - 1) * 0.15).tr(0, w * 0.025 * S, 0), M.leather('#6a4a2a'));
        pbl.build(bol);
        const pbb = new PB();
        for (let w = 0; w < 3; w++) {
            const a = w * 2.1;
            pbb.add(G(sph(0.06 * S, 10, 8)).tr(Math.cos(a) * 0.22 * S, -0.12 * S - (w % 2) * 0.06 * S, Math.sin(a) * 0.22 * S), M.leather('#3a2a1a'));
            pbb.add(tube([[Math.cos(a) * 0.1 * S, 0, Math.sin(a) * 0.1 * S], [Math.cos(a) * 0.17 * S, -0.05 * S, Math.sin(a) * 0.17 * S], [Math.cos(a) * 0.22 * S, -0.12 * S - (w % 2) * 0.06 * S, Math.sin(a) * 0.22 * S]], 0.006 * S, 6, 4), M.leather('#6a4a2a'));
        }
        pbb.build(bol);
        torso.add(bol);
        // Utploppade ögon på synnerver
        const eyes = new T.Group(); eyes.visible = false;
        const pe = new PB();
        [-1, 1].forEach(sz => {
            pe.add(tube([[0.14 * fd * S, 0.288 * S, sz * 0.054 * S], [0.2 * fd * S, 0.27 * S, sz * 0.06 * S], [0.27 * fd * S, 0.24 * S, sz * 0.07 * S]], 0.008 * S, 8, 5), M.viscera());
            pe.add(G(sph(0.042 * S, 12, 10)).tr(0.29 * fd * S, 0.235 * S, sz * 0.072 * S), M.eyeWhite());
        });
        pe.build(eyes);
        const pi = new PB(); [-1, 1].forEach(sz => pi.add(G(sph(0.02 * S, 8, 6)).tr(0.325 * fd * S, 0.235 * S, sz * 0.074 * S), M.iris('#3a2a18'))); pi.build(eyes);
        head.add(eyes);
        Object.assign(ud, { chestWoundGroup: chest, internalHeart: heart, gutWoundGroup: gut, neckStumpGroup: neck, boleadorasGroup: bol, poppedEyesGroup: eyes });
    }

    // Anatomiskt hjärta: två kamrar, spets nedåt, aorta och kärl
    function heartGeo(R) {
        const list = [];
        list.push(G(sph(R, 14, 12)).sc(1, 1.15, 0.9).tr(-R * 0.25, R * 0.2, 0).g);
        list.push(G(sph(R * 0.9, 14, 12)).sc(1, 1.1, 0.9).tr(R * 0.3, R * 0.25, 0).g);
        list.push(G(new T.ConeGeometry(R * 0.95, R * 1.5, 14)).rz(Math.PI).sc(1, 1, 0.85).tr(R * 0.05, -R * 0.75, 0).g);
        list.push(G(new T.TorusGeometry(R * 0.45, R * 0.17, 8, 12, Math.PI)).tr(R * 0.15, R * 1.0, 0).g);
        list.push(G(cyl(R * 0.13, R * 0.15, R * 0.6, 8)).rz(0.4).tr(-R * 0.45, R * 1.05, R * 0.15).g);
        list.push(G(cyl(R * 0.12, R * 0.14, R * 0.5, 8)).rz(-0.3).tr(R * 0.5, R * 1.0, -R * 0.1).g);
        return merge(list);
    }

    // ───────────────────────── MÄNNISKA ─────────────────────────
    function buildHuman(sp, fd, isHero) {
        const M = getMats();
        const S = sp.size || 1;
        const root = new T.Group();
        const ud = root.userData = { v2: true, roleKey: sp.key, isHero, fd, spec: sp };
        const leftHalf = new T.Group(), rightHalf = new T.Group(), center = new T.Group();
        root.add(leftHalf, rightHalf, center);

        const tunic = sp.kimono ? M.kimono(sp.tunic) : M.cloth(sp.tunic);
        const trim = M.cloth(sp.trim, 0.7);
        const skin = M.skin(sp.skin);
        const trousers = M.cloth(sp.trousers);
        const boots = M.leather(sp.boots);
        const gold = M.gold();

        const SOLE = -2.05, footH = 0.13 * S, shinL = 0.69 * S, thighL = 0.74 * S;
        const hipY = SOLE + footH + shinL + thighL;

        // Bäcken (byxor) – står still när bålen lutar
        const pp = new PB();
        pp.add(G(lathe([[0, -0.16], [0.2, -0.155], [0.27, -0.09], [0.29, 0.02], [0.28, 0.16], [0.26, 0.3], [0, 0.31]], 16)).sc(0.82 * S, S, 1.1 * S).tr(0, hipY, 0), sp.poncho ? M.cloth('#2b211b') : trousers);
        pp.build(center);

        // Ben: höft → knä → fot
        ud.legs = []; ud.knees = [];
        [-1, 1].forEach((sd, idx) => {
            const leg = new T.Group(); leg.position.set(0, hipY, sd * 0.155 * S);
            const pt = new PB();
            pt.add(limb(thighL, 0.152 * S, 0.1 * S, [[0.72, 0.022 * S, 0.25], [0.35, 0.008 * S, 0.2]]), trousers);
            if (sp.poncho) { // chiripá: veckad duk över låren + vita fransar vid knät
                pt.add(G(lathe([[0.2, -0.5], [0.19, -0.3], [0.17, -0.05], [0.0, 0.0]], 12)).sc(S), M.cloth('#2b211b', 0.95));
            }
            pt.build(leg);
            const knee = new T.Group(); knee.position.set(0, -thighL, 0); leg.add(knee);
            const pk = new PB();
            pk.add(limb(shinL, 0.104 * S, 0.068 * S, [[0.72, 0.026 * S, 0.2]]), trousers);
            if (sp.poncho) pk.add(G(lathe([[0.15, -0.16], [0.13, -0.05], [0.11, 0.0], [0.0, 0.01]], 12)).sc(S), M.cloth('#e8e0cc', 0.95));
            // stövelskaft
            const bootTop = sp.kimono ? -shinL * 0.86 : -shinL * 0.42;
            pk.add(G(lathe([[0.0, -shinL - 0.02 * S], [0.074 * S, -shinL - 0.02 * S], [0.084 * S, -shinL + 0.06 * S], [0.095 * S, (bootTop - shinL) / 2], [0.112 * S, bootTop], [0.114 * S, bootTop + 0.03 * S], [0.0, bootTop + 0.03 * S]], 14)), boots);
            // fot
            pk.add(G(sph(0.074 * S, 12, 9)).sc(1.95, 0.85, 0.95).tr(0.1 * fd * S, -shinL - 0.058 * S, 0), boots);
            pk.add(G(sph(0.07 * S, 12, 9)).sc(1.15, 1.0, 0.95).tr(-0.012 * fd * S, -shinL - 0.05 * S, 0), boots);
            pk.add(G(sph(0.08 * S, 12, 6)).sc(1.95, 0.2, 0.86).tr(0.055 * fd * S, -shinL - footH + 0.016 * S, 0), M.leather('#0a0706'));
            pk.build(knee);
            (idx === 0 ? leftHalf : rightHalf).add(leg);
            ud.legs.push(leg); ud.knees.push(knee);
        });

        // Bål: ryggled vid höften, bålen ovanför
        const spine = new T.Group(); spine.position.set(0, hipY + 0.07 * S, 0); root.add(spine);
        const torso = new T.Group(); torso.position.set(0, 0.42 * S, 0); spine.add(torso);
        ud.spineGroup = spine; ud.torsoGroup = torso;
        const sx = 0.8, sz = 1.14 * sp.shoulder;
        const ch = sp.chest, fem = sp.female;
        const TP = [[0, -0.4], [0.22, -0.425], [0.31 + (fem ? 0.01 : 0), -0.42], [0.3, -0.3], [0.276, -0.14], [fem ? 0.24 : 0.258, 0.0], [fem ? 0.255 : 0.27, 0.12], [0.3 * ch, 0.25], [0.328 * ch, 0.38], [0.33 * ch, 0.48], [0.315, 0.56], [0.27, 0.63], [0.19, 0.685], [0.125, 0.71], [0.1, 0.72], [0, 0.73]].map(p => [p[0] * S, p[1] * S]);
        if (sp.kimono) { TP[0] = [0, -0.62 * S]; TP[1] = [0.28 * S, -0.66 * S]; TP[2] = [0.36 * S, -0.64 * S]; TP[3] = [0.32 * S, -0.35 * S]; }
        const halves = [];
        [-1, 1].forEach(sd => {
            const half = new T.Group();
            const ph = new PB();
            const phi0 = sd > 0 ? -Math.PI / 2 : Math.PI / 2;
            ph.add(G(lathe(TP, 12, phi0, Math.PI)).sc(sx, 1, sz), tunic);
            if (fem) ph.add(G(sph(0.082 * S, 12, 9)).sc(0.95, 0.9, 1).tr(fd * 0.2 * S, 0.37 * S, sd * 0.1 * S), tunic);
            if (sp.blouse && sd > 0) ph.add(G(new T.CylinderGeometry(0.0, 0.085 * S, 0.3 * S, 3, 1)).rz(Math.PI).sc(0.3, 1, 1).ry(fd > 0 ? 0 : Math.PI).tr(fd * (rAt(TP, 0.55 * S) * sx + 0.004), 0.55 * S, sd * 0.0001), M.cloth(sp.blouse, 0.75));
            if (sp.kimono) {
                // kimonons överslag (ljusare V)
                ph.add(G(box(0.02 * S, 0.5 * S, 0.06 * S)).rx(sd * 0.32).tr(fd * (rAt(TP, 0.42 * S) * sx + 0.004), 0.42 * S, sd * 0.075 * S), M.kimono('#4a4640'));
            }
            if (sp.buttons && sd > 0) {
                for (let b = 0; b < 6; b++) { const y = (0.6 - b * 0.11) * S; ph.add(G(sph(0.017 * S, 8, 6)).tr(fd * (rAt(TP, y) * sx + 0.006), y, 0.06 * S), sp.gold ? gold : M.brassOld()); }
            }
            if (sp.buttons && sd < 0) {
                for (let b = 0; b < 6; b++) { const y = (0.6 - b * 0.11) * S; ph.add(G(sph(0.017 * S, 8, 6)).tr(fd * (rAt(TP, y) * sx + 0.006), y, -0.06 * S), sp.gold ? gold : M.brassOld()); }
            }
            ph.build(half);
            // snittyta (syns bara om kroppen klyvs på mitten)
            const outline = [];
            TP.forEach(p => outline.push([p[0] * sx, p[1]]));
            const shape = new T.Shape();
            shape.moveTo(-outline[0][0], outline[0][1]);
            outline.forEach(p => shape.lineTo(p[0], p[1]));
            for (let i = outline.length - 1; i >= 0; i--) shape.lineTo(-outline[i][0], outline[i][1]);
            const capM = new T.Mesh(new T.ShapeGeometry(shape, 4), M.cap());
            capM.position.z = sd * 0.002; capM.visible = false;
            half.add(capM);
            const pcap = new PB();
            for (let v = 0; v < 8; v++) pcap.add(G(cyl(0.04 * S, 0.04 * S, 0.012 * S, 8)).rx(Math.PI / 2).tr(-fd * 0.17 * S, (-0.3 + v * 0.13) * S, sd * 0.006), M.bone());
            pcap.add(G(sph(0.08 * S, 10, 8)).sc(1, 1.2, 0.1).tr(fd * 0.03 * S, 0.35 * S, sd * 0.008), M.blood());
            const capDeco = pcap.build(half); capDeco.forEach(m => { m.visible = false; });
            half.userData.capParts = [capM].concat(capDeco);
            torso.add(half); halves.push(half);
        });
        ud.chestL = halves[0]; ud.chestR = halves[1];

        // Krage, bälte, epåletter, halsduk, korsrem, poncho
        const pd = new PB();
        if (sp.collar !== 'none') {
            pd.add(G(cyl(0.118 * S, 0.13 * S, 0.11 * S, 16)).tr(0.008 * fd * S, 0.745 * S, 0), sp.collar === 'trim' ? trim : (sp.collar === 'gold' ? M.cloth(sp.tunic) : trim));
            pd.add(G(new T.TorusGeometry(0.118 * S, 0.008 * S, 5, 18)).rx(Math.PI / 2).tr(0.008 * fd * S, 0.8 * S, 0), sp.gold || sp.collar === 'gold' ? gold : trim);
            if (sp.collar === 'gold') [-1, 1].forEach(s2 => pd.add(G(box(0.05 * S, 0.06 * S, 0.012 * S)).tr(0.07 * fd * S, 0.75 * S, s2 * 0.1 * S), gold));
        }
        if (sp.belt) {
            pd.add(G(new T.TorusGeometry(0.262 * S, 0.03 * S, 6, 28)).rx(Math.PI / 2).sc(sx * (sp.female ? 0.93 : 1), 1, sz * (sp.female ? 0.93 : 1)).tr(0, -0.03 * S, 0), M.leather(sp.belt));
            if (!sp.kimono) pd.add(G(box(0.02 * S, 0.06 * S, 0.075 * S)).tr(fd * 0.262 * sx * S, -0.03 * S, 0), sp.gold ? gold : M.brassOld());
        }
        if (sp.epaulettes) {
            [-1, 1].forEach(s2 => {
                const z = s2 * 0.335 * S * sp.shoulder;
                pd.add(G(sph(0.1 * S, 12, 6)).sc(1.0, 0.32, 1.15).tr(0, 0.63 * S, z), gold);
                for (let f = 0; f < 9; f++) { const a = (f / 8 - 0.5) * 2.4; pd.add(G(cyl(0.008 * S, 0.008 * S, 0.075 * S, 4)).tr(Math.sin(a) * 0.09 * S, 0.585 * S, z + s2 * Math.cos(a) * 0.055 * S), gold); }
            });
        }
        if (sp.scarf) {
            pd.add(G(new T.TorusGeometry(0.115 * S, 0.035 * S, 6, 16)).rx(Math.PI / 2).tr(0.01 * fd * S, 0.74 * S, 0), M.cloth(sp.scarf, 0.8));
            pd.add(G(box(0.04 * S, 0.22 * S, 0.07 * S)).rz(fd * 0.2).tr(0.12 * fd * S, 0.6 * S, 0.06 * S), M.cloth(sp.scarf, 0.8));
        }
        if (sp.crossbelt) {
            pd.add(G(new T.TorusGeometry(0.36 * S, 0.016 * S, 5, 28)).rx(Math.PI / 2).rx(0.78).sc(sx * 0.92, 1, sz * 0.88).tr(0, 0.3 * S, 0), M.leather(sp.crossbelt));
        }
        if (sp.poncho) {
            // poncho: vid kon från halsen ned till låren, ränder runt om
            const pg = lathe([[0.12, 0.74], [0.2, 0.71], [0.33, 0.6], [0.44, 0.38], [0.5, 0.15], [0.52, -0.02], [0.53, -0.12], [0.515, -0.14]].map(p => [p[0] * S, p[1] * S]), 40);
            folds(pg, 0.09, 9, 0.62 * S, -0.14 * S, 0.06 * S);
            pd.add(G(pg).sc(0.85, 1, 1.05), M.poncho());
            pd.add(G(new T.TorusGeometry(0.1 * S, 0.025 * S, 6, 14)).rx(Math.PI / 2).tr(0, 0.76 * S, 0), M.cloth('#d9cdb4', 0.8));
        }
        if (sp.kimono) {
            // obi + haori (lång rock)
            pd.add(G(new T.TorusGeometry(0.27 * S, 0.06 * S, 6, 24)).rx(Math.PI / 2).sc(sx, 0.7, sz).tr(0, -0.04 * S, 0), M.cloth('#3a2418', 0.7));
        }
        if (pd.m.size) pd.build(torso);

        // Armar: axel → armbåge → handled (främre armen närmast kameran håller vapnet)
        const UA = 0.5 * S, FA = 0.46 * S;
        const sleeve = sp.poncho ? M.cloth('#d9cdb4') : tunic;
        const makeArm = (isFront) => {
            const z = (isFront ? 1 : -1) * 0.388 * S * sp.shoulder;
            const arm = new T.Group(); arm.position.set(0, 0.585 * S, z); torso.add(arm);
            const pa = new PB();
            pa.add(G(sph(0.108 * S, 14, 10)).sc(1, 1.08, 1), sleeve);
            pa.add(limb(UA, 0.1 * S, 0.08 * S, [[0.55, 0.016 * S, 0.22]]), sleeve);
            if (sp.kimono) pa.add(G(lathe([[0.0, -0.46], [0.2, -0.44], [0.19, -0.2], [0.14, 0.0], [0.0, 0.05]].map(p => [p[0] * S, p[1] * S]), 12)).sc(0.7, 1, 1), sleeve);
            pa.build(arm);
            const elbow = new T.Group(); elbow.position.set(0, -UA, 0); arm.add(elbow);
            const pe = new PB();
            pe.add(limb(FA, 0.087 * S, 0.062 * S, [[0.78, 0.012 * S, 0.2]]), sp.kimono ? skin : sleeve);
            if (!sp.kimono) pe.add(G(cyl(0.07 * S, 0.074 * S, 0.055 * S, 14)).tr(0, -FA + 0.06 * S, 0), sp.poncho ? M.cloth('#d9cdb4') : trim);
            pe.build(elbow);
            const wrist = new T.Group(); wrist.position.set(0, -FA, 0); elbow.add(wrist);
            const pw = new PB(); buildFist(pw, skin, fd, S); pw.build(wrist);
            if (isFront && sp.weapon) { const wpn = buildWeapon(sp.weapon, fd); wpn.position.set(0, -0.065 * S, 0); wrist.add(wpn); ud.weaponGroup = wpn; }
            return { arm, elbow, wrist };
        };
        const fa = makeArm(true), ba = makeArm(false);
        ud.frontArmGroup = fa.arm; ud.frontElbow = fa.elbow; ud.backArmGroup = ba.arm; ud.backElbow = ba.elbow;
        ud.weaponGroup = ud.weaponGroup || new T.Group();

        // Huvud (vridled vid halsens bas)
        const head = new T.Group(); head.position.set(0.008 * fd * S, 0.71 * S, 0); torso.add(head);
        buildHead(head, sp, fd, S, M);
        head.scale.setScalar(1.1);
        ud.headGroup = head;
        ud.browMeshes = [new T.Object3D(), new T.Object3D()]; head.add(ud.browMeshes[0], ud.browMeshes[1]);
        buildGoreGroups(torso, head, ud, fd, S, M, 0.74 * S);
        ud.jointed = true;
        return root;
    }

    // ───────────────────────── VIDUNDER: POMBERO & LOBIZÓN ─────────────────────────
    function buildBeast(kind, fd, isHero) {
        const M = getMats();
        const wolf = kind === 'lobizon';
        const S = wolf ? 1.12 : 1.0;
        const root = new T.Group();
        const ud = root.userData = { v2: true, roleKey: kind, isHero, fd };
        const leftHalf = new T.Group(), rightHalf = new T.Group(), center = new T.Group();
        root.add(leftHalf, rightHalf, center);
        const skinHex = wolf ? '#2c241e' : '#3a2a1f';
        const skin = M.skin(skinHex);
        const furCols = wolf ? ['#4a4038', '#2e2620', '#5c5148', '#1c1814', '#6b6058'] : ['#2a1d14', '#1a120c', '#3a2a1c', '#120c08', '#4a3626'];
        const claw = M.cloth('#1a1410', 0.35);

        const SOLE = -2.05, footH = 0.13, shinL = (wolf ? 0.74 : 0.56), thighL = (wolf ? 0.76 : 0.6);
        const hipY = SOLE + footH + shinL + thighL;

        const pp = new PB();
        pp.add(G(lathe([[0, -0.16], [0.22, -0.15], [0.29, -0.08], [0.31, 0.04], [0.3, 0.2], [0, 0.3]], 14)).sc(0.85 * S, S, 1.12 * S).tr(0, hipY, 0), skin);
        pp.build(center);
        addFur(center, 160, (r) => { const a = r() * TAU, y = hipY - 0.12 + r() * 0.4; return { p: [Math.sin(a) * 0.3 * 0.85 * S, y, Math.cos(a) * 0.3 * 1.12 * S], n: [Math.sin(a), 0, Math.cos(a)] }; }, { len: 0.16 * S, colors: furCols, seed: 3 });

        ud.legs = []; ud.knees = [];
        [-1, 1].forEach((sd, idx) => {
            const leg = new T.Group(); leg.position.set(0, hipY, sd * 0.17 * S);
            const pt = new PB(); pt.add(limb(thighL, 0.17 * S, 0.11 * S, [[0.7, 0.03 * S, 0.25]]), skin); pt.build(leg);
            addFur(leg, 150, limbSampler(thighL, 0.17 * S, 0.11 * S, 1, 1, 0.05, 1), { len: 0.15 * S, colors: furCols, seed: 10 + idx });
            const knee = new T.Group(); knee.position.set(0, -thighL, 0); leg.add(knee);
            const pk = new PB();
            pk.add(limb(shinL, 0.115 * S, 0.075 * S, [[0.72, 0.03 * S, 0.2]]), skin);
            // bara, stora fötter – Pomberos fötter pekar BAKÅT (så hans spår lurar förföljarna)
            const fdir = wolf ? fd : -fd;
            pk.add(G(sph(0.085 * S, 12, 9)).sc(2.0, 0.75, 1.1).tr(0.1 * fdir * S, -shinL - 0.06 * S, 0), skin);
            pk.add(G(sph(0.07 * S, 10, 8)).tr(-0.02 * fdir * S, -shinL - 0.05 * S, 0), skin);
            for (let t = 0; t < 4; t++) pk.add(G(new T.ConeGeometry(0.014 * S, 0.07 * S, 5)).rz(-fdir * Math.PI / 2).tr((0.27 + (t % 2) * 0.01) * fdir * S, -shinL - 0.09 * S, (t - 1.5) * 0.04 * S), claw);
            pk.build(knee);
            addFur(knee, 110, limbSampler(shinL, 0.115 * S, 0.075 * S, 1, 1, 0.25, 1), { len: 0.13 * S, colors: furCols, seed: 20 + idx });
            (idx === 0 ? leftHalf : rightHalf).add(leg);
            ud.legs.push(leg); ud.knees.push(knee);
        });

        const spine = new T.Group(); spine.position.set(0, hipY + 0.07, 0); root.add(spine);
        const torso = new T.Group(); torso.position.set(0, 0.42 * S, 0); spine.add(torso);
        ud.spineGroup = spine; ud.torsoGroup = torso;
        const TP = (wolf
            ? [[0, -0.38], [0.24, -0.4], [0.3, -0.3], [0.28, -0.12], [0.27, 0.02], [0.31, 0.16], [0.37, 0.32], [0.39, 0.46], [0.36, 0.58], [0.28, 0.66], [0.16, 0.71], [0, 0.73]]
            : [[0, -0.38], [0.25, -0.4], [0.33, -0.3], [0.35, -0.12], [0.33, 0.04], [0.3, 0.18], [0.31, 0.32], [0.32, 0.44], [0.3, 0.55], [0.25, 0.63], [0.15, 0.69], [0, 0.71]]).map(p => [p[0] * S, p[1] * S]);
        const sx = 0.86, sz = 1.12;
        const halves = [];
        [-1, 1].forEach(sd => {
            const half = new T.Group();
            const ph = new PB(); ph.add(G(lathe(TP, 12, sd > 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI)).sc(sx, 1, sz), skin); ph.build(half);
            half.userData.capParts = [];
            torso.add(half); halves.push(half);
        });
        ud.chestL = halves[0]; ud.chestR = halves[1];
        addFur(torso, wolf ? 760 : 680, (r) => {
            const t = r(), a = r() * TAU; const y = TP[0][1] + (TP[TP.length - 1][1] - TP[0][1]) * (0.05 + t * 0.9); const rad = rAt(TP, y);
            return { p: [Math.sin(a) * rad * sx, y, Math.cos(a) * rad * sz], n: [Math.sin(a) * sx, 0.15, Math.cos(a) * sz] };
        }, { len: (wolf ? 0.2 : 0.18) * S, colors: furCols, seed: 31, droop: 0.9 });
        if (wolf) { // man runt nacken och skuldrorna
            addFur(torso, 260, (r) => { const a = r() * TAU, y = (0.45 + r() * 0.3) * S; return { p: [Math.sin(a) * 0.3 * S * sx, y, Math.cos(a) * 0.33 * S * sz], n: [Math.sin(a), 0.5, Math.cos(a)] }; }, { len: 0.24 * S, colors: ['#5c5148', '#3a322b', '#6b6058'], seed: 32, droop: 0.85, out: 0.45 });
        }

        // långa armar, stora händer med klor
        const UA = (wolf ? 0.56 : 0.58) * S, FA = (wolf ? 0.52 : 0.56) * S;
        const makeArm = (isFront) => {
            const arm = new T.Group(); arm.position.set(0, 0.56 * S, (isFront ? 1 : -1) * 0.4 * S); torso.add(arm);
            const pa = new PB(); pa.add(G(sph(0.13 * S, 12, 9)), skin); pa.add(limb(UA, 0.12 * S, 0.09 * S, [[0.55, 0.025 * S, 0.22]]), skin); pa.build(arm);
            addFur(arm, 140, limbSampler(UA, 0.125 * S, 0.09 * S, 1, 1, 0.0, 1.05), { len: 0.15 * S, colors: furCols, seed: 40 + (isFront ? 1 : 0) });
            const elbow = new T.Group(); elbow.position.set(0, -UA, 0); arm.add(elbow);
            const pe = new PB(); pe.add(limb(FA, 0.095 * S, 0.07 * S, [[0.75, 0.02 * S, 0.2]]), skin); pe.build(elbow);
            addFur(elbow, 110, limbSampler(FA, 0.095 * S, 0.07 * S, 1, 1, 0.15, 1), { len: 0.13 * S, colors: furCols, seed: 50 + (isFront ? 1 : 0) });
            const wrist = new T.Group(); wrist.position.set(0, -FA, 0); elbow.add(wrist);
            const pw = new PB(); buildFist(pw, skin, fd, S * 1.35, true, claw); pw.build(wrist);
            return { arm, elbow };
        };
        const fa = makeArm(true), ba = makeArm(false);
        ud.frontArmGroup = fa.arm; ud.frontElbow = fa.elbow; ud.backArmGroup = ba.arm; ud.backElbow = ba.elbow;
        ud.weaponGroup = new T.Group();

        // huvud
        const head = new T.Group(); head.position.set(0.02 * fd * S, 0.68 * S, 0); torso.add(head);
        const ph = new PB();
        const eyeGlow = M.glow(wolf ? '#ffd21a' : '#ffae00');
        if (wolf) {
            ph.add(G(cyl(0.11 * S, 0.13 * S, 0.22 * S, 12)).tr(0.02 * fd * S, 0.08 * S, 0), skin);
            ph.add(G(sph(0.17 * S, 16, 12)).sc(1.15, 0.95, 0.9).tr(0.0, 0.3 * S, 0), skin);
            // nos
            ph.add(G(lathe([[0.0, -0.02], [0.105, 0.0], [0.1, 0.1], [0.075, 0.22], [0.05, 0.3], [0.0, 0.32]].map(p => [p[0] * S, p[1] * S]), 12)).sc(1, 1, 0.85).rz(-fd * Math.PI / 2).tr(0.12 * fd * S, 0.27 * S, 0), skin);
            ph.add(G(sph(0.032 * S, 10, 8)).tr(0.44 * fd * S, 0.275 * S, 0), M.black());
            // underkäke (lite öppen)
            ph.add(G(lathe([[0.0, -0.01], [0.07, 0.0], [0.06, 0.12], [0.035, 0.22], [0.0, 0.24]].map(p => [p[0] * S, p[1] * S]), 10)).sc(1, 1, 0.8).rz(-fd * (Math.PI / 2 + 0.35)).tr(0.12 * fd * S, 0.2 * S, 0), skin);
            ph.add(G(sph(0.05 * S, 8, 6)).sc(2.2, 0.4, 0.8).tr(0.24 * fd * S, 0.2 * S, 0), M.viscera());
            // öron
            [-1, 1].forEach(s2 => ph.add(G(new T.ConeGeometry(0.06 * S, 0.2 * S, 6)).rx(s2 * 0.35).rz(fd * 0.25).tr(-0.06 * fd * S, 0.47 * S, s2 * 0.1 * S), skin));
            ph.build(head);
            const pt = new PB();
            [[0.36, 0.235, 0.04], [0.36, 0.235, -0.04], [0.3, 0.24, 0.055], [0.3, 0.24, -0.055]].forEach(t => pt.add(G(new T.ConeGeometry(0.014 * S, 0.075 * S, 6)).rz(Math.PI).tr(t[0] * fd * S, t[1] * S, t[2] * S), M.teeth()));
            [[0.3, 0.2, 0.045], [0.3, 0.2, -0.045]].forEach(t => pt.add(G(new T.ConeGeometry(0.012 * S, 0.06 * S, 6)).tr(t[0] * fd * S, t[1] * S, t[2] * S), M.teeth()));
            pt.build(head);
            const pe = new PB(); [-1, 1].forEach(s2 => pe.add(G(sph(0.024 * S, 10, 8)).tr(0.16 * fd * S, 0.34 * S, s2 * 0.075 * S), eyeGlow)); pe.build(head, { noShadow: true });
            addFur(head, 200, (r) => { const a = r() * TAU, b = r() * 1.3; return { p: [Math.cos(b) * 0.16 * S * 1.1 * (Math.sin(a) > 0 ? 0.6 : 1) - 0.02 * fd, 0.3 * S + Math.sin(b) * 0.15 * S, Math.sin(a) * 0.15 * S], n: [-fd * 0.6, 0.5, Math.sin(a)] }; }, { len: 0.12 * S, colors: furCols, seed: 61, droop: 0.2 });
        } else {
            ph.add(G(cyl(0.1 * S, 0.12 * S, 0.2 * S, 12)).tr(0.02 * fd * S, 0.07 * S, 0), skin);
            ph.add(G(sph(0.19 * S, 16, 12)).sc(1.05, 0.95, 0.92).tr(0.0, 0.3 * S, 0), skin);
            ph.add(G(sph(0.14 * S, 14, 10)).sc(0.95, 0.9, 0.95).tr(0.06 * fd * S, 0.2 * S, 0), skin);
            ph.add(G(sph(0.062 * S, 12, 9)).sc(1.25, 1.05, 1.0).tr(0.2 * fd * S, 0.25 * S, 0), skin);  // stor potatisnäsa
            ph.add(G(cyl(0.04 * S, 0.04 * S, 0.24 * S, 8)).rx(Math.PI / 2).tr(0.16 * fd * S, 0.36 * S, 0), skin); // tunga bryn
            [-1, 1].forEach(s2 => ph.add(G(new T.ConeGeometry(0.05 * S, 0.15 * S, 6)).rx(s2 * 1.2).tr(-0.02 * fd * S, 0.33 * S, s2 * 0.2 * S), skin)); // spetsiga öron
            ph.build(head);
            // brett flin: mörk mun + gula tänder
            const pm = new PB();
            pm.add(G(new T.TorusGeometry(0.085 * S, 0.022 * S, 6, 16, Math.PI)).rz(Math.PI).sc(1, 0.6, 1).ry(Math.PI / 2).tr(0.175 * fd * S, 0.2 * S, 0), M.black());
            pm.build(head, { noShadow: true });
            const pt = new PB(); for (let t = 0; t < 7; t++) { const a = 0.4 + (Math.PI - 0.8) * t / 6; pt.add(G(box(0.016 * S, 0.02 * S, 0.016 * S)).tr((0.185 - Math.abs(Math.cos(a)) * 0.02) * fd * S, (0.2 - 0.051 * Math.sin(a) + 0.013) * S, Math.cos(a) * 0.075 * S), M.teeth()); } pt.build(head);
            const pe = new PB(); [-1, 1].forEach(s2 => pe.add(G(sph(0.028 * S, 10, 8)).tr(0.165 * fd * S, 0.31 * S, s2 * 0.07 * S), eyeGlow)); pe.build(head, { noShadow: true });
            const pp2 = new PB(); [-1, 1].forEach(s2 => pp2.add(G(box(0.006 * S, 0.03 * S, 0.008 * S)).tr(0.19 * fd * S, 0.31 * S, s2 * 0.072 * S), M.black())); pp2.build(head, { noShadow: true });
            // stråhatt (sombrero pirí) med lite hängande brätte
            const ps = new PB();
            ps.add(G(lathe([[0.0, 0.0], [0.17, 0.0], [0.27, -0.015], [0.36, -0.045], [0.4, -0.07], [0.395, -0.08], [0.27, -0.03], [0.17, -0.012], [0.0, -0.012]].map(p => [p[0] * S, p[1] * S]), 24)).rz(-fd * 0.08).tr(-0.01 * fd * S, 0.47 * S, 0), M.straw());
            ps.add(G(lathe([[0.17, 0], [0.165, 0.07], [0.12, 0.13], [0.0, 0.14]].map(p => [p[0] * S, p[1] * S]), 18)).rz(-fd * 0.08).tr(-0.01 * fd * S, 0.47 * S, 0), M.straw());
            ps.build(head);
            const pbd = new PB(); pbd.add(G(new T.TorusGeometry(0.168 * S, 0.016 * S, 5, 20)).rx(Math.PI / 2).rz(-fd * 0.08).tr(-0.01 * fd * S, 0.49 * S, 0), M.cloth('#5a1a12', 0.8)); pbd.build(head);
            // cigarett i mungipan
            const cig = new T.Group(); cig.position.set(0.2 * fd * S, 0.165 * S, 0.06 * S); cig.rotation.z = -fd * 0.25;
            const pc = new PB(); pc.add(G(cyl(0.011 * S, 0.011 * S, 0.13 * S, 6)).rz(Math.PI / 2).tr(0.065 * fd * S, 0, 0), M.cloth('#e6dfd2', 0.6)); pc.build(cig, { noShadow: true });
            const ember = new T.Mesh(sph(0.014 * S, 8, 6), M.glow('#ff4a12')); ember.position.set(0.13 * fd * S, 0, 0); cig.add(ember);
            head.add(cig); ud.cigEmber = ember;
            // skraggligt skägg
            addFur(head, 110, (r) => { const a = (r() - 0.5) * 2.2; return { p: [(0.1 + Math.cos(a) * 0.06) * fd * S, (0.12 + r() * 0.05) * S, Math.sin(a) * 0.11 * S], n: [fd * 0.6, -0.3, Math.sin(a)] }; }, { len: 0.12 * S, colors: furCols, seed: 62, droop: 0.9 });
            addFur(head, 110, (r) => { const a = r() * TAU, b = 0.3 + r() * 1.0; return { p: [-Math.abs(Math.cos(a)) * 0.15 * fd * S, (0.3 + Math.sin(b) * 0.06) * S, Math.sin(a) * 0.17 * S], n: [-fd * 0.5, -0.2, Math.sin(a)] }; }, { len: 0.14 * S, colors: furCols, seed: 63, droop: 1.0 });
        }
        ud.headGroup = head;
        ud.browMeshes = [new T.Object3D(), new T.Object3D()]; head.add(ud.browMeshes[0], ud.browMeshes[1]);
        buildGoreGroups(torso, head, ud, fd, S, M, 0.72 * S);
        ud.jointed = true;
        return root;
    }

    // ───────────────────────── CONQUISTADOREN (skelett) ─────────────────────────
    function buildConquistador() {
        const M = getMats();
        const fd = -1;
        const root = new T.Group();
        const ud = root.userData = { v2: true, roleKey: 'conquistador', fd };
        const bone = M.bone(), rust = M.rust(), boots = M.leather('#2a1c14'), brass = M.brassOld(), black = M.black();
        const SOLE = -2.12, footH = 0.13, shinL = 0.7, thighL = 0.74;
        const hipY = SOLE + footH + shinL + thighL;

        // Bäcken + pösbyxor (rottenTrousersMesh ska vara EN mesh)
        const pelvis = new T.Group(); pelvis.position.set(0, hipY + 0.02, 0); root.add(pelvis);
        const pb0 = new PB();
        [-1, 1].forEach(s => {
            pb0.add(G(new T.SphereGeometry(0.15, 12, 8, 0, Math.PI, 0, Math.PI * 0.6)).ry(s > 0 ? 0 : Math.PI).sc(0.8, 0.9, 1.1).tr(0, 0.04, s * 0.12), bone);
        });
        pb0.add(G(new T.ConeGeometry(0.08, 0.2, 8)).rx(Math.PI).tr(-fd * 0.06, 0.0, 0), bone);
        pb0.add(G(new T.TorusGeometry(0.1, 0.022, 6, 12, Math.PI)).rx(-Math.PI / 2).tr(fd * 0.05, -0.08, 0), bone);
        pb0.build(pelvis);
        const hose = new T.Mesh(lathe([[0, -0.28], [0.2, -0.29], [0.29, -0.23], [0.33, -0.12], [0.33, 0.01], [0.3, 0.12], [0.26, 0.2], [0.0, 0.21]], 20), M.hose());
        hose.scale.set(0.86, 1, 1.15); hose.castShadow = true; hose.receiveShadow = true;
        pelvis.add(hose);

        // Ben med ledgrupper (cLegs/cKnees används av animationsmodulen)
        ud.cLegs = []; ud.cKnees = [];
        [-1, 1].forEach((s) => {
            const hip = new T.Group(); hip.position.set(0, hipY, s * 0.15); root.add(hip);
            const ph = new PB();
            ph.add(lathe([[0, -thighL - 0.05], [0.05, -thighL - 0.04], [0.058, -thighL + 0.02], [0.036, -thighL + 0.12], [0.03, -0.35], [0.034, -0.12], [0.05, -0.03], [0.06, 0.02], [0, 0.06]], 10), bone);
            ph.build(hip);
            const knee = new T.Group(); knee.position.set(0, -thighL, 0); hip.add(knee);
            const pk = new PB();
            pk.add(G(sph(0.045, 8, 6)).sc(0.7, 1, 1).tr(fd * 0.05, 0.0, 0), bone);
            pk.add(lathe([[0, -shinL], [0.03, -shinL + 0.02], [0.026, -0.35], [0.035, -0.05], [0.055, 0.0], [0, 0.02]], 9), bone);
            // kavallerstövel med nedvikt krage upp till knät
            pk.add(lathe([[0.0, -shinL - 0.02], [0.075, -shinL - 0.02], [0.085, -shinL + 0.07], [0.09, -0.35], [0.1, -0.12], [0.135, -0.04], [0.145, 0.02], [0.13, 0.025], [0.11, -0.03], [0.0, -0.03]], 14), boots);
            pk.add(G(sph(0.075, 12, 9)).sc(2.0, 0.85, 0.95).tr(0.1 * fd, -shinL - 0.058, 0), boots);
            pk.add(G(sph(0.07, 12, 9)).sc(1.15, 1.0, 0.95).tr(-0.012 * fd, -shinL - 0.05, 0), boots);
            pk.add(G(sph(0.08, 12, 6)).sc(1.95, 0.2, 0.86).tr(0.055 * fd, -shinL - footH + 0.016, 0), M.leather('#0a0706'));
            pk.add(G(new T.TorusGeometry(0.03, 0.006, 4, 10)).ry(Math.PI / 2).tr(-0.09 * fd, -shinL - 0.04, 0), M.darkIron()); // sporre
            pk.build(knee);
            ud.cLegs.push(hip); ud.cKnees.push(knee);
        });
        ud.jointedConq = true;

        // Bål (lutar kring midjan)
        const torso = new T.Group(); torso.position.set(0, hipY + 0.5, 0); root.add(torso);
        const pt = new PB();
        // ländkotor och bröstkotor
        for (let v = 0; v < 14; v++) {
            const y = -0.42 + v * 0.085;
            pt.add(G(cyl(0.038, 0.042, 0.05, 8)).tr(-fd * 0.11, y, 0), bone);
            pt.add(G(box(0.07, 0.022, 0.02)).rz(fd * 0.5).tr(-fd * 0.16, y - 0.01, 0), bone);
            pt.add(G(box(0.02, 0.018, 0.13)).tr(-fd * 0.1, y, 0), bone);
        }
        // revbenskorg: 7 par revben som rör längs ellipsbågar
        for (let i = 0; i < 7; i++) {
            const y = 0.62 - i * 0.075, a = 0.16 + Math.sin(Math.min(1, i / 3.5) * Math.PI / 2) * 0.1 - (i > 4 ? (i - 4) * 0.015 : 0), b = 0.16 + i * 0.006;
            [-1, 1].forEach(s => {
                const pts = [];
                const end = i < 5 ? 2.85 : 2.3;
                for (let k = 0; k <= 9; k++) {
                    const th = 0.15 + (end - 0.15) * k / 9;
                    pts.push([fd * 0.02 - fd * b * Math.cos(th), y - 0.07 * Math.pow(th / Math.PI, 2) + 0.02 * Math.sin(th), s * a * Math.sin(th)]);
                }
                pt.add(tube(pts, 0.0135, 16, 5), bone);
            });
        }
        // bröstben + nyckelben
        pt.add(G(box(0.03, 0.34, 0.05)).rz(fd * 0.1).tr(fd * 0.19, 0.46, 0), bone);
        [-1, 1].forEach(s => pt.add(tube([[fd * 0.18, 0.66, s * 0.03], [fd * 0.13, 0.69, s * 0.17], [fd * 0.02, 0.7, s * 0.32]], 0.016, 8, 5), bone));
        // halskotor
        for (let v = 0; v < 4; v++) pt.add(G(cyl(0.032, 0.035, 0.04, 8)).tr(-fd * 0.06 + v * fd * 0.012, 0.74 + v * 0.05, 0), bone);
        pt.build(torso);
        // ruttet hjärta (bultar via scenkoden)
        const heartMesh = new T.Mesh(heartGeo(0.075), M.viscera()); heartMesh.position.set(fd * 0.02, 0.4, -0.04); heartMesh.castShadow = true; torso.add(heartMesh);
        // rostig ryggplåt, halsskydd, söndertrasad röd skärp, tygtrasor
        const pa = new PB();
        pa.add(G(lathe([[0.2, -0.05], [0.25, 0.08], [0.27, 0.3], [0.27, 0.5], [0.23, 0.65], [0.15, 0.72]], 16, fd > 0 ? Math.PI : 0, Math.PI)).sc(0.9, 1, 1.1).tr(-fd * 0.04, 0, 0), rust);
        pa.add(G(new T.TorusGeometry(0.15, 0.04, 6, 16)).rx(Math.PI / 2).sc(1, 1.2, 1).tr(-fd * 0.02, 0.72, 0), rust);
        pa.add(G(new T.TorusGeometry(0.28, 0.035, 6, 24)).rx(Math.PI / 2).rx(0.12).sc(0.85, 1, 1.15).tr(0, -0.02, 0), M.cloth('#6e1410', 0.95));
        pa.build(torso);
        const pr = new PB(), rag = M.cloth2('#4a3a28'), r = rng(17);
        for (let i = 0; i < 9; i++) {
            const s = r() < 0.5 ? -1 : 1, len = 0.15 + r() * 0.25;
            pr.add(G(new T.PlaneGeometry(0.05 + r() * 0.05, len)).ry(Math.PI / 2 + (r() - 0.5) * 0.6).tr(fd * (0.05 + r() * 0.1), 0.66 - len / 2 - r() * 0.1, s * (0.2 + r() * 0.12)), rag);
        }
        pr.add(G(new T.PlaneGeometry(0.09, 0.42)).rz(0.15).ry(0.3).tr(fd * 0.16, -0.24, 0.22), M.cloth2('#6e1410'));
        pr.build(torso, { noShadow: true });

        // Dödskalle, käke och morionhjälm
        const head = new T.Group(); head.position.set(-fd * 0.0, 0.92, 0); torso.add(head);
        const pk = new PB();
        pk.add(G(sph(0.152, 18, 14)).sc(1.12, 1.0, 0.86).tr(-fd * 0.02, 0.17, 0), bone);
        pk.add(G(sph(0.098, 14, 10)).sc(0.9, 0.82, 0.86).tr(fd * 0.07, 0.07, 0), bone);
        [-1, 1].forEach(s => pk.add(G(sph(0.038, 8, 6)).sc(1.3, 0.8, 1).tr(fd * 0.075, 0.095, s * 0.075), bone));
        pk.add(G(cyl(0.022, 0.022, 0.17, 8)).rx(Math.PI / 2).tr(fd * 0.115, 0.165, 0), bone);
        pk.build(head);
        const pdk = new PB();
        [-1, 1].forEach(s => pdk.add(G(sph(0.038, 10, 8)).sc(0.8, 1, 1).tr(fd * 0.112, 0.125, s * 0.05), black));
        pdk.add(G(new T.ConeGeometry(0.022, 0.05, 3)).rz(Math.PI).tr(fd * 0.142, 0.075, 0), black);
        pdk.build(head, { noShadow: true });
        const eyes = new PB(); [-1, 1].forEach(s => eyes.add(G(sph(0.013, 8, 6)).tr(fd * 0.13, 0.125, s * 0.05), M.glow('#ff2a12'))); eyes.build(head, { noShadow: true });
        ud.eyeGlowPos = [[fd * 0.14, 0.125, -0.05], [fd * 0.14, 0.125, 0.05]];
        const tth = new PB();
        for (let t = 0; t < 8; t++) { const a = (t / 7 - 0.5) * 1.8; tth.add(G(box(0.016, 0.026, 0.014)).tr(fd * (0.124 + Math.cos(a) * 0.02), 0.006, Math.sin(a) * 0.05), M.teeth()); }
        tth.build(head);
        const jaw = new T.Group(); jaw.position.set(-fd * 0.02, 0.06, 0); head.add(jaw);
        const pj = new PB();
        pj.add(G(new T.TorusGeometry(0.075, 0.017, 6, 14, Math.PI)).rx(Math.PI / 2).ry(fd * Math.PI / 2).sc(1.1, 1, 1).tr(fd * 0.07, -0.045, 0), bone);
        [-1, 1].forEach(s => pj.add(G(box(0.03, 0.09, 0.02)).tr(-fd * 0.0, -0.01, s * 0.075), bone));
        for (let t = 0; t < 7; t++) { const a = (t / 6 - 0.5) * 1.7; pj.add(G(box(0.014, 0.022, 0.013)).tr(fd * (0.135 + Math.cos(a) * 0.0) - fd * (1 - Math.cos(a)) * 0.05, -0.028, Math.sin(a) * 0.05), M.teeth()); }
        pj.build(jaw);
        jaw.rotation.z = fd * -0.12;
        // tunna gråa skäggstrån
        addFur(jaw, 26, (r2) => { const a = (r2() - 0.5) * 2; return { p: [fd * (0.09 + Math.cos(a) * 0.02), -0.06, Math.sin(a) * 0.06], n: [fd * 0.3, -1, Math.sin(a) * 0.3] }; }, { len: 0.11, wid: 0.012, colors: ['#9a958c', '#6e6a62', '#bdb7aa'], seed: 71, droop: 1.0 });
        // morionhjälm: kupol, kam, uppvikt brätte, nitar, röd plym
        const helmet = new T.Group(); helmet.position.set(0, 0.0, 0); head.add(helmet);
        const phm = new PB();
        phm.add(G(lathe([[0.17, 0.2], [0.168, 0.25], [0.15, 0.3], [0.11, 0.345], [0.05, 0.37], [0.0, 0.372]], 18)).sc(1.16, 1, 0.98).tr(-fd * 0.02, 0, 0), rust);
        const crest = new T.Shape(); crest.moveTo(-0.19, 0); for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; crest.lineTo(-Math.cos(a) * 0.19, Math.sin(a) * 0.2 * (0.85 + 0.15 * Math.sin(a))); } crest.lineTo(0.19, 0); crest.closePath();
        phm.add(G(new T.ExtrudeGeometry(crest, { depth: 0.012, bevelEnabled: false })).tr(0, 0, -0.006).tr(-fd * 0.02, 0.3, 0), rust);
        const brim = lathe([[0.17, 0.0], [0.24, 0.006], [0.3, 0.012], [0.305, 0.0], [0.3, -0.01], [0.24, -0.006], [0.17, -0.012]], 28);
        const bp = brim.attributes.position;
        for (let i = 0; i < bp.count; i++) { const x = bp.getX(i); bp.setY(i, bp.getY(i) + Math.pow(Math.abs(x) / 0.3, 2.4) * 0.16); }
        brim.computeVertexNormals();
        phm.add(G(brim).sc(1.22, 1, 0.72).tr(-fd * 0.02, 0.2, 0), rust);
        for (let n = 0; n < 12; n++) { const a = n / 12 * TAU; phm.add(G(sph(0.011, 6, 5)).tr(-fd * 0.02 + Math.cos(a) * 0.19, 0.215, Math.sin(a) * 0.165), brass); }
        phm.build(helmet);
        const plume = new PB();
        for (let p = 0; p < 4; p++) plume.add(G(sph(0.04, 8, 6)).sc(0.5, 2.8, 1).rz(fd * (0.9 + p * 0.18)).tr(-fd * (0.2 + p * 0.03), 0.33 + p * 0.025, (p - 1.5) * 0.02), M.cloth('#8c1410', 0.9));
        plume.build(helmet);
        // ögonglöd (additiv sprite) – syns i mörkret
        const glowTex = EM._glowTex || (EM._glowTex = canvasTex(64, 64, (g, w, h) => { const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32); grd.addColorStop(0, 'rgba(255,90,40,1)'); grd.addColorStop(0.35, 'rgba(255,30,10,0.45)'); grd.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = grd; g.fillRect(0, 0, w, h); }, { color: true }));
        [-1, 1].forEach(s => { const spr = new T.Sprite(new T.SpriteMaterial({ map: glowTex, blending: T.AdditiveBlending, depthWrite: false, transparent: true })); spr.scale.set(0.16, 0.16, 1); spr.position.set(fd * 0.15, 0.125, s * 0.05); head.add(spr); });

        // Armar: främre (stump-läge vid amputation) och bakre med värja
        const armBones = (pb, withGauntlet) => {
            // överarm snett framåt, underarm nästan vågrät – som i viloställning
            const ua = 0.62, fa = 1.22, L1 = 0.5, L2 = 0.46;
            const ex = Math.sin(ua) * L1 * fd, ey = -Math.cos(ua) * L1;
            pb.add(G(lathe([[0, -L1 - 0.04], [0.045, -L1 - 0.03], [0.05, -L1 + 0.03], [0.032, -L1 + 0.12], [0.028, -0.2], [0.04, -0.03], [0.055, 0.0], [0, 0.05]], 9)).rz(fd * ua), bone);
            pb.add(G(new T.SphereGeometry(0.085, 10, 8, 0, TAU, 0, Math.PI * 0.6)).sc(1.1, 1, 1).tr(0, -0.2, 0).rz(fd * ua), rust); // armskena
            [-0.018, 0.018].forEach(o => pb.add(G(cyl(0.018, 0.022, L2, 6)).tr(0, -L2 / 2, o).rz(fd * fa).tr(ex, ey, 0), bone));
            const hx = ex + Math.sin(fa) * L2 * fd, hy = ey - Math.cos(fa) * L2;
            pb.add(G(new T.SphereGeometry(0.07, 10, 8, 0, TAU, 0, Math.PI * 0.55)).sc(1, 1.6, 1).rz(fd * fa).tr((ex + hx) / 2, (ey + hy) / 2, 0.02), rust);
            if (withGauntlet) {
                pb.add(G(box(0.12, 0.08, 0.1)).rz(fd * fa).tr(hx, hy, 0), rust);
                for (let f = 0; f < 4; f++) pb.add(G(cyl(0.01, 0.008, 0.09, 5)).rz(fd * (fa + 0.6)).tr(hx + fd * 0.07, hy - 0.04, (f - 1.5) * 0.022), bone);
            } else {
                for (let f = 0; f < 4; f++) pb.add(G(cyl(0.011, 0.009, 0.08, 5)).rz(fd * (fa + 1.2)).tr(hx + fd * 0.03, hy - 0.03, (f - 1.5) * 0.02), bone);
            }
            return [hx, hy, fa];
        };
        const rightArm = new T.Group(); rightArm.position.set(-fd * 0.0, 0.62, 0.34); torso.add(rightArm);
        const pauldron = (pb) => { pb.add(G(new T.SphereGeometry(0.15, 14, 10, 0, TAU, 0, Math.PI * 0.55)).sc(1.1, 0.9, 1.0).rz(-fd * 0.2), rust); for (let l = 0; l < 2; l++) pb.add(G(new T.SphereGeometry(0.135 - l * 0.012, 12, 8, 0, TAU, Math.PI * 0.42, Math.PI * 0.2)).rz(-fd * 0.2).tr(0, -0.05 - l * 0.05, 0), rust); };
        const pr1 = new PB(); pauldron(pr1); pr1.build(rightArm);
        const intact = new T.Group(); rightArm.add(intact);
        const pi1 = new PB(); armBones(pi1, true); pi1.build(intact);
        const stump = new T.Group(); stump.visible = false; rightArm.add(stump);
        const ps1 = new PB();
        ps1.add(G(cyl(0.075, 0.07, 0.12, 10)).rz(fd * 0.62).tr(fd * 0.06, -0.1, 0), M.viscera());
        ps1.add(G(cyl(0.028, 0.03, 0.26, 8)).rz(fd * 0.62).tr(fd * 0.11, -0.17, 0), bone);
        ps1.add(G(sph(0.05, 10, 8)).sc(1, 0.6, 1).tr(fd * 0.1, -0.16, 0), M.blood());
        ps1.build(stump);
        const leftArm = new T.Group(); leftArm.position.set(0, 0.62, -0.34); torso.add(leftArm);
        const pl1 = new PB(); pauldron(pl1); const hand = armBones(pl1, false); pl1.build(leftArm);
        // värja (espada ropera) med korgfäste, rostig
        const sword = new T.Group(); sword.position.set(hand[0], hand[1], 0); sword.rotation.z = fd * 0.3; leftArm.add(sword);
        const pw = new PB();
        const L = 1.35;
        pw.add(G(box(L, 0.032, 0.008)).tr(fd * (0.08 + L / 2), 0, 0), M.steel());
        pw.add(G(new T.ConeGeometry(0.016, 0.08, 4)).rz(-fd * Math.PI / 2).tr(fd * (0.08 + L + 0.04), 0, 0), M.steel());
        pw.add(G(box(L * 0.5, 0.02, 0.0095)).tr(fd * (0.08 + L * 0.75), -0.004, 0), M.blood());
        pw.add(G(box(0.02, 0.26, 0.02)).tr(fd * 0.07, 0, 0), brass);
        pw.add(G(new T.TorusGeometry(0.06, 0.008, 5, 14)).ry(Math.PI / 2).tr(fd * 0.06, 0, 0.0), brass);
        pw.add(G(new T.TorusGeometry(0.075, 0.007, 5, 14, Math.PI)).rz(Math.PI).tr(0, -0.02, 0), brass);
        pw.add(G(cyl(0.016, 0.018, 0.13, 6)).rz(Math.PI / 2), M.leather('#2a1a10'));
        pw.add(G(sph(0.026, 8, 6)).tr(-fd * 0.075, 0, 0), brass);
        pw.build(sword);

        Object.assign(ud, {
            torsoGroup: torso, headGroup: head, jawGroup: jaw, helmetGroup: helmet,
            rightArmGroup: rightArm, intactRightArm: intact, stumpGroup: stump, leftArmGroup: leftArm, swordGroup: sword,
            heartMesh, ribMeshes: [], pelvisGroup: pelvis, rottenTrousersMesh: hose
        });
        return root;
    }

    // ───────────────────────── GORE-REKVISITA ─────────────────────────
    function buildProps() {
        const M = getMats();
        const root = new T.Group();
        const bone = M.bone(), visc = M.viscera(), blood = M.blood();
        // 1. Kranium med hängande ryggrad (kotorna visas en efter en)
        const spineTrophy = new T.Group(); spineTrophy.visible = false;
        const ps = new PB();
        ps.add(G(sph(0.2, 16, 12)).sc(1.1, 1.0, 0.86).tr(0, 0.04, 0), bone);
        ps.add(G(sph(0.13, 14, 10)).sc(0.9, 0.8, 0.86).tr(-0.09, -0.07, 0), bone);
        ps.add(G(sph(0.12, 12, 8)).sc(1.0, 0.6, 1.0).tr(0.04, -0.1, 0), blood);
        ps.build(spineTrophy);
        const psk = new PB();
        [-1, 1].forEach(s => psk.add(G(sph(0.05, 10, 8)).tr(-0.16, -0.0, s * 0.065), M.black()));
        psk.add(G(new T.ConeGeometry(0.028, 0.06, 3)).rz(Math.PI).tr(-0.2, -0.07, 0), M.black());
        psk.build(spineTrophy, { noShadow: true });
        const vertebrae = [];
        for (let i = 0; i < 14; i++) {
            const v = new T.Group(); v.position.set(0.02, -0.22 - i * 0.1, 0);
            const pv = new PB();
            pv.add(G(cyl(0.05, 0.055, 0.06, 10)), bone);
            pv.add(G(box(0.09, 0.025, 0.025)).rz(-0.5).tr(0.07, -0.01, 0), bone);
            pv.add(G(box(0.025, 0.02, 0.17)).tr(0.02, 0, 0), bone);
            pv.add(G(cyl(0.052, 0.052, 0.025, 10)).tr(0, -0.045, 0), visc);
            pv.add(G(sph(0.03, 6, 5)).sc(1, 1.6, 1).tr(-0.02, -0.06, 0.03), blood);
            pv.build(v);
            spineTrophy.add(v); vertebrae.push(v);
        }
        const cord = new T.Mesh(tube([[0, -0.2, 0], [0.03, -0.6, 0.02], [-0.01, -1.0, -0.01], [0.02, -1.5, 0]], 0.018, 20, 5), visc);
        spineTrophy.add(cord);
        root.add(spineTrophy);
        // 2. Hjärta
        const heartTrophy = new T.Group(); heartTrophy.visible = false;
        const hMesh = new T.Mesh(heartGeo(0.17), visc); hMesh.castShadow = true;
        heartTrophy.add(hMesh);
        const drip = new T.Mesh(sph(0.03, 8, 6), blood); drip.scale.set(1, 2.2, 1); drip.position.set(0.02, -0.33, 0); heartTrophy.add(drip);
        root.add(heartTrophy);
        // 3. Tarmar (segmenten placeras varje bildruta av scenen – vi vrider dem längs kedjan i miljömodulen)
        const visceraRopeGroup = new T.Group(); visceraRopeGroup.visible = false;
        const gutSegments = [];
        const segGeo = sph(0.075, 12, 9);
        for (let s = 0; s < 22; s++) {
            const seg = new T.Mesh(segGeo, visc); seg.scale.set(1.0, 1.0, 1.9 + (s % 3) * 0.2); seg.castShadow = true;
            visceraRopeGroup.add(seg); gutSegments.push(seg);
        }
        root.add(visceraRopeGroup);
        // 4. Avhuggen arm (conquistadorens beniga arm med armskena)
        const severedArm3D = new T.Group(); severedArm3D.visible = false;
        const pa = new PB();
        pa.add(G(lathe([[0, -0.52], [0.045, -0.51], [0.05, -0.46], [0.03, -0.35], [0.028, -0.1], [0.04, 0.0], [0.0, 0.03]], 9)).rz(Math.PI / 2), bone);
        pa.add(G(new T.SphereGeometry(0.085, 10, 8, 0, TAU, 0, Math.PI * 0.6)).sc(1.1, 1, 1).tr(0, -0.24, 0).rz(Math.PI / 2), M.rust());
        pa.add(G(cyl(0.07, 0.065, 0.1, 10)).rz(Math.PI / 2).tr(-0.02, 0, 0), visc);
        pa.add(G(sph(0.06, 8, 6)).sc(1, 0.4, 1.2).tr(-0.05, -0.05, 0), blood);
        [-0.018, 0.018].forEach(o => pa.add(G(cyl(0.018, 0.022, 0.46, 6)).rz(Math.PI / 2 - 0.3).tr(0.75, 0.07, o), bone));
        pa.add(G(box(0.12, 0.08, 0.1)).tr(1.0, 0.13, 0), M.rust());
        pa.build(severedArm3D);
        root.add(severedArm3D);
        // 5. Sakeflaska (tokkuri) och guldidol
        const sakeBottle3D = new T.Group(); sakeBottle3D.visible = false;
        const pbt = new PB();
        pbt.add(lathe([[0, -0.3], [0.17, -0.29], [0.24, -0.15], [0.23, 0.05], [0.14, 0.2], [0.07, 0.3], [0.065, 0.4], [0.09, 0.45], [0, 0.46]], 20), M.ceramic());
        pbt.add(G(cyl(0.232, 0.24, 0.07, 20)).tr(0, -0.12, 0), M.glaze());
        pbt.add(G(cyl(0.072, 0.072, 0.05, 12)).tr(0, 0.34, 0), M.glaze());
        pbt.build(sakeBottle3D);
        root.add(sakeBottle3D);
        const idol3D = new T.Group(); idol3D.visible = false;
        const pid = new PB(), gold = M.idolGold();
        pid.add(lathe([[0, -0.22], [0.15, -0.21], [0.16, -0.12], [0.12, 0.0], [0.14, 0.12], [0.1, 0.2], [0, 0.22]], 16), gold);
        pid.add(G(sph(0.14, 14, 10)).sc(1, 1.1, 0.9).tr(0, 0.34, 0), gold);
        [-1, 1].forEach(s => { pid.add(G(sph(0.03, 8, 6)).tr(0.12, 0.36, s * 0.05), M.glaze()); pid.add(G(box(0.05, 0.08, 0.03)).tr(0.0, 0.48, s * 0.07), gold); pid.add(G(cyl(0.035, 0.03, 0.2, 8)).rx(s * 0.5).tr(0.04, 0.02, s * 0.15), gold); });
        pid.add(G(box(0.03, 0.02, 0.1)).tr(0.13, 0.27, 0), M.darkIron());
        pid.build(idol3D);
        root.add(idol3D);
        root.userData = { spineTrophy, vertebrae, heartTrophy, hMesh, visceraRopeGroup, gutSegments, severedArm3D, sakeBottle3D, idol3D };
        return root;
    }

    // ───────────────────────── ANSLUTNING TILL SPELET ─────────────────────────
    EM.createSculptedHumanoid3D = function (THREE, roleKey, isHero) {
        T = THREE;
        const fd = isHero ? 1 : -1;
        let sp = specFor(roleKey, isHero);
        if (sp.beast) return buildBeast(sp.beast, fd, isHero);
        if (roleKey === 'soldier') {
            const nat = NATION[(this.enemy && this.enemy.nation) || 'def'] || NATION.def;
            sp = Object.assign(sp, { tunic: nat.tunic, trim: nat.trim, trousers: nat.trousers, kepi: nat.kepi, skin: nat.skin });
        }
        const rig = buildHuman(sp, fd, isHero);
        if (roleKey === 'soldier') rig.userData.nation = (this.enemy && this.enemy.nation) || 'def';
        return rig;
    };
    EM.createUndeadConquistador3D = function (THREE) { T = THREE; return buildConquistador(); };
    EM.create3DGorePropsRig = function (THREE) { T = THREE; return buildProps(); };

    // Byt uniformsfärg på en soldat (en ny soldat kan vara från ett annat land)
    EM.recolorSoldierRig = function (rig, nation) {
        if (!rig || !rig.userData || rig.userData.roleKey !== 'soldier' || rig.userData.nation === nation) return false;
        return true; // signalerar att riggen ska byggas om (görs av miljömodulen)
    };

    // Gore på de nya riggarna (samma regler som förut, men halvorna och snittytorna hanteras rätt)
    const origGore = EM.applyHumanoid3DGore;
    EM.applyHumanoid3DGore = function (rig, f, now) {
        if (!rig || !rig.userData) return;
        const ud = rig.userData;
        if (!ud.v2) return origGore && origGore.call(this, rig, f, now);
        if (!f) return;
        const inj = f.injuries || {};
        const headGone = Boolean(inj.headSevered);
        if (ud.headGroup) ud.headGroup.visible = !headGone;
        if (ud.neckStumpGroup) ud.neckStumpGroup.visible = headGone || Boolean(inj.neckTorn);
        if (ud.chestWoundGroup) {
            ud.chestWoundGroup.visible = Boolean(inj.ribsBroken || inj.heartRipped);
            if (ud.internalHeart) {
                ud.internalHeart.visible = !inj.heartRipped;
                const beat = 1 + Math.pow(Math.max(0, Math.sin(now * 0.009)), 6) * 0.28;
                ud.internalHeart.scale.set(beat, beat, beat);
            }
        }
        if (ud.gutWoundGroup) ud.gutWoundGroup.visible = Boolean(inj.disemboweled);
        const split = Boolean(inj.splitInHalf);
        let a = 0;
        if (split) a = Math.min(0.42, (f._splitT = (f._splitT || 0.08) + 0.008));
        if (ud.chestL && ud.chestR) {
            ud.chestL.position.z = -a * 0.65; ud.chestL.rotation.x = -a * 0.85;
            ud.chestR.position.z = a * 0.65; ud.chestR.rotation.x = a * 0.85;
            [ud.chestL, ud.chestR].forEach(h => (h.userData.capParts || []).forEach(m => { m.visible = split; }));
        }
        if (ud.legs && ud.legs.length === 2) {
            ud.legs[0].parent.position.z = -a * 0.45; ud.legs[1].parent.position.z = a * 0.45;
        }
        const bolActive = (!ud.isHero && f === this.enemy && this.boleadorasAnim && this.boleadorasAnim.active);
        if (ud.boleadorasGroup) ud.boleadorasGroup.visible = Boolean(bolActive && this.boleadorasAnim.wraps > 0);
        if (ud.poppedEyesGroup) ud.poppedEyesGroup.visible = Boolean(bolActive && this.boleadorasAnim.eyePop > 0);
    };

    // Exporteras för miljömodulen (brus, texturer, geometrihjälp)
    EM._fig = { rng, fbm, vnoise, hash2, canvasTex, pixels, getMats, G, PB, sph, cyl, box, lathe, limb, tube, merge, addFur, C, setThree: (t) => { T = t; } };
})();
