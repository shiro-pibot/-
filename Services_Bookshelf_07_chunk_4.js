    'https://images.unsplash.com/photo-1599753446431-ef1b500f505e?auto=format&fit=crop&w=1600&q=85'
  ];

  // One book per service. Optional fields: note (extra caption line, e.g. a price),
  // images: [ 'url', ... ] (carousel images for that book), soon: true (book can't be opened).
  const SERVICES = [
    { title: 'Design & Reference Sheet', short: 'Reference Sheet', jp: '設定資料', note: '', color: '#f2a7b7', ink: '#2a1b20' },
    { title: 'Portrait',        short: 'Portrait',        jp: '肖像',     note: '', color: '#1d1d20', ink: '#f3ece4' },
    { title: 'Half Character',  short: 'Half Character',  jp: '半身',     note: '', color: '#c9637f', ink: '#fff4f6' },
    { title: 'Full Character',  short: 'Full Character',  jp: '全身',     note: '', color: '#efe6dc', ink: '#2a2326' },
    { title: 'Chibi',           short: 'Chibi',           jp: 'ちび',     note: '', color: '#f9d3dc', ink: '#2a1b20' },
    { title: 'Sketchpage',      short: 'Sketchpage',      jp: 'スケッチ', note: '', color: '#3a3340', ink: '#f3ece4' },
    { title: 'Coming Soon',     short: 'Coming Soon',     jp: '近日公開', note: 'In preparation', color: '#8a8588', ink: '#ffffff', soon: true }
  ];
  /* ============================================== */

const PERSPECTIVE = 2200;
const shelfEl      = root.querySelector('.shelf');
const stageEl      = root.querySelector('.stage');
const playTag      = root.querySelector('.play-tag');
const playLabel    = playTag.querySelector('span');
const capTitle     = root.querySelector('.cap-title');
const capSub       = root.querySelector('.cap-sub');
const capYear      = root.querySelector('.cap-year');
const prevBtn      = root.querySelector('.arrow.prev');
const nextBtn      = root.querySelector('.arrow.next');
const sheet        = root.querySelector('.sheet');
const detailClose  = root.querySelector('.sheet-close');
const sheetTitle   = root.querySelector('.sheet-title');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const isReduced = () => reduceMotion.matches;
let W = window.innerWidth;
let VH = window.innerHeight;
let H = 0, ws = 0, d = 0, gap = 0;
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;height:var(--H);';
root.appendChild(probe);
function measure() {
W = window.innerWidth;
VH = window.innerHeight;
H = probe.getBoundingClientRect().height || Math.min(VH * 0.42, W * 0.30);
ws = H * (188 / 1089);   // Native spine ratio (~0.1726)
d  = H * (375 / 675);    // Fuller book width (~0.556)
gap = H * 0.026;
stageEl.style.setProperty('--ws', `${ws}px`);
stageEl.style.setProperty('--d', `${d}px`);
updateTabIndicator();
}
const N = SERVICES.length;
const TOTAL = N * 3;
const tapes = [];
for (let copy = 0; copy < 3; copy++) {
for (let i = 0; i < N; i++) {
const v = copy * N + i;
const film = SERVICES[i];
const el = document.createElement('div');
el.className = 'tape';
const sp = document.createElement('div');
sp.className = 'face sp';
const cv = document.createElement('div');
cv.className = 'face cv';
el.style.setProperty('--c', film.color);
el.style.setProperty('--t', film.ink);
sp.innerHTML = '<span class="sp-title"></span>';
sp.firstChild.textContent = film.short || film.title;
cv.innerHTML = '<div class="cv-frame"><span class="cv-no"></span><span class="cv-title"></span><span class="cv-jp"></span></div>';
cv.querySelector('.cv-no').textContent = 'No. ' + String(i + 1).padStart(2, '0');
cv.querySelector('.cv-title').textContent = film.title;
cv.querySelector('.cv-jp').textContent = film.jp;
el.append(sp, cv);
stageEl.appendChild(el);
const tape = { v, i, el, sp, cv, lift: 0, r: 0 };
tapes.push(tape);
el.addEventListener('pointerenter', () => { hover = v; });
el.addEventListener('pointerleave', () => { if (hover === v) hover = -1; });
el.addEventListener('click', () => {
if (suppressClick || isOpen) return;
const r = relIndex(v, s);
if (Math.abs(r) < 0.5) {
openDetail();
} else {
T = Math.round(T + r);
}
});
}
}
let s = N;
let T = s;
let hover = -1;
let active = -1;
let mx = W / 2, my = VH / 2;
let cx = mx, cy = my;
let tiltX = 0, tiltY = 0;
let onCover = false;
let overBtn = false;
let isOpen = false;
let isClosing = false;
let dragging = false;
let moved = false;
let suppressClick = false;
let dragStartX = 0;
let dragStartT = 0;
let wheelTimer = null;
const smoothstep = x => x * x * (3 - 2 * x);
const mod = (n, m) => ((n % m) + m) % m;
function relIndex(v, pos) {
let r = mod(v - pos, TOTAL);
if (r > TOTAL / 2) r -= TOTAL;
return r;
}
function B(r) {
if (Math.abs(r) < 1) return (r + Math.sin(Math.PI * r) / Math.PI) / 2;
return r > 0 ? 0.5 : -0.5;
}
function F(r) {
return r * (ws + gap) + (d - ws + 2.2 * gap) * B(r);
}
function updateTabIndicator() {}
function swapLine(container, text, dir, immediate) {
if (immediate || isReduced()) {
container.innerHTML = '';
const span = document.createElement('span');
span.textContent = text;
container.appendChild(span);
return;
}
const existing = [...container.children].filter(el => !el.dataset.leaving);
const next = document.createElement('span');
next.textContent = text;
container.appendChild(next);
const opts = { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' };
next.animate(
[{ transform: `translateY(${dir * 105}%)` }, { transform: 'translateY(0%)' }],
opts
);
existing.forEach(old => {
old.dataset.leaving = '1';
const curTransform = getComputedStyle(old).transform;
const from = curTransform && curTransform !== 'none' ? curTransform : 'translateY(0%)';
const anim = old.animate(
[{ transform: from }, { transform: `translateY(${-dir * 105}%)` }],
opts
);
anim.onfinish = () => old.remove();
});
}
function setActive(idx, dir = 1, immediate = false) {
if (idx === active) return;
active = idx;
const f = SERVICES[idx];
swapLine(capTitle, f.title, dir, immediate);
swapLine(capSub, f.jp, dir, immediate);
swapLine(capYear, f.note || '\u00a0', dir, immediate);
playLabel.textContent = f.soon ? 'Coming soon' : 'View samples';
playTag.disabled = !!f.soon;
updateTabIndicator();
}
function jumpToFilm(targetIdx) {
const cur = mod(Math.round(T), N);
let diff = targetIdx - cur;
if (diff > N / 2) diff -= N;
if (diff < -N / 2) diff += N;
T = Math.round(T) + diff;
}
prevBtn.addEventListener('click', () => { if (!isOpen) T = Math.round(T) - 1; });
nextBtn.addEventListener('click', () => { if (!isOpen) T = Math.round(T) + 1; });
playTag.addEventListener('click', () => { if (!isOpen) openDetail(); });
detailClose.addEventListener('click', () => closeDetail());
window.addEventListener('keydown', e => {
if (!isVisible()) return;
if (e.key === 'Escape' && isOpen) {
closeDetail();
return;
}
if (isOpen) return;
if (e.key === 'ArrowLeft')  { e.preventDefault(); T = Math.round(T) - 1; }
if (e.key === 'ArrowRight') { e.preventDefault(); T = Math.round(T) + 1; }
if (e.key === 'Enter' && document.activeElement === document.body) {
e.preventDefault();
openDetail();
}
});
root.addEventListener('wheel', e => {
if (isOpen || !isVisible()) return;
e.preventDefault();
const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
T += (delta / (ws + gap)) * 0.5;
clearTimeout(wheelTimer);
wheelTimer = setTimeout(() => {
if (!dragging) T = Math.round(T);
}, 160);
}, { passive: false });
shelfEl.addEventListener('pointerdown', e => {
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