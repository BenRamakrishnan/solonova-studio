import assert from 'node:assert/strict';
import test from 'node:test';
import { flightProgress, reelPose } from '../src/interactions/reel.js';

test('the camera holds the opening ring, eases through halfway, and settles on the strip', () => {
  assert.equal(flightProgress(0), 0);
  assert.equal(flightProgress(940), 0);
  assert.equal(flightProgress(1430), 0.5);
  assert.equal(flightProgress(1920), 1);
  assert.equal(flightProgress(60000), 1);
});

test('the reel projects a continuous visible strip across desktop and phone screens', () => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [844, 390],
    [1365, 820],
    [3440, 1440]
  ]) {
    for (const progress of [0, 0.15, 0.52, 0.99, 1]) {
      const frames = Array.from({ length: 24 }, (_, i) => reelPose(i, 24, 0, progress, width, height));
      for (const frame of frames) {
        for (const field of ['x', 'y', 'yaw', 'roll', 'scale', 'depth'])
          assert.ok(Number.isFinite(frame[field]));
        assert.ok(frame.scale > 0);
      }
      if (progress === 0) assert.ok(frames.every(frame => frame.visible));
      if (progress === 1) {
        assert.equal(frames[0].x, 0);
        assert.equal(frames[0].roll, 0);
        assert.equal(frames[12].visible, false);
        const visible = frames.filter(frame => frame.visible);
        assert.ok(
          visible.some(frame => frame.x >= width / 2) && visible.some(frame => frame.x <= -width / 2)
        );
      }
    }
  }
});
