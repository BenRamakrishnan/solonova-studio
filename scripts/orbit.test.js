import test from 'node:test';
import assert from 'node:assert/strict';
import { initOrbit } from '../src/interactions/orbit.js';

test('the sculpture paints on input, cancels pending frames, and respects live motion preferences', t => {
  const media = Object.assign(new EventTarget(), { matches: false });
  const document = Object.assign(new EventTarget(), { hidden: false });
  const values = new Map();
  const stage = Object.assign(new EventTarget(), {
    closest: () => null,
    contains: node => node === stage,
    querySelector: () => ({ style: { setProperty: values.set.bind(values), removeProperty: values.delete.bind(values) } }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 100 })
  });
  const frames = new Map();
  let serial = 0;
  const globals = {
    window: { matchMedia: () => media }, document,
    requestAnimationFrame: fn => { frames.set(++serial, fn); return serial; },
    cancelAnimationFrame: id => frames.delete(id)
  };
  for (const [key, value] of Object.entries(globals)) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; });
  }
  const move = (x, y, pointerType = 'mouse', buttons = 0) => stage.dispatchEvent(Object.assign(new Event('pointermove'), { clientX: x, clientY: y, pointerType, buttons }));
  const dispose = initOrbit(stage);
  assert.equal(frames.size, 0);
  move(50, 50);
  move(200, 0);
  assert.equal(frames.size, 1);
  const [id, paint] = [...frames.entries()][0];
  frames.delete(id);
  paint();
  assert.deepEqual([...values.values()], ['13.00deg', '19.00deg']);
  assert.equal(frames.size, 0);
  stage.dispatchEvent(new Event('pointerleave'));
  assert.equal(values.size, 0);
  move(20, 30, 'touch');
  assert.equal(frames.size, 0);
  move(20, 30, 'touch', 1);
  assert.equal(frames.size, 1);
  stage.dispatchEvent(new Event('pointercancel'));
  assert.equal(frames.size, 0);
  move(10, 10);
  media.matches = true;
  media.dispatchEvent(new Event('change'));
  move(0, 0);
  assert.equal(frames.size, 0);
  media.matches = false;
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  move(0, 0);
  assert.equal(frames.size, 0);
  document.hidden = false;
  dispose();
  move(0, 0);
  assert.equal(frames.size, 0);
  assert.equal(initOrbit(null), undefined);
});
