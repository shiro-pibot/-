kineticNewStatus('03', 'loading');
const cardElements    = Array.from(document.querySelectorAll('.specimen-card'));
const navPills        = Array.from(document.querySelectorAll('.nav-pill'));
const telemetryCoords = null;
const fsOverlay       = document.getElementById('fsOverlay');
const fsFrame         = document.getElementById('fsFrame');
const viewport        = document.getElementById('viewport');
const fsCredit        = document.getElementById('fsCredit');

let currentIndex   = 0;
let scrollPos      = 0;
let fullscreenItem = null;
let isPointerDown  = false;
let isDragging     = false;
let startX         = 0;
let isWheeling     = false;
let wheelTimeout;

const SPEED_MULTIPLIER = 1.0;

const items = cardElements.map((el, index) => {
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

function setActiveUI(idx) {
    const clamped = Math.max(0, Math.min(items.length - 1, idx));
    navPills.forEach((pill, i) => pill.classList.toggle('active', i === clamped));
    if (items[clamped] && telemetryCoords) {
        telemetryCoords.textContent =
            `SECTOR 0${clamped + 1} / 0${items.length} — MODE ${items[clamped].mode}`;
    }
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

navPills.forEach(pill => {
    pill.addEventListener('click', () => goToIndex(parseInt(pill.dataset.target, 10)));
});

window.addEventListener('wheel', (e) => {
    if (fullscreenItem) return;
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
    if (e.key === 'Escape' && fullscreenItem) {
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
    document.body.classList.add('fullscreen-active');
    fsOverlay.classList.add('active');
}

function exitFullscreen() {
    fullscreenItem = null;
    document.body.classList.remove('fullscreen-active');
    fsOverlay.classList.remove('active');
}

fsOverlay.addEventListener('click', (e) => {
    if (e.target === fsOverlay) exitFullscreen();
});

function resize() {
    if (!gl || gl.isContextLost()) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width  = window.innerWidth  * dpr;
    canvas.height = window.innerHeight * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
}
window.addEventListener('resize', resize);
kineticNewStatus('03', 'loaded');
