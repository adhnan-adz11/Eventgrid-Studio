// CAD Blueprint Geometry, Optics Math & Figma-Style Smart Alignment Utilities

export const PIXELS_PER_METER = 25; // 25px = 1 meter

export const snapToGrid = (val, step = 10) => {
  return Math.round(val / step) * step;
};

export const pxToMeters = (px) => {
  return (px / PIXELS_PER_METER).toFixed(1);
};

export const metersToPx = (m) => {
  return m * PIXELS_PER_METER;
};

export const degToRad = (deg) => (deg * Math.PI) / 180;
export const radToDeg = (rad) => (rad * 180) / Math.PI;

/**
 * Calculates Camera Field of View (FOV) cone SVG polygon path
 */
export const getCameraFovPath = (cx, cy, rotationDeg, fovAngleDeg = 60, range = 350) => {
  const halfFov = fovAngleDeg / 2;
  const startAngle = degToRad(rotationDeg - 90 - halfFov);
  const endAngle = degToRad(rotationDeg - 90 + halfFov);

  const x1 = cx + range * Math.cos(startAngle);
  const y1 = cy + range * Math.sin(startAngle);

  const x2 = cx + range * Math.cos(endAngle);
  const y2 = cy + range * Math.sin(endAngle);

  const largeArcFlag = fovAngleDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${range} ${range} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
};

/**
 * Calculates Sound Dispersion Cone SVG path for line-array & speakers
 */
export const getSoundCoveragePath = (cx, cy, rotationDeg, soundAngleDeg = 90, range = 320) => {
  if (soundAngleDeg >= 360) {
    // Omnidirectional subwoofer / 360 speaker
    return `M ${cx - range} ${cy} A ${range} ${range} 0 1 0 ${cx + range} ${cy} A ${range} ${range} 0 1 0 ${cx - range} ${cy} Z`;
  }
  const halfAngle = soundAngleDeg / 2;
  const startAngle = degToRad(rotationDeg - 90 - halfAngle);
  const endAngle = degToRad(rotationDeg - 90 + halfAngle);

  const x1 = cx + range * Math.cos(startAngle);
  const y1 = cy + range * Math.sin(startAngle);

  const x2 = cx + range * Math.cos(endAngle);
  const y2 = cy + range * Math.sin(endAngle);

  const largeArcFlag = soundAngleDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${range} ${range} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
};

/**
 * Returns arc path for acoustic contour lines
 */
export const getSoundArcPath = (cx, cy, rotationDeg, soundAngleDeg = 90, radius = 100) => {
  if (soundAngleDeg >= 360) {
    return null;
  }
  const halfAngle = soundAngleDeg / 2;
  const startAngle = degToRad(rotationDeg - 90 - halfAngle);
  const endAngle = degToRad(rotationDeg - 90 + halfAngle);

  const x1 = cx + radius * Math.cos(startAngle);
  const y1 = cy + radius * Math.sin(startAngle);
  const x2 = cx + radius * Math.cos(endAngle);
  const y2 = cy + radius * Math.sin(endAngle);

  const largeArcFlag = soundAngleDeg > 180 ? 1 : 0;
  return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`;
};

/**
 * Acoustic Sound Pressure Level & Inverse Square Law Coverage Calculator
 * - Watts (P): Speaker amplifier power capacity
 * - Sensitivity (S): dB SPL at 1 watt measured at 1 meter
 * - Target dB: Desired acoustic threshold (e.g. 85 dB for clarity)
 * - Dispersion Angle: Horizontal beam angle (e.g. 90°, 120°, 180°, 360°)
 */
export const calculateAcousticCoverage = (watts = 1000, sensitivity = 98, targetDb = 85, dispersionAngle = 90) => {
  const safeWatts = Math.max(1, Number(watts) || 1000);
  const safeSens = Math.max(70, Math.min(130, Number(sensitivity) || 98));
  const safeTarget = Math.max(50, Math.min(120, Number(targetDb) || 85));
  const safeAngle = Math.max(15, Math.min(360, Number(dispersionAngle) || 90));

  // SPL at 1 meter: Sensitivity + 10 * log10(Watts)
  const splAt1m = Math.round(safeSens + 10 * Math.log10(safeWatts));
  const deltaDb = Math.max(0, splAt1m - safeTarget);
  const maxDistanceMeters = parseFloat(Math.pow(10, deltaDb / 20).toFixed(1));

  // Distance for high-impact 95dB zone and 90dB zone
  const dist95m = parseFloat(Math.max(1, Math.pow(10, Math.max(0, splAt1m - 95) / 20)).toFixed(1));
  const dist90m = parseFloat(Math.max(1, Math.pow(10, Math.max(0, splAt1m - 90) / 20)).toFixed(1));

  // Clamp visualization to practical venue hall scale (e.g. up to 50m)
  const renderDistanceMeters = Math.min(50, Math.max(2, maxDistanceMeters));
  const rangePx = renderDistanceMeters * PIXELS_PER_METER;

  const dist95Px = Math.min(renderDistanceMeters, dist95m) * PIXELS_PER_METER;
  const dist90Px = Math.min(renderDistanceMeters, dist90m) * PIXELS_PER_METER;

  // Approximate area in m^2 based on dispersion angle
  const areaSqM = Math.round((safeAngle / 360) * Math.PI * Math.pow(renderDistanceMeters, 2));

  return {
    watts: safeWatts,
    sensitivity: safeSens,
    targetDb: safeTarget,
    dispersionAngle: safeAngle,
    splAt1m,
    maxDistanceMeters,
    renderDistanceMeters,
    rangePx,
    dist95m,
    dist90m,
    dist95Px,
    dist90Px,
    areaSqM
  };
};

/**
 * Generates individual seat nodes for a theater seating grid
 */
export const generateSeatingGrid = (rows = 5, cols = 10, seatWidth = 14, seatHeight = 14, spacingX = 6, spacingY = 10) => {
  const seats = [];
  const rowLabels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  for (let r = 0; r < rows; r++) {
    const rowChar = rowLabels[r % rowLabels.length];
    for (let c = 0; c < cols; c++) {
      seats.push({
        seatId: `${rowChar}${c + 1}`,
        row: rowChar,
        col: c + 1,
        relX: c * (seatWidth + spacingX),
        relY: r * (seatHeight + spacingY),
        width: seatWidth,
        height: seatHeight
      });
    }
  }

  const totalWidth = cols * (seatWidth + spacingX) - spacingX;
  const totalHeight = rows * (seatHeight + spacingY) - spacingY;

  return { seats, totalWidth, totalHeight };
};

/**
 * Generates chairs arranged around a round banquet table
 */
export const generateRoundTableChairs = (chairCount = 8, tableRadius = 30, chairRadius = 8) => {
  const chairs = [];
  const distance = tableRadius + chairRadius + 4;

  for (let i = 0; i < chairCount; i++) {
    const angle = (i * 2 * Math.PI) / chairCount;
    chairs.push({
      seatNum: i + 1,
      x: Math.cos(angle) * distance,
      y: Math.sin(angle) * distance,
      angle: radToDeg(angle)
    });
  }

  return chairs;
};

/**
 * Computes enclosing bounding rectangle for multiple selected items
 */
export const getEnclosingBounds = (items) => {
  if (!items || items.length === 0) return null;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  items.forEach(item => {
    minX = Math.min(minX, item.x);
    minY = Math.min(minY, item.y);
    maxX = Math.max(maxX, item.x + item.width);
    maxY = Math.max(maxY, item.y + item.height);
  });

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY
  };
};

/**
 * Checks if two rectangles intersect (for marquee selection)
 */
export const rectsIntersect = (r1, r2) => {
  return !(
    r2.x > r1.x + r1.width ||
    r2.x + r2.width < r1.x ||
    r2.y > r1.y + r1.height ||
    r2.y + r2.height < r1.y
  );
};

/**
 * Figma-style Smart Alignment Guides & Snapping:
 * Compares target item edges and center with other items & venue center
 */
export const findSmartGuideAlignments = (target, others, venueWidth, venueHeight, threshold = 6) => {
  const guides = [];
  let snapX = null;
  let snapY = null;

  const targetCenterX = target.x + target.width / 2;
  const targetCenterY = target.y + target.height / 2;

  // 1. Check alignment against Venue Room Center
  const venueCenterX = venueWidth / 2;
  const venueCenterY = venueHeight / 2;

  if (Math.abs(targetCenterX - venueCenterX) < threshold) {
    snapX = venueCenterX - target.width / 2;
    guides.push({
      type: 'vertical',
      pos: venueCenterX,
      label: 'Center of Venue'
    });
  }

  if (Math.abs(targetCenterY - venueCenterY) < threshold) {
    snapY = venueCenterY - target.height / 2;
    guides.push({
      type: 'horizontal',
      pos: venueCenterY,
      label: 'Middle of Venue'
    });
  }

  // 2. Check alignment against other items
  for (const other of others) {
    if (other.id === target.id) continue;

    const otherCenterX = other.x + other.width / 2;
    const otherCenterY = other.y + other.height / 2;

    // Vertical alignment (Center X, Left, Right)
    if (snapX === null) {
      if (Math.abs(targetCenterX - otherCenterX) < threshold) {
        snapX = otherCenterX - target.width / 2;
        guides.push({ type: 'vertical', pos: otherCenterX });
      } else if (Math.abs(target.x - other.x) < threshold) {
        snapX = other.x;
        guides.push({ type: 'vertical', pos: other.x });
      } else if (Math.abs(target.x + target.width - (other.x + other.width)) < threshold) {
        snapX = other.x + other.width - target.width;
        guides.push({ type: 'vertical', pos: other.x + other.width });
      }
    }

    // Horizontal alignment (Center Y, Top, Bottom)
    if (snapY === null) {
      if (Math.abs(targetCenterY - otherCenterY) < threshold) {
        snapY = otherCenterY - target.height / 2;
        guides.push({ type: 'horizontal', pos: otherCenterY });
      } else if (Math.abs(target.y - other.y) < threshold) {
        snapY = other.y;
        guides.push({ type: 'horizontal', pos: other.y });
      } else if (Math.abs(target.y + target.height - (other.y + other.height)) < threshold) {
        snapY = other.y + other.height - target.height;
        guides.push({ type: 'horizontal', pos: other.y + other.height });
      }
    }
  }

  return { guides, snapX, snapY };
};

/**
 * Checks if any item blocks an emergency exit door egress zone
 */
export const checkExitBlockages = (items) => {
  const exits = items.filter(i => i.type === 'door-exit');
  const warnings = [];

  exits.forEach(exit => {
    const clearanceBox = {
      x: exit.x - 35,
      y: exit.y - 35,
      width: exit.width + 70,
      height: exit.height + 70
    };

    items.forEach(other => {
      if (other.id === exit.id || other.type === 'wall' || other.layer === 'structure') return;

      const overlap = !(
        other.x + other.width < clearanceBox.x ||
        other.x > clearanceBox.x + clearanceBox.width ||
        other.y + other.height < clearanceBox.y ||
        other.y > clearanceBox.y + clearanceBox.height
      );

      if (overlap) {
        warnings.push({
          exitId: exit.id,
          exitName: exit.name,
          blockingItemId: other.id,
          blockingItemName: other.name
        });
      }
    });
  });

  return warnings;
};
