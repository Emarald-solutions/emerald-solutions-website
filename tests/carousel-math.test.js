const test = require('node:test');
const assert = require('node:assert/strict');
const {
  DEFAULT_CONFIG,
  wrapOffset,
  computeCylinderCardGeometry,
  buildRoundedQuadPath,
  applyMomentumStep,
} = require('../assets/js/carousel-math.js');

test('center card is an upright 170x280-proportioned rectangle with symmetrical edges', () => {
  const g = computeCylinderCardGeometry(0);
  assert.equal(Math.round(g.x), DEFAULT_CONFIG.centerX);
  assert.equal(Math.round(g.width), 170);
  assert.ok(Math.abs(g.leftHeight - g.rightHeight) < 0.01);
  assert.ok(g.leftHeight >= 280 && g.leftHeight < 282);
});

test('edge cards grow taller and lean outward like the inside of a cylinder', () => {
  const rightCard = computeCylinderCardGeometry(588);
  assert.ok(rightCard.width > 195, 'outer cards widen smoothly');
  assert.ok(rightCard.rightHeight > rightCard.leftHeight, 'outer right edge is taller than inner left edge');
  assert.ok(rightCard.rightHeight > 345, 'edge card grows close to ~370u tall');

  const leftCard = computeCylinderCardGeometry(-588);
  assert.ok(leftCard.leftHeight > leftCard.rightHeight, 'outer left edge is taller than inner right edge');
  assert.ok(Math.abs(leftCard.leftHeight - rightCard.rightHeight) < 0.01, 'curve is symmetric');
});

test('adjacent cards preserve a clean ~26u gap across center and edges', () => {
  const c0 = computeCylinderCardGeometry(0);
  const c1 = computeCylinderCardGeometry(196);
  const centerGap = c1.leftX - c0.rightX;
  assert.ok(centerGap >= 22 && centerGap <= 30, `expected center gap ~26u, got ${centerGap}`);

  const e0 = computeCylinderCardGeometry(392);
  const e1 = computeCylinderCardGeometry(588);
  const edgeGap = e1.leftX - e0.rightX;
  assert.ok(edgeGap >= 20 && edgeGap <= 34, `expected edge gap ~26u, got ${edgeGap}`);
});

test('wrapOffset loops seamlessly across the 10-card track span', () => {
  const span = DEFAULT_CONFIG.cardCount * DEFAULT_CONFIG.pitch; // 1960
  assert.equal(wrapOffset(0, span), 0);
  assert.equal(wrapOffset(span, span), 0);
  assert.equal(wrapOffset(span / 2 + 10, span), -span / 2 + 10);
});

test('buildRoundedQuadPath produces a valid CSS path with four rounded corners', () => {
  const g = computeCylinderCardGeometry(392);
  const clip = buildRoundedQuadPath(g.localPts, 15, 0.75);
  assert.ok(clip.startsWith('path("M '));
  assert.ok(clip.endsWith(' Z")'));
  assert.equal((clip.match(/ Q /g) || []).length, 4);
});

test('applyMomentumStep decays velocity by ~95% over 1 second', () => {
  let v = 1000;
  for (let i = 0; i < 60; i += 1) {
    v = applyMomentumStep(v, 1 / 60).velocity;
  }
  assert.ok(v > 40 && v < 65, `expected ~50 after 1s of 95% decay, got ${v}`);
});
