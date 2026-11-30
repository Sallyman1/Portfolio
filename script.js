(() => {
  const body = document.body;
  const scene = document.querySelector('.scene');
  const buttons = [...document.querySelectorAll('.menu-list button')];
  const panels = Object.fromEntries(
    [...document.querySelectorAll('.panel')].map(p => [p.id.replace('panel-', ''), p])
  );
  const isMobile = () => window.matchMedia('(max-width: 860px)').matches;
  let current = 'levels';

  // ---- objective counts + progress bars, worked out from the ticked items ----
  document.querySelectorAll('.level').forEach(level => {
    const all = level.querySelectorAll('.objectives li');
    const done = level.querySelectorAll('.objectives li.done');
    level.querySelector('.count').textContent = `${done.length}/${all.length}`;
    const bar = level.querySelector('.bar i');
    bar.dataset.p = Math.round((done.length / all.length) * 100) + '%';
  });
  const fillBars = panel => panel.querySelectorAll('.bar i').forEach(i => i.style.setProperty('--p', i.dataset.p));

  // ---- screens ----
  function toMenu(panel) {
    body.dataset.screen = 'menu';
    openPanel(panel || current, { push: false, focusPanel: false });
    if (!isMobile()) buttons.find(b => b.dataset.panel === current)?.focus({ preventScroll: true });
  }
  function toTitle() {
    body.dataset.screen = 'title';
    body.classList.remove('panel-open');
    history.replaceState(null, '', location.pathname);
    document.getElementById('start').focus({ preventScroll: true });
  }

  function openPanel(name, { push = true, focusPanel = isMobile() } = {}) {
    if (!panels[name]) return;
    current = name;
    Object.entries(panels).forEach(([k, p]) => p.classList.toggle('active', k === name));
    buttons.forEach(b => b.setAttribute('aria-current', b.dataset.panel === name ? 'true' : 'false'));
    fillBars(panels[name]);
    if (isMobile() && focusPanel) {
      body.classList.add('panel-open');
      panels[name].scrollTop = 0;
      panels[name].querySelector('.back').focus({ preventScroll: true });
    }
    if (push) history.replaceState(null, '', '#' + name);
  }
  function closePanel() {
    body.classList.remove('panel-open');
    buttons.find(b => b.dataset.panel === current)?.focus({ preventScroll: true });
  }

  // ---- start: deep links skip the title ----
  const hash = location.hash.slice(1);
  if (panels[hash]) {
    body.dataset.screen = 'menu';
    openPanel(hash, { push: false, focusPanel: true });
  } else {
    body.dataset.screen = 'title';
  }

  document.getElementById('start').addEventListener('click', () => toMenu());
  document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); toMenu('levels'); });
  document.getElementById('title').addEventListener('click', e => {
    if (!e.target.closest('a')) toMenu();
  });

  buttons.forEach(b => {
    b.addEventListener('click', () => openPanel(b.dataset.panel, { focusPanel: true }));
    // desktop: hovering or arrowing onto an item previews it, like a game menu
    const preview = () => { if (!isMobile() && body.dataset.screen === 'menu') openPanel(b.dataset.panel, { focusPanel: false }); };
    b.addEventListener('mouseenter', preview);
    b.addEventListener('focus', preview);
  });
  document.querySelectorAll('.back').forEach(b => b.addEventListener('click', closePanel));

  // ---- keyboard ----
  document.addEventListener('keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (body.dataset.screen === 'title') {
      if (['Tab', 'Shift'].includes(e.key)) return;
      e.preventDefault();
      toMenu();
      return;
    }

    const i = buttons.findIndex(b => b.dataset.panel === current);
    const inMenu = document.activeElement && document.activeElement.closest('.menu-list');

    if ((e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') && (inMenu || !isMobile())) {
      if (!inMenu && document.activeElement && document.activeElement.closest('.panel')) return; // let panels scroll
      e.preventDefault();
      buttons[(i + 1) % buttons.length].focus();
    } else if ((e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') && (inMenu || !isMobile())) {
      if (!inMenu && document.activeElement && document.activeElement.closest('.panel')) return;
      e.preventDefault();
      buttons[(i - 1 + buttons.length) % buttons.length].focus();
    } else if (e.key === 'ArrowRight' && inMenu && !isMobile()) {
      e.preventDefault();
      panels[current].setAttribute('tabindex', '-1');
      panels[current].focus();
    } else if (e.key === 'Escape') {
      if (body.classList.contains('panel-open')) closePanel();
      else if (document.activeElement && document.activeElement.closest('.panel')) buttons[i].focus();
      else toTitle();
    }
  });

  // ---- flashlight follows the cursor / finger ----
  const moveTorch = (x, y) => {
    scene.style.setProperty('--x', x + 'px');
    scene.style.setProperty('--y', y + 'px');
  };
  window.addEventListener('pointermove', e => moveTorch(e.clientX, e.clientY), { passive: true });

  window.addEventListener('resize', () => { if (!isMobile()) body.classList.remove('panel-open'); });
})();
