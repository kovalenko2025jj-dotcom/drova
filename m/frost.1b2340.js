/* First screen: frost grows over the window, the warm log and your finger melt it */
safe('frost', () => {
  const cv = $('#frost'), hero = $('#start'), img = $('#heroImg'), copy = $('#heroCopy'), hint = $('#hint'); if (!TOUCH) $('#hintT').textContent = 'Проведіть мишею по склу';
  const FS = `varying vec2 v;uniform sampler2D photo,ice,heat;uniform vec2 R;uniform float grow,port,melt;uniform vec4 box,crop;
const vec3 dark=vec3(.1176,.1059,.0902),cream=vec3(.9647,.9451,.9098);
void main(){
  vec2 s=vec2(v.x,1.-v.y),p=crop.xy+s*crop.zw;
  float ar=R.x/R.y; vec2 q=s; if(port<.5)q=s.yx; float qa=port>.5?ar:1./ar; q=(q-.5)*(qa>.5?vec2(1.,.5/qa):vec2(qa/.5,1.))+.5;
  vec3 f=texture2D(ice,q).rgb; vec2 e=vec2(1./900.,1./1800.)*1.3;
  float h=texture2D(heat,s).r+melt,g=grow-f.g-h*1.35;
  float a=smoothstep(0.,.05,g);
  vec2 n=vec2(texture2D(ice,q+vec2(e.x,0.)).r-texture2D(ice,q-vec2(e.x,0.)).r,texture2D(ice,q+vec2(0.,e.y)).r-texture2D(ice,q-vec2(0.,e.y)).r); if(port<.5)n=n.yx;
  float wet=smoothstep(.03,.2,h)*(1.-smoothstep(.3,.75,h));
  float dr=sin(s.x*R.x*.021+sin(s.y*R.y*.013)*2.)*sin(s.y*R.y*.017+f.b*5.);
  vec2 o1=n*a*.035+vec2(dr)*.0016*wet;
  vec3 sharp=texture2D(photo,p+o1).rgb,soft=texture2D(photo,p+o1,3.2).rgb;
  float warm=smoothstep(.2,.66,h+(f.g-.5)*.22);
  vec2 d=abs(s-box.xy)-box.zw; float in_=1.-smoothstep(-.05,.05,max(d.x*ar,d.y)+(f.b-.5)*.05);
  vec3 cold=mix(sharp,soft,.35+.65*a); float l=dot(cold,vec3(.3,.59,.11)); cold=mix(vec3(l),cold,.5); cold=mix(cold,dark,.56+.2*in_);
  vec3 c=mix(cold,mix(sharp,dark,in_*.7),warm);
  float lit=dot(n,vec2(.75,-.65)),film=a*(.10+.26*f.b)*(1.-in_*.72),cr=a*f.r*(1.-in_*.68);
  c=mix(c,cream,clamp(film+cr*.82,0.,.93)); c+=lit*a*.42*(1.-in_*.68);
  float rim=smoothstep(.0,.05,g)*(1.-smoothstep(.05,.16,g)); c+=cream*rim*.10*step(.02,h);
  gl_FragColor=vec4(c,1.);
}`;
  const W = 64, H = 128, A = new Float32Array(W * H), B = new Uint8Array(W * H * 4), CAP = TOUCH ? 1.5 : 1.25; let S = null, ice = null, unit = 0, pu = 0, ready = false, t0 = 0, last = null, drops = [], P = 1, log = [], touched = false, auto = 0, box = null, lost = false;
  const rub = (x, y, r, k) => { const ar = cv.clientWidth / cv.clientHeight, X = x * W, Y = y * H, rx = r * W / Math.max(ar, .001), ry = r * H; for (let j = Math.max(0, Y - ry * 2 | 0); j < Math.min(H, Y + ry * 2 + 1); j++) for (let i = Math.max(0, X - rx * 2 | 0); i < Math.min(W, X + rx * 2 + 1); i++) { const d = ((i + .5 - X) / rx) ** 2 + ((j + .5 - Y) / ry) ** 2, v = Math.exp(-d * 1.6) * k, n = j * W + i; if (A[n] < 1.1) A[n] = Math.min(1.1, A[n] + v); } };
  const line = (x, y, k = .5) => { const ar = cv.clientWidth / cv.clientHeight, r = clamp(34 / cv.clientHeight, .035, .06); if (last) { const n = Math.min(24, Math.ceil(Math.hypot((x - last[0]) * ar, y - last[1]) / (r * .5))); for (let i = 1; i <= n; i++) rub(mix(last[0], x, i / n), mix(last[1], y, i / n), r, k); } else rub(x, y, r, k); last = [x, y]; if (Math.random() < .22 && drops.length < 14) drops.push({ x: x + (Math.random() - .5) * .04, y: y + .02, v: .02 + Math.random() * .05, l: .1 + Math.random() * .25 }); };
  const size = () => {
    if (!S || S.dead) return; S.use(S.main); S.fit(CAP); const w = cv.clientWidth, h = cv.clientHeight, ar = w / h; P = img.naturalWidth < img.naturalHeight ? 1 : 0; const pa = P ? .75 : 4 / 3; let cw = 1, ch = 1; if (ar > pa) ch = pa / ar; else cw = ar / pa; if (P && matchMedia('(max-width:767px) and (min-aspect-ratio:1/2) and (max-aspect-ratio:3/4)').matches) { cw *= .8; ch *= .8; }
    /* the golden log is the hero: a phone gets the photo turned upright, so the log stands */
    const fx = P ? .60 : .655, fy = P ? .64 : .39, sx = P ? .5 : .69, sy = P ? .33 : .42, x0 = clamp(fx - sx * cw, 0, 1 - cw), y0 = clamp(fy - sy * ch, 0, 1 - ch); S.u('crop', x0, y0, cw, ch); S.u('port', P);
    const at = (x, y) => [(x - x0) / cw, (y - y0) / ch]; log = []; for (let i = 0; i < 6; i++) { const t = i / 5; log.push(P ? at(mix(.69, .54, t), mix(.44, .87, t)) : at(mix(.44, .87, t), mix(.31, .46, t))); }
    const a = hero.getBoundingClientRect(), b = copy.querySelector('h1').getBoundingClientRect(), c = copy.querySelector('.cta').getBoundingClientRect(), L = b.left - 12, Rr = Math.min(a.right, b.left + Math.min(b.width, View.w < 768 ? 999 : 620) + 20), Tt = b.top - a.top - 16, Bb = c.bottom - a.top + 30; S.u('box', (L + Rr) / 2 / w, (Tt + Bb) / 2 / h, (Rr - L) / 2 / w, (Bb - Tt) / 2 / h);
  };
  const start = () => { t0 = performance.now() / 1000; ready = true; Clock.go(); };
  const go = async () => {
    /* inside another page the window may open without a size, the picture then measures as zero for a while */
    const has = () => img.complete && img.naturalWidth > 0 && cv.clientWidth > 0; if (!has()) await new Promise(ok => { let n = 0; const q = setInterval(() => { if (has() || ++n > 600) { clearInterval(q); ok(); } }, 100); }); if (!has()) return; ice = await pic('frost');
    S = shader(cv, FS, { alpha: false }, s => { pu = s.tex('photo', img, true); s.tex('ice', ice, true); unit = s.tex('heat', null); }); if (!S) return;
    /* a graphics reset (laptops with two video chips do it) must not leave an empty window */
    S.lost = () => { ready = false; lost = true; hero.classList.remove('gl'); }; S.back = () => { size(); lost = false; ready = true; };
    img.addEventListener('load', () => { if (!S.dead) { S.use(S.main); S.put(pu, img, true); size(); } }); size(); View.onSize(size); start(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(size); setTimeout(size, 1200);
  };
  const pos = (x, y) => { const r = cv.getBoundingClientRect(); return [(x - r.left) / r.width, (y - r.top) / r.height]; };
  const did = () => { if (!touched) { touched = true; setTimeout(() => hint.classList.add('off'), 900); } };
  hero.addEventListener('touchstart', e => { last = null; const t = e.touches[0]; line(...pos(t.clientX, t.clientY)); }, { passive: true });
  hero.addEventListener('touchmove', e => { const t = e.touches[0]; line(...pos(t.clientX, t.clientY)); did(); }, { passive: true }); hero.addEventListener('touchend', () => last = null, { passive: true });
  hero.addEventListener('mousemove', e => { line(...pos(e.clientX, e.clientY), .34); did(); }); hero.addEventListener('mouseleave', () => last = null);
  Clock.add(hero, (dt, t) => {
    if (!ready) return; const gl = S.gl, k = t - t0, y = clamp(-hero.getBoundingClientRect().top / hero.offsetHeight), grow = CALM ? .6 : mix(.02, .66, out3(clamp(k / 3.4)));
    /* the log breathes warmth on its own */
    const w = CALM ? 1 : ramp(.6, 3.2, k); for (let i = 0; i < log.length; i++) rub(log[i][0], log[i][1], P ? .07 : .1, dt * 1.05 * w * (.8 + .2 * Math.sin(t * 1.7 + i)));
    /* one stroke shows what the glass can do */
    if (!touched && !CALM && k > 3.6 && k < 5.2) { const q = (k - 3.6) / 1.6, a = P ? [mix(.12, .9, q), .17 + .05 * Math.sin(q * 9)] : [mix(.46, .96, q), .8 + .06 * Math.sin(q * 9)]; line(a[0], a[1], .42); auto = 1; } else if (auto === 1) { auto = 2; last = null; }
    drops = drops.filter(d => { d.y += d.v * dt * (1 + 2 * Math.sin(t * 5 + d.x * 40) ** 2); d.l -= d.v * dt; rub(d.x, d.y, .009, dt * 16); return d.l > 0 && d.y < 1; });
    const cool = Math.exp(-dt * .16); for (let n = 0; n < A.length; n++) { A[n] *= cool; const v = clamp(A[n]) * 255 | 0, q = n * 4; B[q] = v; B[q + 3] = 255; }
    S.use(S.main); gl.activeTexture(gl.TEXTURE0 + unit); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, B); S.fit(CAP); S.u('grow', grow); S.u('melt', y * .9); S.draw(); if (!hero.classList.contains('gl')) hero.classList.add('gl');
  }, '0px');
  return go().catch(e => console.error('frost: ' + (e && e.stack || e)));
});
