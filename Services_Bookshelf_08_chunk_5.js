if (isOpen || e.button !== 0) return;
dragging = true;
moved = false;
dragStartX = e.clientX;
dragStartT = T;
});
window.addEventListener('pointermove', e => {
mx = e.clientX;
my = e.clientY;
overBtn = !!(e.target && e.target.closest && e.target.closest('button, a'));
if (dragging) {
const dx = e.clientX - dragStartX;
if (Math.abs(dx) > 5) moved = true;
if (moved) T = dragStartT - dx / (ws + gap);
}
});
function endDrag() {
if (!dragging) return;
dragging = false;
if (moved) {
T = Math.round(T);
suppressClick = true;
setTimeout(() => { suppressClick = false; }, 40);
}
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
function getProjectedCoverRect() {
const zTotal = 0.2 * H + (ws / 2 - 0.5);
const pScale = PERSPECTIVE / (PERSPECTIVE - zTotal);
const pw = d * pScale;
const ph = H * pScale;
const pcx = W / 2;
const pcy = VH / 2 - 0.025 * H * pScale;
return {
top: Math.max(0, pcy - ph / 2),
left: Math.max(0, pcx - pw / 2),
right: Math.max(0, W - (pcx + pw / 2)),
bottom: Math.max(0, VH - (pcy + ph / 2)),
cx: pcx,
cy: pcy
};
}
let sheetAnims = [];
const clipFor = r => `inset(${r.top}px ${r.right}px ${r.bottom}px ${r.left}px round 2px)`;
const EASE = 'cubic-bezier(.76,0,.18,1)';
const infoWrap = root.querySelector('.cs-info-wrap');
const infoToggle = root.querySelector('.cs-info-toggle');
infoToggle.addEventListener('click', () => {
  const open = infoWrap.classList.toggle('open');
  infoToggle.setAttribute('aria-expanded', String(open));
});
function fillInfo(svc) {
  const info = svc.info || DEFAULT_INFO;
  root.querySelector('.cs-info-l ul').innerHTML = info.deliverables.map(t => '<li><span>' + t + '</span></li>').join('');
  root.querySelector('.cs-info-r ul').innerHTML = info.extras.map(e => '<li><span>' + e[0] + '</span><span>' + e[1] + '</span></li>').join('');
  infoWrap.classList.remove('open');
  infoToggle.setAttribute('aria-expanded', 'false');
}
function openDetail() {
const svc = SERVICES[active];
if (isOpen || isClosing || !svc || svc.soon) return;
isOpen = true;
openedAt = performance.now();
T = Math.round(T);
sheetTitle.textContent = svc.title;
fillInfo(svc);
if (kinetic) kinetic.open(svc.images || DEFAULT_IMAGES, svc.title);
const rect = getProjectedCoverRect();
const reduced = isReduced();
sheetAnims.forEach(a => a.cancel());
sheetAnims = [];
sheet.style.visibility = 'visible';
sheet.style.transformOrigin = `${rect.cx}px ${rect.cy}px`;
sheetAnims.push(sheet.animate([
{ clipPath: clipFor(rect), transform: 'rotate(-4.5deg)' },
{ clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)' }
], { duration: reduced ? 1 : 1050, easing: EASE, fill: 'both' }));
[detailClose, sheetTitle].forEach(el => sheetAnims.push(el.animate(
[{ opacity: 0 }, { opacity: 1 }],
{ duration: reduced ? 1 : 500, delay: reduced ? 0 : 700, fill: 'both' }
)));
}
function closeDetail() {
if (!isOpen || isClosing) return;
isClosing = true;
const rect = getProjectedCoverRect();
const reduced = isReduced();
const dur = reduced ? 1 : 780;
sheet.style.transformOrigin = `${rect.cx}px ${rect.cy}px`;
[detailClose, sheetTitle].forEach(el => sheetAnims.push(el.animate(
[{ opacity: 1 }, { opacity: 0 }],
{ duration: reduced ? 1 : 200, fill: 'both' }
)));
const fold = sheet.animate([
{ clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)' },
{ clipPath: clipFor(rect), transform: 'rotate(-4.5deg)' }
], { duration: dur, easing: EASE, fill: 'both' });
const fade = sheet.animate([{ opacity: 1 }, { opacity: 0 }],
{ duration: reduced ? 1 : 300, delay: reduced ? 0 : dur - 300, easing: 'ease-out', fill: 'both' });
sheetAnims.push(fold, fade);
fold.onfinish = () => {
sheet.style.visibility = 'hidden';
sheetAnims.forEach(a => a.cancel());
sheetAnims = [];
if (kinetic) kinetic.close();
isOpen = false;
isClosing = false;
};
}
let lastTime = performance.now();
let wasVisible = false;
let openedAt = 0;
function frame(now) {
if (isOpen && !isClosing && now - openedAt > 1300) { lastTime = now; requestAnimationFrame(frame); return; }
if (!isVisible()) { wasVisible = false; lastTime = now; requestAnimationFrame(frame); return; }
if (!wasVisible) { wasVisible = true; measure(); }
const dt = Math.min(0.05, (now - lastTime) / 1000);
lastTime = now;
const reduced = isReduced();
if (reduced) {
s = T;
} else {
const k = dragging ? 18 : 5.2;
s += (T - s) * (1 - Math.exp(-k * dt));
if (Math.abs(T - s) < 1e-4) s = T;
}
if (Math.abs(s) > TOTAL * 4) {
const shift = Math.trunc(s / TOTAL) * TOTAL;
s -= shift;
T -= shift;
}
const curFilm = mod(Math.round(s), N);
if (curFilm !== active) {
const dir = T - s >= 0 ? 1 : -1;
setActive(curFilm, dir, active === -1);
}
const shelfCy = VH / 2;
onCover = !isOpen &&
Math.abs(T - s) < 0.3 &&
Math.abs(mx - W / 2) < 0.55 * d &&
Math.abs(my - shelfCy) < 0.55 * H;
const targetTiltY = isOpen ? 0 : (onCover
? ((mx - W / 2) / (0.55 * d)) * 9
: ((mx - W / 2) / W) * 5);
const targetTiltX = isOpen ? 0 : (onCover
? -((my - shelfCy) / (H / 2)) * 6
: 0);
const tiltAlpha = reduced ? 1 : 1 - Math.exp(-7 * dt);
tiltX += (targetTiltX - tiltX) * tiltAlpha;
tiltY += (targetTiltY - tiltY) * tiltAlpha;
const cullLimit = W / 2 + 1.5 * d;
const liftAlpha = reduced ? 1 : 1 - Math.exp(-12 * dt);
let hoverIsSpine = false;
for (let idx = 0; idx < TOTAL; idx++) {
const t = tapes[idx];
const r = relIndex(t.v, s);
t.r = r;
const x = F(r);
if (Math.abs(x) > cullLimit) {
t.el.style.visibility = 'hidden';
continue;
}
t.el.style.visibility = 'visible';
const isHoveredSpine = !isOpen && hover === t.v && Math.abs(r) > 0.5;
if (isHoveredSpine) hoverIsSpine = true;
const liftTarget = isHoveredSpine ? 1 : 0;
t.lift += (liftTarget - t.lift) * liftAlpha;
const o = smoothstep(Math.max(0, 1 - Math.abs(r)));
const ry = -90 * o + tiltY * o;
const rx = tiltX * o;
const rz = -4.5 * o;
const tz = o * 0.2 * H;
const ty = -o * 0.025 * H - t.lift * 0.045 * H;
t.el.style.transform =
`translate3d(${x.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) ` +
`rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
t.el.style.zIndex = Math.round(100 - Math.abs(r) * 4);
t.sp.style.setProperty('--shade', (o * 0.55).toFixed(3));
t.cv.style.setProperty('--shade', ((1 - o) * 0.5).toFixed(3));
t.cv.style.setProperty('--o', o.toFixed(3));
t.cv.style.visibility = o > 0.01 ? 'visible' : 'hidden';
}
const playScale = isOpen ? 0 : smoothstep(Math.max(0, 1 - Math.abs(T - s) * 3));
playTag.style.transform = `scale(${playScale.toFixed(3)})`;
playTag.style.pointerEvents = playScale > 0.5 ? 'auto' : 'none';
requestAnimationFrame(frame);
}
measure();
setActive(0, 1, true);
window.addEventListener('resize', measure);
if (document.fonts && document.fonts.ready) {
document.fonts.ready.then(updateTabIndicator);
}
requestAnimationFrame(frame);
})();
    const dbg = root.querySelector('.cs-debug');
    if (dbg) dbg.remove();
  };
  const init = () => {
    try { initInner(); } catch (err) {
      console.error(err);
      const d = document.querySelector('.carrd-services .cs-debug');
      if (d) d.textContent = 'Services error: ' + (err && err.message ? err.message : err);
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
