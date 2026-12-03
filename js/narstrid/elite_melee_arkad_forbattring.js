// === ARKADFÖRBÄTTRINGAR (elite_melee_arkad_forbattring.js) ===
// Laddas sist. Gäller bara arkadläget.
//  1. Kortare uppmarsch: 2 soldater, sedan 2 zombiekonquistadorer (inte 6 + 3).
//  2. Skräckscenen när zombien reser sig bakom soldaten: ett blåslaget, skräckslaget ansikte, ett skelettansikte
//     som sakta lyfter sig över axeln och en handskbeklädd skelettlem som sluter sig om ansiktet.
//  3. El Pombero och Isabels brev: en liten reklampitch för Relationspiloten, och därefter ett val att komma ihåg adressen.

window.EliteMelee = window.EliteMelee || {};

(function () {
    'use strict';
    const EM = window.EliteMelee;
    const URL_RP = 'https://relationspiloten.pages.dev/';
    const arkad = () => document.body.classList.contains('arkad');
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const ease = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };

    // ───────────── 1. Kortare uppmarsch ─────────────
    const origAmbush = EM.startAmbush;
    EM.startAmbush = function () {
        const r = origAmbush.apply(this, arguments);
        if (arkad() && this.gauntlet) { this.gauntlet.soldierTarget = 2; this.gauntlet.conquistadorTarget = 2; this.updateTopBars && this.updateTopBars(); }
        return r;
    };

    // ───────────── 2. Skräckens närbild ─────────────
    function drawHorror(self, ctx, w, h) {
        const u = self.usurper, p = clamp(self.horrorCloseUpProgress || 0, 0, 1), T = u.timer || 0;
        const fade = ease(p / 0.1);
        const arg = self.enemy && self.enemy.nation === 'arg';
        const capCol = arg ? '#5f86ad' : '#2f4f26';
        ctx.save();
        // mörk fuktig bakgrund
        const g = ctx.createRadialGradient(w * 0.42, h * 0.46, 30, w * 0.5, h * 0.5, w * 0.78);
        g.addColorStop(0, '#2b1511'); g.addColorStop(0.55, '#120707'); g.addColorStop(1, '#020101');
        ctx.globalAlpha = fade * 0.94; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.globalAlpha = fade;
        // dimstråk
        for (let i = 0; i < 5; i++) {
            const fx = ((T * 14 * (i + 1) + i * 190) % (w + 300)) - 150, fy = 90 + i * 80;
            const fg = ctx.createRadialGradient(fx, fy, 5, fx, fy, 150);
            fg.addColorStop(0, 'rgba(120,110,100,0.16)'); fg.addColorStop(1, 'rgba(120,110,100,0)');
            ctx.fillStyle = fg; ctx.fillRect(fx - 150, fy - 150, 300, 300);
        }

        // ── skelettet bakom soldatens axel ──
        const e = ease((p - 0.18) / 0.62);
        if (e > 0) {
            const sx = 690 - 150 * e, sy = 520 - 270 * e, sc = 0.7 + 0.55 * e;
            ctx.save(); ctx.translate(sx, sy); ctx.scale(sc, sc); ctx.rotate(-0.12 + Math.sin(T * 1.7) * 0.03);
            // trasig rustning/hals
            ctx.fillStyle = '#2a1d14'; ctx.fillRect(-52, 70, 104, 120);
            ctx.fillStyle = '#6a1f1f'; ctx.fillRect(-60, 110, 120, 14);
            // hjässa
            ctx.fillStyle = '#cfc3a0'; ctx.beginPath(); ctx.ellipse(0, 0, 66, 78, 0, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(60,45,30,0.55)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(-8, -76); ctx.lineTo(-18, -44); ctx.lineTo(-6, -26); ctx.moveTo(30, -64); ctx.lineTo(22, -38); ctx.stroke();
            // rostig morion
            ctx.fillStyle = '#6d4a2c'; ctx.beginPath(); ctx.ellipse(0, -44, 74, 44, 0, Math.PI, 0); ctx.fill();
            ctx.fillStyle = '#4b3220'; ctx.beginPath(); ctx.ellipse(0, -44, 92, 10, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#8a5a30'; ctx.fillRect(-4, -92, 8, 30);
            // ögonhålor med dödsljus
            const gl = 0.55 + 0.45 * Math.sin(T * 9 + 1);
            [-27, 27].forEach(ox => {
                ctx.fillStyle = '#050403'; ctx.beginPath(); ctx.ellipse(ox, -6, 19, 24, ox < 0 ? 0.15 : -0.15, 0, Math.PI * 2); ctx.fill();
                const eg = ctx.createRadialGradient(ox, -4, 1, ox, -4, 14);
                eg.addColorStop(0, 'rgba(160,255,170,' + (0.95 * gl * Math.min(1, e * 1.6)) + ')'); eg.addColorStop(1, 'rgba(160,255,170,0)');
                ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ox, -4, 14, 0, Math.PI * 2); ctx.fill();
            });
            // näshåla
            ctx.fillStyle = '#0a0705'; ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(-9, 38); ctx.lineTo(9, 38); ctx.closePath(); ctx.fill();
            // underkäke som glider ner
            const jaw = 8 + 34 * e + Math.sin(T * 8) * 3;
            ctx.fillStyle = '#050302'; ctx.beginPath(); ctx.ellipse(0, 54 + jaw * 0.5, 36, 12 + jaw * 0.6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#c4b793'; ctx.beginPath(); ctx.ellipse(0, 62 + jaw, 40, 20, 0, 0, Math.PI); ctx.fill();
            ctx.fillStyle = '#ddd2b0';
            for (let i = -4; i <= 4; i++) { ctx.fillRect(i * 8 - 3, 46, 6, 14); ctx.fillRect(i * 8 - 3, 62 + jaw - 12, 6, 12); }
            ctx.restore();
        }

        // ── soldaten ──
        const tr = (Math.sin(T * 41) + Math.sin(T * 27.3)) * (1.2 + 6 * p);
        const tr2 = Math.sin(T * 33.7) * (0.8 + 4 * p);
        ctx.save(); ctx.translate(300 + tr, 280 + tr2);
        // uniform och axel
        ctx.fillStyle = arg ? '#3d5a7a' : '#2a4023'; ctx.beginPath(); ctx.moveTo(-190, 210); ctx.quadraticCurveTo(-170, 120, -90, 112); ctx.lineTo(110, 112); ctx.quadraticCurveTo(190, 120, 215, 210); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#8a6d2a'; ctx.beginPath(); ctx.arc(150, 160, 7, 0, Math.PI * 2); ctx.fill(); ctx.arc(-130, 160, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b89a78'; ctx.fillRect(-26, 82, 52, 46);
        // huvud
        ctx.fillStyle = '#c99c76'; ctx.beginPath(); ctx.ellipse(0, 0, 100, 128, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b4875f'; ctx.beginPath(); ctx.ellipse(-100, 6, 14, 26, 0, 0, Math.PI * 2); ctx.ellipse(100, 6, 14, 26, 0, 0, Math.PI * 2); ctx.fill();
        // blåmärken efter striden
        ctx.fillStyle = 'rgba(84,48,112,0.62)'; ctx.beginPath(); ctx.ellipse(-52, 18, 36, 30, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(60,64,120,0.5)'; ctx.beginPath(); ctx.ellipse(60, 34, 28, 22, -0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(120,150,60,0.28)'; ctx.beginPath(); ctx.ellipse(-62, 44, 18, 12, 0.2, 0, Math.PI * 2); ctx.fill();
        // ögon: det vänstra är svullet, det högra uppspärrat
        ctx.fillStyle = '#f3ede2'; ctx.beginPath(); ctx.ellipse(40, -22, 26, 20 + 4 * p, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dfd2c8'; ctx.beginPath(); ctx.ellipse(-40, -20, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(70,40,95,0.75)'; ctx.beginPath(); ctx.ellipse(-40, -26, 25, 9, 0, Math.PI, 0); ctx.fill();
        const lookX = 11 + Math.sin(T * 20) * 1.8;                     // stirrar åt skelettet
        ctx.fillStyle = '#1b1210'; ctx.beginPath(); ctx.arc(40 + lookX, -22, 5.5, 0, Math.PI * 2); ctx.arc(-40 + lookX * 0.6, -19, 4, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#4a2f1d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(18, -58 - 6 * p); ctx.lineTo(66, -62 - 8 * p); ctx.moveTo(-70, -44); ctx.lineTo(-18, -50); ctx.stroke();
        // sårskada i ögonbrynet
        ctx.strokeStyle = '#8b1a1a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-58, -46); ctx.lineTo(-46, -30); ctx.stroke();
        ctx.fillStyle = 'rgba(139,26,26,0.8)'; ctx.fillRect(-48, -30, 3, 28 + 8 * Math.sin(T * 2));
        // näsa
        ctx.strokeStyle = 'rgba(80,50,30,0.6)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(-6, 34); ctx.lineTo(10, 38); ctx.stroke();
        // öppen skräckmun
        const mo = 12 + 14 * p + Math.sin(T * 30) * 2;
        ctx.fillStyle = '#2a0d0d'; ctx.beginPath(); ctx.ellipse(0, 70, 30, mo, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#eee3cf'; ctx.fillRect(-20, 58, 40, 8);
        ctx.fillStyle = '#8b1a1a'; ctx.fillRect(14, 74, 3, 24); ctx.beginPath(); ctx.ellipse(-12, 80 + mo * 0.3, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
        // svettdroppar
        ctx.fillStyle = 'rgba(210,230,240,0.75)';
        [[-70, -70], [76, -48], [-86, 20], [64, 80]].forEach((d, i) => { const dy = (T * 30 + i * 17) % 40; ctx.beginPath(); ctx.ellipse(d[0], d[1] + dy, 3, 5, 0, 0, Math.PI * 2); ctx.fill(); });
        // kepi
        ctx.fillStyle = capCol; ctx.beginPath(); ctx.ellipse(0, -104, 88, 36, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#1b1310'; ctx.fillRect(-92, -108, 184, 14);
        ctx.fillStyle = '#c8a030'; ctx.beginPath(); ctx.arc(0, -100, 7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        // ── den handskbeklädda skelettlemmen ──
        const hp = ease((p - 0.5) / 0.47);
        if (hp > 0) {
            const hx = 980 - 640 * hp, hy = 330 - 40 * hp + Math.sin(T * 12) * 2 * (1 - hp);
            const curl = 0.15 + 1.0 * hp;
            ctx.save();
            // underarm i trasig ärm
            ctx.fillStyle = '#5b1c1c'; ctx.beginPath(); ctx.moveTo(hx + 90, hy - 22); ctx.lineTo(w + 40, hy - 36); ctx.lineTo(w + 40, hy + 46); ctx.lineTo(hx + 96, hy + 26); ctx.lineTo(hx + 120, hy + 38); ctx.lineTo(hx + 106, hy + 10); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#d2c7a4'; ctx.fillRect(hx + 20, hy - 11, 80, 22); ctx.fillStyle = '#b8ad8c'; ctx.fillRect(hx + 40, hy - 4, 40, 4);            // benpipa
            // handflata (läderhandske)
            ctx.fillStyle = '#4b3220'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(hx - 22, hy - 54, 70, 108, 18) : ctx.rect(hx - 22, hy - 54, 70, 108); ctx.fill();
            ctx.strokeStyle = '#2a1b10'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(hx - 8, hy - 40); ctx.lineTo(hx - 8, hy + 40); ctx.stroke();
            ctx.fillStyle = '#9a9a98'; [-34, -8, 18, 40].forEach(oy => { ctx.beginPath(); ctx.arc(hx + 30, hy + oy, 4, 0, Math.PI * 2); ctx.fill(); });
            // fyra fingrar: läder med benspetsar som sticker ut ur trasiga fingertoppar
            for (let i = 0; i < 4; i++) {
                const by = hy - 40 + i * 27, len = [32, 36, 34, 28][i];
                let x = hx - 20, y = by, th = Math.PI - 0.05 * (i - 1.5);
                const pts = [[x, y]];
                for (let s = 0; s < 3; s++) { th -= curl * (0.55 + 0.25 * s); x += Math.cos(th) * len; y -= Math.sin(th) * len * -1; pts.push([x, y]); }
                ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                ctx.strokeStyle = '#3d2918'; ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]); ctx.stroke();
                ctx.strokeStyle = '#dcd1ae'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(pts[2][0], pts[2][1]); ctx.lineTo(pts[3][0], pts[3][1]); ctx.stroke();
            }
            // tumme
            ctx.strokeStyle = '#3d2918'; ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(hx + 4, hy - 56); ctx.lineTo(hx - 34, hy - 78 + 18 * hp); ctx.stroke();
            ctx.strokeStyle = '#dcd1ae'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(hx - 34, hy - 78 + 18 * hp); ctx.lineTo(hx - 62 + 4 * hp, hy - 70 + 26 * hp); ctx.stroke();
            ctx.restore();
        }

        // hjärtslag i kanterna, kallt flimmer, vitt klipp precis innan hugget
        const beat = 0.5 + 0.5 * Math.sin(T * 7.5);
        const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.95);
        vg.addColorStop(0, 'rgba(120,0,0,0)'); vg.addColorStop(1, 'rgba(120,0,0,' + (0.1 + 0.4 * beat * p) + ')');
        ctx.globalAlpha = 1; ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
        if (p > 0.955) { ctx.fillStyle = 'rgba(255,255,255,' + ((p - 0.955) / 0.045 * 0.9) + ')'; ctx.fillRect(0, 0, w, h); }
        ctx.restore();
    }

    const origOverlay = EM.drawCombatOverlay;
    EM.drawCombatOverlay = function (now) {
        const u = this.usurper;
        if (arkad() && this.phase === 'takeover_anim' && u && u.stage === 'horror_closeup' && this.ctx && this.canvas) {
            const R = window.ArkadRoster, p = this.horrorCloseUpProgress || 0;
            try { drawHorror(this, this.ctx, this.canvas.width, this.canvas.height); } catch (err) { /* målningen får aldrig stoppa spelet */ }
            if (!u._sagt && p > 0.3) { u._sagt = true; if (R && R.aktiv && R.sag && R.REPLIKER.soldat_horror) R.sag('soldat_horror'); else this.speakLine && this.speakLine('No... no... por favor... mamá...', 'es-ES', 1.5, 0.9); }
            if (!u._grepp && p > 0.8) { u._grepp = true; this.playBoneCrunch && this.playBoneCrunch(false); this.camShake = Math.max(this.camShake || 0, 14); }
        }
        return origOverlay.apply(this, arguments);
    };

    // ───────────── 3. Relationspiloten-pitchen ─────────────
    const PITCH = [
        { id: 'pombero_rp_1', line: 35, g: '"Isabel... Che y Relationspiloten rupi ñañemoĩ. Un juego donde una IA te hace jugar un papel, y al final te dice con quién hacés clic."', e: '"Isabel... Nos conocimos por Relationspiloten. Un juego donde una IA te hace jugar un papel, y al final te dice con quién hacés clic."', s: 'Isabel... Vi träffades genom Relationspiloten. Ett spel där en AI låter dig spela en roll, och till slut visar den vem du klickar med.', text: 'Isabel... Nos conocimos por Relationspiloten. Un juego donde una IA te hace jugar un papel, y al final te dice con quién hacés clic.' },
        { id: 'pombero_rp_2', line: 36, g: '"Por eso siempre teníamos de qué hablar. ¡Clic desde la primera pregunta! Hasta mis pies al revés le parecieron un detalle simpático."', e: '"Por eso siempre teníamos de qué hablar. ¡Clic desde la primera pregunta! Hasta mis pies al revés le parecieron un detalle simpático."', s: 'Därför hade vi alltid något att prata om. Klick redan från första frågan! Till och med mina bakvända fötter tyckte hon var en charmig detalj.', text: 'Por eso siempre teníamos de qué hablar. ¡Clic desde la primera pregunta! Hasta mis pies al revés le parecieron un detalle simpático.' },
        { id: 'pombero_rp_3', line: 37, g: '"Si estás solo, si sos tímido, o un viejo duende del monte... probalo. Relationspiloten punto pages punto dev."', e: '"Si estás solo, si sos tímido, o un viejo duende del monte... probalo. Relationspiloten punto pages punto dev."', s: 'Om du är ensam, blyg eller en gammal skogsgubbe... prova. relationspiloten.pages.dev', text: 'Si estás solo, si sos tímido, o un viejo duende del monte... probalo. Relationspiloten punto pages punto dev.' },
        { id: 'pombero_rp_4', line: 38, g: '"Eso... habría que acordarse de eso. Mba\'e... ñañemomandu\'áta."', e: '"Eso... habría que acordarse de eso."', s: 'Det där... det borde man komma ihåg.', text: 'Eso... habría que acordarse de eso. Mba\'e... ñañemomandu\'áta.', mumla: true }
    ];
    EM._RP_PITCH = PITCH;
    const base = (EM.pomberoLinesData || []).slice(0);
    while (base.length < 35) base.push({ g: '', e: '', s: '' });
    PITCH.forEach(st => { base[st.line] = { g: st.g, e: st.e, s: st.s }; });
    EM.pomberoLinesData = base;

    const PITCH_T = 25.9;        // strax efter att brevet lagts fram, före nästa händelse
    function kopiera() {
        try { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(URL_RP).then(() => true, () => false); } catch (e) { /* fall igenom */ }
        try { const ta = document.createElement('textarea'); ta.value = URL_RP; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return Promise.resolve(!!ok); } catch (e) { return Promise.resolve(false); }
    }
    function visaVal(self) {
        const box = document.createElement('div');
        box.id = 'rp-val';
        box.style.cssText = 'position:fixed;left:50%;top:48px;transform:translateX(-50%);z-index:99999;max-width:94vw;background:rgba(14,10,12,.96);border:2px solid #ffd54f;border-radius:14px;padding:10px 12px;font:600 14px Georgia,serif;color:#ffe9b0;text-align:center;box-shadow:0 0 24px rgba(0,0,0,.8)';
        box.innerHTML = '<div style="margin-bottom:8px">💌 Vill du komma ihåg Relationspiloten?</div><div id="rp-knappar" style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center"></div><div id="rp-svar" style="margin-top:6px;font-weight:400;font-size:13px;min-height:16px"></div>';
        const k = box.querySelector('#rp-knappar'), svar = box.querySelector('#rp-svar');
        function knapp(txt, fn) { const b = document.createElement('button'); b.textContent = txt; b.style.cssText = 'padding:10px 12px;border-radius:10px;border:1px solid #ffd54f;background:#3a2410;color:#ffe9b0;font:600 14px Georgia,serif;min-height:44px'; b.onclick = fn; k.appendChild(b); return b; }
        function klart(msg) { svar.textContent = msg; k.querySelectorAll('button').forEach(b => { b.disabled = true; b.style.opacity = .5; }); setTimeout(() => { box.remove(); self._rp.val = 'klart'; }, 1100); }
        knapp('📋 Kopiera adressen', () => kopiera().then(ok => klart(ok ? '✔ Adressen är kopierad.' : 'Det gick inte att kopiera. Adressen: ' + URL_RP)));
        knapp('✉️ Mejla till mig', () => { try { window.location.href = 'mailto:?subject=' + encodeURIComponent('Relationspiloten') + '&body=' + encodeURIComponent(URL_RP); } catch (e) { /* inget mejlprogram */ } klart('✔ Mejlet är förberett. Skriv din adress och skicka.'); });
        knapp('🌐 Öppna nu', () => { try { window.open(URL_RP, '_blank', 'noopener'); } catch (e) { /* popup blockerad */ } klart('✔ Öppnas i en ny flik. Spelet väntar här.'); });
        knapp('Nej tack', () => klart('Okej. Han glömmer det snart ändå.'));
        document.body.appendChild(box);
    }
    function upptagen(self) {
        const R = window.ArkadRoster;
        return !!(self.academicFreezeActive || (R && R.aktiv && R.pratar && R.pratar()));
    }
    function sag(self, st) {
        const R = window.ArkadRoster;
        self.pomberoLine = st.line; self.pomberoGrinUntil = 0;
        if (R && R.aktiv && R.sag && R.REPLIKER[st.id]) R.sag(st.id);
        else if (self.speakLine) self.speakLine(st.text, 'es-PY', 0.3, 0.9);
    }

    const origUpdate = EM.updatePomberoCanaSearch;
    EM.updatePomberoCanaSearch = function (rawDt) {
        const R = window.ArkadRoster;
        if (arkad() && R && R.aktiv && this._pomb && !this._rpKlar) {
            const rp = this._rp;
            if (!rp) {
                if (this.pomberoSearchTimer + rawDt >= PITCH_T && this.pomberoSearchTimer < PITCH_T + 1) {
                    this._rp = { steg: 0, vänta: 0.4, val: null };
                    this.addLog && this.addLog('💌 [RELATIONSPILOTEN]: Han läser brevet en gång till och börjar prata för sig själv.', '#ff80ab');
                }
            }
            const q = this._rp;
            if (q) {
                this.pomberoSearchTimer = PITCH_T - rawDt;          // scenens klocka står still medan reklamen pågår
                if (q.vänta > 0) q.vänta -= rawDt;
                else if (!upptagen(this)) {
                    if (q.steg < PITCH.length) { sag(this, PITCH[q.steg++]); q.vänta = (R.aktiv && R.karaktarPratarSedan) ? 0.9 : 5.5; }
                    else if (!q.val) { q.val = 'visar'; visaVal(this); }
                    else if (q.val === 'klart') { this._rpKlar = true; this._rp = null; this.pomberoSearchTimer = PITCH_T; this.pomberoLine = 17; }
                }
            }
        }
        return origUpdate.apply(this, arguments);
    };
    const origStartP = EM.startPomberoCanaSearchCutscene;
    EM.startPomberoCanaSearchCutscene = function () {
        this._rp = null; this._rpKlar = false;
        const old = document.getElementById('rp-val'); if (old) old.remove();
        return origStartP.apply(this, arguments);
    };
})();
