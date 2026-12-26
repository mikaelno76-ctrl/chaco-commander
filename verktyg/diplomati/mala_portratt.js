/* Målar porträtten till diplomatin med samma pensel som audiensrummet.
   Kör skulptera.js först. Kräver Playwright: node verktyg/diplomati/mala_portratt.js */
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright'), fs = require('fs'), path = require('path');
const rot = path.join(__dirname, '../..'), ut = path.join(rot, 'portraits/diplomati');
const MIN = {
  pacheco: [{ oppet: .55, rynk: .1, sur: .05, upp: .08, blickX: -.12, hy: -.12, hx: .02 }, ['#4a3a22', '#0f0a06'], .12],
  evaristo: [{ oppet: .58, le: .85, kis: .5, upp: .25, ena: .7, blickX: -.1, hy: -.2, hz: -.06, hx: -.04 }, ['#5a3a1c', '#140a06'], .22],
  benigno: [{ oppet: .52, rynk: .3, sur: .35, blickX: -.05, hy: -.05, hx: .05 }, ['#3b3a30', '#0c0b08'], .05],
  mercedes: [{ oppet: .5, le: .32, kis: .25, ena: .55, upp: .05, blickX: .12, hy: -.3, hz: .03, hx: .0 }, ['#3a2a30', '#0d080a'], .3]
};
(async () => {
  fs.mkdirSync(ut, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const n of Object.keys(MIN)) {
    const p = await b.newPage({ viewport: { width: 420, height: 560 }, deviceScaleFactor: 2 }); p.on('pageerror', e => console.log(n, e.message)); await p.setContent('<body style="margin:0"><canvas id=d style="width:420px;height:560px;display:block"></canvas>'); await p.evaluate(() => { window.DP_TEST = 1; });
    const F = ['js/lib/three.min.js', 'js/diplomati/figur_pacheco.js']; if (n !== 'pacheco') F.push('verktyg/diplomati/bygge/figur_' + n + '.js'); F.push('js/diplomati/dp_figur.js', 'js/diplomati/dp_rum.js'); for (const f of F) await p.addScriptTag({ path: path.join(rot, f) });
    const d = await p.evaluate(([n, m]) => { DP.Rum.start(document.getElementById('d')); DP.Rum.portratt(n, m[0], m[1], m[2]); return document.getElementById('d').toDataURL('image/jpeg', .86); }, [n, MIN[n]]); fs.writeFileSync(path.join(ut, n + '.jpg'), Buffer.from(d.split(',')[1], 'base64')); console.log(n, (fs.statSync(path.join(ut, n + '.jpg')).size / 1024 | 0) + ' kB'); await p.close();
  } await b.close();
})();
