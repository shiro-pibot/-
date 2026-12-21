window.__KINETIC_NEW_UNAVAILABLE__ = false;
window.__KINETIC_NEW_STATUS__ = window.__KINETIC_NEW_STATUS__ || {};
function kineticNewStatus(part, status) {
    window.__KINETIC_NEW_STATUS__[part] = status;
    console.log('[Kinetic NEW ' + part + '] ' + status);
    window.dispatchEvent(new CustomEvent('kinetic-new-status', { detail: { part, status } }));
}
kineticNewStatus('01', 'loading');
const loader        = document.getElementById('loader');
const loaderFill    = document.getElementById('loaderFill');
const loaderPercent = document.getElementById('loaderPercent');

let progress = 0;
const progressInterval = setInterval(() => {
    progress = Math.min(progress + Math.random() * 6 + 2, 92);
    loaderFill.style.width = progress + '%';
    loaderPercent.textContent = Math.floor(progress) + '%';
}, 100);

let loaderHidden = false;
function hideLoader() {
    if (loaderHidden) return;
    loaderHidden = true;
    clearInterval(progressInterval);
    loaderFill.style.width = '100%';
    loaderPercent.textContent = '100%';
    setTimeout(() => loader.classList.add('hidden'), 200);
}

if (document.readyState === 'complete') {
    setTimeout(hideLoader, 400);
} else {
    window.addEventListener('load', () => setTimeout(hideLoader, 450));
}
setTimeout(hideLoader, 6000); 

const canvas     = document.getElementById('glcanvas');
const fallbackEl = document.getElementById('webglFallback');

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
    window.__KINETIC_NEW_UNAVAILABLE__ = true;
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
kineticNewStatus('01', window.__KINETIC_NEW_UNAVAILABLE__ ? 'unavailable' : 'loaded');
