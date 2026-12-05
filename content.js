// Thirdline — desenha a grade da regra dos terços sobre cada <video> visível.
// Roda em todos os frames (all_frames), então alcança players embutidos em
// iframes de outro domínio, como o player.twitch.tv.
(() => {
  'use strict';
  if (window.__thirdlineLoaded) return;
  window.__thirdlineLoaded = true;

  const DEFAULTS = {
    enabled: true,
    mode: 'thirds', // 'thirds' | 'phi'
    color: '#ffffff',
    opacity: 0.6,
    thickness: 1,
    outline: true,
    center: false,
  };
  const RATIOS = {
    thirds: [1 / 3, 2 / 3],
    phi: [0.381966, 0.618034], // 1/φ² e 1/φ
  };
  const MIN_W = 120;
  const MIN_H = 68;
  const IDLE_POLL_MS = 1000; // sem nenhum <video> na página: verifica 1x por segundo

  const storage =
    typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local
      ? chrome.storage.local
      : null;

  let settings = { ...DEFAULTS };
  const overlays = new Map(); // video -> { host, box, rect }
  const videos = document.getElementsByTagName('video'); // coleção viva
  let rafId = 0;
  let timerId = 0;

  const SHADOW_CSS = `
    .box { position: absolute; inset: 0; opacity: var(--o); }
    .l { position: absolute; background: var(--c); }
    .outline .l { box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.45); }
    .v { top: 0; bottom: 0; width: var(--t); transform: translateX(-50%); }
    .h { left: 0; right: 0; height: var(--t); transform: translateY(-50%); }
    .c { display: none; left: 50%; top: 50%; }
    .center .c { display: block; }
    .cv { width: var(--t); height: 18px; transform: translate(-50%, -50%); }
    .ch { width: 18px; height: var(--t); transform: translate(-50%, -50%); }
  `;

  function setImportant(el, props) {
    for (const [k, v] of Object.entries(props)) el.style.setProperty(k, v, 'important');
  }

  function createOverlay() {
    const host = document.createElement('div');
    host.setAttribute('data-thirdline', '');
    setImportant(host, {
      all: 'initial',
      position: 'fixed',
      display: 'block',
      left: '0px',
      top: '0px',
      width: '0px',
      height: '0px',
      margin: '0',
      padding: '0',
      border: '0',
      'pointer-events': 'none',
      'z-index': '2147483647',
      contain: 'strict',
    });
    const root = host.attachShadow({ mode: 'closed' });
    const style = document.createElement('style');
    style.textContent = SHADOW_CSS;
    const box = document.createElement('div');
    box.className = 'box';
    for (const cls of ['l v v1', 'l v v2', 'l h h1', 'l h h2', 'l c cv', 'l c ch']) {
      const line = document.createElement('div');
      line.className = cls;
      box.append(line);
    }
    root.append(style, box);
    const ov = { host, box, rect: null, hidden: false };
    applySettings(ov);
    return ov;
  }

  function applySettings(ov) {
    const [a, b] = RATIOS[settings.mode] || RATIOS.thirds;
    const s = ov.box.style;
    s.setProperty('--c', settings.color);
    s.setProperty('--o', String(settings.opacity));
    s.setProperty('--t', `${settings.thickness}px`);
    ov.box.classList.toggle('outline', !!settings.outline);
    ov.box.classList.toggle('center', !!settings.center);
    const q = (sel) => ov.box.querySelector(sel).style;
    q('.v1').left = `${a * 100}%`;
    q('.v2').left = `${b * 100}%`;
    q('.h1').top = `${a * 100}%`;
    q('.h2').top = `${b * 100}%`;
  }

  // Converte um componente de object-position ("50%", "12px") em deslocamento.
  function positionOffset(token, free) {
    if (!token) return free / 2;
    if (token.endsWith('%')) return (free * parseFloat(token)) / 100;
    if (token.endsWith('px')) return parseFloat(token);
    return free / 2;
  }

  // Retângulo (na viewport) da parte do vídeo que realmente aparece na tela,
  // descontando faixas pretas (object-fit: contain) e cortes (cover).
  function visibleContentRect(video) {
    if (!video.videoWidth || !video.videoHeight) return null;
    if (
      video.checkVisibility &&
      !video.checkVisibility({ opacityProperty: true, visibilityProperty: true })
    ) {
      return null;
    }
    const r = video.getBoundingClientRect();
    if (r.width < MIN_W || r.height < MIN_H) return null;
    if (r.bottom <= 0 || r.right <= 0 || r.top >= innerHeight || r.left >= innerWidth) return null;

    const cs = getComputedStyle(video);
    const px = (v) => parseFloat(v) || 0;
    const left = px(cs.borderLeftWidth) + px(cs.paddingLeft);
    const right = px(cs.borderRightWidth) + px(cs.paddingRight);
    const top = px(cs.borderTopWidth) + px(cs.paddingTop);
    const bottom = px(cs.borderBottomWidth) + px(cs.paddingBottom);
    const bx = r.left + left;
    const by = r.top + top;
    const bw = r.width - left - right;
    const bh = r.height - top - bottom;
    if (bw <= 0 || bh <= 0) return null;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    let cw = bw;
    let ch = bh;
    const fit = cs.objectFit;
    if (fit !== 'fill') {
      const contain = Math.min(bw / vw, bh / vh);
      const cover = Math.max(bw / vw, bh / vh);
      let scale = contain;
      if (fit === 'cover') scale = cover;
      else if (fit === 'none') scale = 1;
      else if (fit === 'scale-down') scale = Math.min(1, contain);
      cw = vw * scale;
      ch = vh * scale;
    }
    const [posX, posY] = (cs.objectPosition || '').split(/\s+/);
    const cx = bx + positionOffset(posX, bw - cw);
    const cy = by + positionOffset(posY, bh - ch);

    // Recorta pela caixa do elemento: com "cover" só a parte visível conta.
    const x1 = Math.max(cx, bx);
    const y1 = Math.max(cy, by);
    const x2 = Math.min(cx + cw, bx + bw);
    const y2 = Math.min(cy + ch, by + bh);
    if (x2 - x1 < 1 || y2 - y1 < 1) return null;
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }

  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function hide(ov) {
    if (ov.hidden) return;
    ov.host.style.setProperty('display', 'none', 'important');
    ov.hidden = true;
  }

  function place(ov, rect) {
    if (ov.hidden) {
      ov.host.style.setProperty('display', 'block', 'important');
      ov.hidden = false;
    }
    const prev = ov.rect;
    const same =
      prev &&
      Math.abs(prev.x - rect.x) < 0.5 &&
      Math.abs(prev.y - rect.y) < 0.5 &&
      Math.abs(prev.w - rect.w) < 0.5 &&
      Math.abs(prev.h - rect.h) < 0.5;
    if (same) return;
    ov.rect = rect;
    setImportant(ov.host, {
      left: `${rect.x}px`,
      top: `${rect.y}px`,
      width: `${rect.w}px`,
      height: `${rect.h}px`,
    });
  }

  function update() {
    const fs = fullscreenElement();
    const seen = new Set();
    for (const video of videos) {
      seen.add(video);
      // Em tela cheia só o elemento em tela cheia é desenhado, então a grade
      // precisa ficar dentro dele. Se for o próprio <video>, não há onde pôr.
      let parent = document.documentElement;
      if (fs) parent = fs !== video && fs.contains(video) ? fs : null;
      const rect = parent ? visibleContentRect(video) : null;
      let ov = overlays.get(video);
      if (!rect) {
        if (ov) hide(ov);
        continue;
      }
      if (!ov) {
        ov = createOverlay();
        overlays.set(video, ov);
      }
      if (ov.host.parentNode !== parent) parent.appendChild(ov.host);
      place(ov, rect);
    }
    for (const [video, ov] of overlays) {
      if (!seen.has(video)) {
        ov.host.remove();
        overlays.delete(video);
      }
    }
  }

  function loop() {
    rafId = 0;
    timerId = 0;
    if (!settings.enabled) return;
    update();
    if (videos.length) rafId = requestAnimationFrame(loop);
    else timerId = setTimeout(loop, IDLE_POLL_MS);
  }

  function start() {
    if (!rafId && !timerId) loop();
  }

  function stop() {
    if (rafId) cancelAnimationFrame(rafId);
    if (timerId) clearTimeout(timerId);
    rafId = 0;
    timerId = 0;
    for (const ov of overlays.values()) ov.host.remove();
    overlays.clear();
  }

  function onSettings(next) {
    settings = { ...DEFAULTS, ...next };
    for (const ov of overlays.values()) applySettings(ov);
    if (settings.enabled) start();
    else stop();
  }

  if (storage) {
    storage.get(null).then(onSettings, () => onSettings({}));
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== 'local') return;
      const next = { ...settings };
      for (const [k, { newValue }] of Object.entries(changes)) next[k] = newValue;
      onSettings(next);
    });
  } else {
    onSettings({});
  }
})();
