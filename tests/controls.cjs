const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const script = new vm.Script(readFileSync(join(__dirname, '../assets/controls.js'), 'utf8'), {
  filename: 'controls.js'
});
const key = 'kusoge-lab:move-mode';

class Element {
  constructor(id, dataset = {}) {
    this.id = id;
    this.dataset = dataset;
    this.events = {};
    this.attrs = {};
    this.style = {};
    this.classList = { add() {}, remove() {}, toggle() {} };
    this.clientWidth = this.offsetWidth = id === 'stickKnob' ? 48 : 144;
    this.clientHeight = this.offsetHeight = this.clientWidth;
  }
  addEventListener(name, handle) { (this.events[name] ??= []).push(handle); }
  setAttribute(name, value) { this.attrs[name] = String(value); }
  setPointerCapture() {}
  getBoundingClientRect() {
    const width = this.clientWidth;
    return {left: 200 - width / 2, top: 300 - width / 2, width, height: width};
  }
  emit(type, x = 0, y = 0, pointerId = 1) {
    const event = {
      type, target: this, currentTarget: this, pointerId, button: 0, pointerType: 'touch',
      clientX: 200 + x, clientY: 300 + y, preventDefault() {}
    };
    for (const handle of this.events[type] ?? []) handle.call(this, event);
  }
}

function mount(storage = new Map(), denied = false) {
  const document = new Element('document');
  const window = new Element('window');
  const nodes = {};
  const directions = ['Left', 'Right', 'Up', 'Down'].map(d =>
    nodes[d] = new Element(d, { key: 'Arrow' + d })
  );
  document.getElementById = id => nodes[id] ??= new Element(id);
  document.querySelectorAll = selector => selector === '[data-key]' ? directions : [];
  const env = { document, window };
  const localStorage = {
    getItem(k) { return storage.get(k) ?? null; },
    setItem(k, value) { storage.set(k, String(value)); }
  };
  for (const obj of [window, env]) {
    Object.defineProperty(obj, 'localStorage', {get() {
      if (denied) throw new Error('Storage blocked');
      return localStorage;
    }});
  }
  script.runInNewContext(env);
  const api = window.createMoveControls({onModeChange() {}});
  const idle = () => assert.equal(Math.hypot(...api.read()), 0);
  const checkMode = mode => {
    assert.equal(nodes.modeStick.attrs['aria-pressed'], String(mode === 'stick'));
    assert.equal(nodes.modeCross.attrs['aria-pressed'], String(mode === 'cross'));
    assert.equal(nodes.stick.hidden, mode !== 'stick');
    assert.equal(nodes.padCross.hidden, mode !== 'cross');
  };
  return { ...nodes, ...api, window, idle, checkMode };
}

test('new visitors get the stick; selected mode follows the user to another page', () => {
  const storage = new Map();
  const a = mount(storage);
  a.checkMode('stick');
  a.modeCross.emit('click');
  a.checkMode('cross');
  assert.equal(storage.get(key), 'cross');
  const b = mount(storage);
  b.checkMode('cross');
  b.modeStick.emit('click');
  mount(storage).checkMode('stick');
  mount(new Map([[key, 'invalid']])).checkMode('stick');
});

test('the switch is usable even if storage access throws', () => {
  const a = mount(new Map(), true);
  a.checkMode('stick');
  a.modeCross.emit('click');
  a.checkMode('cross');
});

test('stick responds to distance, clamps diagonals and returns to neutral', () => {
  const a = mount();
  a.stick.emit('pointerdown');
  a.idle();
  a.stick.emit('pointermove', 1, 1);
  a.idle();
  a.stick.emit('pointermove', 24, 0);
  const [speed, z] = a.read();
  assert.ok(speed > 0 && speed < 1);
  assert.equal(Math.abs(z), 0);
  a.stick.emit('pointermove', 240, -240);
  const [x, y] = a.read();
  assert.ok(x > 0 && y < 0);
  assert.ok(Math.abs(Math.hypot(x, y) - 1) < 1e-6);
  a.stick.emit('pointerdown', -20, 0, 2);
  a.stick.emit('pointerup', 0, 0, 2);
  assert.deepEqual(Array.from(a.read()), [x, y]);
  a.stick.emit('pointerup');
  a.idle();
});

test('losing a pointer or switching modes cannot leave the stick moving', () => {
  const a = mount();
  for (const event of ['pointercancel', 'lostpointercapture', 'blur', 'clear', 'switch']) {
    a.stick.emit('pointerdown', 60, 0);
    assert.ok(a.read()[0] > 0);
    if (event === 'blur') a.window.emit('blur');
    else if (event === 'clear') a.clear();
    else if (event === 'switch') a.modeCross.emit('click');
    else a.stick.emit(event);
    a.stick.emit('pointermove', 60, 0);
    a.idle();
  }
});

test('D-pad axes, release, interruption, and switching back to the stick', () => {
  const a = mount();
  a.modeCross.emit('click');
  for (const [dir, dx, dz] of [['Up', 0, -1], ['Down', 0, 1], ['Left', -1, 0], ['Right', 1, 0]]) {
    a[dir].emit('pointerdown');
    assert.deepEqual(Array.from(a.read()), [dx, dz]);
    a[dir].emit('pointerup');
    a.idle();
  }
  a.Up.emit('pointerdown');
  a.Right.emit('pointerdown', 0, 0, 2);
  const [x, z] = a.read();
  assert.ok(x > 0 && z < 0 && Math.abs(Math.hypot(x, z) - 1) < 1e-6);
  a.Right.emit('pointerup', 0, 0, 2);
  assert.deepEqual(Array.from(a.read()), [0, -1]);
  a.Up.emit('pointercancel');
  a.idle();
  a.Left.emit('pointerdown');
  a.modeStick.emit('click');
  a.idle();
});

test('a short D-pad tap survives until one input sample, but a cancelled tap does not', () => {
  const a = mount();
  a.modeCross.emit('click');
  a.Right.emit('pointerdown');
  a.Right.emit('pointerup');
  a.Right.emit('lostpointercapture');
  assert.deepEqual(Array.from(a.read()), [1, 0]);
  a.idle();
  a.Up.emit('pointerdown');
  a.Up.emit('pointercancel');
  a.idle();
});
