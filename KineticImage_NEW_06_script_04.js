kineticNewStatus('04', 'loading');
let simTime = 0;
let lastNow = performance.now();

function render(now) {
    if (contextLost || !program || !quadMesh) return;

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
    });

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindVertexArray(quadMesh.vao);
    gl.uniform1i(uniformLocs.tex, 0);

    // Tri stable : les items les plus transparents d'abord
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

    showFallback('Contexte graphique interrompu — restauration en cours…');
}, false);

canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;

    if (!gl || gl.isContextLost()) {
        gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
    }

    if (!gl) {
        showFallback('Impossible de restaurer le contexte WebGL.');
        return;
    }

    if (!initGLResources()) {
        showFallback('Échec de la restauration des ressources WebGL.');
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

if (window.__KINETIC_NEW_UNAVAILABLE__) {
    kineticNewStatus('04', 'unavailable');
} else if (initGLResources()) {
    resize();
    reloadAllTextures();
    lastNow = performance.now();
    rafId = requestAnimationFrame(render);
    kineticNewStatus('04', 'ready');
} else {
    showFallback('Échec de l’initialisation des ressources WebGL.');
    kineticNewStatus('04', 'fallback');
}
