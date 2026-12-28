const NS_SVG = 'http://www.w3.org/2000/svg', svgEl = (n, a = {}, p) => { const e = document.createElementNS(NS_SVG, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };

/* the lines on the real photograph climb from three to six */
safe('shot', () => {
  const shot = $('#shot'), svg = $('#shotSvg'), at = { 3: [330, 664], 4: [330, 583], 5: [330, 501], 6: [330, 417] }, lines = $$('.ln', svg), gs = lines.map(l => { const g = svgEl('g', {}, svg); l.removeAttribute('pathLength'); l.style.setProperty('--l', Math.ceil(l.getTotalLength()) + 2); g.append(l); return g; });
  const tag = document.createElement('p'); tag.className = 'mark num'; tag.innerHTML = '<b>3</b> м<sup>3</sup>'; shot.append(tag); const pos = gs.map((_, i) => at[i + 3]); let cur = -1;
  View.on(() => { const r = shot.getBoundingClientRect(), k = CALM ? 1 : inv(View.h * .6, View.h * .12, r.top + r.height * .28), n = k <= 0 ? 0 : Math.min(4, 1 + Math.floor(k * 4)); gs.forEach((g, i) => g.classList.toggle('on', i < n)); if (n !== cur) { cur = n; tag.classList.toggle('on', n > 0); if (n) { const [x, y] = pos[n - 1]; tag.style.left = x / 16 + '%'; tag.style.top = y / 11.82 + '%'; tag.firstChild.textContent = n + 2; tag.classList.remove('pop'); void tag.offsetWidth; tag.classList.add('pop'); } } });
});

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
