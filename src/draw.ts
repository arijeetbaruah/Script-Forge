export const SURFACES = {
  parchment: { bg: '#dcc692', ink: '#2b1a10' },
  slate: { bg: '#343b42', ink: '#d9e6e8' },
  vellum: { bg: '#3a0f14', ink: '#f0c36a' },
};
export type Surface = keyof typeof SURFACES;
const W = 1000, PAD = 60, CW = 40, CH = 84;
const PER_LINE = Math.floor((W - PAD * 2) / CW);

function setup(canvas: HTMLCanvasElement, height: number, s: Surface) {
  canvas.width = W;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = SURFACES[s].bg;
  ctx.fillRect(0, 0, W, height);
  ctx.strokeStyle = ctx.fillStyle = SURFACES[s].ink;
  ctx.lineCap = ctx.lineJoin = 'round';
  return ctx;
}

function stroke(ctx: CanvasRenderingContext2D, d: string, x: number, y: number, k: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(k, k);
  ctx.lineWidth = 3.5;
  ctx.stroke(new Path2D(d));
  ctx.restore();
}

function wrap(text: string): string[] {
  return text.split('\n').flatMap((para) => {
    const lines = [''];
    for (let word of para.split(/\s+/).filter(Boolean)) {
      const last = lines[lines.length - 1];
      if (last && last.length + 1 + word.length <= PER_LINE) lines[lines.length - 1] += ' ' + word;
      else {
        if (last) lines.push('');
        while (word.length > PER_LINE) {
          lines[lines.length - 1] = word.slice(0, PER_LINE);
          lines.push('');
          word = word.slice(PER_LINE);
        }
        lines[lines.length - 1] = word;
      }
    }
    return lines;
  });
}

export function drawMessage(canvas: HTMLCanvasElement, text: string, glyphs: Map<string, string>, s: Surface) {
  const lines = wrap(text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  const ctx = setup(canvas, Math.max(300, lines.length * CH + PAD * 2), s);
  const top = (canvas.height - lines.length * CH) / 2;
  lines.forEach((line, row) => {
    const left = (W - line.length * CW) / 2;
    [...line].forEach((c, i) => {
      const x = left + i * CW, y = top + row * CH + 12;
      const d = glyphs.get(c);
      if (d) stroke(ctx, d, x + 4, y, 0.8);
      else if (c !== ' ') { ctx.beginPath(); ctx.arc(x + CW / 2, y + 40, 3.5, 0, 7); ctx.fill(); }
    });
  });
}

export function drawKey(canvas: HTMLCanvasElement, glyphs: Map<string, string>, s: Surface) {
  const cols = 9, cell = (W - PAD * 2) / cols;
  const ctx = setup(canvas, Math.ceil(glyphs.size / cols) * 120 + PAD * 2, s);
  ctx.font = '28px Alegreya, serif';
  ctx.textAlign = 'center';
  [...glyphs].forEach(([c, d], i) => {
    const x = PAD + (i % cols) * cell, y = PAD + Math.floor(i / cols) * 120;
    stroke(ctx, d, x + cell / 2 - 20, y, 1);
    ctx.fillText(c.toUpperCase(), x + cell / 2, y + 92);
  });
}
