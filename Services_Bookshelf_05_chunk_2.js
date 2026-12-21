}
gl.bindTexture(gl.TEXTURE_2D, texture);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, createFallbackCanvas(seed));
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
const promise = new Promise((resolve) => {
const img = new Image();
img.crossOrigin = 'anonymous';
img.onload = () => {
if (!gl || contextLost || gl.isContextLost() || !gl.isTexture(texture)) {
resolve(null);
return;
}
gl.bindTexture(gl.TEXTURE_2D, texture);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
gl.generateMipmap(gl.TEXTURE_2D);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
poke();
resolve(texture);
};
img.onerror = () => {
console.warn(`Failed to load texture from ${url}. Keeping fallback grid.`);
resolve(null); // on garde la texture fallback déjà uploadée
};
img.src = url;
});
return { texture, promise };
}
function initGLResources() {
if (!gl || gl.isContextLost()) return false;
const vs = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
const fs = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
if (!vs || !fs) {
if (vs) gl.deleteShader(vs);
if (fs) gl.deleteShader(fs);
return false;
}
program = gl.createProgram();
gl.attachShader(program, vs);
gl.attachShader(program, fs);
gl.linkProgram(program);
gl.deleteShader(vs);
gl.deleteShader(fs);
if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
console.error('Program link error:', gl.getProgramInfoLog(program));
gl.deleteProgram(program);
program = null;
return false;
}
quadMesh = createSubdividedQuad(54, 32);
uniformLocs = {
rect:  gl.getUniformLocation(program, 'u_rect'),
time:  gl.getUniformLocation(program, 'u_time'),
seed:  gl.getUniformLocation(program, 'u_seed'),
mode:  gl.getUniformLocation(program, 'u_mode'),
alpha: gl.getUniformLocation(program, 'u_alpha'),
tex:   gl.getUniformLocation(program, 'u_texture'),
};
gl.enable(gl.BLEND);
gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
return true;
}
function destroyGLResources() {
if (!gl || gl.isContextLost()) return;
for (const item of items) {
safeDeleteTexture(item.texture);
item.texture = null;
}
destroyQuadMesh(quadMesh);
quadMesh = null;
if (program) {
gl.deleteProgram(program);
program = null;
}
uniformLocs = {};
}
function reloadAllTextures() {
for (const item of items) {
safeDeleteTexture(item.texture);
const { texture } = loadUnsplashTexture(item.el.dataset.src, item.seed);
item.texture = texture;
}
}
const dock = K.querySelector('.hud-bottom');
const fsOverlay = K.querySelector('.fullscreen-overlay');
const fsFrame = K.querySelector('.fullscreen-frame');
const viewport = K.querySelector('.orbital-viewport');
const fsCredit = K.querySelector('.fullscreen-credit');
let currentIndex   = 0;
let scrollPos      = 0;
let fullscreenItem = null;
let isPointerDown  = false;
let isDragging     = false;
let startX         = 0;
let isWheeling     = false;
let wheelTimeout;
const SPEED_MULTIPLIER = 1.0;
let items = [];
function buildItems() {
items = Array.from(viewport.querySelectorAll('.specimen-card')).map((el, index) => {
const seed = parseFloat(el.dataset.seed || '0');
const item = {
index,
el,
seed,
mode: parseInt(el.dataset.mode, 10),
texture: null,
renderRect: { left: 0, top: 0, width: 600, height: 337 },
alpha: 1.0
};
const activateCard = (e) => {
if (e.target.closest('a') || isDragging) return;
if (currentIndex !== index) goToIndex(index);
else enterFullscreen(item);
};
el.addEventListener('click', activateCard);
el.addEventListener('keydown', (e) => {
if (e.key === 'Enter' || e.key === ' ') {
e.preventDefault();
activateCard(e);
}
});
return item;
});
}
function setActiveUI(idx) {
const clamped = Math.max(0, Math.min(items.length - 1, idx));
dock.querySelectorAll('.nav-pill').forEach((pill, i) => pill.classList.toggle('active', i === clamped));
}
function updateActiveUI(idx) {
const clamped = Math.max(0, Math.min(items.length - 1, idx));
if (currentIndex === clamped) return;
currentIndex = clamped;
setActiveUI(clamped);
}
function goToIndex(idx) {
const clamped = Math.max(0, Math.min(items.length - 1, idx));
currentIndex = clamped;
scrollPos = clamped;
setActiveUI(clamped);
}
dock.addEventListener('click', (e) => {
const b = e.target.closest('.nav-pill');
if (b) goToIndex(parseInt(b.dataset.target, 10));
});
K.addEventListener('wheel', (e) => {
if (fullscreenItem || !running) return;
e.preventDefault();
isWheeling = true;
let delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
if (e.deltaMode === 1) delta *= 32;
else if (e.deltaMode === 2) delta *= window.innerHeight;
scrollPos += delta * 0.0022;
scrollPos = Math.max(-0.25, Math.min(items.length - 0.75, scrollPos));
updateActiveUI(Math.round(scrollPos));
clearTimeout(wheelTimeout);
wheelTimeout = setTimeout(() => {
isWheeling = false;
goToIndex(Math.round(scrollPos));
}, 140);
}, { passive: false });
/* --- Pointeur --- */
viewport.addEventListener('pointerdown', (e) => {
if (fullscreenItem) return;
isPointerDown = true;
isDragging = false;
startX = e.clientX;
});
window.addEventListener('pointermove', (e) => {
if (!isPointerDown || fullscreenItem) return;
const dx = e.clientX - startX;
if (Math.abs(dx) > 6) isDragging = true;
if (isDragging) {
scrollPos -= dx * 0.0022;
scrollPos = Math.max(-0.25, Math.min(items.length - 0.75, scrollPos));
updateActiveUI(Math.round(scrollPos));
startX = e.clientX;
}
});
window.addEventListener('pointerup', () => {
if (!isPointerDown) return;
isPointerDown = false;
if (isDragging) {
goToIndex(Math.round(scrollPos));
setTimeout(() => { isDragging = false; }, 50);
}
});
window.addEventListener('keydown', (e) => {
if (!running) return;
if (e.key === 'Escape' && fullscreenItem) {
e.stopImmediatePropagation();
exitFullscreen();
} else if (!fullscreenItem) {
if (e.key === 'ArrowRight') goToIndex(currentIndex + 1);
if (e.key === 'ArrowLeft')  goToIndex(currentIndex - 1);
if (e.key === 'Enter' && document.activeElement === document.body) {
enterFullscreen(items[currentIndex]);
}
}
});
function setSafeCredit(authorName, authorUrl) {
fsCredit.textContent = '';
if (!authorName) return;
fsCredit.appendChild(document.createTextNode('Photo by '));
if (authorUrl && /^https:\/\/(www\.)?unsplash\.com\//.test(authorUrl)) {
const link = document.createElement('a');
link.href = authorUrl;
link.target = '_blank';
link.rel = 'noopener noreferrer nofollow';
link.textContent = authorName;
fsCredit.appendChild(link);
} else {
fsCredit.appendChild(document.createTextNode(authorName));
}
fsCredit.appendChild(document.createTextNode(' / Unsplash'));
}
function enterFullscreen(item) {
if (!item) return;
fullscreenItem = item;
setSafeCredit(item.el.dataset.author, item.el.dataset.authorUrl);
K.classList.add('fullscreen-active');
fsOverlay.classList.add('active');
}
function exitFullscreen() {
fullscreenItem = null;
K.classList.remove('fullscreen-active');
fsOverlay.classList.remove('active');
}
fsOverlay.addEventListener('click', (e) => {
if (e.target === fsOverlay) exitFullscreen();
});
function resize() {
if (!gl || gl.isContextLost()) return;
const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
canvas.width  = window.innerWidth  * dpr;
canvas.height = window.innerHeight * dpr;
gl.viewport(0, 0, canvas.width, canvas.height);