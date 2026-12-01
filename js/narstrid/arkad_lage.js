// === ARKADLÄGE – fristående mobilversion av närstriden ===
// Laddas BARA av arkad.html, efter ladda_narstrid.js. Ändrar ingenting i själva
// stridskoden – lägger bara ett eget skal runt den:
//   * döljer debugknappar, sidopaneler och sidfot
//   * stridsbilden fyller hela skärmen
//   * egna HP-mätare upptill
//   * pekskärmsknappar (håll-in för gå/blockera, tryck för anfall)
//   * Revansch / Meny när striden är slut, segerskärm efter sista bossen
(function () {
    var EM = window.EliteMelee;
    if (!EM) return;
    var A = window.Arkad = {};

    // ---------- Stil ----------
    var css = document.createElement('style');
    css.textContent = [
        'body.arkad #melee-ui{padding:0!important;}',
        'body.arkad .mkv5-shell{width:100vw;height:100vh;height:100dvh;padding:0;border:0;border-radius:0;gap:0;grid-template-rows:1fr;box-shadow:none;}',
        'body.arkad .mkv5-shell::before{display:none;}',
        'body.arkad .mkv5-header, body.arkad .mkv5-demo-bar, body.arkad .mkv5-footer, body.arkad aside.mkv5-panel, body.arkad .mkv5-vs, body.arkad .mkv5-actions{display:none!important;}',
        'body.arkad .mkv5-main{grid-template-columns:1fr!important;grid-template-rows:minmax(0,1fr)!important;height:100%;}',
        'body.arkad .mkv5-stage{grid-template-rows:minmax(0,1fr)!important;height:100%;min-height:0;}',
        'body.arkad .mkv5-canvas-wrap{height:100%;min-height:0;border:0;border-radius:0;}',
        // HUD-canvasen får inte bestämma höjden (då sköts bilden ned under skärmkanten)
        'body.arkad #mk-canvas{position:absolute!important;inset:0;width:100%!important;height:100%!important;max-height:100%;object-fit:contain;}',
        'body.arkad .mkv5-frame-corner{display:none;}',
        // HUD
        '#ark-hud{position:fixed;top:0;left:0;right:0;z-index:10001;display:none;gap:10px;align-items:center;padding:6px 10px calc(6px) 10px;padding-left:max(10px,env(safe-area-inset-left));padding-right:max(10px,env(safe-area-inset-right));pointer-events:none;font-family:Georgia,serif;}',
        '#ark-hud .side{flex:1;min-width:0;}',
        '#ark-hud .nm{font-size:12px;font-weight:700;color:#ffe9c2;text-shadow:0 1px 3px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}',
        '#ark-hud .bar{height:9px;border-radius:9px;background:rgba(0,0,0,.6);border:1px solid rgba(255,220,160,.3);overflow:hidden;margin-top:2px;}',
        '#ark-hud .bar i{display:block;height:100%;transition:width .12s;}',
        '#ark-hud .rage{height:5px;margin-top:2px;}',
        '#ark-hud .vs{color:#ff4a3a;font-weight:900;font-size:15px;text-shadow:0 1px 4px #000;}',
        '#ark-hud.scen .side, #ark-hud.scen .vs{opacity:0;transition:opacity .3s;}',
        '#ark-hud .r{text-align:right;}',
        '#ark-hud .r .bar i{margin-left:auto;}',
        '#ark-menu{pointer-events:auto;background:rgba(0,0,0,.5);color:#ffe9c2;border:1px solid rgba(255,220,160,.35);border-radius:8px;font-size:15px;padding:4px 9px;}',
        // Knappar
        '#ark-pad{position:fixed;inset:0;z-index:10002;display:none;pointer-events:none;font-family:Georgia,serif;}',
        '#ark-pad button{pointer-events:auto;position:absolute;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;border-radius:50%;border:2px solid rgba(255,230,190,.45);color:#fff6e6;font:700 13px/1.05 Georgia,serif;background:rgba(40,20,14,.42);box-shadow:0 4px 14px rgba(0,0,0,.5);backdrop-filter:blur(2px);}',
        '#ark-pad button.on{transform:scale(.92);background:rgba(255,180,90,.45);}',
        '#ark-pad .big{width:clamp(58px,15vh,84px);height:clamp(58px,15vh,84px);font-size:clamp(20px,5vh,28px);}',
        '#ark-pad .sm{width:clamp(50px,12vh,70px);height:clamp(50px,12vh,70px);}',
        '#ark-pad small{display:block;font-size:10px;opacity:.85;margin-top:1px;}',
        '#ark-left{left:max(14px,env(safe-area-inset-left));bottom:18px;}',
        '#ark-right{left:calc(max(14px,env(safe-area-inset-left)) + clamp(66px,17vh,96px));bottom:18px;}',
        '#ark-block{left:calc(max(14px,env(safe-area-inset-left)) + clamp(33px,8.5vh,48px));bottom:calc(26px + clamp(58px,15vh,84px));background:rgba(20,60,90,.5)!important;}',
        '#ark-punch{right:calc(max(14px,env(safe-area-inset-right)) + clamp(66px,17vh,96px));bottom:18px;background:rgba(150,25,20,.55)!important;}',
        '#ark-kick{right:max(14px,env(safe-area-inset-right));bottom:calc(18px + clamp(30px,8vh,46px));background:rgba(180,50,30,.55)!important;}',
        '#ark-grab{right:calc(max(14px,env(safe-area-inset-right)) + clamp(60px,15vh,88px));bottom:calc(30px + clamp(58px,15vh,84px));background:rgba(100,40,140,.55)!important;}',
        '#ark-x{right:max(14px,env(safe-area-inset-right));bottom:calc(36px + clamp(88px,23vh,130px));background:rgba(15,15,15,.7)!important;color:#ffd66e!important;border-color:#ffd66e!important;}',
        '#ark-x.ready{animation:arkpuls .6s infinite alternate;}',
        '@keyframes arkpuls{from{box-shadow:0 0 6px #ffd66e;}to{box-shadow:0 0 26px #ff1744;transform:scale(1.08);}}',
        '#ark-skip,#ark-again,#ark-back{border-radius:12px!important;padding:10px 16px;font-size:15px!important;left:50%;transform:translateX(-50%);}',
        '#ark-skip{bottom:16px;display:none;background:rgba(90,30,130,.75)!important;}',
        // under expertfrysningen: spelknapparna tonas ned (varje tryck hoppar ändå vidare) och hoppa-knappen flyttas upp
        '#ark-pad.frys button:not(#ark-skip){opacity:.12;}',
        '#ark-pad.scen button#ark-left,#ark-pad.scen button#ark-right,#ark-pad.scen button#ark-block,#ark-pad.scen button#ark-punch,#ark-pad.scen button#ark-kick,#ark-pad.scen button#ark-grab,#ark-pad.scen button#ark-x{opacity:0;pointer-events:none;transition:opacity .25s;}',
        // i de målade scenerna ligger expertrutan överst – då hamnar hoppa-knappen nederst
        '#ark-pad.frys.topp #ark-skip{top:auto;bottom:16px;}',
        '#ark-pad.frys #ark-skip{top:50px;bottom:auto;}',
        '#ark-again{bottom:46%;display:none;background:rgba(150,25,20,.85)!important;font-size:18px!important;padding:14px 26px;}',
        '#ark-back{bottom:calc(46% - 64px);display:none;}',
        // Telefon på högkant
        // Tips om att vända telefonen – försvinner av sig självt, låser aldrig ute någon
        '#ark-rotate{position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:10010;display:none;background:rgba(10,5,5,.88);border:1px solid rgba(255,210,130,.4);border-radius:12px;color:#f5e6d3;font:600 15px Georgia,serif;padding:10px 16px;align-items:center;gap:10px;pointer-events:none;animation:arkut 5s forwards;}',
        '#ark-rotate .ph{font-size:26px;animation:arkrot 1.6s infinite ease-in-out;}',
        '@keyframes arkrot{0%,30%{transform:rotate(0)}60%,100%{transform:rotate(-90deg)}}',
        '@keyframes arkut{0%,80%{opacity:1}100%{opacity:0}}',
        '@media (orientation:portrait){ body.arkad.spelar #ark-rotate{display:flex;} }'
    ].join('\n');
    document.head.appendChild(css);

    // ---------- Element ----------
    function el(html) { var d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstChild; }

    var hud = el('<div id="ark-hud">' +
        '<button id="ark-menu" aria-label="Meny">☰</button>' +
        '<div class="side"><div class="nm" id="ark-hn"></div><div class="bar"><i id="ark-hb" style="background:linear-gradient(90deg,#1f6a35,#7ed28a)"></i></div><div class="bar rage"><i id="ark-rb" style="background:linear-gradient(90deg,#dc5b19,#ff1744)"></i></div></div>' +
        '<div class="vs">VS</div>' +
        '<div class="side r"><div class="nm" id="ark-en"></div><div class="bar"><i id="ark-eb" style="background:linear-gradient(270deg,#8c1414,#ff5d52)"></i></div></div>' +
        '</div>');
    var pad = el('<div id="ark-pad">' +
        '<button id="ark-left" class="big">◀</button>' +
        '<button id="ark-right" class="big">▶</button>' +
        '<button id="ark-block" class="sm">🛡️<small>Blockera</small></button>' +
        '<button id="ark-punch" class="big">👊<small>Slag</small></button>' +
        '<button id="ark-kick" class="big">🦵<small>Spark</small></button>' +
        '<button id="ark-grab" class="sm">🦴<small>Grepp</small></button>' +
        '<button id="ark-x" class="sm">💀<small>Liquidar</small></button>' +
        '<button id="ark-skip">⏩ Hoppa över experterna</button>' +
        '<button id="ark-again">🔁 Revansch</button>' +
        '<button id="ark-back">☰ Välj ny kämpe</button>' +
        '</div>');
    var rot = el('<div id="ark-rotate"><span class="ph">📱</span><span>Tips: vänd telefonen – blir mycket större!</span></div>');

    function mount() { document.body.appendChild(hud); document.body.appendChild(pad); document.body.appendChild(rot); bindPad(); }
    if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

    // ---------- Pekknappar ----------
    function hold(id, on, off) {
        var b = document.getElementById(id);
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (_) {} on(); });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (ev) {
            b.addEventListener(ev, function () { b.classList.remove('on'); off(); });
        });
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    function tap(id, fn) {
        var b = document.getElementById(id);
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); b.classList.add('on'); fn(); });
        ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('on'); }); });
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    }
    function held() { return EM._held || (EM._held = { left: false, right: false, block: false }); }
    // Under en expertkommentar hoppar slagknapparna över den – men inte den första sekunden,
    // annars försvinner kommentaren direkt för den som hamrar på knapparna mitt i fajten.
    function attack(kind) {
        return function () {
            if (EM.academicFreezeActive && EM.skipAcademicFreeze) {
                if (performance.now() - (EM._cueStartedAt || 0) > 1100) EM.skipAcademicFreeze();
                return;
            }
            EM.performAttack && EM.performAttack(kind);
        };
    }

    function bindPad() {
        hold('ark-left', function () { held().left = true; }, function () { held().left = false; });
        hold('ark-right', function () { held().right = true; }, function () { held().right = false; });
        hold('ark-block', function () { held().block = true; }, function () { held().block = false; });
        tap('ark-punch', attack('punch'));
        tap('ark-kick', attack('kick'));
        tap('ark-grab', attack('grapple'));
        tap('ark-x', attack('fatality'));
        tap('ark-skip', function () { EM.skipAcademicFreeze && EM.skipAcademicFreeze(); });
        tap('ark-again', function () { A.start(A.heroKey, A.biome); });
        tap('ark-back', A.toMenu);
        document.getElementById('ark-menu').addEventListener('click', A.toMenu);
    }

    // ---------- HUD-uppdatering ----------
    function show(id, on) { var e = document.getElementById(id); if (e) e.style.display = on ? 'block' : 'none'; }
    function tick() {
        requestAnimationFrame(tick);
        if (!A.playing) return;
        var h = EM.hero, e = EM.enemy;
        if (h) {
            document.getElementById('ark-hn').textContent = h.name;
            document.getElementById('ark-hb').style.width = Math.max(0, Math.min(100, h.hp / h.maxHp * 100)) + '%';
            document.getElementById('ark-rb').style.width = Math.max(0, Math.min(100, h.rage || 0)) + '%';
        }
        if (e) {
            document.getElementById('ark-en').textContent = e.name;
            document.getElementById('ark-eb').style.width = Math.max(0, Math.min(100, e.hp / e.maxHp * 100)) + '%';
        }
        rosterTick();
        // livsmätarna behövs inte under mellansekvenserna (filmernas rubriker ligger där)
        const scen = !(EM.phase === 'fighting' || EM.phase === 'dizzy' || EM.phase === 'over');
        hud.classList.toggle('scen', scen);
        pad.classList.toggle('scen', scen);                        // stridsknapparna behövs inte i filmerna – där står undertexten
        document.body.classList.toggle('ark-strid', !scen);
        var over = EM.phase === 'over' && !EM._arkWon;
        show('ark-skip', !!EM.academicFreezeActive && !over);
        pad.classList.toggle('frys', !!EM.academicFreezeActive && !over);
        pad.classList.toggle('topp', (EM.phase === 'takeover_anim' && EM.usurper && EM.usurper.stage === 'pombero_cana_autopsy') || EM.phase === 'enemy_fatality_anim');
        show('ark-again', over);
        show('ark-back', over);
        var x = document.getElementById('ark-x');
        x.classList.toggle('ready', EM.phase === 'dizzy' || (h && h.rage >= 100));
    }
    requestAnimationFrame(tick);

    // ---------- Röster och undertexter ----------
    // Undertexterna i de målade scenerna byter rad via EM.pomberoLine och EM._mier.line.
    // Vi lyssnar på bytena och spelar motsvarande replik (spanska/guaraní) med stor svensk undertext.
    var R = window.ArkadRoster;
    var senast = { pomb: null, mier: null };
    function rosterTick() {
        if (!R) return;
        var u = EM.usurper;
        var pomb = (u && u.stage === 'pombero_cana_autopsy') ? (EM.pomberoLine || 0) : null;
        if (pomb !== null && pomb !== senast.pomb && R.pombId(pomb)) R.sag(R.pombId(pomb));
        senast.pomb = pomb;
        var mier = (EM.phase === 'enemy_fatality_anim' && EM.enemyFatalityStage !== 'gut_rip' && EM._mier) ? EM._mier.line : null;
        // (rad 0 återkommer mitt i scenen som tom undertext – den ska bara sägas en gång)
        if (mier !== null && mier !== senast.mier && !(mier === 0 && senast.mier0)) { R.sag('mierda_0' + mier); if (mier === 0) senast.mier0 = true; }
        if (mier === null) senast.mier0 = false;
        senast.mier = mier;
        // Experten ska tystna om man hoppar över, och bilden ska stå still tills hen pratat klart
        if (R.expertPratar()) {
            if (!EM.academicFreezeActive) R.tyst();
            else if (EM.academicFreezeTimer < 0.6) EM.academicFreezeTimer = 0.6;
        }
    }
    if (R) {
        var origSpeakLine = EM.speakLine;
        EM.speakLine = function (text) {
            if (!R.aktiv || !(text in R.SPEAK_MAP)) return origSpeakLine.apply(this, arguments);
            var id = R.SPEAK_MAP[text];
            if (id) R.sag(id);
        };
    }

    // De målade scenernas egna undertexter (små, tre språk) ersätts av den stora svenska undertexten
    if (EM._cine && EM._cine.FX && EM._cine.FX.subtitles) {
        var origSub = EM._cine.FX.subtitles;
        EM._cine.FX.subtitles = function () { if (A.playing && R) return; return origSub.apply(this, arguments); };
    }

    // Röstfilerna är längre än scenernas tidslinjer. Medan en karaktär fortfarande pratar
    // (efter att repliken visats en stund) går scenen i slow motion i stället för att
    // rusa vidare och klippa av repliken. Animationerna rör sig fortfarande, bara långsamt.
    function dialogDt(dt) {
        return (R && R.karaktarPratarSedan(1200)) ? dt * 0.12 : dt;
    }

    // ---------- Pissscenen även när man vinner ----------
    // I det stora spelet kommer conquistadorens misslyckade urinering bara om DU dör.
    // I arkadläget gör han samma försök på den sista soldaten han just slaktat,
    // så att ingen missar scenen för att de spelar för bra. Sedan slåss man mot honom.
    var origTakeover = EM.updateTakeoverSequence;
    EM.updateTakeoverSequence = function () {
        var u = this.usurper;
        if (A.playing && u && u.who === 'conquistador' && u.stage === 'throw_corpse' && this.campaignBiome !== 'pampas') {
            startaSoldatPiss(this);
            return;
        }
        if (u && u.stage === 'pombero_cana_autopsy') {
            var args = Array.prototype.slice.call(arguments); args[0] = dialogDt(args[0]);
            return origTakeover.apply(this, args);
        }
        return origTakeover.apply(this, arguments);
    };
    function startaSoldatPiss(S) {
        var offer = S.enemy || {};
        S._arkPiss = true;
        S._pissSeen = true; // hjältinnan har nu sett med egna ögon att det inte finns något där (används av knä-kommentaren)
        S._pissVictimColor = offer.nation === 'arg' ? '#5f86ad' : '#2f4f26'; // argentinsk ljusblå / brasiliansk grön
        S.gauntlet.stage = 'conquistadors'; S.gauntlet.conquistadorKills = 0; S.gauntlet.takeoverTriggeredForWave = false;
        S.enemy = S.createGauntletEnemy('conquistadors');
        S.enemy.injuries.bloodCoat = 0.72;
        S.usurper = null; S.visceraChains = []; S.slowMoTimer = 0; S.xrayTimer = 0;
        S.cinemaBanner = ''; S.cinemaSubBanner = '';
        S._mier = null; S._triggeredAcademicKeys = {};
        S.phase = 'enemy_fatality_anim'; S.enemyFatalityStage = 'gut_rip'; S.enemyFatalityTimer = 2.49;
    }
    var origFatal = EM.updateEnemyFatalitySequence;
    EM.updateEnemyFatalitySequence = function (rawDt) {
        var r = origFatal.call(this, this.enemyFatalityStage === 'gut_rip' ? rawDt : dialogDt(rawDt));
        if (this._arkPiss && this.phase === 'over') {
            this._arkPiss = false; this._pissVictimColor = null;
            this.phase = 'fighting'; this.targetZoom = 1.0; this.camShake = 0;
            this.cinemaBanner = ''; this.cinemaSubBanner = '';
            this.enemy.x = 700;
            this.addLog('⚔️ Hidalgon har satt tillbaka braguetan. Nu är han arg på riktigt.', '#ffcc80');
            this.updateTopBars();
        }
        return r;
    };

    // ---------- Start / meny / seger ----------
    A.start = function (heroKey, biome) {
        A.heroKey = heroKey || 'bloom';
        A.biome = biome || 'jungle';
        EM._arkWon = false;
        document.body.classList.add('arkad', 'spelar');
        hud.style.display = 'flex';
        pad.style.display = 'block';
        EM.campaignBiome = A.biome;
        EM.hudBannerY = 92;      // rubrikerna under livsmätarna
        EM.hudBannerFade = 3.2;  // ...och tonar bort efter drygt 3 sekunder så de inte skymmer kämparna
        if (EM.initAudio && !A._audio) { A._audio = true; EM.initAudio(); }
        EM.active = false;
        if (EM.animId) { cancelAnimationFrame(EM.animId); EM.animId = null; }
        A.playing = true;
        EM._arkPiss = false; EM._pissVictimColor = null;
        EM._pissSeen = false; EM._kneeConqCount = 0; EM._kneeFirstDone = false; EM._pendingCue = null;
        EM._villa = null; EM.pomberoDuration = 60;
        if (R) { R.aktiv = true; R.tyst(); }
        rot.style.animation = 'none'; void rot.offsetWidth; rot.style.animation = '';
        EM.startAmbush(A.heroKey);
        if (EM.setCampaignBiome) EM.setCampaignBiome(A.biome);
        if (EM.hero && heroKey === 'takeda') EM.hero.portrait = 'portraits/takeda.jpg';
    };

    A.toMenu = function () {
        A.playing = false;
        EM.closeMelee && EM.closeMelee();
        hud.style.display = 'none';
        pad.style.display = 'none';
        document.body.classList.remove('spelar');
        if (R) R.tyst();
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        if (A.onMenu) A.onMenu();
    };

    // När sista bossen är slagen stänger stridskoden sitt fönster – då visar vi segerskärmen
    var origClose = EM.closeMelee;
    EM.closeMelee = function () {
        var won = A.playing && this.victory;
        origClose.apply(this, arguments);
        if (won) {
            this._arkWon = true;
            A.playing = false;
            hud.style.display = 'none';
            pad.style.display = 'none';
            document.body.classList.remove('spelar');
            if (A.onVictory) A.onVictory(A.heroKey);
        }
    };
})();
