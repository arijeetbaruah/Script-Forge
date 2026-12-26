export const STYLES = { dwarven: 'Dwarven runes', elven: 'Elven script', infernal: 'Infernal marks' };
export type Style = keyof typeof STYLES;
export const CHARS = 'abcdefghijklmnopqrstuvwxyz0123456789';

function rng(text: string) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/** SVG path data in a 40 x 60 box. */
function glyph(style: Style, r: () => number): string {
  const n = (max: number) => Math.floor(r() * max);
  const pt = (): [number, number] => [6 + n(3) * 14, 8 + n(4) * 14.6];
  if (style === 'dwarven') {
    const x = 6 + n(3) * 14;
    let d = `M${x} 8V52`;
    for (let i = 0; i < 2 + n(2); i++) d += `M${x} ${8 + n(4) * 14.6}L${pt().join(' ')}`;
    return d;
  }
  let d = `M${pt().join(' ')}`;
  for (let i = 0; i < 2 + n(2); i++) {
    d += style === 'elven' ? `Q${pt().join(' ')} ${pt().join(' ')}` : `L${pt().join(' ')}`;
  }
  if (style === 'infernal') d += `l8 -9M${pt().join(' ')}l-7 11l10 -3`;
  else d += `M${pt().join(' ')}q6 -9 10 0`;
  return d;
}

export function alphabet(seed: string, style: Style): Map<string, string> {
  const out = new Map<string, string>();
  const used = new Set<string>();
  for (const c of CHARS) {
    let d = '';
    for (let i = 0; !d || used.has(d); i++) d = glyph(style, rng(`${seed}|${style}|${c}|${i}`));
    used.add(d);
    out.set(c, d);
  }
  return out;
}
