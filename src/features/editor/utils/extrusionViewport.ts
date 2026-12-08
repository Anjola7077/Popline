type DepthViewport = {
  enabled: boolean;
  angle: number;
  distance: number;
};

export function getExtrusionViewport(
  depth?: DepthViewport,
  borderWidth = 0,
  glowSpread = 0,
) {
  const active = depth?.enabled === true;
  const radians = ((depth?.angle ?? 0) * Math.PI) / 180;
  const distance = active
    ? Math.max(0, Math.min(500, depth?.distance ?? 0))
    : 0;

  const dx = Math.cos(radians) * distance;
  const dy = Math.sin(radians) * distance;
  const border = Math.max(0, Math.min(40, borderWidth)) + 4;
  const glow = Math.max(0, Math.min(60, glowSpread));

  const left = 28 + Math.max(0, -dx) + border + glow;
  const right = 28 + Math.max(0, dx) + border + glow;
  const top = 20 + Math.max(0, -dy) + border + glow;
  const bottom = 20 + Math.max(0, dy) + border + glow;

  const width = 280 + left + right;
  const height = 200 + top + bottom;

  return {
    width: `${(width / 280) * 100}%`,
    height: `${(height / 200) * 100}%`,
    viewBox: `${-left} ${-top} ${width} ${height}`,
    style: {
      position: 'absolute' as const,
      left: `${(-left / 280) * 100}%`,
      top: `${(-top / 200) * 100}%`,
    },
  };
}
