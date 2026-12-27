/* One pointer owns the stick. The D-pad tracks each held finger separately. */
window.createMoveControls = function createMoveControls({onModeChange} = {}) {
  const byId = id => document.getElementById(id);
  const stick = byId('stick'), knob = byId('stickKnob'), cross = byId('padCross');
  const stickButton = byId('modeStick'), crossButton = byId('modeCross');
  const buttons = [...document.querySelectorAll('[data-key]')];
  const preference = 'kusoge-lab:move-mode';
  const held = new Map();
  let mode, pointer = null, x = 0, z = 0;
  let pendingTap = null;

  function center() {
    pointer = null;
    x = z = 0;
    knob.style.transform = 'translate(0px, 0px)';
    stick.classList.remove('engaged');
  }

  function readCross() {
    const active = new Set(held.values());
    for (const button of buttons)
      button.classList.toggle('held', active.has(button.dataset.key));
    const dx = Number(active.has('ArrowRight')) - Number(active.has('ArrowLeft'));
    const dz = Number(active.has('ArrowDown')) - Number(active.has('ArrowUp'));
    const length = Math.max(1, Math.hypot(dx, dz));
    x = dx / length;
    z = dz / length;
  }

  function clear() {
    center();
    pendingTap = null;
    held.clear();
    readCross();
  }

  function select(next, remember = true) {
    if (mode === next) return;
    clear();
    mode = next;
    const analog = mode === 'stick';
    stick.hidden = !analog;
    cross.hidden = analog;
    stickButton.setAttribute('aria-pressed', String(analog));
    crossButton.setAttribute('aria-pressed', String(!analog));
    if (remember) {
      try { window.localStorage.setItem(preference, mode); } catch {}
      onModeChange?.(mode);
    }
  }

  function restore() {
    let saved;
    try { saved = window.localStorage.getItem(preference); } catch {}
    select(saved === 'cross' ? 'cross' : 'stick', false);
  }

  function steer(event) {
    if (event.pointerId !== pointer) return;
    const rect = stick.getBoundingClientRect();
    const dx = event.clientX - rect.left - rect.width / 2;
    const dz = event.clientY - rect.top - rect.height / 2;
    const radius = Math.max(1, (Math.min(rect.width, rect.height) - knob.offsetWidth) / 2 - 3);
    const length = Math.hypot(dx, dz);
    const reach = Math.min(1, length / radius);
    const ux = dx / (length || 1), uz = dz / (length || 1);
    // A small central dead zone prevents accidental drift on finger contact.
    const speed = Math.max(0, (reach - 0.10) / 0.90);
    x = ux * speed;
    z = uz * speed;
    knob.style.transform = 'translate(' + ux * reach * radius + 'px, ' + uz * reach * radius + 'px)';
  }

  stick.addEventListener('pointerdown', event => {
    if (mode !== 'stick' || pointer !== null || event.button > 0) return;
    event.preventDefault();
    stick.setPointerCapture(event.pointerId);
    pointer = event.pointerId;
    stick.classList.add('engaged');
    steer(event);
  });
  stick.addEventListener('pointermove', steer);
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    stick.addEventListener(type, event => {
      if (event.pointerId === pointer) center();
    });
  }

  for (const button of buttons) {
    const press = key => {
      if (mode !== 'cross') return;
      held.set(key, button.dataset.key);
      readCross();
      // A very short press can begin and end between two simulation ticks.
      pendingTap = [x, z];
    };
    const release = key => { if (held.delete(key)) readCross(); };
    button.addEventListener('pointerdown', event => {
      if (mode !== 'cross' || event.button > 0) return;
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      press(event.pointerId);
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(type, event => {
        if (type !== 'pointerup' && held.has(event.pointerId)) pendingTap = null;
        release(event.pointerId);
      });
    }
    button.addEventListener('keydown', event => {
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        press(button);
      }
    });
    button.addEventListener('keyup', event => {
      if (event.code === 'Space' || event.code === 'Enter') release(button);
    });
    button.addEventListener('blur', () => { if (held.has(button)) pendingTap = null; release(button); });
  }

  stickButton.addEventListener('click', () => select('stick'));
  crossButton.addEventListener('click', () => select('cross'));
  for (const surface of [stick, cross]) surface.addEventListener('contextmenu', event => event.preventDefault());
  window.addEventListener('blur', clear);
  window.addEventListener('pagehide', clear);
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  restore();
  function read() {
    const vector = (held.size === 0 && pendingTap) || [x, z];
    pendingTap = null;
    return vector;
  }
  return { read, clear };
};
