const clampByte = (value: number): number =>
  Math.max(0, Math.min(255, Math.round(value)));

export const parseHex = (hex: string): readonly [number, number, number] => {
  const cleaned = hex.replace("#", "").trim();
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    return [
      Number.isNaN(r) ? 128 : r,
      Number.isNaN(g) ? 128 : g,
      Number.isNaN(b) ? 128 : b,
    ];
  }
  const r = parseInt(cleaned.slice(0, 2), 16);
  const g = parseInt(cleaned.slice(2, 4), 16);
  const b = parseInt(cleaned.slice(4, 6), 16);
  return [
    Number.isNaN(r) ? 128 : r,
    Number.isNaN(g) ? 128 : g,
    Number.isNaN(b) ? 128 : b,
  ];
};

export const toHex = (r: number, g: number, b: number): string => {
  const hr = clampByte(r).toString(16).padStart(2, "0");
  const hg = clampByte(g).toString(16).padStart(2, "0");
  const hb = clampByte(b).toString(16).padStart(2, "0");
  return `#${hr}${hg}${hb}`;
};

export const mixHex = (colorA: string, colorB: string, ratio: number): string => {
  const t = Math.max(0, Math.min(1, ratio));
  const [r1, g1, b1] = parseHex(colorA);
  const [r2, g2, b2] = parseHex(colorB);
  return toHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
};

export const darkenHex = (hex: string, amount: number): string =>
  mixHex(hex, "#0B132B", amount);

export const lightenHex = (hex: string, amount: number): string =>
  mixHex(hex, "#FFFFFF", amount);
