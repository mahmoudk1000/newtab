const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

export function isValidHexColor(value: string): boolean {
  return HEX_COLOR_PATTERN.test(value);
}

export function readableTextOn(hex: string): string {
  if (!isValidHexColor(hex)) return '#003450';
  const r = channel(hex, 1, 3);
  const g = channel(hex, 3, 5);
  const b = channel(hex, 5, 7);
  const luminance = 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
  return luminance > 0.45 ? '#003450' : '#F5F8FB';
}

function channel(hex: string, start: number, end: number): number {
  return parseInt(hex.slice(start, end), 16) / 255;
}

function linearize(value: number): number {
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}
