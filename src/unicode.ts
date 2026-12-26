import type { Style } from './glyphs';

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i));

const POOLS: Record<Style, string[]> = {
  common: range(0x10330, 0x10349), // Gothic
  dwarvish: range(0x16a0, 0x16ea), // Runic
  elvish: range(0x10d0, 0x10f5), // Georgian
  draconic: range(0x10380, 0x1039d), // Ugaritic
  infernal: range(0x1401, 0x144a), // Canadian syllabics
  celestial: range(0x2c00, 0x2c2e), // Glagolitic
  druidic: range(0x1681, 0x169a), // Ogham
  deepSpeech: range(0x10a0, 0x10c5), // Old Georgian capitals
  thievesCant: range(0x2801, 0x283f), // Braille patterns
};

export function textAlphabet(seed: string, style: Style): Map<string, string> {
  const pool = [...POOLS[style]];
  let h = 2166136261;
  for (const c of seed + style) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return new Map([...'abcdefghijklmnopqrstuvwxyz'].map((letter) => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + 1;
    return [letter, pool.splice((h >>> 0) % pool.length, 1)[0]];
  }));
}

export const encode = (text: string, map: Map<string, string>) =>
  [...text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')]
    .map((c) => map.get(c) ?? c)
    .join('');
