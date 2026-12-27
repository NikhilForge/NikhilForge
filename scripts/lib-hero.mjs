// Minimal self-contained helper module for render-hero-v8.mjs (works in GitHub Actions without jatinprajapati7869/).
import { readFileSync } from 'node:fs';

export const SERIF = `Georgia,'Times New Roman','Songti SC',STSong,'Noto Serif CJK SC','Source Han Serif SC',SimSun,serif`;
export const KAI = `Georgia,'Times New Roman','Klee One','Hiragino Kaku Gothic ProN','Yu Mincho','Noto Serif JP','LXGW WenKai',serif`;

export const THEMES = {
  light: { text: '#1f2328', sub: '#59636e', muted: '#818b98', line: '#d1d9e0', accent: '#4b6fff' },
  dark: { text: '#f0f6fc', sub: '#9198a1', muted: '#7d8590', line: '#30363d', accent: '#7c95ff' },
};

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const r1 = (n) => Math.round(n * 10) / 10;

const FONTS = JSON.parse(readFileSync(new URL('./hero-glyphs.json', import.meta.url), 'utf8'));
const parsed = new Map();
function glyph(font, ch) {
  const key = font + ch;
  if (!parsed.has(key)) {
    const entry = FONTS[font]?.glyphs[ch];
    parsed.set(key, entry ? {
      advance: entry[0] / FONTS[font].upm,
      scale: 1 / FONTS[font].upm,
      commands: [...entry[1].matchAll(/([MLQCZ])([^MLQCZ]*)/g)].map(([, type, args]) => [type, ...(args ? args.split(' ').map(Number) : [])]),
    } : null);
  }
  return parsed.get(key);
}
const short = (v) => {
  const s = String(Math.round(v * 10) / 10);
  return s.startsWith('0.') ? s.slice(1) : s.startsWith('-0.') ? `-${s.slice(2)}` : s;
};
const pack = (values) => values.reduce((acc, v) => {
  const s = short(v);
  return acc + (acc && !s.startsWith('-') ? ' ' : '') + s;
}, '');

export function typePath(x, y, str, { size, font = 'italic', spacing = 0, anchor = 'start' }) {
  const glyphs = [...String(str)].map((ch) => glyph(font, ch));
  if (glyphs.some((g) => !g)) return null;
  const width = glyphs.reduce((w, g) => w + g.advance * size + spacing, 0) - (glyphs.length ? spacing : 0);
  let pen = anchor === 'end' ? x - width : anchor === 'middle' ? x - width / 2 : x;
  const round = (v) => Math.round(v * 10) / 10;
  let d = '', at = [0, 0], start = [0, 0];
  for (const g of glyphs) {
    const k = g.scale * size;
    for (const [type, ...n] of g.commands) {
      if (type === 'Z') { d += 'z'; at = start; continue; }
      const pts = [];
      for (let i = 0; i < n.length; i += 2) pts.push([round(pen + n[i] * k), round(y + n[i + 1] * k)]);
      if (type === 'L' && pts[0][0] === at[0] && pts[0][1] === at[1]) continue;
      d += type.toLowerCase() + pack(pts.flatMap(([px, py]) => [px - at[0], py - at[1]]));
      at = pts.at(-1);
      if (type === 'M') start = at;
    }
    pen += g.advance * size + spacing;
  }
  return { d, width };
}

