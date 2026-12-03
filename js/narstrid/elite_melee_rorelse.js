// === RÖRELSE 2.0: SLAGKEDJOR, TYNGD OCH FOTARBETE (elite_melee_rorelse.js) ===
// Laddas sist (efter elite_melee_3d_figurer.js). Tar över EM.animatePose under själva striden
// och styr 3D-riggarna med fler leder än förut (bålvridning, höftförskjutning, kroppsvridning).
//
// Förut gled varje led mjukt mot EN fast pose per läge ("slag", "spark", "ont") – därför såg allt
// ut som att hacka lök. Nu är varje anfall en liten film med nyckelbilder som är LÅSTA till stridens
// faser: uppladdning (T 0–1) → träff (T = 1, exakt när skadan räknas) → aktiv (1–2) → återhämtning (2–3).
//  • Förväntan: kroppen laddar åt motsatt håll innan slaget (axeln dras bakåt, knäna sjunker).
//  • Snärt: själva slaget går på några hundradelar. Vid träffen fryser spelet bilden (hitstop) och
//    kroppen står kvar i träffögonblicket.
//  • Efterföljning: bålen fortsätter vrida sig efter träffen och fjädrar sedan tillbaka.
//  • Tyngd: höften flyttas framåt (sh) och sjunker (dy) medan fötterna står kvar – benen räknas fram
//    med inverterad kinematik (IK), så knäna böjs av sig själva och ingen fot glider.
//  • Fotarbete: fötterna tar riktiga steg när kämparna förflyttar sig eller knuffas bakåt.
//  • Träffreaktioner: huvudet knycks bakåt, kroppen viker sig om magen, snurrar runt av en
//    rallarsving, lyfts från marken av en uppercut – eller kryper ihop med knäna ihop.
//  • Viloläge: MK-studs i knäna för hjältarna, odöd knirr för conquistadoren, smygande bestar.
//
// Kanaler (px och radianer): dy = höften sänks, sh = höften flyttas framåt, lean = bålen lutar framåt,
// tw = bålen vrids (+ = bakre axeln fram), yaw = hela kroppen vrids (+ = bröstet mot kameran),
// head/hy = nick/vridning, fs/fe & bs/be = främre/bakre axel & armbåge, fh/fk & bh/bk = höft & knä,
// ca/cb/cw = conquistadorens stela armar och värja, air = luftburen,
// fhy/bhy = benens egen vridning i höften (håller rundsparken riktad mot motståndaren när kroppen vrids).

window.EliteMelee = window.EliteMelee || {};

(function () {
    'use strict';
    const EM = window.EliteMelee;
    if (!EM.animatePose) return;

    const TAU = Math.PI * 2;
    const clamp = (v, a, b) => (v < a ? a : (v > b ? b : v));
    const lerp = (a, b, t) => a + (b - a) * t;

    const legacyPose = EM.animatePose;                 // de gamla poserna (mellansekvenserna)
    const legacyHumanoidRig = EM.animateHumanoidRig;
    const legacyConqRig = EM.animateConquistadorRig;

    const BODY = ['dy', 'sh', 'lean', 'tw', 'yaw', 'head', 'hy', 'fs', 'fe', 'bs', 'be', 'wpn', 'ca', 'cb', 'cw', 'air', 'fhy', 'bhy'];
    const LEGS = ['fh', 'fk', 'bh', 'bk'];
    const LEGACY_CH = ['dy', 'lean', 'head', 'fs', 'fe', 'bs', 'be', 'fh', 'fk', 'bh', 'bk', 'wpn'];
    const EXTRA_CH = ['sh', 'tw', 'yaw', 'hy'];

    // 2D-benens mått i px (3D-riggarna har nästan samma proportioner)
    const TH = 74, SH = 72, HIP_Y = -150, GA = 3, SPAN = -HIP_Y - GA, MAXL = TH + SH - 0.6;
    const PX3 = 3.8 / 440;                // stridens x (px) → 3D-världens x
    const YAW_COS = Math.cos(0.42);       // riggarna står vridna 0,42 rad mot kameran

    EM._poseSpace = '2d';
    EM._poseK = 1;

    // ───────────────────────── GRUNDSTÄLLNINGAR ─────────────────────────
    const GUARD = {
        human:   { dy: 10, sh: 0, lean: 0.10, tw: 0, yaw: 0, head: 0.06, hy: 0, fs: 0.42, fe: 1.92, bs: 0.62, be: 2.08, wpn: -0.35, ca: 0, cb: 0, cw: 0, air: 0, fhy: 0, bhy: 0 },
        soldier: { dy: 8, sh: 0, lean: 0.07, tw: 0, yaw: 0, head: 0.04, hy: 0, fs: 0.55, fe: 1.55, bs: 0.4, be: 1.6, wpn: -0.15, ca: 0, cb: 0, cw: 0, air: 0, fhy: 0, bhy: 0 },
        conq:    { dy: 6, sh: 0, lean: 0.12, tw: 0, yaw: 0, head: 0.08, hy: 0, fs: 0, fe: 0, bs: 0, be: 0, wpn: 0, ca: 0, cb: 0.12, cw: 0, air: 0, fhy: 0, bhy: 0 },
        beast:   { dy: 26, sh: 0, lean: 0.36, tw: 0, yaw: 0, head: -0.16, hy: 0, fs: 0.6, fe: 0.75, bs: 0.38, be: 0.65, wpn: 0, ca: 0, cb: 0, cw: 0, air: 0, fhy: 0, bhy: 0 }
    };
    GUARD.capoeira = Object.assign({}, GUARD.soldier, { dy: 20, lean: 0.16, head: 0.1, fs: 0.2, fe: 1.7, bs: 0.9, be: 1.6 });
    const BLOCK = {
        human:   { dy: 18, lean: -0.02, head: 0.3, tw: -0.12, fs: 0.95, fe: 2.35, bs: 0.85, be: 2.42, wpn: -1.1 },
        soldier: { dy: 16, lean: -0.04, head: 0.26, tw: -0.12, fs: 1.0, fe: 1.9, bs: 0.85, be: 2.3, wpn: -1.4 },
        conq:    { dy: 12, lean: 0.0, head: 0.2, tw: -0.2, ca: 1.0, cb: 1.2, cw: -0.6 },
        beast:   { dy: 30, lean: 0.25, head: 0.2, fs: 1.1, fe: 1.8, bs: 0.9, be: 1.9 }
    };
    // Fötternas viloplats i px framför höften: [bakre, främre]
    const STANCE = { human: [-38, 34], soldier: [-32, 30], conq: [-30, 28], beast: [-44, 42], capoeira: [-50, 46] };

    function styleFor(f, isHero) {
        if (isHero) {
            const k = f.key;
            if (k === 'takeda') return { type: 'human', hz: 0.55, amp: 1.4, sway: 0.5 };      // samurajen står stilla som ett berg
            if (k === 'gomez' || k === 'villalba') return { type: 'human', hz: 1.95, amp: 3.6, sway: 1.2 };
            if (k === 'arandu') return { type: 'human', hz: 1.45, amp: 3.0, sway: 1 };
            return { type: 'human', hz: 1.75, amp: 3.2, sway: 1 };
        }
        if (f.type === 'skeleton') return { type: 'conq', hz: 0.42, amp: 2.2, sway: 1 };
        if (f.type === 'pombero') return { type: 'beast', hz: 0.95, amp: 3.0, sway: 1.4 };
        if (f.type === 'lobizon') return { type: 'beast', hz: 1.35, amp: 3.4, sway: 1 };
        if (f.type === 'assassin' && f.nation === 'bra') return { type: 'capoeira', hz: 0.9, amp: 6, sway: 1.8 };   // ginga: rytmisk, låg och svängande
        if (f.subType === 'gaucho') return { type: 'soldier', hz: 1.3, amp: 2.4, sway: 1 };
        return { type: 'soldier', hz: 1.12, amp: 2.0, sway: 0.8 };
    }

    // ───────────────────────── ANFALLEN ─────────────────────────
    // [T, pose, easing]. Easing gäller sträckan FRÅN föregående nyckel TILL denna.
    // Saknade kanaler = grundställningen. Saknade benvinklar = IK (foten står kvar i marken).
    // Filmen börjar alltid i den pose kämpen faktiskt hade och slutar (T = 3) i grundställningen.
    const ATK = {
        // 1:a slaget – rak vänster med främre handen. Kort och elak, höften följer med.
        jab: [
            [0.55, { fs: 0.3, fe: 2.15, tw: 0.06, sh: -3, lean: 0.06 }, 'out'],
            [1.0, { fs: 1.56, fe: 0.06, tw: -0.34, sh: 15, lean: 0.24, head: 0.12, dy: 13, bs: 0.6, be: 2.25, wpn: -0.1 }, 'in'],
            [1.5, { fs: 1.62, fe: 0.0, tw: -0.38, sh: 17, lean: 0.26, head: 0.12, dy: 13, bs: 0.6, be: 2.25, wpn: -0.1 }, 'out'],
            [2.2, { fs: 1.2, fe: 0.7, tw: -0.2, sh: 10, lean: 0.18, dy: 12 }, 'io']
        ],
        // 2:a – rallarsvingen. Bakre armen dras långt bakåt, hela bålen vrids upp, sedan en vid båge.
        haymaker: [
            [0.45, { bs: -0.95, be: 1.35, tw: -0.6, lean: -0.1, sh: -8, dy: 17, fs: 0.5, fe: 2.05, head: 0.02 }, 'out'],
            [0.82, { bs: 0.35, be: 1.2, tw: 0.1, lean: 0.12, sh: 6, dy: 15, fs: 0.45, fe: 1.9 }, 'in'],
            [1.0, { bs: 1.62, be: 0.55, tw: 0.78, lean: 0.32, sh: 24, dy: 19, head: 0.22, fs: 0.25, fe: 1.7, yaw: 0.12 }, 'lin'],
            [1.7, { bs: 1.78, be: 0.85, tw: 0.98, lean: 0.4, sh: 26, dy: 20, head: 0.24, fs: 0.2, fe: 1.6, yaw: 0.16 }, 'out'],
            [2.35, { bs: 1.15, be: 1.55, tw: 0.42, lean: 0.24, sh: 15, dy: 15, fs: 0.35, fe: 1.85, yaw: 0.06 }, 'io']
        ],
        // 3:e – armbåge i ansiktet (Muay Thai): knytnäven vid örat, armbågsspetsen leder.
        elbow: [
            [0.5, { bs: 0.85, be: 2.65, tw: -0.38, sh: 4, dy: 14, lean: 0.04, fs: 0.5, fe: 2.15 }, 'out'],
            [1.0, { bs: 1.52, be: 2.78, tw: 0.72, sh: 22, dy: 17, lean: 0.33, head: 0.2, fs: 0.42, fe: 2.25, yaw: 0.1 }, 'in'],
            [1.6, { bs: 1.58, be: 2.72, tw: 0.88, sh: 24, dy: 18, lean: 0.37, head: 0.22, fs: 0.4, fe: 2.2, yaw: 0.12 }, 'out'],
            [2.3, { bs: 1.0, be: 2.3, tw: 0.35, sh: 13, dy: 14, lean: 0.2 }, 'io']
        ],
        // 3:e (varannan gång) – armbåge i magen: djupt knäfall först.
        elbowLow: [
            [0.5, { bs: 0.7, be: 2.55, tw: -0.32, sh: 4, dy: 22, lean: 0.16, fs: 0.5, fe: 2.1 }, 'out'],
            [1.0, { bs: 1.28, be: 2.72, tw: 0.66, sh: 24, dy: 38, lean: 0.5, head: 0.28, fs: 0.4, fe: 2.2, yaw: 0.1 }, 'in'],
            [1.6, { bs: 1.32, be: 2.66, tw: 0.8, sh: 25, dy: 40, lean: 0.52, head: 0.3, yaw: 0.12 }, 'out'],
            [2.35, { bs: 0.9, be: 2.2, tw: 0.3, sh: 12, dy: 24, lean: 0.26 }, 'io']
        ],
        // 4:e – uppercut: sjunk ihop, explodera uppåt.
        uppercut: [
            [0.5, { dy: 34, lean: 0.32, bs: 0.05, be: 1.95, tw: -0.32, sh: 4, head: 0.22, fs: 0.5, fe: 2.0 }, 'out'],
            [1.0, { dy: 2, lean: -0.16, bs: 2.5, be: 0.9, tw: 0.62, sh: 19, head: -0.24, fs: 0.35, fe: 1.85, yaw: 0.1 }, 'in'],
            [1.65, { dy: 0, lean: -0.22, bs: 2.82, be: 0.72, tw: 0.72, sh: 21, head: -0.28, yaw: 0.14 }, 'out'],
            [2.4, { dy: 9, lean: 0.0, bs: 1.6, be: 1.6, tw: 0.3, sh: 10, head: 0.0 }, 'io']
        ],
        // 4:e (varannan gång) – skallning: greppa kragen, huvudet bakåt, smäll.
        headbutt: [
            [0.45, { fs: 1.35, fe: 0.62, bs: 1.22, be: 0.8, lean: -0.32, head: -0.52, sh: 6, dy: 12, tw: 0.1 }, 'out'],
            [0.8, { fs: 1.3, fe: 0.7, bs: 1.18, be: 0.85, lean: -0.38, head: -0.6, sh: 4, dy: 11 }, 'io'],
            [1.0, { fs: 1.12, fe: 1.05, bs: 1.0, be: 1.15, lean: 0.62, head: 0.58, sh: 27, dy: 17, tw: 0.08 }, 'in'],
            [1.6, { fs: 1.1, fe: 1.1, bs: 0.98, be: 1.2, lean: 0.66, head: 0.62, sh: 28, dy: 18 }, 'out'],
            [2.3, { fs: 0.8, fe: 1.6, bs: 0.8, be: 1.8, lean: 0.2, head: 0.1, sh: 12, dy: 12 }, 'io']
        ],
        // Framspark: knät upp (laddning), sedan rak stöt med hälen. Bålen lutar bakåt som motvikt.
        frontkick: [
            [0.5, { fh: 1.45, fk: -2.1, lean: -0.12, dy: 12, sh: -4, fs: 0.5, fe: 2.0, bs: 0.7, be: 2.2 }, 'out'],
            [1.0, { fh: 1.52, fk: -0.12, lean: -0.36, dy: 6, sh: 17, fs: 0.2, fe: 2.3, bs: 0.15, be: 2.0, head: 0.16 }, 'in'],
            [1.6, { fh: 1.55, fk: -0.06, lean: -0.38, dy: 6, sh: 20, fs: 0.18, fe: 2.3, bs: 0.12, be: 2.0, head: 0.16 }, 'out'],
            [2.25, { fh: 1.25, fk: -1.9, lean: -0.15, dy: 10, sh: 8 }, 'io']
        ],
        // Rundspark med bakre benet: kroppen pivoterar runt, benet piskar fram i huvudhöjd.
        roundhouse: [
            [0.4, { yaw: 0.25, bh: 0.35, bk: -1.55, tw: 0.3, lean: -0.08, dy: 14, bhy: 0.1, fhy: 0.2 }, 'out'],
            [0.8, { yaw: 0.72, bh: 1.35, bk: -2.0, tw: 0.5, lean: -0.28, dy: 10, fs: 0.85, fe: 1.55, bs: -0.4, be: 1.2, bhy: 0.55, fhy: 0.58 }, 'io'],
            [1.0, { yaw: 0.98, bh: 1.78, bk: -0.1, tw: 0.56, lean: -0.5, dy: 6, sh: 12, head: 0.22, fs: 0.95, fe: 1.4, bs: -0.6, be: 1.0, bhy: 0.98, fhy: 0.78 }, 'in'],
            [1.65, { yaw: 1.08, bh: 1.84, bk: -0.04, tw: 0.6, lean: -0.53, dy: 6, sh: 14, head: 0.22, fs: 0.95, fe: 1.4, bs: -0.6, be: 1.0, bhy: 1.08, fhy: 0.86 }, 'out'],
            [2.35, { yaw: 0.45, bh: 0.85, bk: -1.5, tw: 0.2, lean: -0.18, dy: 10, sh: 6, bhy: 0.4, fhy: 0.36 }, 'io']
        ],
        // Knä i magen (nära): grip tag i nacken, dra ner, driv upp knät.
        knee: [
            [0.45, { fs: 1.3, fe: 0.95, bs: 1.25, be: 1.05, sh: 8, dy: 11, lean: 0.02, fh: 0.35, fk: -0.95 }, 'out'],
            [1.0, { fh: 1.75, fk: -2.4, lean: 0.3, sh: 25, dy: 4, fs: 1.1, fe: 1.4, bs: 1.05, be: 1.5, head: 0.18 }, 'in'],
            [1.6, { fh: 1.78, fk: -2.36, lean: 0.32, sh: 26, dy: 4, fs: 1.05, fe: 1.45, bs: 1.0, be: 1.55, head: 0.2 }, 'out'],
            [2.3, { fh: 0.7, fk: -1.2, lean: 0.12, sh: 12, dy: 10, fs: 0.7, fe: 1.75, bs: 0.8, be: 1.9 }, 'io']
        ],
        // Knä i skrevet (hjältinnorna): tag i axlarna, knät dras bakåt en aning – och upp. Hon håller kvar.
        knee_groin: [
            [0.4, { fs: 1.35, fe: 0.78, bs: 1.3, be: 0.82, sh: 10, dy: 12, fh: -0.15, fk: -0.85, lean: 0.06 }, 'out'],
            [1.0, { fh: 1.42, fk: -2.25, sh: 29, dy: 1, lean: -0.06, head: -0.1, fs: 1.25, fe: 0.88, bs: 1.2, be: 0.92 }, 'in'],
            [1.75, { fh: 1.47, fk: -2.2, sh: 29, dy: 0, lean: -0.08, head: -0.12, fs: 1.25, fe: 0.88, bs: 1.2, be: 0.92 }, 'lin'],
            [2.45, { fh: 0.55, fk: -1.0, sh: 14, dy: 9, lean: 0.04, fs: 0.75, fe: 1.55, bs: 0.8, be: 1.7 }, 'io']
        ],
        // Grepp: sträck ut, ta tag, ryck bakåt med en vridning.
        grapple: [
            [0.5, { fs: 1.35, fe: 0.5, bs: 1.3, be: 0.6, sh: 14, lean: 0.3, dy: 15, tw: 0.2 }, 'out'],
            [1.0, { fs: 1.5, fe: 0.35, bs: 1.45, be: 0.42, sh: 27, lean: 0.4, dy: 18, tw: 0.1 }, 'in'],
            [1.6, { fs: 0.9, fe: 1.6, bs: 0.6, be: 1.8, sh: 6, lean: -0.16, tw: -0.5, dy: 20 }, 'out'],
            [2.4, { fs: 0.6, fe: 1.8, bs: 0.7, be: 2.0, sh: 0, lean: 0.05, tw: -0.2, dy: 14 }, 'io']
        ],
        // Furia: vapnet högt över huvudet, sträck på dig – och klyv.
        furia: [
            [0.35, { fs: 2.6, fe: 0.8, bs: 2.25, be: 1.2, lean: -0.25, dy: 8, head: -0.15, tw: -0.2, sh: -6 }, 'out'],
            [0.85, { fs: 3.0, fe: 0.9, bs: 2.6, be: 1.0, lean: -0.34, dy: 2, sh: -4, head: -0.2 }, 'io'],
            [1.0, { fs: 0.95, fe: 0.25, bs: 0.95, be: 0.4, lean: 0.5, dy: 36, sh: 26, head: 0.24, tw: 0.25 }, 'in'],
            [1.6, { fs: 0.6, fe: 0.2, bs: 0.7, be: 0.4, lean: 0.55, dy: 40, sh: 28, head: 0.26, tw: 0.28 }, 'out'],
            [2.5, { fs: 0.7, fe: 1.2, bs: 0.6, be: 1.5, lean: 0.25, dy: 20, sh: 16 }, 'io']
        ],

        // Villalbas flygande knä (efter nobben): ner på huk, språng, knät före – och landa tungt
        leap: [
            [0.18, { dy: 32, lean: 0.36, fs: 0.2, fe: 1.4, bs: -0.5, be: 1.0, head: 0.25, sh: -6 }, 'out'],
            [0.34, { air: 1, dy: -34, lean: 0.08, fs: 1.2, fe: 1.2, bs: 0.8, be: 1.6, fh: 1.3, fk: -2.2, bh: -0.4, bk: -1.2, head: 0.0, sh: 2 }, 'out'],
            [0.75, { air: 1, dy: -48, lean: 0.04, fs: 1.6, fe: 0.5, bs: 1.3, be: 0.8, fh: 1.5, fk: -2.3, bh: -0.5, bk: -1.4, head: -0.1, sh: 8 }, 'io'],
            [1.0, { air: 1, dy: -26, lean: 0.25, fs: 1.3, fe: 1.0, bs: 1.2, be: 1.1, fh: 1.78, fk: -2.4, bh: -0.3, bk: -1.0, head: 0.15, sh: 22 }, 'in'],
            [1.7, { air: 1, dy: -6, lean: 0.22, fs: 1.0, fe: 1.3, bs: 0.9, be: 1.4, fh: 1.2, fk: -1.8, bh: 0.1, bk: -0.9, sh: 18 }, 'in'],
            [2.1, { air: 0, dy: 34, lean: 0.3, sh: 10, fs: 0.6, fe: 1.8, bs: 0.7, be: 1.9 }, 'in'],
            [2.7, { dy: 14, lean: 0.12, sh: 4 }, 'io']
        ],

        // ── Soldaterna ──
        thrust: [   // stick med bajonett/sabel: dra tillbaka till höften, håll kvar (synlig varning!), stöt
            [0.35, { fs: -0.3, fe: 1.9, tw: -0.45, lean: -0.12, dy: 16, sh: -8, head: 0.1 }, 'out'],
            [0.85, { fs: -0.45, fe: 2.0, tw: -0.55, lean: -0.16, dy: 18, sh: -10, head: 0.1 }, 'io'],
            [1.0, { fs: 1.55, fe: 0.05, tw: 0.36, lean: 0.38, dy: 22, sh: 26, head: 0.15, bs: -0.45, be: 0.6, wpn: -1.6 }, 'in'],
            [1.6, { fs: 1.6, fe: 0.0, tw: 0.4, lean: 0.41, dy: 23, sh: 28, head: 0.15, bs: -0.45, be: 0.6, wpn: -1.6 }, 'out'],
            [2.3, { fs: 0.9, fe: 1.2, tw: 0.05, lean: 0.2, dy: 14, sh: 12 }, 'io']
        ],
        slash: [    // hugg snett uppifrån
            [0.4, { fs: 2.6, fe: 0.9, tw: -0.35, lean: -0.2, dy: 9, sh: -4, wpn: 0.2 }, 'out'],
            [0.85, { fs: 2.85, fe: 1.0, tw: -0.4, lean: -0.26, dy: 7, sh: -5, wpn: 0.3 }, 'io'],
            [1.0, { fs: 0.7, fe: 0.2, tw: 0.42, lean: 0.42, dy: 24, sh: 22, head: 0.2, wpn: -0.4 }, 'in'],
            [1.6, { fs: 0.35, fe: 0.15, tw: 0.48, lean: 0.46, dy: 26, sh: 24, head: 0.22, wpn: -0.5 }, 'out'],
            [2.4, { fs: 0.5, fe: 1.4, tw: 0.15, lean: 0.2, dy: 14, sh: 8 }, 'io']
        ],

        // ── Conquistadoren (stela benarmar, värjan i bakre handen) ──
        rapier: [   // utfall med värjan
            [0.4, { cb: -0.7, cw: -0.2, tw: -0.5, lean: -0.1, dy: 14, sh: -10, ca: 0.25 }, 'out'],
            [0.85, { cb: -0.85, cw: -0.25, tw: -0.6, lean: -0.13, dy: 16, sh: -12, ca: 0.3 }, 'io'],
            [1.0, { cb: 0.62, cw: -0.3, tw: 0.55, lean: 0.36, dy: 24, sh: 30, head: 0.1, ca: -0.5 }, 'in'],
            [1.6, { cb: 0.68, cw: -0.3, tw: 0.6, lean: 0.38, dy: 25, sh: 32, head: 0.1, ca: -0.55 }, 'out'],
            [2.3, { cb: 0.3, cw: -0.1, tw: 0.2, lean: 0.2, dy: 14, sh: 12, ca: -0.2 }, 'io']
        ],
        overhead: [ // värjan högt upp, sedan ett hugg rakt ner
            [0.45, { cb: 2.2, cw: 0.6, lean: -0.25, dy: 7, tw: -0.2, ca: 0.4 }, 'out'],
            [0.85, { cb: 2.5, cw: 0.8, lean: -0.3, dy: 5, tw: -0.25, ca: 0.5 }, 'io'],
            [1.0, { cb: 0.05, cw: -0.4, lean: 0.46, dy: 26, sh: 22, tw: 0.35, ca: -0.3 }, 'in'],
            [1.6, { cb: -0.2, cw: -0.45, lean: 0.5, dy: 28, sh: 24, tw: 0.4, ca: -0.35 }, 'out'],
            [2.4, { cb: 0.2, cw: -0.1, lean: 0.25, dy: 16, sh: 10, tw: 0.1 }, 'io']
        ],

        // ── Bestarna ──
        claw: [     // klon högt upp bakåt, sedan ett svep snett nedåt
            [0.4, { fs: 2.7, fe: 0.5, lean: -0.15, dy: 18, tw: -0.4, head: -0.1, sh: -6 }, 'out'],
            [0.85, { fs: 2.92, fe: 0.4, lean: -0.2, dy: 16, tw: -0.45, sh: -7 }, 'io'],
            [1.0, { fs: 0.6, fe: 0.3, tw: 0.5, lean: 0.6, dy: 34, sh: 26, head: 0.25 }, 'in'],
            [1.5, { fs: 0.1, fe: 0.4, tw: 0.55, lean: 0.62, dy: 36, sh: 28, head: 0.28 }, 'out'],
            [2.4, { fs: 0.5, fe: 0.7, tw: 0.15, lean: 0.45, dy: 28, sh: 10 }, 'io']
        ],
        pounce: [   // kryp ihop, språng med klorna före, landa tungt
            [0.6, { dy: 46, lean: 0.52, fs: 0.2, fe: 0.6, bs: 0.1, be: 0.6, sh: -10, head: 0.3 }, 'out'],
            [0.92, { dy: 48, lean: 0.56, fs: 0.15, fe: 0.55, bs: 0.05, be: 0.55, sh: -12, head: 0.32 }, 'io'],
            [1.0, { air: 1, dy: -36, lean: 0.4, fs: 1.6, fe: 0.3, bs: 1.5, be: 0.35, fh: 1.2, fk: -1.6, bh: 0.35, bk: -1.4, sh: 30, head: 0.1 }, 'out'],
            [1.7, { air: 1, dy: -12, lean: 0.32, fs: 1.5, fe: 0.4, bs: 1.4, be: 0.45, fh: 0.95, fk: -1.3, bh: 0.2, bk: -1.0, sh: 40, head: 0.12 }, 'in'],
            [2.05, { air: 0, dy: 34, lean: 0.48, sh: 32, fs: 0.8, fe: 0.6, bs: 0.6, be: 0.6 }, 'in'],
            [2.6, { dy: 30, lean: 0.4, sh: 14 }, 'io']
        ]
    };

    // ───────────────────────── TRÄFFREAKTIONER ─────────────────────────
    // Tid i sekunder. snap = hur fort första nyckeln nås (i verklig tid, så den syns även när bilden fryser vid träffen).
    const REACT = {
        head: { snap: 0.05, dur: 0.42, keys: [
            [0.05, { head: -0.62, lean: -0.33, sh: -14, dy: 12, fs: 0.1, fe: 1.1, bs: 0.25, be: 1.25, tw: -0.25, hy: 0.22 }, 'out'],
            [0.17, { head: -0.46, lean: -0.26, sh: -17, dy: 14, fs: 0.2, fe: 1.4, bs: 0.35, be: 1.5, tw: -0.15, hy: 0.15 }, 'io']
        ] },
        spin: { snap: 0.06, dur: 0.62, keys: [
            [0.06, { yaw: 0.9, hy: 0.6, head: -0.35, lean: -0.24, tw: 0.62, sh: -16, dy: 14, fs: -0.45, fe: 0.6, bs: 0.95, be: 0.5, cb: 0.9, ca: -0.5, fhy: 0.7, bhy: 0.7 }, 'out'],
            [0.24, { yaw: 1.28, hy: 0.5, head: -0.2, lean: -0.14, tw: 0.72, sh: -21, dy: 16, fs: -0.3, fe: 0.8, bs: 0.8, be: 0.7, cb: 0.7, ca: -0.3, fhy: 1.0, bhy: 1.0 }, 'io']
        ] },
        body: { snap: 0.06, dur: 0.56, keys: [
            [0.06, { lean: 0.62, head: 0.45, dy: 28, sh: -14, fs: -0.6, fe: 2.1, bs: -0.5, be: 2.0, tw: 0.1, ca: 0.5, cb: 0.4 }, 'out'],
            [0.26, { lean: 0.56, head: 0.42, dy: 27, sh: -19, fs: -0.55, fe: 2.05, bs: -0.45, be: 1.95, tw: 0.08, ca: 0.45, cb: 0.35 }, 'io']
        ] },
        up: { snap: 0.07, dur: 0.78, keys: [
            [0.07, { air: 1, dy: -30, lean: -0.5, head: -0.75, sh: -16, fs: -0.6, fe: 0.4, bs: 0.5, be: 0.3, fh: 0.25, fk: -0.5, bh: -0.15, bk: -0.6, ca: -0.6, cb: 1.2 }, 'out'],
            [0.22, { air: 1, dy: -36, lean: -0.56, head: -0.6, sh: -24, fs: -0.8, fe: 0.6, bs: 0.95, be: 0.5, fh: 0.35, fk: -0.7, bh: -0.05, bk: -0.85, ca: -0.7, cb: 1.4 }, 'io'],
            [0.38, { air: 0, dy: 18, lean: -0.22, head: -0.22, sh: -28 }, 'in']
        ] },
        // knä i skrevet: ett litet hopp av chocken, sedan ihopsjunken med knäna ihop och händerna där det gör ont
        groin: { snap: 0.05, dur: 1.35, keys: [
            [0.05, { air: 1, dy: -12, head: -0.25, lean: 0.08, fh: 0.25, fk: -0.55, bh: 0.2, bk: -0.55, fs: 0.1, fe: 0.6, bs: 0.05, be: 0.6, sh: -10 }, 'out'],
            [0.2, { air: 0, dy: 30, lean: 0.52, head: 0.42, fh: 0.56, fk: -1.12, bh: 0.46, bk: -1.02, fs: -0.25, fe: 0.95, bs: -0.2, be: 0.9, sh: -20 }, 'in'],
            [1.05, { air: 0, dy: 34, lean: 0.58, head: 0.48, fh: 0.6, fk: -1.2, bh: 0.5, bk: -1.1, fs: -0.25, fe: 0.95, bs: -0.2, be: 0.9, sh: -22 }, 'lin']
        ] },
        // conquistadoren efter knät: rör inte en min ... tittar ner ... lägger huvudet på sned ... rycker på axlarna
        nothing: { snap: 0.0, dur: 1.7, keys: [
            [0.1, { head: 0.16 }, 'out'],
            [0.5, { head: 0.7, lean: 0.18, hy: 0.0 }, 'io'],
            [0.95, { head: 0.66, lean: 0.17, hy: 0.32 }, 'io'],
            [1.3, { head: 0.05, lean: 0.12, hy: 0.1, ca: 0.25, cb: 0.45 }, 'io']
        ] },
        // hjältinnan efter knät mot bäckenbenet: hoppar på ett ben och håller om knät
        kneeOuch: { snap: 0.06, dur: 0.95, hop: 1, keys: [
            [0.06, { air: 1, dy: -6, fh: 1.0, fk: -1.55, lean: 0.36, head: 0.32, fs: 0.5, fe: 0.3, bs: 0.45, be: 0.35, sh: -8 }, 'out'],
            [0.8, { air: 1, dy: -4, fh: 0.95, fk: -1.5, lean: 0.34, head: 0.3, fs: 0.5, fe: 0.32, bs: 0.45, be: 0.37, sh: -10 }, 'lin']
        ] },
        blocked: { snap: 0.04, dur: 0.26, keys: [
            [0.04, { sh: -11, lean: -0.1, head: 0.3, dy: 16 }, 'out']
        ] },
        shove: { snap: 0.05, dur: 0.4, keys: [
            [0.05, { sh: -18, lean: -0.22, head: -0.2, dy: 14, fs: 0.2, fe: 1.3, bs: 0.3, be: 1.4 }, 'out'],
            [0.18, { sh: -20, lean: -0.15, head: -0.1, dy: 14 }, 'io']
        ] }
    };

    // ───────────────────────── NYCKELBILDER → POSE ─────────────────────────
    const EASE = {
        lin: s => s,
        in: s => s * s,
        out: s => 1 - (1 - s) * (1 - s),
        io: s => s * s * (3 - 2 * s)
    };
    const FROM = { __from: true }, EMPTY = {};

    function evalKeys(keys, t, endT, from, fromIk, base, out, outIk) {
        let ta = 0, pa = FROM, tb = endT, pb = EMPTY, ez = 'io', found = false;
        for (let i = 0; i < keys.length; i++) {
            const k = keys[i];
            if (t < k[0]) { tb = k[0]; pb = k[1]; ez = k[2] || 'io'; found = true; break; }
            ta = k[0]; pa = k[1];
        }
        if (!found) { tb = endT; pb = EMPTY; ez = 'io'; }
        let s = tb > ta ? clamp((t - ta) / (tb - ta), 0, 1) : 1;
        s = (EASE[ez] || EASE.io)(s);
        for (let i = 0; i < BODY.length; i++) {
            const ch = BODY[i];
            const va = pa === FROM ? from[ch] : (pa[ch] !== undefined ? pa[ch] : base[ch]);
            const vb = pb === FROM ? from[ch] : (pb[ch] !== undefined ? pb[ch] : base[ch]);
            out[ch] = va + (vb - va) * s;
        }
        // Ben: antingen en vinkel ur filmen eller IK (vikt 1). Mellan de två glider vikten.
        for (let i = 0; i < LEGS.length; i++) {
            const ch = LEGS[i];
            let va, ia, vb, ib;
            if (pa === FROM) { va = from[ch]; ia = fromIk[ch]; } else if (pa[ch] !== undefined) { va = pa[ch]; ia = 0; } else { va = 0; ia = 1; }
            if (pb === FROM) { vb = from[ch]; ib = fromIk[ch]; } else if (pb[ch] !== undefined) { vb = pb[ch]; ib = 0; } else { vb = 0; ib = 1; }
            const wa = (1 - ia) * (1 - s), wb = (1 - ib) * s;
            out[ch] = (wa + wb) > 1e-6 ? (va * wa + vb * wb) / (wa + wb) : 0;
            outIk[ch] = ia + (ib - ia) * s;
        }
    }

    // ───────────────────────── BEN: IK OCH STEG ─────────────────────────
    // Lår + underben mot en fotled (kroppskoordinater: +x framåt, +y nedåt). Knät pekar alltid framåt.
    function ik2(hx, hy, ax, ay) {
        let dx = ax - hx, dy = ay - hy;
        let L = Math.sqrt(dx * dx + dy * dy);
        if (L > MAXL) { const s = MAXL / L; dx *= s; dy *= s; L = MAXL; }
        if (L < 30) L = 30;
        const phi = Math.atan2(dx, dy);
        const al = Math.acos(clamp((TH * TH + L * L - SH * SH) / (2 * TH * L), -1, 1));
        const be = Math.acos(clamp((SH * SH + L * L - TH * TH) / (2 * SH * L), -1, 1));
        return [phi + al, -(al + be)];
    }

    // Fötterna står på riktiga platser i världen och tar steg när kroppen kommit för långt ifrån dem
    function updateFeet(a, st, dir, dtS, inAction, Pik, air) {
        const stance = STANCE[st.type];
        const des = [a.bx + dir * stance[0], a.bx + dir * stance[1]];
        // i luften följer fötterna med kroppen – de landar under den i stället för att kliva ikapp efteråt
        if (air) { for (let i = 0; i < 2; i++) { a.feet[i].x = des[i]; a.feet[i].step = null; a.feet[i].lift = 0; } a.stepBob = 0; return; }
        let stepping = -1;
        for (let i = 0; i < 2; i++) {
            const ft = a.feet[i];
            if (!ft.step) continue;
            const sp = ft.step;
            sp.u += dtS / sp.dur;
            const u = Math.min(1, sp.u), e = u * u * (3 - 2 * u);
            ft.x = sp.x0 + (sp.x1 - sp.x0) * e;
            ft.lift = Math.sin(Math.PI * u) * sp.h;
            if (sp.u >= 1) { ft.step = null; ft.lift = 0; } else stepping = i;
        }
        const live = a.feet[0].step || a.feet[1].step;
        a.stepBob = live ? Math.sin(Math.PI * Math.min(1, live.u)) * 2.5 : 0;

        const trig = inAction ? 30 : 14;
        const err = [(a.feet[0].x - des[0]) * dir, (a.feet[1].x - des[1]) * dir];
        const vBody = a.vx * dir;
        const tryStep = (i) => {
            const ft = a.feet[i];
            if (ft.step) return;
            if (Pik && Pik[i === 0 ? 'bh' : 'fh'] < 0.5) return; // benet sparkar/knär – det tar inget steg
            const dur = clamp(0.19 - Math.abs(a.vx) / 2600, 0.12, 0.19);
            const lead = clamp(a.vx * dur * 0.65, -32, 32);
            const x1 = des[i] + lead;
            ft.step = { x0: ft.x, x1, u: 0, dur, h: clamp(5 + Math.abs(x1 - ft.x) * 0.16, 5, 15) };
        };
        if (stepping < 0) {
            const big0 = Math.abs(err[0]) > trig, big1 = Math.abs(err[1]) > trig;
            if (big0 || big1) {
                // framåt: främre foten först, bakåt: bakre foten först
                let i = (big0 && big1) ? (vBody >= 0 ? 1 : 0) : (big1 ? 1 : 0);
                if (Math.abs(err[i]) < Math.abs(err[1 - i]) * 0.5) i = 1 - i;
                tryStep(i);
            }
        } else if (Math.abs(err[1 - stepping]) > trig * 3) tryStep(1 - stepping); // stor knuff: båda fötterna
    }

    function solveLegs(a, P, Pik, dir, k, hxF, hxB) {
        const air = P.air > 0.5;
        const hx = [hxB, hxF], th = ['bh', 'fh'], kn = ['bk', 'fk'];
        const fx = [0, 0], lift = [0, 0];
        for (let i = 0; i < 2; i++) {
            fx[i] = (a.feet[i].x - a.bx) * dir * k - P.sh;
            lift[i] = a.feet[i].lift || 0;
        }
        // höften sänks om en stående fot annars inte når marken (breda kliv, utfall)
        if (!air) {
            let need = P.dy;
            for (let i = 0; i < 2; i++) {
                if (Pik[th[i]] < 0.5) continue;
                const ddx = fx[i] - hx[i];
                const vmax = Math.sqrt(Math.max(0, MAXL * MAXL - ddx * ddx));
                need = Math.max(need, SPAN - lift[i] - vmax);
            }
            P.dy = need;
        }
        for (let i = 0; i < 2; i++) {
            const w = Pik[th[i]];
            if (w <= 0.001) continue;
            const r = ik2(hx[i], HIP_Y, fx[i], -P.dy - GA - lift[i]);
            P[th[i]] = P[th[i]] * (1 - w) + r[0] * w;
            P[kn[i]] = P[kn[i]] * (1 - w) + r[1] * w;
        }
        const ext = i => TH * Math.cos(P[th[i]]) + SH * Math.cos(P[th[i]] + P[kn[i]]);
        const em = Math.max(ext(0), ext(1));
        // båda benen styrs av filmen (t.ex. knäskålen i skrevet): ställ kroppen på den lägsta foten
        if (!air && Pik.fh < 0.5 && Pik.bh < 0.5) P.dy = SPAN - em;
        P._lift = Math.max(0, (SPAN - em) - P.dy);
    }

    // ───────────────────────── GRUNDLAGRET ─────────────────────────
    function basePose(a, st, dtS) {
        const P = Object.assign({}, GUARD[st.type]);
        a.bph += dtS * TAU * st.hz;
        const ph = a.bph;
        const bob = 0.5 - 0.5 * Math.cos(ph);
        P.dy += bob * st.amp * (1 - 0.7 * a.walkAmt);
        P.lean += Math.sin(ph + 0.6) * 0.02 * st.sway;
        P.head += -Math.sin(ph + 1.0) * 0.025;
        if (st.type === 'capoeira') {                  // GINGA: tungan förs från fot till fot i takt med berimbaun
            const g = Math.sin(ph * 0.5), g2 = Math.cos(ph * 0.5);
            P.sh += g * 15; P.tw += g * 0.34; P.yaw += g2 * 0.16; P.dy += 8 * Math.abs(g2);
            P.fs += g2 * 0.55; P.fe -= g2 * 0.3; P.bs -= g2 * 0.55; P.be += g2 * 0.3;
            P.head += g * 0.1; P.lean += Math.abs(g) * 0.1;
        } else if (st.type === 'human' || st.type === 'soldier') {
            P.fs += Math.sin(ph + 0.4) * 0.05; P.fe -= Math.sin(ph + 0.4) * 0.06;
            P.bs += Math.sin(ph + 1.1) * 0.05; P.be -= Math.sin(ph + 1.1) * 0.07;
            P.tw += Math.sin(ph * 0.5) * 0.05;
        } else if (st.type === 'beast') {
            P.head += Math.sin(ph * 0.7) * 0.08;
            P.fs += Math.sin(ph + 0.3) * 0.12; P.bs += Math.sin(ph + 1.3) * 0.1;
            P.hy += Math.sin(ph * 0.5) * 0.25;               // spanar åt sidorna
        } else if (st.type === 'conq') {
            P.cb += Math.sin(ph) * 0.06; P.ca += Math.sin(ph + 1.7) * 0.05;
            if (Math.random() < dtS * 0.5) a.twitch = 1;      // odött ryck i nacken då och då
            a.twitch = Math.max(0, (a.twitch || 0) - dtS * 3);
            P.head += Math.sin(a.clock * 40) * 0.06 * a.twitch;
            P.hy += Math.sin(ph * 0.6) * 0.12;
        }
        P.lean += a.walkLean;
        P.dy -= a.stepBob || 0;
        if (a.blockAmt > 0.001) {
            const B = BLOCK[st.type];
            for (const ch in B) P[ch] = lerp(P[ch], B[ch], a.blockAmt);
        }
        P.fh = 0; P.fk = 0; P.bh = 0; P.bk = 0;
        return P;
    }

    function reactExtras(a, R, P) {
        const el = R.el, d = R.def;
        if (R.kind === 'groin' && el > 0.18 && el < 1.15) {   // darrar av smärta
            const c = a.clock;
            P.head += Math.sin(c * 55) * 0.03; P.dy += Math.sin(c * 41) * 1.2;
            P.fs += Math.sin(c * 37) * 0.03; P.bs += Math.sin(c * 33) * 0.03;
        }
        if (d.hop) P.dy -= Math.abs(Math.sin(el * 12.5)) * 11 * (1 - el / d.dur);
    }

    function currentAction(f, isHero, st) {
        if (isHero) {
            const atk = f.atk;
            if (!atk || !atk.move) return null;
            const m = atk.move;
            let T;
            if (atk.phase === 'startup') T = clamp(1 - atk.t / Math.max(0.001, m.startup), 0, 1);
            else if (atk.phase === 'active') T = 1 + clamp(1 - atk.t / Math.max(0.001, m.active), 0, 1);
            else T = 2 + clamp(1 - atk.t / Math.max(0.001, m.recovery), 0, 1);
            let key = atk.variant;
            if (!ATK[key]) key = atk.type === 'furia' ? 'furia' : (atk.type === 'grapple' ? 'grapple' : (atk.type === 'kick' ? 'frontkick' : 'jab'));
            return { ref: atk, key, T };
        }
        const ai = f.ai;
        if (!ai || (ai.state !== 'windup' && ai.state !== 'active')) { if (ai) ai._tok = null; return null; }
        if (!ai._tok) ai._tok = {};
        const dur = ai.dur || 0.4;
        let T;
        if (ai.state === 'windup') T = clamp(1 - ai.t / dur, 0, 1);
        else {
            const act = ai.act || 0.08, el = dur - ai.t;
            T = el < act ? 1 + el / act : 2 + clamp((el - act) / Math.max(0.05, dur - act), 0, 1);
        }
        let key;
        if (st.type === 'conq') key = ai.variant === 'overhead' ? 'overhead' : (ai.moveKey === 'kick' ? 'frontkick' : 'rapier');
        else if (st.type === 'beast') key = ai.moveKey === 'kick' ? 'pounce' : 'claw';
        else key = ATK[ai.variant] ? ai.variant : (ai.moveKey === 'kick' ? 'frontkick' : 'thrust');
        return { ref: ai._tok, key, T };
    }

    function snapshot(a) { return Object.assign({}, a.disp); }
    function snapshotIk(a) { return Object.assign({}, a.dispIk); }

    function newState(f, isHero, st, now) {
        const dir = isHero ? 1 : -1, s = STANCE[st.type];
        const a = {
            st, t: now, clock: 0, bx: f.x, lastBx: f.x, vx: 0, walkAmt: 0, walkLean: 0, blockAmt: 0, stepBob: 0,
            bph: Math.random() * TAU, twitch: 0, flinch: 0, spring: 0, springV: 0, lastFlash: f.hitFlash || 0,
            feet: [{ x: f.x + dir * s[0], lift: 0, step: null }, { x: f.x + dir * s[1], lift: 0, step: null }],
            disp: null, dispIk: { fh: 1, fk: 1, bh: 1, bk: 1 }, act: null, actRef: null, lastT: 3,
            react: null, reactRef: f._react || null, stunSeen: false, blend: null, legacy: false
        };
        // fortsätt från den gamla animatorns pose om det finns en (t.ex. direkt efter en mellansekvens)
        if (f._anim && f._anim.cur) startBlendFrom(a, f._anim.cur, 0.3);
        return a;
    }

    function startBlendFrom(a, src, dur) {
        const from = Object.assign({}, GUARD[a.st.type], { fh: 0, fk: 0, bh: 0, bk: 0 });
        for (const ch in src) if (typeof src[ch] === 'number') from[ch] = src[ch];
        EXTRA_CH.forEach(ch => { if (typeof src[ch] !== 'number') from[ch] = 0; });
        a.blend = { from, fromIk: { fh: 0, fk: 0, bh: 0, bk: 0 }, t: 0, dur };
    }

    // ───────────────────────── HUVUDFUNKTIONEN ─────────────────────────
    function motionPose(EMs, f, isHero, now) {
        const st = styleFor(f, isHero);
        const dir = isHero ? 1 : -1;
        let a = f._mot;
        if (!a || a.st.type !== st.type) a = f._mot = newState(f, isHero, st, now);
        a.st = st;
        if (a.legacy) {
            // tillbaka från en mellansekvens: glid in från där den gamla animatorn lämnade kroppen
            a.legacy = false;
            a.bx = f.x; a.lastBx = f.x; a.vx = 0; a.act = null; a.actRef = null; a.react = null; a.reactRef = f._react || null;
            const s = STANCE[st.type];
            a.feet[0] = { x: f.x + dir * s[0], lift: 0, step: null }; a.feet[1] = { x: f.x + dir * s[1], lift: 0, step: null };
            if (a.lastLegacy) startBlendFrom(a, a.lastLegacy, 0.3);
        }

        let dtR = (now - a.t) / 1000; a.t = now;
        if (!(dtR > 0)) dtR = 0;
        dtR = Math.min(dtR, 0.05);
        if (EMs.academicFreezeActive) dtR = 0;
        let dtS = dtR;
        if (EMs.hitStop > 0) dtS *= 0.04;
        else if (EMs.slowMoTimer > 0) dtS *= (EMs.slowMoFactor || 0.2);
        a.clock += dtS;

        // kroppens x följer stridens x mjukt – en knuff glider i stället för att teleportera
        a.lastBx = a.bx;
        if (Math.abs(f.x - a.bx) > 240) { a.bx = f.x; a.lastBx = f.x; a.feet.forEach((ft, i) => { ft.x = f.x + dir * STANCE[st.type][i]; ft.step = null; ft.lift = 0; }); }
        else a.bx += (f.x - a.bx) * (1 - Math.exp(-26 * dtS));
        const vxW = dtS > 0 ? (a.bx - a.lastBx) / dtS : 0;
        a.vx += (vxW - a.vx) * (1 - Math.exp(-14 * dtS));
        const moving = Math.abs(a.vx) > 28;
        a.walkAmt += ((moving ? 1 : 0) - a.walkAmt) * (1 - Math.exp(-9 * dtS));
        a.walkLean += (clamp(a.vx * dir / 1500, -0.07, 0.09) - a.walkLean) * (1 - Math.exp(-8 * dtS));
        const blocking = isHero ? !!f.blocking : !!(f.ai && f.ai.state === 'block');
        a.blockAmt += ((blocking ? 1 : 0) - a.blockAmt) * (1 - Math.exp(-24 * dtS));

        if (!a.disp) {
            a.disp = Object.assign({}, GUARD[st.type], { fh: 0.3, fk: -0.4, bh: -0.25, bk: -0.2 });
            a.dispIk = { fh: 1, fk: 1, bh: 1, bk: 1 };
        }

        // ── anfall ──
        const act = currentAction(f, isHero, st);
        if (act) {
            if (a.actRef !== act.ref) {
                a.actRef = act.ref;
                a.act = { key: act.key, keys: ATK[act.key], from: snapshot(a), fromIk: snapshotIk(a) };
                a.react = null; a.blend = null;
            }
        } else if (a.act) {
            if (a.lastT < 2.9) startBlendFrom(a, a.disp, 0.14); // avbrutet utan reaktion: glid hem
            a.act = null; a.actRef = null;
        }

        // ── träffreaktioner ──
        const r = f._react;
        if (r && r !== a.reactRef) {
            a.reactRef = r;
            const def = REACT[r.kind] || REACT.head;
            if (a.act) a.flinch = 1;   // mitt i ett eget anfall (rustning): bara en ryckning
            else { a.react = { kind: r.kind, def, el: 0, from: snapshot(a), fromIk: snapshotIk(a) }; a.blend = null; }
        }
        const stunned = isHero ? (f.stun || 0) > 0 : !!(f.ai && f.ai.state === 'stun');
        if (stunned && !a.stunSeen && !a.react && !a.act) a.react = { kind: 'head', def: REACT.head, el: 0, from: snapshot(a), fromIk: snapshotIk(a) };
        a.stunSeen = stunned;
        if (a.react) {
            const d = a.react.def;
            a.react.el += (a.react.el < d.snap ? dtR : dtS);
            if (a.react.el >= d.dur) a.react = null;
        }

        // ── sätt ihop posen ──
        const base = basePose(a, st, dtS);
        const P = {}, Pik = { fh: 1, fk: 1, bh: 1, bk: 1 };
        let key = 'idle';
        if (a.act) {
            a.lastT = act.T;
            evalKeys(a.act.keys, act.T, 3, a.act.from, a.act.fromIk, base, P, Pik);
            key = act.T < 1 ? 'windup' : 'punch';
        } else if (a.react) {
            evalKeys(a.react.def.keys, a.react.el, a.react.def.dur, a.react.from, a.react.fromIk, base, P, Pik);
            reactExtras(a, a.react, P);
            key = 'hurt';
        } else {
            Object.assign(P, base);
            if (blocking) key = 'block';
        }

        // ryckning (rustade träffar) och fjädring vid varje träff
        a.flinch = Math.max(0, a.flinch - dtS * 7);
        if (a.flinch > 0) { P.head -= 0.25 * a.flinch; P.lean -= 0.12 * a.flinch; P.sh -= 7 * a.flinch; }
        if ((f.hitFlash || 0) > a.lastFlash + 0.05) a.springV -= 7;
        a.lastFlash = f.hitFlash || 0;
        a.springV += (-a.spring * 170 - a.springV * 13) * dtS;
        a.spring += a.springV * dtS;
        P.lean += a.spring * 0.04; P.head += a.spring * 0.05;

        // övergång in från något som inte hade en egen startpose
        if (a.blend) {
            const B = a.blend;
            B.t += dtS;
            const s = EASE.io(clamp(B.t / B.dur, 0, 1));
            for (let i = 0; i < BODY.length; i++) { const ch = BODY[i]; P[ch] = B.from[ch] + (P[ch] - B.from[ch]) * s; }
            for (let i = 0; i < LEGS.length; i++) {
                const ch = LEGS[i];
                const wa = (1 - B.fromIk[ch]) * (1 - s), wb = (1 - Pik[ch]) * s;
                P[ch] = (wa + wb) > 1e-6 ? (B.from[ch] * wa + P[ch] * wb) / (wa + wb) : 0;
                Pik[ch] = B.fromIk[ch] + (Pik[ch] - B.fromIk[ch]) * s;
            }
            if (s >= 1) a.blend = null;
        }

        // ── fötter och ben ──
        updateFeet(a, st, dir, dtS, !!a.act, Pik, P.air > 0.5);
        const space3d = EMs._poseSpace === '3d';
        solveLegs(a, P, Pik, dir, EMs._poseK || 1, space3d ? 0 : 12, space3d ? 0 : -10);

        a.disp = Object.assign({}, P);
        a.dispIk = { fh: Pik.fh, fk: Pik.fk, bh: Pik.bh, bk: Pik.bk };

        // conquistadoren i 2D: värjarmen ritas som "främre" arm
        if (st.type === 'conq') { P.fs = 0.62 + P.cb; P.fe = 0.6; P.bs = 0.62 + P.ca; P.be = 0.6; P.wpn = P.cw; }
        P._key = key; P._bx = a.bx; P._mot = true;
        return P;
    }

    // De gamla poserna sköter mellansekvenserna; vi lämnar över mjukt åt båda hållen
    function legacyWrap(EMs, f, isHero, now) {
        const a = f._mot;
        if (a && !a.legacy) {
            a.legacy = true;
            a.legacyExtra = {};
            if (a.disp) {
                const cur = {};
                LEGACY_CH.forEach(ch => { cur[ch] = typeof a.disp[ch] === 'number' ? a.disp[ch] : 0; });
                if (a.st.type === 'conq') { cur.fs = 0.55; cur.fe = 1.45; cur.bs = 0.25; cur.be = 1.25; }
                if (!f._anim) f._anim = { cur, t: now, lastX: f.x, walkPh: 0, walkAmt: 0, spring: 0, springV: 0, lastFlash: f.hitFlash || 0, lastKey: 'idle' };
                else { f._anim.cur = cur; f._anim.t = now; f._anim.lastX = f.x; }
                EXTRA_CH.forEach(ch => { a.legacyExtra[ch] = a.disp[ch] || 0; });
                a.legacyFadeT = now;
            }
        }
        const P = legacyPose.call(EMs, f, isHero, now);
        if (a) {
            a.lastLegacy = Object.assign({}, P);
            a.t = now;
            // vridning/förskjutning från striden tonas bort i stället för att hoppa
            const k = Math.max(0, 1 - (now - (a.legacyFadeT || 0)) / 250);
            if (k > 0 && a.legacyExtra) EXTRA_CH.forEach(ch => { P[ch] = (a.legacyExtra[ch] || 0) * k; });
        }
        return P;
    }

    EM.animatePose = function (f, isHero, now) {
        if (!f) return legacyPose.call(this, f, isHero, now);
        const ours = (this.phase === 'fighting' && (f === this.hero || f === this.enemy)) || (this.phase === 'dizzy' && f === this.hero);
        return ours ? motionPose(this, f, isHero, now) : legacyWrap(this, f, isHero, now);
    };

    // ───────────────────────── 3D ─────────────────────────
    function legDrop3(P, thighL, shinL) {
        const e3 = Math.max(thighL * Math.cos(P.fh) + shinL * Math.cos(P.fh + P.fk), thighL * Math.cos(P.bh) + shinL * Math.cos(P.bh + P.bk));
        return thighL + shinL - e3;
    }

    function applyHuman3D(ud, P, fd) {
        const sp = ud.spineGroup;
        if (sp) {
            if (sp.rotation.order !== 'ZYX') sp.rotation.order = 'ZYX';   // vrid kring ryggraden först, luta sedan
            sp.rotation.set(0, -fd * (P.tw || 0), -fd * P.lean);
        }
        if (ud.torsoGroup && ud.torsoGroup !== sp) ud.torsoGroup.rotation.z = 0;
        if (ud.headGroup) { ud.headGroup.rotation.z = -fd * P.head * 0.8; ud.headGroup.rotation.y = -fd * (P.hy || 0); }
        if (ud.frontArmGroup) ud.frontArmGroup.rotation.z = fd * P.fs;
        if (ud.frontElbow) ud.frontElbow.rotation.z = fd * P.fe;
        if (ud.backArmGroup) ud.backArmGroup.rotation.z = fd * P.bs;
        if (ud.backElbow) ud.backElbow.rotation.z = fd * P.be;
        if (ud.legs && ud.legs[1]) { ud.legs[1].rotation.z = fd * P.fh; ud.legs[1].rotation.y = fd * (P.fhy || 0); }
        if (ud.legs && ud.legs[0]) { ud.legs[0].rotation.z = fd * P.bh; ud.legs[0].rotation.y = fd * (P.bhy || 0); }
        if (ud.knees && ud.knees[1]) ud.knees[1].rotation.z = fd * P.fk;
        if (ud.knees && ud.knees[0]) ud.knees[0].rotation.z = fd * P.bk;
    }

    EM.animateHumanoidRig = function (rig, f, isHero, now) {
        if (!rig || !rig.userData || !f) return;
        const ud = rig.userData;
        if (!ud.jointed || !ud.spineGroup) return legacyHumanoidRig && legacyHumanoidRig.call(this, rig, f, isHero, now);
        this.applyHumanoid3DGore(rig, f, now);
        const fd = isHero ? 1 : -1;
        if (!ud._thighL) ud._thighL = (ud.knees && ud.knees[1]) ? Math.abs(ud.knees[1].position.y) || 0.74 : 0.74;
        const thighL = ud._thighL, shinL = thighL * (0.69 / 0.74);
        const c = (thighL / TH) * YAW_COS;                 // kroppens px → 3D (i riggens vridna plan)
        this._poseSpace = '3d'; this._poseK = PX3 / c;
        let P;
        try { P = this.animatePose(f, isHero, now); } finally { this._poseSpace = '2d'; this._poseK = 1; }
        if (P._mot) {
            rig.position.x = ((P._bx - 440) / 440) * 3.8 + fd * (P.sh || 0) * c;
            rig.position.y = -0.35 - legDrop3(P, thighL, shinL) + (P._lift || 0) * 0.0105;
        } else {
            const wx = ((f.x - 440) / 440) * 3.8 + fd * (P.sh || 0) * c;
            rig.position.x += (wx - rig.position.x) * 0.35;
            rig.position.y = -0.35 - P.dy * 0.0105;
        }
        rig.position.z = isHero ? 0.25 : 0.20;
        rig.rotation.set(0, -fd * (0.42 + (P.yaw || 0)), 0);
        applyHuman3D(ud, P, fd);
    };

    EM.animateConquistadorRig = function (rig, f, now) {
        const ud = rig && rig.userData; if (!ud) return;
        const fd = -1, thighL = 0.74, shinL = 0.7;
        const c = (thighL / TH) * YAW_COS;
        this._poseSpace = '3d'; this._poseK = PX3 / c;
        let P;
        try { P = this.animatePose(f, false, now); } finally { this._poseSpace = '2d'; this._poseK = 1; }
        const tor = ud.torsoGroup, head = ud.headGroup;
        if (!P._mot) {
            // mellansekvens/knäfall: den gamla animatorn, men nollställ våra extra leder först
            if (tor) tor.rotation.y = 0;
            if (head) head.rotation.y = 0;
            if (ud.pelvisGroup) ud.pelvisGroup.rotation.y = 0;
            if (ud.swordGroup) ud.swordGroup.rotation.z = fd * 0.3;
            if (ud.cLegs) ud.cLegs.forEach(l => { l.rotation.y = 0; });
            return legacyConqRig && legacyConqRig.call(this, rig, f, now);
        }
        ud._motTouched = true;
        rig.position.x = ((P._bx - 440) / 440) * 3.8 + fd * (P.sh || 0) * c;
        rig.position.y = -0.28 - legDrop3(P, thighL, shinL) + (P._lift || 0) * 0.0105;
        rig.position.z = 0.25;
        rig.rotation.set(0, -fd * (0.42 + (P.yaw || 0)), 0);
        if (tor) {
            if (tor.rotation.order !== 'ZYX') tor.rotation.order = 'ZYX';
            tor.rotation.set(0, -fd * (P.tw || 0), -fd * P.lean);
        }
        if (head) { head.rotation.z = -fd * P.head * 0.75; head.rotation.y = -fd * (P.hy || 0); }
        if (ud.rightArmGroup) ud.rightArmGroup.rotation.z = fd * (P.ca || 0);
        if (ud.leftArmGroup) ud.leftArmGroup.rotation.z = fd * (P.cb || 0);
        if (ud.swordGroup) ud.swordGroup.rotation.z = fd * (0.3 + (P.cw || 0));
        if (ud.pelvisGroup) ud.pelvisGroup.rotation.y = -fd * (P.tw || 0) * 0.35;
        if (ud.cLegs && ud.cLegs.length === 2) {
            ud.cLegs[1].rotation.z = fd * P.fh; ud.cLegs[0].rotation.z = fd * P.bh;
            ud.cLegs[1].rotation.y = fd * (P.fhy || 0); ud.cLegs[0].rotation.y = fd * (P.bhy || 0);
            ud.cKnees[1].rotation.z = fd * P.fk; ud.cKnees[0].rotation.z = fd * P.bk;
        }
    };

    // Mellansekvenserna ställer själva in conquistadorens leder men rör aldrig vridningarna kring
    // höjdaxeln. Lämnar vi striden mitt i en vridning nollställs de här, en gång, före renderingen.
    const origBefore = EM.beforeWebGLRender;
    EM.beforeWebGLRender = function (dt, now, cam) {
        const rig = this.webglConqRig, ud = rig && rig.userData;
        if (ud && ud._motTouched && !(this.phase === 'fighting' && this.enemy && this.enemy.type === 'skeleton')) {
            ud._motTouched = false;
            if (ud.torsoGroup) ud.torsoGroup.rotation.y = 0;
            if (ud.headGroup) ud.headGroup.rotation.y = 0;
            if (ud.pelvisGroup) ud.pelvisGroup.rotation.y = 0;
            if (ud.cLegs) ud.cLegs.forEach(l => { l.rotation.y = 0; });
        }
        return origBefore ? origBefore.apply(this, arguments) : undefined;
    };

    EM._MOTION = { ATK, REACT, GUARD, STANCE };
})();
