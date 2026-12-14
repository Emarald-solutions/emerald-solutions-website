/**
 * Emerald Solutions — Curved Cylindrical Carousel Geometry & Momentum Math
 * Pure, framework-free functions shared by the hero carousel and Node unit tests.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.EmeraldCarouselMath = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEFAULT_CONFIG = {
    cardCount: 10,
    pitch: 196,
    centerX: 720,
    radiusNorm: 706,
    baseWidth: 170,
    edgeWidthGain: 48,
    pushStrength: 0.083,
    baseHeight: 280,
    edgeHeightGain: 92,
    edgeHeightExp: 2.6,
    centerY: 205,
    archLift: 12,
    cornerRadius: 15,
    autoSpeed: 50, // virtual units per second (right -> left)
  };

  /**
   * Wraps an offset t symmetrically into [-halfSpan, +halfSpan).
   */
  function wrapOffset(t, totalSpan) {
    const half = totalSpan / 2;
    let wrapped = ((t + half) % totalSpan + totalSpan) % totalSpan - half;
    if (Object.is(wrapped, -0)) wrapped = 0;
    return wrapped;
  }

  /**
   * Computes cylindrical card quad geometry in virtual stage units for an
   * unpushed horizontal offset `t` from the stage center.
   */
  function computeCylinderCardGeometry(t, customConfig) {
    const cfg = Object.assign({}, DEFAULT_CONFIG, customConfig || {});
    const totalSpan = cfg.cardCount * cfg.pitch;
    const wrappedT = wrapOffset(t, totalSpan);

    // Outward push keeps ~26u gap even as cards widen near the edges
    const tNorm = wrappedT / cfg.radiusNorm;
    const x = cfg.centerX + wrappedT * (1 + cfg.pushStrength * tNorm * tNorm);

    // Normalised distance from stage center
    const d = Math.abs(x - cfg.centerX) / cfg.radiusNorm;
    const width = cfg.baseWidth + cfg.edgeWidthGain * d * d;

    const leftX = x - width / 2;
    const rightX = x + width / 2;

    const qL = Math.abs(leftX - cfg.centerX) / cfg.radiusNorm;
    const qR = Math.abs(rightX - cfg.centerX) / cfg.radiusNorm;

    const leftHeight = cfg.baseHeight + cfg.edgeHeightGain * Math.pow(qL, cfg.edgeHeightExp);
    const rightHeight = cfg.baseHeight + cfg.edgeHeightGain * Math.pow(qR, cfg.edgeHeightExp);

    const centerY = cfg.centerY - cfg.archLift * d * d;
    const maxHeight = Math.max(leftHeight, rightHeight);

    const topLeftY = centerY - leftHeight / 2;
    const bottomLeftY = centerY + leftHeight / 2;
    const topRightY = centerY - rightHeight / 2;
    const bottomRightY = centerY + rightHeight / 2;

    const boxTop = Math.min(topLeftY, topRightY);
    const boxBottom = Math.max(bottomLeftY, bottomRightY);
    const boxHeight = boxBottom - boxTop;

    // Local coordinates inside the card bounding box (0..width, 0..boxHeight)
    const localPts = [
      { x: 0, y: topLeftY - boxTop },
      { x: width, y: topRightY - boxTop },
      { x: width, y: bottomRightY - boxTop },
      { x: 0, y: bottomLeftY - boxTop },
    ];

    return {
      t: wrappedT,
      x,
      d,
      width,
      leftX,
      rightX,
      leftHeight,
      rightHeight,
      maxHeight,
      centerY,
      boxLeft: leftX,
      boxTop,
      boxWidth: width,
      boxHeight,
      localPts,
    };
  }

  /**
   * Builds a CSS `path(...)` string for a 4-vertex polygon with smooth rounded
   * corners of radius `r` (scaled by `scale` to CSS pixels).
   */
  function buildRoundedQuadPath(localPts, radius, scale) {
    const s = typeof scale === 'number' && scale > 0 ? scale : 1;
    const pts = localPts.map((p) => ({ x: p.x * s, y: p.y * s }));
    const n = pts.length;
    const r = Math.max(0, radius * s);

    const fmt = (v) => (Math.round(v * 100) / 100).toString();
    let d = '';

    for (let i = 0; i < n; i += 1) {
      const prev = pts[(i + n - 1) % n];
      const curr = pts[i];
      const next = pts[(i + 1) % n];

      const v1x = prev.x - curr.x;
      const v1y = prev.y - curr.y;
      const len1 = Math.hypot(v1x, v1y) || 1;

      const v2x = next.x - curr.x;
      const v2y = next.y - curr.y;
      const len2 = Math.hypot(v2x, v2y) || 1;

      const rr = Math.min(r, len1 * 0.45, len2 * 0.45);
      const startX = curr.x + (v1x / len1) * rr;
      const startY = curr.y + (v1y / len1) * rr;
      const endX = curr.x + (v2x / len2) * rr;
      const endY = curr.y + (v2y / len2) * rr;

      if (i === 0) {
        d += `M ${fmt(startX)} ${fmt(startY)}`;
      } else {
        d += ` L ${fmt(startX)} ${fmt(startY)}`;
      }
      d += ` Q ${fmt(curr.x)} ${fmt(curr.y)} ${fmt(endX)} ${fmt(endY)}`;
    }

    d += ' Z';
    return `path("${d}")`;
  }

  /**
   * Advances momentum velocity using ~95% decay per second (`0.05^dt`).
   */
  function applyMomentumStep(velocity, dtSeconds) {
    const dt = Math.max(0, Math.min(0.1, Number(dtSeconds) || 0));
    const decay = Math.pow(0.05, dt);
    const nextVelocity = velocity * decay;
    const deltaOffset = velocity * dt;
    return {
      velocity: Math.abs(nextVelocity) < 0.5 ? 0 : nextVelocity,
      deltaOffset,
    };
  }

  return {
    DEFAULT_CONFIG,
    wrapOffset,
    computeCylinderCardGeometry,
    buildRoundedQuadPath,
    applyMomentumStep,
  };
});
