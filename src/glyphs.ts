export const STYLES = {
  common: 'Common (also Halfling)',
  dwarvish: 'Dwarvish (also Giant, Gnomish, Goblin, Orc, Primordial)',
  elvish: 'Elvish (also Sylvan, Undercommon)',
  draconic: 'Draconic',
  infernal: 'Infernal (also Abyssal)',
  celestial: 'Celestial',
  druidic: 'Druidic',
  deepSpeech: 'Deep Speech',
  thievesCant: "Thieves' Cant",
};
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
  const all = (make: () => string, count: number) => Array.from({ length: count }, make).join('');
  const line = () => `M${pt().join(' ')}L${pt().join(' ')}`;
  const ring = ([x, y]: number[]) => `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`;
  if (style === 'common') {
    return `M${pt().join(' ')}` + all(() => `L${pt().join(' ')}`, 2 + n(2));
  }
  if (style === 'draconic') {
    return all(() => { const [x, y] = pt(); return `M${x} ${y}q${n(2) ? 12 : -12} 6 ${n(9) - 4} 20`; }, 3);
  }
  if (style === 'celestial') {
    const a = pt(), b = pt(), c = pt();
    return `M${a.join(' ')}L${b.join(' ')}L${c.join(' ')}` + ring(a) + ring(c);
  }
  if (style === 'druidic') {
    return 'M20 6V54' + all(() => `M20 ${10 + n(6) * 8}${['h-14', 'h14', 'm-12 6l24 -12'][n(3)]}`, 2 + n(3));
  }
  if (style === 'deepSpeech') {
    return all(() => `M${pt().join(' ')}C${pt().join(' ')} ${pt().join(' ')} ${pt().join(' ')}`, 2) + ring(pt());
  }
  if (style === 'thievesCant') {
    return line() + all(() => ring(pt()), 1 + n(2)) + (n(2) ? line() : '');
  }
  if (style === 'dwarvish') {
    const x = 6 + n(3) * 14;
    let d = `M${x} 8V52`;
    for (let i = 0; i < 2 + n(2); i++) d += `M${x} ${8 + n(4) * 14.6}L${pt().join(' ')}`;
    return d;
  }
  let d = `M${pt().join(' ')}`;
  for (let i = 0; i < 2 + n(2); i++) {
    d += style === 'elvish' ? `Q${pt().join(' ')} ${pt().join(' ')}` : `L${pt().join(' ')}`;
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
