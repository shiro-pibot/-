kineticNewStatus('02', 'loading');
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
            // Contexte perdu ou texture invalidée entre-temps : on abandonne
            if (!gl || contextLost || gl.isContextLost() || !gl.isTexture(texture)) {
                resolve(null);
                return;
            }
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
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
kineticNewStatus('02', 'loaded');
