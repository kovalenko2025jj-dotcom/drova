const NS_SVG = 'http://www.w3.org/2000/svg', svgEl = (n, a = {}, p) => { const e = document.createElementNS(NS_SVG, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };

/* the lines on the real photograph climb from three to six */
safe('shot', () => {
  const shot = $('#shot'), svg = $('#shotSvg'), at = { 3: [330, 664], 4: [330, 583], 5: [330, 501], 6: [330, 417] }, lines = $$('.ln', svg), gs = lines.map(l => { const g = svgEl('g', {}, svg); l.removeAttribute('pathLength'); l.style.setProperty('--l', Math.ceil(l.getTotalLength()) + 2); g.append(l); return g; });
  const tag = document.createElement('p'); tag.className = 'mark num'; tag.innerHTML = '<b>3</b> м<sup>3</sup>'; shot.append(tag); const pos = gs.map((_, i) => at[i + 3]); let cur = -1;
  View.on(() => { const r = shot.getBoundingClientRect(), k = CALM ? 1 : inv(View.h * .6, View.h * .12, r.top + r.height * .28), n = k <= 0 ? 0 : Math.min(4, 1 + Math.floor(k * 4)); gs.forEach((g, i) => g.classList.toggle('on', i < n)); if (n !== cur) { cur = n; tag.classList.toggle('on', n > 0); if (n) { const [x, y] = pos[n - 1]; tag.style.left = x / 16 + '%'; tag.style.top = y / 11.82 + '%'; tag.firstChild.textContent = n + 2; tag.classList.remove('pop'); void tag.offsetWidth; tag.classList.add('pop'); } } });
});

/* delivery: pick a stop, the truck drives there and the house lights up */
safe('road', () => {
  const box = $('#map'), name = $('#rName'), fee = $('#rFee'), full = ['Правий берег', 'Соцмісто', 'Лівий берег', 'Курилівка', 'За містом']; let S = null, run = 0, at = 0, seen = false;
  radios($('#rZone'), ZONES, () => Order.zone, i => Order.set({ zone: i }));
  const house = (p, x, y, s) => { const g = svgEl('g', { class: 'house', transform: `translate(${x} ${y}) scale(${s})` }, p); g.innerHTML = '<path class="smk" d="M13-31c-5-5 4-8 0-13s4-8 1-13" fill="none" stroke="#C9BBA5" stroke-width="4" stroke-linecap="round"/><path d="M9-30h9v14H9z" fill="#6E4527"/><path d="M-27-6 0-31 27-6z" fill="#2E2A25"/><path d="M-21-7H21V20H-21z" fill="#8A5A34"/><path class="win" d="M-14-1h11V11h-11zM4-1H15V11H4z"/><path d="M-30-5 0-33 30-5" fill="none" stroke="#1E1B17" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'; return g; };
  const build = () => {
    const wide = box.clientWidth > 520, W = wide ? 680 : 358, H = wide ? 430 : 474; box.innerHTML = ''; const s = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Схема доставки: від нашого двору до вашого' }, box), base = wide ? [92, 215] : [52, 226];
    const stops = wide ? [[500, 44], [560, 130], [500, 215], [560, 300], [500, 386]] : [[262, 40], [306, 134], [262, 228], [306, 322], [262, 416]]; const ways = stops.map(([x, y]) => wide ? `M${base[0]} ${base[1]}C${base[0] + 170} ${base[1]} ${x - 230} ${y} ${x} ${y}` : `M${base[0]} ${base[1]}C${base[0] + 88} ${base[1]} ${x - 176} ${y + 8} ${x} ${y + 8}`);
    /* the river the left bank lies behind */
    const rv = svgEl('g', { class: 'river' }, s), rx = wide ? 352 : 172, ry = stops[2][1] + (wide ? 0 : 6); for (const o of [-10, 0, 10]) svgEl('path', { d: `M${rx + o} ${ry - 34}c-7 9 7 15 0 24s7 15 0 24 7 14 0 22` }, rv);
    ways.forEach(d => svgEl('path', { class: 'lane', d }, s)); const way = svgEl('path', { class: 'way' }, s), dash = svgEl('path', { class: 'dash' }, s);
    const yard = svgEl('g', { transform: `translate(${base[0]} ${base[1]})` }, s); yard.innerHTML = '<rect x="-46" y="-34" width="92" height="66" rx="12" fill="#1E1B17"/><g stroke="#1E1B17" stroke-width="2.5"><circle cx="-24" cy="18" r="10" fill="#E0AE74"/><circle cx="-3" cy="18" r="10" fill="#C98B55"/><circle cx="18" cy="18" r="10" fill="#E0AE74"/><circle cx="-13.500" cy="1" r="10" fill="#F3CF9B"/><circle cx="7.500" cy="1" r="10" fill="#E0AE74"/><circle cx="-3" cy="-16" r="10" fill="#C98B55"/></g><g fill="none" stroke="#8A5A34" stroke-width="2"><circle cx="-24" cy="18" r="4"/><circle cx="-3" cy="18" r="4"/><circle cx="18" cy="18" r="4"/><circle cx="-13.500" cy="1" r="4"/><circle cx="7.500" cy="1" r="4"/><circle cx="-3" cy="-16" r="4"/></g>'; svgEl('text', { x: base[0], y: base[1] + 54, 'text-anchor': 'middle', class: 'cap' }, s).textContent = 'Наш двір';
    const zones = stops.map(([x, y], i) => { const g = svgEl('g', { class: 'zone' }, s); svgEl('rect', { x: x - 44, y: y - 44, width: wide ? 200 : 88, height: 80, fill: 'transparent' }, g); house(g, x, y - 4, wide ? 1 : .92); const t = svgEl('text', wide ? { x: x + 42, y: y + 4 } : { x, y: y + 34, 'text-anchor': 'middle' }, g); t.textContent = full[i]; if (!wide) { t.setAttribute('y', y + 36); if (!i) t.setAttribute('x', x + 16); } g.addEventListener('click', () => Order.set({ zone: i })); return g; });
    const truck = svgEl('g', { class: 'van' }, s); truck.innerHTML = '<g class="bob"><rect x="-27" y="-22" width="34" height="19" rx="2" fill="#4a453e"/><path d="M-27-16H7M-27-11H7" stroke="#F6F1E8" stroke-width="1.500"/><g stroke="#2E2A25" stroke-width="1.200"><path d="M-25-22l5-6 6 1 1 5zM-13-22l4-7 7 2 1 5zM-1-22l3-5 5 2v3z" fill="#E0AE74"/></g><path d="M8-19h9l9 9v8H8z" fill="#F08A3C"/><path d="M12-16h4l6 6H12z" fill="#2E2A25"/><path d="M-28-4H27v4H-28z" fill="#1E1B17"/></g><circle cx="-16" cy="1" r="6" fill="#1E1B17"/><circle cx="-16" cy="1" r="2.300" fill="#C9BBA5"/><circle cx="16" cy="1" r="6" fill="#1E1B17"/><circle cx="16" cy="1" r="2.300" fill="#C9BBA5"/>';
    S = { ways, way, dash, truck, zones, wide }; go(true);
  };
  const place = k => { const L = S.len, d = (L - (S.wide ? 62 : 57)) * k, p = S.way.getPointAtLength(d), q = S.way.getPointAtLength(Math.min(L, d + 2)); let a = Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI; const flip = Math.abs(a) > 90; a = clamp(flip ? 180 - Math.abs(a) : Math.abs(a), 0, 32) * Math.sign(q.y - p.y) * (flip ? -1 : 1); S.truck.setAttribute('transform', `translate(${p.x} ${p.y - 4}) scale(${flip ? -1.15 : 1.15} 1.15) rotate(${a})`); S.dash.style.opacity = k > .98 ? 1 : 0; };
  const go = quiet => { if (!S) return; const i = Order.zone; S.way.setAttribute('d', S.ways[i]); S.dash.setAttribute('d', S.ways[i]); S.len = S.way.getTotalLength(); S.way.style.strokeDasharray = S.len; const set = S.way.style; const mv = k => { place(k); set.strokeDashoffset = S.len * (1 - k); }; S.zones.forEach((z, j) => z.classList.remove('on')); cancelAnimationFrame(run); const end = () => { mv(1); S.zones[i].classList.add('on'); }; if (CALM || quiet && seen) return end(); if (!seen) return mv(0); const t0 = performance.now(), f = t => { const k = clamp((t - t0) / 1500); mv(inOut(k)); if (k < 1) run = requestAnimationFrame(f); else end(); }; run = requestAnimationFrame(f); };
  const words = () => { const z = ZONES[Order.zone]; name.textContent = z.n; if (z.p) roll(fee, z.p); else { cancelAnimationFrame(fee.raf); fee.val = undefined; fee.textContent = 'за відстанню'; } }; words(); let last = Order.zone; Order.on(o => { if (o.zone === last) return; last = o.zone; words(); go(); });
  build(); let bw = box.clientWidth; View.onSize(() => { if (Math.abs(box.clientWidth - bw) > 2) { bw = box.clientWidth; build(); } }); const io = new IntersectionObserver(e => { if (e[0].isIntersecting && !seen) { seen = true; io.disconnect(); setTimeout(go, 350); } }, { threshold: .45 }); io.observe(box);
});

safe('steps', () => { const L = $$('#steps li'), wide = () => View.w >= 768; View.on(() => { L.forEach((li, i) => { const r = li.getBoundingClientRect(), k = CALM ? 1 : wide() ? clamp(inv(View.h * .88, View.h * .42, r.top) * 3.2 - i) : inv(View.h * .8, View.h * .48, r.top); li.style.setProperty('--k', k.toFixed(3)); const l = $('.ln', li); if (l) l.style.setProperty('--p', k.toFixed(3)); li.classList.toggle('lit', k > .02 || i === 0 && r.top < View.h * .85); }); }); });

/* a real video from the yard inside the phone: short, silent, only on a good network and only while it is on the screen */
safe('clip', () => {
  const box = $('#clip'), src = IMG.clip_v; if (!src || Net.weak || CALM) return;
  near(box, '70% 0px', () => {
    const v = document.createElement('video'); v.muted = v.defaultMuted = v.loop = v.playsInline = true; for (const a of ['muted', 'playsinline', 'webkit-playsinline', 'loop', 'disablepictureinpicture', 'disableremoteplayback']) v.setAttribute(a, ''); v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1; v.preload = 'auto';
    v.addEventListener('timeupdate', () => box.classList.add('run'), { once: true });
    /* Safari does not play a video written into the page itself, so it gets it as a file */
    if (/^data:/.test(src)) { const b = atob(src.slice(src.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); v.src = URL.createObjectURL(new Blob([a], { type: 'video/mp4' })); } else v.src = src;
    box.insertBefore(v, $('.tagv', box)); const play = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
    if (IO) new IntersectionObserver(e => { if (e[e.length - 1].isIntersecting) play(); else v.pause(); }, { threshold: .1 }).observe(box); else play();
  });
});

/* questions open like a split log */
safe('faq', () => {
  for (const d of $$('#faq details')) {
    const s = $('summary', d), a = $('.a', d), v = svgEl('svg', { viewBox: '0 0 28 28', 'aria-hidden': 'true' }, s); v.innerHTML = '<g class="up l"><path d="M13.500 3a11 11 0 0 0 0 22z" fill="#8A5A34"/><path d="M13.500 6a8 8 0 0 0 0 16z" fill="#E0AE74"/><path d="M13.500 10a4 4 0 0 0 0 8" fill="none" stroke="#C98B55" stroke-width="2"/></g><g class="up r"><path d="M14.500 3a11 11 0 0 1 0 22z" fill="#8A5A34"/><path d="M14.500 6a8 8 0 0 1 0 16z" fill="#E0AE74"/><path d="M14.500 10a4 4 0 0 1 0 8" fill="none" stroke="#C98B55" stroke-width="2"/></g>'; let an = null;
    s.addEventListener('click', e => { if (CALM || !a.animate) return; e.preventDefault(); const opening = !d.open || d.classList.contains('shut'); const h0 = d.open ? a.offsetHeight : 0; if (an) an.cancel(); if (opening) { d.open = true; d.classList.remove('shut'); an = a.animate([{ height: h0 + 'px', opacity: h0 ? 1 : .2 }, { height: a.scrollHeight + 'px', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); an.onfinish = () => an = null; } else { d.classList.add('shut'); an = a.animate([{ height: h0 + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.65,0,.35,1)' }); an.onfinish = () => { d.open = false; d.classList.remove('shut'); an = null; }; } });
  }
});

/* photographs from the yards: a tap opens them full screen, a swipe or an arrow leads to the next */
safe('gallery', () => {
  const links = $$('#wall a'), z = $('#zoom'), box = $('#zSlide'), cap = $('#zCap'), n = links.length; let at = 0, from = null, tm = 0;
  const figs = links.map(a => { const f = document.createElement('figure'), i = new Image(); i.alt = $('img', a).alt; i.decoding = 'async'; f.append(i); box.append(f); return { i, src: a.getAttribute('href') === '#' ? $('img', a).currentSrc || $('img', a).src : a.getAttribute('href'), t: a.dataset.t }; });
  const fill = () => { for (const k of [at, at + 1, at - 1]) { const f = figs[(k + n) % n]; if (!f.i.src) f.i.src = f.src; } cap.textContent = figs[at].t; z.setAttribute('data-n', (at + 1) + ' / ' + n); };
  const go = (k, soft) => { at = (k + n) % n; fill(); const x = at * box.clientWidth; if (soft && box.scrollTo && !CALM) box.scrollTo({ left: x, behavior: 'smooth' }); else box.scrollLeft = x; };
  const open = i => { from = links[i]; z.hidden = false; html.classList.add('zoomed'); go(i); $('#zX').focus({ preventScroll: true }); }, close = () => { z.hidden = true; html.classList.remove('zoomed'); if (from) from.focus({ preventScroll: true }); };
  links.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); open(i); }));
  box.addEventListener('scroll', () => { clearTimeout(tm); tm = setTimeout(() => { const k = clamp(Math.round(box.scrollLeft / Math.max(1, box.clientWidth)), 0, n - 1); if (k !== at) { at = k; fill(); } }, 70); }, { passive: true });
  $('#zX').addEventListener('click', close); $('#zL').addEventListener('click', () => go(at - 1, at > 0)); $('#zR').addEventListener('click', () => go(at + 1, at < n - 1)); box.addEventListener('click', e => { if (e.target.tagName !== 'IMG') close(); });
  addEventListener('keydown', e => { if (z.hidden) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(at + 1, at < n - 1); else if (e.key === 'ArrowLeft') go(at - 1, at > 0); else if (e.key === 'Tab') { const b = $$('button', z), k = b.indexOf(document.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); } });
  View.onSize(() => { if (!z.hidden) box.scrollLeft = at * box.clientWidth; });
});
