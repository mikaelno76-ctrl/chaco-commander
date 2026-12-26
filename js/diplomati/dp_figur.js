/* Diplomati – laddar en skulpterad figur och ger den minspel.
   Minerna räknas i hörnskuggaren: samma böjning gäller hud, ögonbryn, mustasch och skägg. */
(function () {
'use strict';
var DP = window.DP = window.DP || {}, F = DP.Figur = {}, T = window.THREE;
var BOJ = [
  'uniform float uBrynU,uBrynV,uBrynN,uLe,uSur,uKaft,uKis,uSug;',
  'float gk(float a,float b){return exp(-(a*a+b*b));}',
  'vec3 boj(vec3 p){ float X=abs(p.x),s=p.x<0.?-1.:1.,fr=smoothstep(.25,.55,p.z);',
  ' float b=gk((X-.32)/.27,(p.y-.24)/.17)*fr; p.y+=b*(uBrynU+(p.x>0.?uBrynV:0.))*.13; p.z+=b*uBrynU*.012;',
  ' float i=gk((X-.11)/.14,(p.y-.2)/.14)*fr; p.y-=i*uBrynN*.085; p.x-=s*i*uBrynN*.04; p.z+=i*uBrynN*.035;',
  ' float m=gk((X-.23)/.13,(p.y+.745)/.13)*fr; p.y+=m*(uLe*.085-uSur*.065); p.x+=s*m*uLe*.05; p.z-=m*uLe*.035;',
  ' float mm=gk(p.x/.12,(p.y+.745)/.09)*fr; p.y+=mm*(uSur*.02-uLe*.012); p.z-=mm*uSug*.03;',
  ' float c=gk((X-.42)/.2,(p.y+.3)/.17)*fr; p.y+=c*(uLe*.055+uKis*.03); p.z+=c*uLe*.045;',
  ' float w=smoothstep(-.735,-.755,p.y)*smoothstep(.05,.45,p.z+.25*smoothstep(-.9,-1.2,p.y))*(1.-smoothstep(-1.25,-1.6,p.y)); float a=uKaft*.17*w; vec2 q=vec2(p.y+.2,p.z+.05); p.y=-.2+q.x*cos(a)-q.y*sin(a); p.z=-.05+q.x*sin(a)+q.y*cos(a);',
  ' return p; }'].join('\n');
F.uni = function () { var u = {}; ['uBrynU', 'uBrynV', 'uBrynN', 'uLe', 'uSur', 'uKaft', 'uKis', 'uSug'].forEach(function (n) { u[n] = { value: 0 }; }); return u; };
function material(rough, U, boj, hud) {
  var m = new T.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: 0 });
  m.onBeforeCompile = function (s) {
    for (var k in U) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao; varying float vAo; varying vec3 vLp;\n' + (boj ? BOJ : ''))
      .replace('#include <beginnormal_vertex>', boj ? 'vec3 n0=normalize(normal),t1=normalize(abs(n0.y)<.9?cross(n0,vec3(0.,1.,0.)):cross(n0,vec3(1.,0.,0.))),t2=cross(n0,t1); vec3 p0=boj(position); vec3 objectNormal=normalize(cross(boj(position+t1*.012)-p0,boj(position+t2*.012)-p0)); if(dot(objectNormal,n0)<0.)objectNormal=-objectNormal;' : '#include <beginnormal_vertex>')
      .replace('#include <begin_vertex>', (boj ? 'vec3 transformed=p0;' : 'vec3 transformed=position;') + ' vAo=ao; vLp=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo; varying vec3 vLp;' + (hud ? ' uniform float uKaft;' : ''))
      .replace('#include <color_fragment>', 'diffuseColor.rgb*=pow(vColor,vec3(2.2));' + (hud ? ' diffuseColor.rgb*=1.-min(1.,uKaft*2.5)*.93*smoothstep(.03,.012,abs(vLp.y+.745))*smoothstep(.24,.19,abs(vLp.x))*step(.7,vLp.z);' : ''))
      .replace('#include <aomap_fragment>', 'float aoD=vAo; reflectedLight.indirectDiffuse*=aoD*aoD; reflectedLight.directDiffuse*=mix(' + (hud ? 'vec3(.62,.42,.36)' : 'vec3(.4)') + ',vec3(1.),smoothstep(.1,.85,aoD)); reflectedLight.directSpecular*=aoD*aoD; reflectedLight.indirectSpecular*=aoD*aoD;' + (hud ? ' { float k=1.-saturate(dot(normal,normalize(vViewPosition))); reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.10,.035,.02)*(1.-k)*aoD; }' : ''));
  }; m.customProgramCacheKey = function () { return 'dp' + (boj ? 1 : 0) + (hud ? 1 : 0); }; return m;
}
F.material = material;
function b64(s) { var b = atob(s), n = b.length, a = new Uint8Array(n); for (var i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a.buffer; }
F.bygg = function (namn) {
  var D = DP.FIG[namn], buf = b64(D.data), rot = new T.Group(), huvud = new T.Group(), U = F.uni(), fig = { rot: rot, huvud: huvud, U: U, namn: namn, oga: [], lock: [], delar: {} }; rot.add(huvud);
  var HUV = { hud: 1, har: 1, bryn: 1, skagg: 1, kam: 1 }, RO = { hud: .52, har: .56, bryn: .8, skagg: .55, rock: .88, vast: .6, skjorta: .8, halsduk: .42, hander: .55, manschett: .8, klanning: .5, schal: .8, spets: .85, kam: .3 };
  D.delar.forEach(function (d) { var g = new T.BufferGeometry(), Q = new Uint16Array(buf, d.p, d.n * 4), pos = new Float32Array(d.n * 3), C = new Uint8Array(buf, d.c, d.n * 4), ao = new Float32Array(d.n), col = new Uint8Array(d.n * 3), N = new Int8Array(buf, d.nm, d.n * 4), nn = new Int8Array(d.n * 3); for (var i = 0; i < d.n; i++) { for (var q = 0; q < 3; q++) { pos[i * 3 + q] = d.lo[q] + Q[i * 4 + q] / 65535 * d.s[q]; col[i * 3 + q] = C[i * 4 + q]; nn[i * 3 + q] = N[i * 4 + q]; } ao[i] = C[i * 4 + 3] / 255; }
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nn, 3, true)); g.setAttribute('color', new T.BufferAttribute(col, 3, true)); g.setAttribute('ao', new T.BufferAttribute(ao, 1)); g.setIndex(new T.BufferAttribute(d.stor ? new Uint32Array(buf, d.ix, d.i) : new Uint16Array(buf, d.ix, d.i), 1));
    var h = !!HUV[d.namn], m = new T.Mesh(g, material(RO[d.namn] || .8, U, h, d.namn === 'hud' || d.namn === 'hander')); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; (h ? huvud : rot).add(m); fig.delar[d.namn] = m; });
  // ögonen
  var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'); x.fillStyle = '#cfc4b4'; x.fillRect(0, 0, 256, 256); var gr = x.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, 'rgba(205,196,182,0)'); gr.addColorStop(1, 'rgba(150,80,66,.75)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); var ir = D.iris || ['#5a3a1e', '#2a1709']; gr = x.createRadialGradient(128, 128, 8, 128, 128, 47); gr.addColorStop(0, ir[0]); gr.addColorStop(.72, ir[0]); gr.addColorStop(1, ir[1]); x.fillStyle = gr; x.beginPath(); x.arc(128, 128, 47, 0, 7); x.fill(); x.fillStyle = '#050304'; x.beginPath(); x.arc(128, 128, 20, 0, 7); x.fill(); var tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
  var hf = D.hud || [.79, .565, .44], lc = new T.Color(hf[0] * .66, hf[1] * .53, hf[2] * .47);
  [-1, 1].forEach(function (s) { var g = new T.SphereGeometry(.134, 28, 20), uv = g.attributes.uv, p = g.attributes.position; for (var i = 0; i < p.count; i++) uv.setXY(i, .5 + p.getX(i) / .268, p.getZ(i) > 0 ? .5 + p.getY(i) / .268 : 0); var e = new T.Mesh(g, new T.MeshStandardMaterial({ map: tx, roughness: .12 })), G = new T.Group(); G.position.set(s * .315, 0, .645); G.add(e); fig.oga.push(e); huvud.add(G);
    var gl = new T.Mesh(new T.SphereGeometry(.0085, 8, 6), new T.MeshBasicMaterial({ color: 0xfff6e6 })); gl.position.set(-.045, .05, .128); G.add(gl); fig.glimt = fig.glimt || []; fig.glimt.push(gl);
    [1, -1].forEach(function (u) { var sg = new T.SphereGeometry(u > 0 ? .1475 : .1445, 30, 14, 0, 2 * Math.PI, 0, Math.PI * .5), P = sg.attributes.position, col = new Float32Array(P.count * 3); for (var i = 0; i < P.count; i++) { var k = Math.min(1, Math.max(0, P.getY(i) / .035)), mork = u > 0 ? .28 : .62; col[i * 3] = lc.r * (mork + (1 - mork) * k); col[i * 3 + 1] = lc.g * (mork + (1 - mork) * k); col[i * 3 + 2] = lc.b * (mork + (1 - mork) * k); } sg.setAttribute('color', new T.BufferAttribute(col, 3)); var L = new T.Mesh(sg, new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: T.DoubleSide })); L.receiveShadow = true; if (u < 0) L.scale.y = -1; G.add(L); fig.lock.push({ m: L, u: u, s: s }); }); });
  if (D.glas) { var gm = new T.MeshStandardMaterial({ color: 0xb08a3e, metalness: .85, roughness: .3 }); [-1, 1].forEach(function (s) { var t = new T.Mesh(new T.TorusGeometry(.185, .011, 8, 36), gm); t.position.set(s * .315, -.03, .93); t.rotation.y = s * .12; huvud.add(t); var gls = new T.Mesh(new T.CircleGeometry(.18, 28), new T.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .10, roughness: .05 })); gls.position.copy(t.position); gls.rotation.y = s * .12; huvud.add(gls); var b = new T.Mesh(new T.CylinderGeometry(.009, .009, 1.0, 6), gm); b.position.set(s * .64, -.0, .45); b.rotation.x = Math.PI / 2; b.rotation.z = s * .28; huvud.add(b); }); var br = new T.Mesh(new T.TorusGeometry(.075, .011, 6, 16, Math.PI), gm); br.position.set(0, -.05, .98); huvud.add(br); }
  if (D.kvinna) { [-1, 1].forEach(function (s) { var g = new T.Mesh(new T.SphereGeometry(.045, 12, 10), new T.MeshStandardMaterial({ color: 0xd9a441, metalness: .9, roughness: .25 })); g.scale.y = 1.7; g.position.set(s * .80, -.42, .02); huvud.add(g); }); }
  F.min(fig, {}); return fig;
};
// Sätt en min: värden 0..1 (vissa kan vara negativa). lock: 1 = helt öppet, 0 = blund
F.min = function (f, m) {
  var U = f.U, g = function (n, s) { return m[n] == null ? s : m[n]; }; U.uBrynU.value = g('upp', 0); U.uBrynV.value = g('ena', 0); U.uBrynN.value = g('rynk', 0); U.uLe.value = g('le', 0); U.uSur.value = g('sur', 0); U.uKaft.value = g('kaft', 0); U.uKis.value = g('kis', 0); U.uSug.value = g('sug', 0);
  var bx = g('blickX', 0), by = g('blickY', 0), o = g('oppet', .6); f.oga.forEach(function (e) { e.rotation.set(-by, bx, 0); }); f.glimt.forEach(function (e, i) { e.visible = o > .3; });
  var k = g('kis', 0); f.lock.forEach(function (L) { if (L.u > 0) L.m.rotation.set(.30 - o * .98 + k * .14 - by * .5, 0, -L.s * (.10 - g('rynk', 0) * .16)); else L.m.rotation.set(.40 - k * .24 - (1 - o) * .12 - by * .12, 0, L.s * .05); });
};
})();
