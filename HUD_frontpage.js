/* ============================================================
   FRONT PAGE - BACKGROUND DETAILS ("HUD")
   Hosted file: loaded by a one-line embed on the Carrd site.
   ============================================================ */
(() => {
  /* ===== EDITATBLES ===== */
  const ENTER_DELAY = 800;   // ms before the spiral starts drawing when the page opens (the wave transition covers ~1s)
  const SPIRAL_TIME = 2600;  // ms the spiral takes to draw itself
  const MOUSE_TRACKING = true; // ruler marker + coordinates follow the mouse :3
  const TEXT = {
    sysLine1: 'SYSTEM // CODE: NEKO-01100111 01101001 01110010 01101100',
    sysLine2: 'ARCHIVE: 桜の猫',
    index: '01',
    indexRest: '/ 05 · HOME',
    note: ['雲を呑んで', '花を吐くなる', '吉野山𖹭'],  // last line is highlighted
    vertical1: 'ALPHA / BETA',
    vertical2: 'MAKANE // 桜の猫'
  };
  /* ==========

   /  /

  =========== */

  const CSS = `
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap');

.carrd-sakura-frontpage {
  --hud-font: 'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
  --hud-line: rgba(163, 147, 115, 0.30);
  --hud-text: rgba(120, 108, 85, 0.72);
  --hud-strong: rgba(163, 147, 115, 0.9);
  --hud-spiral: rgba(224, 128, 154, 0.55);
  --hud-top: 100px;
  --hud-right: 64px;
  --hud-bottom: 56px;
  --hud-left: 40px;
}
.carrd-sakura-frontpage.dark-theme {
  --hud-line: rgba(184, 169, 136, 0.26);
  --hud-text: rgba(184, 169, 136, 0.66);
  --hud-strong: rgba(184, 169, 136, 0.9);
  --hud-spiral: rgba(242, 167, 183, 0.40);
}

.carrd-sakura-frontpage .hud { position: absolute; inset: 0; z-index: 3; pointer-events: none; user-select: none; font-family: var(--hud-font); color: var(--hud-text); }
.carrd-sakura-frontpage .hud * { box-sizing: border-box; }
.carrd-sakura-frontpage .hud-frame { position: absolute; top: var(--hud-top); right: var(--hud-right); bottom: var(--hud-bottom); left: var(--hud-left); }

/* frame lines */
.carrd-sakura-frontpage .hud .ln { position: absolute; background: var(--hud-line); }
.carrd-sakura-frontpage .hud .ln.t { top: 0; left: 0; right: 0; height: 1px; transform-origin: left; }
.carrd-sakura-frontpage .hud .ln.b { bottom: 0; left: 0; right: 0; height: 1px; transform-origin: right; }
.carrd-sakura-frontpage .hud .ln.l { top: 0; bottom: 0; left: 0; width: 1px; transform-origin: bottom; }
.carrd-sakura-frontpage .hud .ln.r { top: 0; bottom: 0; right: 0; width: 1px; transform-origin: top; }
.carrd-sakura-frontpage .hud .tk { position: absolute; width: 1px; height: 9px; background: var(--hud-strong); }
.carrd-sakura-frontpage .hud .tk.top { top: 0; }
.carrd-sakura-frontpage .hud .tk.bot { bottom: 0; }

/* letters and labels */
.carrd-sakura-frontpage .hud .lt { position: absolute; font-size: 12px; font-weight: 500; color: var(--hud-strong); }
.carrd-sakura-frontpage .hud .lt.top { top: 10px; }
.carrd-sakura-frontpage .hud .lt.bot { bottom: 36px; }
.carrd-sakura-frontpage .hud .lb { position: absolute; font-size: 11px; letter-spacing: 0.08em; }

/* golden rectangle + spiral */
.carrd-sakura-frontpage .hud .gold { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.carrd-sakura-frontpage .hud .gold path, .carrd-sakura-frontpage .hud .gold circle { fill: none; stroke: var(--hud-line); stroke-width: 1.3; stroke-linecap: round; }
.carrd-sakura-frontpage .hud .gold .spiral { stroke: var(--hud-spiral); stroke-width: 2.2; }
.carrd-sakura-frontpage .hud .gold .eye { fill: var(--hud-spiral); stroke: none; }

/* texts */
.carrd-sakura-frontpage .hud .sys { position: absolute; top: 24px; left: 26px; font-size: 10.5px; line-height: 1.7; letter-spacing: 0.06em; }
.carrd-sakura-frontpage .hud .idx { position: absolute; top: 74px; left: 26px; display: flex; align-items: baseline; gap: 10px; }
.carrd-sakura-frontpage .hud .idx b { font-family: 'Shippori Mincho', serif; font-size: 40px; font-weight: 400; line-height: 1; color: var(--hud-strong); opacity: 0.8; }
.carrd-sakura-frontpage .hud .idx span { font-size: 10.5px; letter-spacing: 0.12em; }
.carrd-sakura-frontpage .hud .note { position: absolute; right: 3%; bottom: 86px; padding-left: 10px; border-left: 2px solid var(--pink); font-size: 10.5px; line-height: 1.8; letter-spacing: 0.04em; writing-mode: vertical-rl; text-orientation: upright; }
.carrd-sakura-frontpage .hud .note em { font-style: normal; color: var(--pink); }
.carrd-sakura-frontpage .hud .vert { position: absolute; writing-mode: vertical-rl; font-size: 10px; letter-spacing: 0.3em; }
.carrd-sakura-frontpage .hud .vert.v1 { right: 4%; top: 7%; }
.carrd-sakura-frontpage .hud .vert.v2 { right: 6%; top: 36%; color: var(--hud-strong); }
.carrd-sakura-frontpage .hud .read { position: absolute; right: 3%; bottom: 44px; font-size: 10.5px; letter-spacing: 0.08em; }
.carrd-sakura-frontpage .hud .read b { font-weight: 500; color: var(--pink); }

/* dots, links, accents */
.carrd-sakura-frontpage .hud .links { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.carrd-sakura-frontpage .hud .links line { stroke: var(--hud-line); stroke-width: 1; vector-effect: non-scaling-stroke; stroke-dasharray: 2 4; }
.carrd-sakura-frontpage .hud .dot { position: absolute; width: 5px; height: 5px; margin: -2.5px 0 0 -2.5px; border-radius: 50%; background: var(--hud-strong); opacity: 0.55; }
.carrd-sakura-frontpage .hud .dot.pink { background: var(--pink); opacity: 0.8; }
.carrd-sakura-frontpage .hud .acc { position: absolute; }
.carrd-sakura-frontpage .hud .acc.a1 { left: -3px; top: 66%; width: 5px; height: 36px; background: var(--pink); }
.carrd-sakura-frontpage .hud .acc.a2 { left: 42.4%; top: 100%; width: 40px; height: 9px; margin: -4.5px 0 0 -20px; background: var(--hud-strong); opacity: 0.6; }
.carrd-sakura-frontpage .hud .acc.a3 { left: 73%; top: 25%; width: 7px; height: 7px; background: var(--pink); opacity: 0.8; }

/* ruler (right edge) */
.carrd-sakura-frontpage .hud-ruler { position: absolute; top: var(--hud-top); bottom: var(--hud-bottom); right: 8px; width: 48px; }
.carrd-sakura-frontpage .hud-ruler .ticks { position: absolute; top: 0; bottom: 0; left: 0; width: 9px; background-image: linear-gradient(to bottom, var(--hud-line) 1px, transparent 1px); background-size: 100% 5%; border-top: 1px solid var(--hud-line); }
.carrd-sakura-frontpage .hud-ruler .nums { position: absolute; top: -6px; bottom: -6px; left: 14px; display: flex; flex-direction: column; justify-content: space-between; font-size: 9.5px; line-height: 12px; }
.carrd-sakura-frontpage .hud-ruler .mark { position: absolute; left: -7px; top: 0; width: 0; height: 0; margin-top: -4px; border-top: 4px solid transparent; border-bottom: 4px solid transparent; border-right: 7px solid var(--pink); transition: top 0.12s linear; }

/* timeline (bottom) */
.carrd-sakura-frontpage .hud-time { position: absolute; left: 0; right: 0; bottom: 8px; height: 22px; padding: 0 2.5%; display: flex; justify-content: space-between; align-items: flex-end; font-size: 9.5px; }
.carrd-sakura-frontpage .hud-time span { position: relative; padding-top: 7px; }
.carrd-sakura-frontpage .hud-time span::before { content: ''; position: absolute; top: -3px; left: 50%; width: 1px; height: 6px; background: var(--hud-line); }
.carrd-sakura-frontpage .hud-time .mark { position: absolute; top: calc(100% + 9px); left: 0; width: 0; height: 0; margin-left: -4px; padding: 0; border-left: 4px solid transparent; border-right: 4px solid transparent; border-bottom: 7px solid var(--pink); transition: left 0.12s linear; }
.carrd-sakura-frontpage .hud-time .mark::before { display: none; }

/* entrance animation (only when the script arms it) */
@keyframes hud-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes hud-draw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
@keyframes hud-scale { from { transform: scale(0); } to { transform: scale(1); } }
@keyframes hud-pop { 0% { opacity: 0; transform: scale(0); } 100% { opacity: 1; transform: scale(1); } }
.carrd-sakura-frontpage .hud .dr { stroke-dasharray: 1; stroke-dashoffset: 0; }
.carrd-sakura-frontpage .hud.armed:not(.play) .dr { stroke-dashoffset: 1; }
.carrd-sakura-frontpage .hud.armed:not(.play) .fd { opacity: 0; }
.carrd-sakura-frontpage .hud.armed:not(.play) .ln { transform: scale(0); }
.carrd-sakura-frontpage .hud.armed:not(.play) .eye { opacity: 0; }
.carrd-sakura-frontpage .hud.armed.play .dr { animation: hud-draw var(--dur, 1.4s) cubic-bezier(0.25, 0.6, 0.2, 1) var(--del, 0s) both; }
.carrd-sakura-frontpage .hud.armed.play .spiral { --dur: var(--spiral-time, 2.6s); --del: 0.45s; }
.carrd-sakura-frontpage .hud.armed.play .fd { animation: hud-fade 0.9s ease var(--del, 0s) both; }
.carrd-sakura-frontpage .hud.armed.play .ln { animation: hud-scale 1.1s cubic-bezier(0.3, 0.7, 0.2, 1) both; }
.carrd-sakura-frontpage .hud.armed.play .eye { transform-box: fill-box; transform-origin: center; animation: hud-pop 0.7s ease calc(var(--spiral-time, 2.6s) + 0.4s) both; }

@media (max-width: 760px) {
  .carrd-sakura-frontpage { --hud-top: 150px; --hud-right: 14px; --hud-bottom: 20px; --hud-left: 14px; }
  .carrd-sakura-frontpage .hud-ruler, .carrd-sakura-frontpage .hud-time, .carrd-sakura-frontpage .hud .vert,
  .carrd-sakura-frontpage .hud .note, .carrd-sakura-frontpage .hud .read, .carrd-sakura-frontpage .hud .links,
  .carrd-sakura-frontpage .hud .dot, .carrd-sakura-frontpage .hud .acc, .carrd-sakura-frontpage .hud .sys { display: none; }
  .carrd-sakura-frontpage .hud .lt.bot { bottom: 8px; }
  .carrd-sakura-frontpage .hud .idx, .carrd-sakura-frontpage .hud .lb { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .carrd-sakura-frontpage .hud.armed .dr, .carrd-sakura-frontpage .hud.armed .fd, .carrd-sakura-frontpage .hud.armed .ln, .carrd-sakura-frontpage .hud.armed .eye { animation: none !important; opacity: 1 !important; stroke-dashoffset: 0 !important; transform: none !important; }
}
`;

  const SPIRAL = 'M0 1000 A1000 1000 0 0 1 1000 0 A618 618 0 0 1 1618 618 A382 382 0 0 1 1236 1000 A236 236 0 0 1 1000 764 A146 146 0 0 1 1146 618 A90 90 0 0 1 1236 708 A56 56 0 0 1 1180 764 A34 34 0 0 1 1146 730 A22 22 0 0 1 1168 708 A12 12 0 0 1 1180 720';
  const LINES = ['M0 0H1618V1000H0Z', 'M1000 0V1000', 'M1000 618H1618', 'M1236 618V1000', 'M1000 764H1236', 'M1146 618V764', 'M1146 708H1236', 'M1180 708V764', 'M1146 730H1180'];
  const DOTS = [[27, 12, 1], [33, 88, 0], [47, 18, 0], [52, 64, 1], [67.8, 10.6, 0], [77, 84, 0], [88, 44, 1], [93, 70, 0]];
  const LINKS = [[27, 12, 47, 18], [47, 18, 67.8, 10.6], [52, 64, 77, 84], [88, 44, 93, 70]];

  const init = () => {
    const root = document.getElementById('carrd-sakura-frontpage');
    if (!root || root.dataset.hudInit === 'true') return;
    root.dataset.hudInit = 'true';

    const style = document.createElement('style');
    style.textContent = CSS;
    root.appendChild(style);

    const nums = Array.from({ length: 11 }, (_, i) =>
      '<span>' + (i * 10) + '</span>'
    ).join('');

    const time = Array.from({ length: 20 }, (_, i) =>
      '<span>' + String(i + 1).padStart(2, '0') + '</span>'
    ).join('');

    const hud = document.createElement('div');
    hud.className = 'hud';
    hud.setAttribute('aria-hidden', 'true');
    hud.style.setProperty('--spiral-time', SPIRAL_TIME + 'ms');

    const lineHTML = LINES.map((d, i) =>
      '<path class="dr" pathLength="1" style="--del:' +
      (0.15 + i * 0.12).toFixed(2) +
      's" d="' + d + '"/>'
    ).join('');

    const linkHTML = LINKS.map(l =>
      '<line x1="' + l[0] +
      '" y1="' + l[1] +
      '" x2="' + l[2] +
      '" y2="' + l[3] + '"/>'
    ).join('');

    const dotHTML = DOTS.map((d, i) =>
      '<i class="dot fd' + (d[2] ? ' pink' : '') +
      '" style="left:' + d[0] +
      '%;top:' + d[1] +
      '%;--del:' + (1 + i * 0.08).toFixed(2) +
      's"></i>'
    ).join('');

    const noteHTML = TEXT.note.map((line, i, arr) =>
      i === arr.length - 1
        ? '<em>' + line + '</em>'
        : line
    ).join('<br>');

    const html =
    '<div class="hud-frame">' +
      '<i class="ln t"></i><i class="ln b"></i><i class="ln l"></i><i class="ln r"></i>' +
      '<i class="tk top fd" style="left:38.2%"></i><i class="tk bot fd" style="left:61.8%"></i>' +
      '<span class="lt top fd" style="left:10px;--del:.5s">A</span>' +
      '<span class="lt top fd" style="left:38.2%;margin-left:8px;--del:.6s">B</span>' +
      '<span class="lt top fd" style="right:10px;--del:.7s">F</span>' +
      '<span class="lt bot fd" style="left:10px;--del:.8s">X</span>' +
      '<span class="lt bot fd" style="left:61.8%;margin-left:8px;--del:.9s">D</span>' +
      '<span class="lt bot fd" style="right:10px;--del:1s">Y</span>' +
      '<span class="lb fd" style="top:12px;left:50%;transform:translateX(-50%);--del:.8s">2×0.618</span>' +
      '<span class="lb fd" style="bottom:36px;left:calc(61.8% + 28px);color:var(--hud-strong);--del:1.1s">1.618</span>' +

      '<svg class="gold" viewBox="0 0 1618 1000" preserveAspectRatio="xMidYMid meet">' +
        '<g transform="translate(0 1000) scale(1 -1)">' +
          lineHTML +
          '<circle class="eye" cx="1180" cy="720" r="5"/>' +
        '</g>' +
      '</svg>' +

      '<svg class="links fd" viewBox="0 0 100 100" preserveAspectRatio="none" style="--del:1.2s">' +
        linkHTML +
      '</svg>' +

      dotHTML +

      '<i class="acc a1 fd" style="--del:1.3s"></i>' +
      '<i class="acc a2 fd" style="--del:1.4s"></i>' +
      '<i class="acc a3 fd" style="--del:1.5s"></i>' +

      '<div class="sys fd" style="--del:.9s">' +
        TEXT.sysLine1 + '<br>' + TEXT.sysLine2 +
      '</div>' +

      '<div class="idx fd" style="--del:1s"><b>' +
        TEXT.index + '</b><span>' + TEXT.indexRest +
      '</span></div>' +

      '<div class="note fd" style="--del:1.4s">' + noteHTML + '</div>' +

      '<div class="vert v1 fd" style="--del:1.2s">' +
        TEXT.vertical1 +
      '</div>' +

      '<div class="vert v2 fd" style="--del:1.3s">' +
        TEXT.vertical2 +
      '</div>' +

      '<div class="read fd" style="--del:1.5s">X <b data-x>0.000</b> · Y <b data-y>0.000</b></div>' +

      '<div class="hud-time fd" style="--del:1s">' +
        time + '<i class="mark" data-tmark></i>' +
      '</div>' +
    '</div>' +

    '<div class="hud-ruler fd" style="--del:.8s">' +
      '<div class="ticks"></div>' +
      '<div class="nums">' + nums + '</div>' +
      '<i class="mark" data-rmark></i>' +
    '</div>';

    hud.innerHTML = html;

    const goldSVG = hud.querySelector('.gold');
    const spiralPath = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'path'
    );

    spiralPath.setAttribute('class', 'dr spiral');
    spiralPath.setAttribute('pathLength', '1');
    spiralPath.setAttribute('d', SPIRAL);

    const eye = goldSVG && goldSVG.querySelector('.eye');

    if (goldSVG && eye) {
      eye.parentNode.insertBefore(spiralPath, eye);
    }

    const particles = root.querySelector('.particles');

    if (particles) {
      root.insertBefore(hud, particles.nextSibling);
    } else {
      root.appendChild(hud);
    }

    // constellation over the corner flower (the dots follow the blossoms on every screen size)
    const FLOWER_POINTS = [[186, 69, 0], [244, 78, 1], [188, 126, 0], [122, 149, 0]]; // blossom centers (the flower drawing is 300 x 300)
    const FLOWER_LINKS = [[0, 1], [0, 2], [2, 3]];  // which flower points are connected
    const FAR_DOT = { x: 6, y: 22, to: 1 };         // top-left dot (% of the frame) connected to flower point number 1
    const con = document.createElement('div');
    con.className = 'const';
    con.style.cssText = 'position:absolute;inset:0;';
    con.innerHTML = '<svg class="links fd" style="--del:1.2s"></svg>' +
      '<i class="dot fd" style="--del:1s"></i>' +
      FLOWER_POINTS.map((p, i) => '<i class="dot fd' + (p[2] ? ' pink' : '') + '" style="--del:' + (1.6 + i * 0.1).toFixed(2) + 's"></i>').join('');
    hud.appendChild(con);
    const conSvg = con.querySelector('svg');
    const conDots = con.querySelectorAll('.dot');
    const layoutConstellation = () => {
      const flower = root.querySelector('.corner-flower');
      const fr = hud.querySelector('.hud-frame');
      if (!flower || !fr) return;
      const a = flower.getBoundingClientRect();
      const b = fr.getBoundingClientRect();
      if (!a.width || !b.width) return; // page hidden
      const pts = FLOWER_POINTS.map(p => [a.left + (p[0] / 300) * a.width, a.top + (p[1] / 300) * a.height]);
      const far = [b.left + (FAR_DOT.x / 100) * b.width, b.top + (FAR_DOT.y / 100) * b.height];
      const lines = FLOWER_LINKS.map(l => [pts[l[0]], pts[l[1]]]).concat([[far, pts[FAR_DOT.to]]]);
      conSvg.innerHTML = lines.map(l => '<line x1="' + l[0][0] + '" y1="' + l[0][1] + '" x2="' + l[1][0] + '" y2="' + l[1][1] + '"/>').join('');
      // dot 0 = the far dot (top-left), dots 1... = the flower points: dots and lines use exactly the same numbers
      conDots[0].style.left = far[0] + 'px'; conDots[0].style.top = far[1] + 'px';
      pts.forEach((p, i) => { conDots[i + 1].style.left = p[0] + 'px'; conDots[i + 1].style.top = p[1] + 'px'; });
    };
    layoutConstellation();
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(layoutConstellation);
      ro.observe(root);
      ro.observe(hud.querySelector('.hud-frame')); // also when the frame itself changes size (style/fonts finishing to load)
    }
    window.addEventListener('resize', layoutConstellation);
    window.addEventListener('load', layoutConstellation);
    style.addEventListener('load', layoutConstellation);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutConstellation);
    [300, 1200, 2800].forEach(ms => setTimeout(layoutConstellation, ms));

    // coordinates follow the mouse (ruler marker, timeline marker and the X / Y readout)
    const frame = hud.querySelector('.hud-frame');
    const rMark = hud.querySelector('[data-rmark]');
    const tMark = hud.querySelector('[data-tmark]');
    const rx = hud.querySelector('[data-x]');
    const ry = hud.querySelector('[data-y]');
    let visible = false, px = 0, py = 0, queued = false;
    const paint = () => {
      queued = false;
      const r = frame.getBoundingClientRect();
      const fx = Math.min(1, Math.max(0, (px - r.left) / r.width));
      const fy = Math.min(1, Math.max(0, (py - r.top) / r.height));
      rMark.style.top = (fy * 100) + '%';
      tMark.style.left = (fx * 100) + '%';
      rx.textContent = fx.toFixed(3);
      ry.textContent = fy.toFixed(3);
    };
    if (MOUSE_TRACKING && window.matchMedia('(pointer: fine)').matches) {
      window.addEventListener('pointermove', e => {
        if (!visible) return;
        px = e.clientX; py = e.clientY;
        if (!queued) { queued = true; requestAnimationFrame(paint); }
      }, { passive: true });
    }

    // the spiral draws itself every time this page opens
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let timer = 0, first = true;
    const play = () => {
      if (reduce) return;
      clearTimeout(timer);
      hud.classList.remove('play');
      hud.classList.add('armed');
      void hud.offsetWidth;
      timer = setTimeout(() => hud.classList.add('play'), first ? 350 : ENTER_DELAY);
      first = false;
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        const now = entries[entries.length - 1].isIntersecting;
        if (now && !visible) play();
        visible = now;
      }).observe(root);
    } else {
      visible = true;
      play();
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
