
(() => {
  const initInner = () => {
    const root = document.getElementById('carrd-services');
    if (!root || root.dataset.csInitialized === 'true') return;
    root.dataset.csInitialized = 'true';
    const isVisible = () => root.isConnected && root.getClientRects().length > 0;

    const syncTheme = theme => root.classList.toggle('dark-theme', theme === 'dark');
    document.addEventListener('carrd-theme-change', e => syncTheme(e.detail.theme));
    syncTheme(window.__SERVICES_BOOKSHELF_THEME__ || (window.CarrdTheme ? window.CarrdTheme.get() : (localStorage.getItem('carrd-sakura-theme') || 'light')));

const kinetic = (function (K) {
'use strict';
let running = false;
const canvas     = K.querySelector('.glcanvas');
const fallbackEl = K.querySelector('.webgl-fallback');
function showFallback(msg) {
fallbackEl.textContent = msg;
fallbackEl.style.display = 'block';
}
function hideFallback() {
fallbackEl.style.display = 'none';
}
let gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
if (!gl) {
showFallback('WebGL 2.0 is unavailable on this browser or device. Please enable hardware acceleration.');
return;
}
let contextLost = false;
let rafId       = null;
let program     = null;
let quadMesh    = null;
let uniformLocs = {};
const vertexShaderSource = `#version 300 es
precision highp float;
layout(location = 0) in vec2 a_position;
layout(location = 1) in vec2 a_uv;
uniform vec4  u_rect;
uniform float u_time;
uniform float u_seed;
uniform int   u_mode;
out vec2  v_uv;
out float v_elevation;
vec2 organicDrift(vec2 uv, float t, float seed) {
vec2 warp = vec2(
sin(uv.y * 3.1 + t * 0.67 + seed * 1.3),
cos(uv.x * 2.9 - t * 0.53 + seed * 2.1)
) * 0.35;
vec2 p = uv + warp;
float dx = sin(p.y * 4.2 + t * 1.13 + seed) * 0.50
+ cos(p.x * 6.7 - t * 0.79 + seed * 1.7) * 0.30
+ sin((p.x + p.y) * 9.3 + t * 1.61 + seed * 0.4) * 0.20;
float dy = cos(p.x * 3.8 + t * 0.97 + seed * 1.1) * 0.50
+ sin(p.y * 7.1 + t * 0.61 + seed * 2.3) * 0.30
+ cos((p.x - p.y) * 8.9 - t * 1.43 + seed * 0.8) * 0.20;
float gust = 0.7 + 0.45 * sin(t * 0.41 + seed * 3.1) * cos(t * 0.27 - seed);
return vec2(dx, dy) * gust;
}
void main() {
v_uv = a_uv;
float borderPin = sin(a_uv.x * 3.14159265) * sin(a_uv.y * 3.14159265);
vec2 centered = a_uv - 0.5;
float dist = length(centered);
vec2 displacedLocal = a_position;
v_elevation = 0.0;
if (u_mode == 0) {
vec2 drift = organicDrift(a_uv, u_time, u_seed);
v_elevation = (drift.x + drift.y) * 0.5 * borderPin;
displacedLocal += drift * 0.348 * borderPin;
} else if (u_mode == 1) {
float waveX = sin(a_uv.y * 12.0 + u_time * 1.8) * 0.16
+ sin(a_uv.y * 5.0 - u_time * 1.1) * 0.12;
float waveY = cos(a_uv.x * 6.0 + u_time * 1.3) * 0.05;
displacedLocal += vec2(waveX, waveY) * borderPin;
v_elevation = waveX * 2.5 * borderPin;
} else if (u_mode == 2) {
float pulse = sin(u_time * 1.4 - dist * 5.0) * 0.45;
displacedLocal += centered * pulse * borderPin;
v_elevation = pulse * 0.8 * borderPin;
} else if (u_mode == 3) {
float angle = sin(u_time * 0.9) * 0.65 * (1.0 - smoothstep(0.0, 0.55, dist));
float s = sin(angle);
float c = cos(angle);
vec2 rotated = vec2(
centered.x * c - centered.y * s,
centered.x * s + centered.y * c
);
vec2 swirlOffset = (rotated - centered) * 2.2;
displacedLocal += swirlOffset * borderPin;
v_elevation = angle * 0.6 * borderPin;
} else if (u_mode == 4) {
float ripple = sin(dist * 26.0 - u_time * 3.2) * exp(-dist * 2.5);
vec2 dir = dist > 0.001 ? normalize(centered) : vec2(0.0);
displacedLocal += dir * ripple * 0.14 * borderPin;
v_elevation = ripple * 1.2 * borderPin;
}
vec2 screenPos = u_rect.xy + displacedLocal * u_rect.zw;
gl_Position = vec4(screenPos, 0.0, 1.0);
}
`;
const fragmentShaderSource = `#version 300 es
precision highp float;
precision highp int;
in vec2  v_uv;
in float v_elevation;
uniform sampler2D u_texture;
uniform float     u_time;
uniform float     u_seed;
uniform int       u_mode;
uniform float     u_alpha;
out vec4 fragColor;
void main() {
float borderPin = sin(v_uv.x * 3.14159265) * sin(v_uv.y * 3.14159265);
vec2 uv = v_uv;
if (u_mode == 0) {
vec2 p = v_uv * 4.5 + vec2(u_seed);
vec2 floatOffset = vec2(
sin(p.y * 1.4 + u_time * 1.27) + cos(p.x * 2.1 - u_time * 0.83) * 0.5,
cos(p.x * 1.3 + u_time * 1.09) + sin(p.y * 2.3 + u_time * 0.71) * 0.5
) * 0.008 * borderPin;
uv += floatOffset;
}
vec4 texColor = texture(u_texture, uv);
float lightRipple = 1.0 + v_elevation * 0.14;
fragColor = vec4(texColor.rgb * lightRipple, texColor.a * u_alpha);
}
`;
function compileShader(type, src) {
const shader = gl.createShader(type);
if (!shader) return null;
gl.shaderSource(shader, src);
gl.compileShader(shader);
if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
gl.deleteShader(shader);
return null;
}
return shader;
}
function createSubdividedQuad(segX, segY) {
const positions = [], uvs = [], indices = [];
for (let y = 0; y <= segY; y++) {
const v = y / segY;
for (let x = 0; x <= segX; x++) {
const u = x / segX;
positions.push(u * 2.0 - 1.0, (1.0 - v) * 2.0 - 1.0);
uvs.push(u, v);
}
}
for (let y = 0; y < segY; y++) {
for (let x = 0; x < segX; x++) {
const r1 = y * (segX + 1), r2 = (y + 1) * (segX + 1);
indices.push(r1 + x, r2 + x, r1 + x + 1, r1 + x + 1, r2 + x, r2 + x + 1);
}
}
const vao = gl.createVertexArray();
gl.bindVertexArray(vao);
const posBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const uvBuf = gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
gl.enableVertexAttribArray(1);
gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 0, 0);
const idxBuf = gl.createBuffer();
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
gl.bindVertexArray(null);
return { vao, count: indices.length, posBuf, uvBuf, idxBuf };
}
function destroyQuadMesh(mesh) {
if (!mesh) return;
if (mesh.posBuf && gl.isBuffer(mesh.posBuf)) gl.deleteBuffer(mesh.posBuf);
if (mesh.uvBuf  && gl.isBuffer(mesh.uvBuf))  gl.deleteBuffer(mesh.uvBuf);
if (mesh.idxBuf && gl.isBuffer(mesh.idxBuf)) gl.deleteBuffer(mesh.idxBuf);
if (mesh.vao) gl.deleteVertexArray(mesh.vao);
}
function createFallbackCanvas(seed) {
const c = document.createElement('canvas');
c.width = 512;
c.height = 288;
const ctx = c.getContext('2d');
const grad = ctx.createLinearGradient(0, 0, 512, 288);
grad.addColorStop(0, `hsl(${(seed * 45 + 195) % 360}, 65%, 20%)`);
grad.addColorStop(1, `hsl(${(seed * 45 + 245) % 360}, 75%, 8%)`);
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 512, 288);
ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
for (let x = 0; x <= 512; x += 32) {
ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 288); ctx.stroke();
}
for (let y = 0; y <= 288; y += 32) {
ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
}
return c;
}
function safeDeleteTexture(tex) {
if (!tex) return;
if (gl && !gl.isContextLost() && gl.isTexture(tex)) {
gl.deleteTexture(tex);
}
}
function loadUnsplashTexture(url, seed) {
if (!gl || gl.isContextLost()) {
return { texture: null, promise: Promise.resolve(null) };
}
const texture = gl.createTexture();
if (!texture) {
return { texture: null, promise: Promise.resolve(null) };