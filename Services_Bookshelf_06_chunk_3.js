poke();
}
window.addEventListener('resize', resize);
let simTime = 0;
let dirtyUntil = 0, idleDrawn = false;
const poke = () => { dirtyUntil = performance.now() + 900; idleDrawn = false; };
let lastNow = performance.now();
function render(now) {
if (!running || contextLost || !program || !quadMesh) return;
const dt = Math.min((now - lastNow) * 0.001, 0.1); // cap anti-saut
lastNow = now;
simTime += dt * SPEED_MULTIPLIER;
const winW = window.innerWidth;
const winH = window.innerHeight;
if (!isPointerDown && !isWheeling && !fullscreenItem) {
scrollPos += (currentIndex - scrollPos) * 0.14;
}
const baseCardW = Math.min(winW * 0.56, 680);
const baseCardH = baseCardW * (9 / 16);
const spacing   = baseCardW * 0.88;
let moving = isPointerDown || isWheeling || MODES.some(m => m !== 5) || Math.abs(currentIndex - scrollPos) > 0.002;
items.forEach((item, i) => {
const offset    = i - scrollPos;
const absOffset = Math.abs(offset);
const scale     = Math.max(0.68, 1 - absOffset * 0.22);
const xShift    = offset * spacing;
const opacity   = Math.max(0, 1 - absOffset * 0.45);
item.el.classList.toggle('is-center', absOffset < 0.35 && !fullscreenItem);
item.el.style.transform = `translate3d(${xShift}px, 0, 0) scale(${scale})`;
item.el.style.opacity   = fullscreenItem ? 0 : opacity;
let targetRect, targetAlpha;
if (fullscreenItem === item) {
targetRect = fsFrame.getBoundingClientRect();
targetAlpha = 1.0;
} else if (fullscreenItem) {
targetRect = item.renderRect;
targetAlpha = 0.0;
} else {
const w = baseCardW * scale;
const h = baseCardH * scale;
targetRect = {
left:   (winW - w) * 0.5 + xShift,
top:    (winH - h) * 0.5,
width:  w,
height: h
};
targetAlpha = opacity;
}
const lerpSpeed = fullscreenItem ? 0.16 : 0.28;
item.renderRect.left   += (targetRect.left   - item.renderRect.left)   * lerpSpeed;
item.renderRect.top    += (targetRect.top    - item.renderRect.top)    * lerpSpeed;
item.renderRect.width  += (targetRect.width  - item.renderRect.width)  * lerpSpeed;
item.renderRect.height += (targetRect.height - item.renderRect.height) * lerpSpeed;
item.alpha             += (targetAlpha       - item.alpha)             * 0.18;
if (Math.abs(targetRect.left - item.renderRect.left) > 0.25 || Math.abs(targetRect.top - item.renderRect.top) > 0.25 || Math.abs(targetRect.width - item.renderRect.width) > 0.25 || Math.abs(targetAlpha - item.alpha) > 0.004) moving = true;
});
if (!moving && now >= dirtyUntil) {
if (idleDrawn) { rafId = requestAnimationFrame(render); return; }
idleDrawn = true;
} else {
idleDrawn = false;
}
gl.clearColor(0, 0, 0, 0);
gl.clear(gl.COLOR_BUFFER_BIT);
gl.useProgram(program);
gl.bindVertexArray(quadMesh.vao);
gl.uniform1i(uniformLocs.tex, 0);
const sortedItems = [...items].sort((a, b) => a.alpha - b.alpha);
for (const item of sortedItems) {
if (item.alpha < 0.01 || !item.texture) continue;
if (gl.isContextLost()) break;
const r = item.renderRect;
const ndcWidth   = r.width  / winW;
const ndcHeight  = r.height / winH;
const ndcCenterX = ((r.left + r.width  * 0.5) / winW) * 2.0 - 1.0;
const ndcCenterY = 1.0 - ((r.top  + r.height * 0.5) / winH) * 2.0;
const itemTime = (item.mode === 0 && item.seed === 0)
? simTime
: simTime * (0.8 + (item.seed % 1.0) * 0.5) + item.seed * 10.0;
gl.uniform1f(uniformLocs.time,  itemTime);
gl.uniform4f(uniformLocs.rect,  ndcCenterX, ndcCenterY, ndcWidth, ndcHeight);
gl.uniform1f(uniformLocs.seed,  item.seed);
gl.uniform1i(uniformLocs.mode,  item.mode);
gl.uniform1f(uniformLocs.alpha, item.alpha);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, item.texture);
gl.drawElements(gl.TRIANGLES, quadMesh.count, gl.UNSIGNED_SHORT, 0);
}
rafId = requestAnimationFrame(render);
}
canvas.addEventListener('webglcontextlost', (event) => {
event.preventDefault(); // autorise la restauration
contextLost = true;
if (rafId !== null) {
cancelAnimationFrame(rafId);
rafId = null;
}
for (const item of items) item.texture = null;
program  = null;
quadMesh = null;
uniformLocs = {};
showFallback('Graphics context lost, restoring…');
}, false);
canvas.addEventListener('webglcontextrestored', () => {
contextLost = false;
if (!gl || gl.isContextLost()) {
gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
}
if (!gl) {
showFallback('Could not restore the WebGL context.');
return;
}
if (!initGLResources()) {
showFallback('Failed to restore WebGL resources.');
return;
}
reloadAllTextures();
resize();
hideFallback();
lastNow = performance.now();
if (rafId === null) {
rafId = requestAnimationFrame(render);
}
}, false);
window.addEventListener('pagehide', () => {
if (rafId !== null) {
cancelAnimationFrame(rafId);
rafId = null;
}
destroyGLResources();
});
const glReady = initGLResources();
if (!glReady) showFallback('WebGL 2.0 is unavailable on this browser or device.');
const MODES = [5]; // 0-4 = animated wave effects, 5 = still image (no distortion)
function open(urls, title) {
viewport.innerHTML = '';
dock.innerHTML = '';
for (const it of items) safeDeleteTexture(it.texture);
items = [];
urls.forEach((src, i) => {
const n = String(i + 1).padStart(2, '0');
const card = document.createElement('div');
card.className = 'specimen-card';
card.setAttribute('role', 'button');
card.tabIndex = 0;
card.setAttribute('aria-label', `${title} ${n}`);
card.dataset.src = src;
card.dataset.seed = String((i * 2.3) % 9);
card.dataset.mode = String(MODES[i % MODES.length]);
card.innerHTML = '<div class="specimen-label"><span class="specimen-name"></span><span class="specimen-action">[ CLICK TO EXPAND ]</span></div>';
card.querySelector('.specimen-name').textContent = `${n} // ${title}`;
viewport.appendChild(card);
const pill = document.createElement('button');
pill.type = 'button';
pill.className = 'nav-pill';
pill.dataset.target = String(i);
pill.textContent = n;
dock.appendChild(pill);
});
buildItems();
currentIndex = 0;
scrollPos = 0;
setActiveUI(0);
running = true;
poke();
if (glReady) {
resize();
reloadAllTextures();
lastNow = performance.now();
if (rafId !== null) cancelAnimationFrame(rafId);
rafId = requestAnimationFrame(render);
}
}
function close() {
running = false;
if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
if (fullscreenItem) exitFullscreen();
for (const it of items) { safeDeleteTexture(it.texture); it.texture = null; }
}
return { open, close };
})(root.querySelector('.k-stage'));

(() => {
  /* ================= EDIT HERE ================= */
  // Images shown in the carousel when a service has no own "images" list.
  const DEFAULT_IMAGES = [
    'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1600&q=85',
    'https://images.unsplash.com/photo-1600673736081-50451fd6e9eb?auto=format&fit=crop&w=1600&q=85',
    'https://images.unsplash.com/photo-1522151656182-013606406818?auto=format&fit=crop&w=1600&q=85',
    'https://images.unsplash.com/photo-1603397271039-4f3f1f863630?auto=format&fit=crop&w=1600&q=85',
    'https://images.unsplash.com/photo-1669843136865-ec263be282d8?auto=format&fit=crop&w=1600&q=85',
    'https://images.unsplash.com/photo-1599753446431-ef1b500f505e?auto=format&fit=crop&w=1600&q=85'
  ];

  // One book per service. Optional fields: note (extra caption line, e.g. a price),
  // images: [ 'url', ... ] (carousel images for that book), soon: true (book can't be opened).
  const SERVICES = [
    { title: 'Design & Reference Sheet', short: 'Reference Sheet', jp: 'キャラデザ・設定画', note: 'From 400 USD', color: '#f2a7b7', ink: '#2a1b20', images: ['https://file.garden/ainp149KFjGE8fR7/carrd_assets/makane_character_img.png']},
