// v8 FULL-IN Living Hero Banner Renderer (all inside ./test/)
// Uses the real scripts/lib.mjs sprite(), trim(), typePath(), THEMES.
// Adds:
//   - Soft pulsing mana auras behind Fern's violet staff & Frieren's ruby staff orb
//   - Rising deterministic mana motes (lavender, cyan, gold) clipped above horizon
//   - Subtle night horizon nebula glow + mixed diamond/pixel twinkling stars
//   - Subtle color-matched water reflections beneath the characters' magic staffs
//   - Full narrow (420px) self-adaptive light/dark mobile SVG
//   - 100% CSS-only, zero SMIL, full prefers-reduced-motion:reduce support
import { readFileSync, writeFileSync } from 'node:fs';
import { SERIF, KAI, THEMES, esc, r1, typePath } from './lib-hero.mjs';

const root = new URL('..', import.meta.url);
const b64 = (p) => `data:image/png;base64,${readFileSync(new URL(p, root)).toString('base64')}`;
const PIXEL = {
  girl: { w: 100, h: 114, day: b64('cutouts/px-girl-day.png'), night: b64('cutouts/px-girl-night.png') },
  kit:  { w: 36,  h: 34,  day: b64('cutouts/px-hollow-day.png'), night: b64('cutouts/px-hollow-night.png') },
};
const sakuraUri = b64('cutouts/sakura-branch.png');

const ENTER = '@keyframes in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}.in{animation:in .5s cubic-bezier(.2,.7,.2,1) both}';
const enter = (delay, inner) => `<g class="in" style="animation-delay:${delay}s">${inner}</g>`;
const RIPPLE = '@keyframes rp{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.76)}}.rp{transform-box:fill-box;transform-origin:center;animation:rp 5s ease-in-out infinite}';
const ripples = (t, cx, y, widths, colorOverride = null, opOverride = null) => widths.map((w, i) =>
  `<rect class="rp" style="animation-delay:${-i * 0.9}s" x="${r1(cx - w / 2)}" y="${y + i * 8}" width="${w}" height="1.5" rx="0.75" fill="${colorOverride || t.accent}" opacity="${(opOverride || [0.58, 0.40, 0.25, 0.14])[i]}"/>`).join('');
const motion = (rules, classes) => `${rules}@media (prefers-reduced-motion:reduce){${classes}{animation:none}}`;
const hairline = (t, x, y, w) => `<rect x="${r1(x)}" y="${y}" width="${r1(w)}" height="1" fill="${t.line}"/>`;

// Minimalist Straw Hat constellation (replaces Jatin's bunny constellation LEPUS!)
// Wide curved brim, rounded crown dome, and subtle crimson ribbon accent.
const STRAWHAT = {
  // Normalized [u, v] star positions in a 1x1 box
  stars: [
    // Brim curve (left -> right across lower arc)
    [0.06, 0.70], [0.24, 0.62], [0.50, 0.59], [0.76, 0.62], [0.94, 0.70],
    // Brim lower dip (back edge perspective)
    [0.24, 0.76], [0.50, 0.80], [0.76, 0.76],
    // Crown dome rising above brim
    [0.28, 0.54], [0.33, 0.34], [0.50, 0.24], [0.67, 0.34], [0.72, 0.54],
  ],
  lines: [
    [0, 1, 2, 3, 4],           // upper brim arc
    [0, 5, 6, 7, 4],           // lower brim curve
    [1, 8, 9, 10, 11, 12, 3],  // rounded dome
  ],
  ribbon: [[8, 2, 12]],        // subtle crimson straw-hat ribbon line
};
// v9 ORIGINAL SKY — Frieren x One Piece x Sakura Magical Twilight Sea:
//   - Undulating northern-sky aurora ribbons (indigo / violet / ice-teal)
//   - Tilted poetic Straw Hat constellation with gold apex & crimson ribbon
//   - Soft glowing crescent Blue-Moon (no flat double-ring circle copy!)
//   - Distant layered misty mountains & floating amber sky lanterns over the sea
//   - Always-visible graceful Era Meteor Shower + drifting sakura petals tying into label-works
function constellation(t, x, y, w, h) {
  const at = ([u, v]) => [r1(x + u * w), r1(y + v * h)];
  const lines = STRAWHAT.lines.map((line) => `M${line.map((i) => at(STRAWHAT.stars[i]).join(' ')).join('L')}`).join('');
  const ribbon = STRAWHAT.ribbon.map((line) => `M${line.map((i) => at(STRAWHAT.stars[i]).join(' ')).join('L')}`).join('');
  return `<g transform="rotate(-11 ${r1(x + w * 0.5)} ${r1(y + h * 0.55)})">` +
    `<path class="cn" d="${lines}" fill="none" stroke="${t.text}" stroke-width="0.7" opacity="0.55"/>` +
    `<path class="cn" d="${ribbon}" fill="none" stroke="#ff6b81" stroke-width="0.95" opacity="0.65"/>` +
    STRAWHAT.stars.map((star, i) => {
      const [sx, sy] = at(star);
      const sz = i === 10 || i === 0 || i === 4 ? 2.3 : 1.7;
      return `<rect class="st" style="animation-delay:${-r1(i * 0.42)}s" x="${r1(sx - sz / 2)}" y="${r1(sy - sz / 2)}" width="${sz}" height="${sz}" fill="${i === 10 ? '#ffd76a' : t.text}"/>`;
    }).join('') +
    `</g>`;
}
// Clean minimalist white crescent moon with quiet breathing halo
function moon(t, cx, cy, radius) {
  return `<g>` +
    `<circle class="au" cx="${cx}" cy="${cy}" r="${r1(radius * 2.5)}" fill="url(#moonGlow)"/>` +
    `<path d="M${cx + 4} ${cy - radius}A${radius} ${radius} 0 1 0 ${cx + 4} ${cy + radius}A${r1(radius * 0.72)} ${radius} 0 1 1 ${cx + 4} ${cy - radius}Z" fill="#edf6ff" opacity="0.96"/>` +
    `</g>`;
}
// COMPLETE SKY REDESIGN — "Frozen Hueco Mundo Torii & Giant Moon Eclipse"
// Bold, visible anime sky built around Rukia (Sode no Shirayuki), the Hollow, & "imaginary worlds".
function renderSoulSky(W, horizon, H, narrow, isDark) {
  const mx = narrow ? 168 : 574;
  const my = narrow ? 92 : 114;
  const mr = narrow ? 46 : 66;

  // 1. Giant luminous Hueco Mundo moon + subtle tilted dimensional ring + cloud bands crossing the moon face
  const giantMoon =
    `<g>` +
    `<circle class="au" cx="${mx}" cy="${my}" r="${r1(mr * 2.1)}" fill="url(#giantMoonGlow)"/>` +
    `<circle cx="${mx}" cy="${my}" r="${mr}" fill="url(#moonDisc)"/>` +
    // Subtle dark lunar maria shading (gives real cinematic texture, NOT a flat circle!)
    `<ellipse cx="${mx - mr * 0.28}" cy="${my - mr * 0.14}" rx="${r1(mr * 0.32)}" ry="${r1(mr * 0.22)}" fill="#9bb7d6" opacity="0.18" transform="rotate(-18 ${mx} ${my})"/>` +
    `<ellipse cx="${mx + mr * 0.22}" cy="${my + mr * 0.20}" rx="${r1(mr * 0.26)}" ry="${r1(mr * 0.18)}" fill="#8faece" opacity="0.14"/>` +
    // Dramatic tilted spirit-rift eclipse arc slicing behind/around the moon
    `<ellipse cx="${mx}" cy="${my}" rx="${r1(mr * 1.48)}" ry="${r1(mr * 0.32)}" fill="none" stroke="#8fd8ff" stroke-width="0.9" opacity="0.34" transform="rotate(-16 ${mx} ${my})"/>` +
    `<ellipse cx="${mx}" cy="${my}" rx="${r1(mr * 1.72)}" ry="${r1(mr * 0.22)}" fill="none" stroke="#d9e8ff" stroke-width="0.6" stroke-dasharray="4 9" opacity="0.26" transform="rotate(-16 ${mx} ${my})"/>` +
    `</g>`;

  // 2. Sweeping diagonal dimensional rift / aurora light streaks (subtle nod to Bleach Garganta & imaginary worlds)
  const rifts = narrow
    ? `<path d="M40 30L290 138" stroke="url(#riftLine)" stroke-width="18" opacity="0.12"/>` +
      `<path d="M120 8L360 112" stroke="url(#riftLine)" stroke-width="1.2" opacity="0.34"/>`
    : `<path d="M310 18L760 164" stroke="url(#riftLine)" stroke-width="26" opacity="0.13"/>` +
      `<path d="M380 4L810 144" stroke="url(#riftLine)" stroke-width="1.3" opacity="0.36"/>` +
      `<path d="M420 128L840 12" stroke="url(#riftLine2)" stroke-width="1.1" opacity="0.28"/>`;

  // 3. Layered anime cloud ribbons drifting slowly across the giant moon face (pure #0d1117 dark match)
  const moonClouds = narrow
    ? `<g class="cl" style="animation-duration:34s" fill="#0d1117" opacity="0.82">` +
      `<path d="M88 ${my - 12}h84a6 6 0 0 1 0 12H88a6 6 0 0 1 0-12z"/>` +
      `<path d="M138 ${my + 16}h64a5 5 0 0 1 0 10h-64a5 5 0 0 1 0-10z"/></g>`
    : `<g class="cl" style="animation-duration:36s" fill="#0d1117" opacity="0.80">` +
      `<path d="M462 ${my - 20}h124a6 6 0 0 1 0 12H462a6 6 0 0 1 0-12z"/>` +
      `<path d="M548 ${my + 12}h110a5 5 0 0 1 0 10H548a5 5 0 0 1 0-10z"/></g>` +
      `<g class="cl" style="animation-duration:48s;animation-delay:-14s" fill="#141923" opacity="0.62">` +
      `<path d="M510 ${my + 30}h148a5 5 0 0 1 0 10H510a5 5 0 0 1 0-10z"/></g>`;

  // 4. Layered distant dark silhouette ridges + tiny Seireitei pagoda spire (seamless on pure #0d1117!)
  const dunes = narrow
    ? `<path d="M0 ${horizon}Q95 ${horizon - 28} 195 ${horizon - 12}T420 ${horizon - 24}V${horizon}Z" fill="#141922" opacity="0.85"/>` +
      `<path d="M0 ${horizon}Q130 ${horizon - 14} 260 ${horizon - 22}T420 ${horizon - 8}V${horizon}Z" fill="#0a0d12"/>`
    : `<path d="M220 ${horizon}Q360 ${horizon - 34} 500 ${horizon - 18}T740 ${horizon - 36}T900 ${horizon - 14}V${horizon}Z" fill="#141922" opacity="0.85"/>` +
      `<path d="M260 ${horizon}Q410 ${horizon - 16} 540 ${horizon - 28}T790 ${horizon - 16}T900 ${horizon - 24}V${horizon}Z" fill="#0a0d12"/>` +
      // Distant Seireitei pagoda silhouette tucked gracefully on the moonlit ridge
      `<g transform="translate(656 ${horizon - 22})" fill="#070a0f">` +
      `<rect x="-8" y="-12" width="16" height="14"/>` +
      `<path d="M-14 -12L0 -20L14 -12Z"/>` +
      `<rect x="-5" y="-23" width="10" height="5"/>` +
      `<path d="M-11 -23L0 -30L11 -23Z"/>` +
      `<rect x="-1" y="-38" width="2" height="10"/>` +
      `<rect x="-2" y="-10" width="4" height="5" fill="#7fd4ff" opacity="0.55"/></g>`;

  // 5. Iconic minimalist Torii Gate silhouette on the horizon edge (crimson crossbeam echo!)
  const tx = narrow ? 78 : 468;
  const ty = horizon;
  const ts = narrow ? 0.72 : 1.0;
  const torii =
    `<g transform="translate(${tx} ${ty}) scale(${ts})">` +
    // Pillars
    `<rect x="-15" y="-44" width="4.5" height="44" fill="#0a0f1a"/>` +
    `<rect x="10.5" y="-44" width="4.5" height="44" fill="#0a0f1a"/>` +
    // Lower tie beam (nuki)
    `<rect x="-22" y="-34" width="44" height="3.5" fill="#0a0f1a"/>` +
    // Center tablet
    `<rect x="-2.5" y="-43" width="5" height="9" fill="#0a0f1a"/>` +
    // Curved crimson top beam (kasagi — matches Hollow mask & sakura blossoms!)
    `<path d="M-28 -45Q0 -40 28 -45L26 -49Q0 -44 -26 -49Z" fill="#b83b4a" opacity="0.92"/>` +
    `<path d="M-29 -47Q0 -42 29 -47L28 -49Q0 -44 -28 -49Z" fill="#e05c6b" opacity="0.72"/>` +
    // Subtle glowing spirit lantern tucked under beam
    `<circle cx="0" cy="-27" r="6" fill="url(#wispGlow)"/>` +
    `<rect x="-1.5" y="-30" width="3" height="5" rx="1" fill="#d9f2ff"/>` +
    `</g>`;

  // 6. Crisp shimmering moonlight column reflected across the water directly under the giant moon
  const moonWater =
    `<ellipse cx="${mx}" cy="${horizon + 18}" rx="${r1(mr * 0.92)}" ry="22" fill="url(#moonWaterGrad)" opacity="0.62"/>` +
    `<rect x="${r1(mx - mr * 0.7)}" y="${horizon + 5}" width="${r1(mr * 1.4)}" height="1.6" rx="0.8" fill="#d8eeff" opacity="0.45" class="rp"/>` +
    `<rect x="${r1(mx - mr * 0.45)}" y="${horizon + 12}" width="${r1(mr * 0.9)}" height="1.4" rx="0.7" fill="#a8e1ff" opacity="0.32" class="rp" style="animation-delay:-1.2s"/>` +
    `<rect x="${r1(mx - mr * 0.28)}" y="${horizon + 19}" width="${r1(mr * 0.56)}" height="1.2" rx="0.6" fill="#7fcdf5" opacity="0.22" class="rp" style="animation-delay:-2.4s"/>`;

  // Pure seamless black (#0d1117) background — zero rectangular color backdrop!
  return { sky: rifts + giantMoon + moonClouds + dunes + torii, water: moonWater };
}

function aurora(W, horizon, narrow) { return ''; }
// Rukia's Sode no Shirayuki geometric ice-crystal snowflakes gently drifting down
function iceCrystals(narrow) {
  const specs = narrow
    ? [[218, 22, 5.2, 0.5, 11.4], [286, 8, 4.0, 3.8, 13.0], [164, 34, 3.4, 7.1, 12.2]]
    : [[492, 16, 5.4, 0.4, 12.4], [612, 8, 4.4, 3.2, 14.0], [676, 26, 6.0, 6.4, 13.2], [748, 12, 4.0, 8.8, 11.8], [546, 32, 3.6, 1.9, 14.8]];
  return specs.map(([x, y, r, del, dur]) => {
    const d = `M0 ${-r}V${r}M${r1(-r * 0.866)} ${r1(-r * 0.5)}L${r1(r * 0.866)} ${r1(r * 0.5)}M${r1(-r * 0.866)} ${r1(r * 0.5)}L${r1(r * 0.866)} ${r1(-r * 0.5)}`;
    return `<g transform="translate(${x} ${y})"><g class="fall" style="animation-duration:${dur}s;animation-delay:${-del}s"><g class="sway" style="animation-delay:${-del}s">` +
      `<path d="${d}" fill="none" stroke="#d8f0ff" stroke-width="0.9" stroke-linecap="round" opacity="0.72"/>` +
      `<circle r="1" fill="#ffffff" opacity="0.9"/>` +
      `</g></g></g>`;
  }).join('');
}
// Drifting pale-blue spirit wisps (hitodama) fitting Rukia & Hollow
function distantSea(W, horizon, narrow) {
  const wisps = narrow
    ? [[132, horizon - 14, 0.6, 13.0, 0.8], [186, horizon - 30, 4.2, 14.5, 0.9]]
    : [[398, horizon - 14, 0.4, 13.5, 0.82], [462, horizon - 32, 4.2, 15.5, 0.95], [534, horizon - 18, 8.0, 14.5, 0.78]];
  return wisps.map(([lx, ly, del, dur, sc]) =>
    `<g class="ltn" style="animation-duration:${dur}s;animation-delay:${-del}s">` +
    `<g class="sway" style="animation-duration:${r1(6 + sc * 2)}s;animation-delay:${-del}s">` +
    `<g transform="translate(${lx} ${ly}) scale(${sc})">` +
    `<circle cx="0" cy="0" r="9.5" fill="url(#wispGlow)"/>` +
    `<path d="M0 -4C-2.5 -1 -2.2 2 0 3C2.2 2 2.5 -1 0 -4Z" fill="#a8e1ff" opacity="0.88"/>` +
    `<circle cx="0" cy="0.5" r="1.2" fill="#f0f9ff"/>` +
    `</g></g></g>`
  ).join('');
}
// Delicate swaying sakura branch framing the open upper-left twilight sky (clear of quote, constellation & characters)
function sakuraBranch(W, narrow, isDark) {
  const s = narrow ? 0.56 : 0.80;
  const bw = r1(340 * s);
  const bh = r1(153 * s);
  const tx = narrow ? -10 : -18;
  const ty = narrow ? 14 : 20;
  const deg = narrow ? -20 : -21;
  const op = isDark ? '0.84' : '0.94';
  const branchPetals = narrow
    ? [[52, 22, 0.8, 10.2, 28], [108, 18, 3.9, 11.6, -42]]
    : [[68, 28, 0.6, 11.0, 24], [134, 24, 3.4, 12.8, -48], [198, 22, 6.2, 10.4, 72]];
  const fallers = branchPetals.map(([px, py, del, dur, rot]) =>
    `<g transform="translate(${px} ${py})"><g class="spet" style="animation-duration:${dur}s;animation-delay:${-del}s">` +
    `<path transform="rotate(${rot})" d="M0 0C-3 -3 -2.2 -7.6 0 -8.4C2.2 -7.6 3 -3 0 0Z" fill="#f7b7c6" opacity="0.82"/>` +
    `</g></g>`
  ).join('');
  // Rotate/flip around stem corner so the branch sweeps gracefully along the top-left sky (zero overlap with quote)
  return `<g clip-path="url(#above)">` +
    `<g class="brsw" style="transform-origin:0px ${ty}px">` +
    `<g transform="translate(${tx} ${ty}) rotate(${deg}) translate(${bw} ${bh}) scale(-1 -1)">` +
    `<image href="${sakuraUri}" x="0" y="0" width="${bw}" height="${bh}" opacity="${op}" preserveAspectRatio="xMidYMid meet"/>` +
    `</g></g>` +
    fallers +
    `</g>`;
}
// Organic drifting sakura petals (varied angles & heights — zero top-edge lineup!)
function driftingPetals(W, horizon, narrow) {
  const specs = narrow
    ? [[286, -10, 0.5, 9.6, -28], [358, 18, 4.1, 11.2, 52], [202, 34, 7.0, 10.4, 118]]
    : [[830, -12, 0.3, 10.2, -36], [748, 24, 3.2, 11.8, 48], [648, 8, 6.1, 12.6, 112], [534, 38, 8.7, 10.8, -64], [420, 16, 2.0, 13.4, 76]];
  return specs.map(([x, y, del, dur, rot]) =>
    `<g transform="translate(${x} ${y})"><g class="spet" style="animation-duration:${dur}s;animation-delay:${-del}s">` +
    `<path transform="rotate(${rot})" d="M0 0C-3.2 -3.2 -2.4 -8 0 -8.8C2.4 -8 3.2 -3.2 0 0Z" fill="#f7b7c6" opacity="0.88"/>` +
    `</g></g>`
  ).join('');
}
// Frieren's Era Meteor Shower — graceful staggered pale-blue, silver & violet streaks (with 2 subtle ambient trails)
function eraMeteors(narrow) {
  const specs = narrow
    ? [
        [250, 10, 38, -85, 34, 9.5, 0.5, 'metBlue'],
        [190, 2, 30, -68, 27, 12.0, 4.2, 'metSilver'],
        [310, 18, 26, -56, 22, 11.2, 7.8, 'metViolet'],
      ]
    : [
        [520, 6, 54, -135, 52, 9.5, 0.6, 'metBlue'],
        [635, 10, 44, -110, 44, 12.5, 3.8, 'metSilver'],
        [462, 14, 38, -96, 38, 11.0, 6.4, 'metViolet'],
        [710, 4, 48, -120, 46, 13.8, 9.1, 'metBlue'],
        [580, 24, 32, -80, 32, 10.6, 11.5, 'metSilver'],
      ];
  const staticTrails = narrow
    ? `<line x1="204" y1="30" x2="246" y2="12" stroke="url(#metBlue)" stroke-width="1" opacity="0.32"/>`
    : `<line x1="590" y1="38" x2="646" y2="14" stroke="url(#metBlue)" stroke-width="1.1" opacity="0.34"/>` +
      `<line x1="468" y1="42" x2="514" y2="22" stroke="url(#metViolet)" stroke-width="1" opacity="0.28"/>`;
  return staticTrails + specs.map(([x, y, len, dx, dy, dur, del, grad]) => {
    const tx = r1(x + len), ty = r1(y - len * 0.38);
    return `<g class="met" style="--mdx:${dx}px;--mdy:${dy}px;animation-duration:${dur}s;animation-delay:${del}s">` +
      `<line x1="${x}" y1="${y}" x2="${tx}" y2="${ty}" stroke="url(#${grad})" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="${x}" cy="${y}" r="1.5" fill="#f0f6fc"/>` +
      `</g>`;
  }).join('');
}
function winterSnow(t, night, { x0, x1, y0, count }) {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = Math.round(x0 + random() * (x1 - x0));
    const sz = i % 3 === 0 ? 3 : 2.2;
    const one = `<rect width="${sz}" height="${sz}" fill="${night ? t.text : t.accent}" opacity="${night ? 0.78 : 0.42}"/>`;
    out += `<g transform="translate(${x} ${y0})"><g class="fall" style="animation-duration:${r1(11 + random() * 9)}s;animation-delay:${-r1(random() * 18)}s"><g class="sway" style="animation-delay:${-r1(random() * 6)}s">${one}</g></g></g>`;
  }
  return out;
}
function manaMotes({ x0, x1, y0, count, colors }) {
  let seed = 42;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let out = '';
  for (let i = 0; i < count; i++) {
    const x = Math.round(x0 + random() * (x1 - x0));
    const col = colors[i % colors.length];
    const sz = i % 4 === 0 ? 2.5 : 1.8;
    const dur = r1(6.5 + random() * 6);
    const del = -r1(random() * 12);
    out += `<g transform="translate(${x} ${y0})"><g class="rise" style="animation-duration:${dur}s;animation-delay:${del}s"><g class="sway" style="animation-delay:${-r1(random() * 5)}s"><rect width="${sz}" height="${sz}" fill="${col}"/></g></g></g>`;
  }
  return out;
}

function renderHero(themeName, asleep, narrow = false) {
  const isDark = themeName === 'dark';
  const t = { ...THEMES[themeName], bg: isDark ? '#0d1117' : '#ffffff' };
  const W = narrow ? 420 : 900;
  const horizon = narrow ? 156 : 184;
  const H = horizon + (narrow ? 128 : 46);
  const pad = narrow ? 14 : 22;

  const girlH = narrow ? 126 : 158;
  const girlW = r1((PIXEL.girl.w * girlH) / PIXEL.girl.h);
  const kitH = narrow ? 44 : 54;
  const kitW = r1((PIXEL.kit.w * kitH) / PIXEL.kit.h);
  const gap = narrow ? 14 : 22;

  const girlX = r1(W - pad - girlW);
  const girlY = r1(horizon - girlH);
  const kitX = r1(girlX - gap - kitW);
  const kitY = r1(horizon - kitH);

  // Subtle floating Z's for sleeping mode
  const zGroup = (x, y, col, delay = 0) =>
    `<g class="zf" style="animation-delay:${-delay}s">` +
    `<text x="${r1(x)}" y="${r1(y)}" font-size="11" font-style="italic" fill="${col}">z</text>` +
    `<text x="${r1(x + 8)}" y="${r1(y - 11)}" font-size="14" font-style="italic" fill="${col}">Z</text>` +
    `</g>`;

  // Razor-sharp retro pixel-art sprites resting flush on the waterline (matching Elfie + Bunny charm!)
  const pxStyle = 'style="image-rendering:pixelated"';
  const girlInner = asleep
    ? `<image ${pxStyle} href="${PIXEL.girl.night}" x="${girlX}" y="${girlY}" width="${girlW}" height="${girlH}"/>`
    : `<image ${pxStyle} href="${PIXEL.girl.day}" x="${girlX}" y="${girlY}" width="${girlW}" height="${girlH}"/>` +
      `<image class="blkG" ${pxStyle} href="${PIXEL.girl.night}" x="${girlX}" y="${girlY}" width="${girlW}" height="${girlH}"/>`;
  const kitInner = asleep
    ? `<image ${pxStyle} href="${PIXEL.kit.night}" x="${kitX}" y="${kitY}" width="${kitW}" height="${kitH}"/>`
    : `<image ${pxStyle} href="${PIXEL.kit.day}" x="${kitX}" y="${kitY}" width="${kitW}" height="${kitH}"/>` +
      `<image class="blkK" ${pxStyle} href="${PIXEL.kit.night}" x="${kitX}" y="${kitY}" width="${kitW}" height="${kitH}"/>`;
  const zs = asleep
    ? zGroup(girlX + girlW * 0.72, girlY + girlH * 0.14, '#d4bfff', 0.4) +
      zGroup(kitX + kitW * 0.45, kitY - 4, '#ffdca0', 2.1)
    : '';
  const compSvg =
    `<g class="chG" style="transform-origin:${r1(girlX + girlW / 2)}px ${horizon}px">${girlInner}</g>` +
    `<g class="chK" style="transform-origin:${r1(kitX + kitW / 2)}px ${horizon}px">${kitInner}</g>${zs}`;

  // Delicate pixel '+' sparkles around the star-weaver girl's hair & subtle brooch glint
  const pxPlus = (cx, cy, col, delay = 0) =>
    `<g class="tw" style="animation-delay:${-delay}s" fill="${col}">` +
    `<rect x="${r1(cx)}" y="${r1(cy - 2)}" width="2" height="6"/>` +
    `<rect x="${r1(cx - 2)}" y="${r1(cy)}" width="6" height="2"/>` +
    `</g>`;
  const broochX = r1(girlX + girlW * 0.48);
  const broochY = r1(girlY + girlH * 0.62);
  const staffGlints =
    pxPlus(girlX + 6, girlY + girlH * 0.24, '#7fcdf5', 0.6) +
    pxPlus(girlX + girlW - 6, girlY + girlH * 0.16, '#c4b5fd', 1.9) +
    pxPlus(girlX + girlW + 2, girlY + girlH * 0.40, '#f7b7c6', 3.1) +
    pxPlus(kitX + 4, kitY - 6, '#ffd76a', 2.4);

  const frierenX = kitX;
  const frierenW = kitW;
  const frierenH = kitH;
  const fernX = girlX;
  const fernW = girlW;
  const fernH = girlH;
  const frOrbX = kitX + kitW * 0.5;
  const fernStaffX = broochX;
  const sunX = narrow ? 78 : frierenX - 96;
  const sunR = narrow ? 24 : 30;
  const moonX = narrow ? 88 : 562;
  const moonY = narrow ? 52 : 62;
  const stars = narrow
    ? [[20, 28, 2], [40, 108, 2], [186, 40, 2], [150, 114, 2]]
    : [[618, 22, 2], [642, 92, 2], [682, 48, 3], [714, 16, 2], [602, 120, 2], [660, 116, 2], [398, 40, 2], [752, 26, 2]];
  const clouds = narrow ? [[142, 22, 3], [22, 84, 2.5]] : [[418, 56, 4], [612, 22, 3]];
  const birds = narrow ? [[212, 46, 0.8], [226, 54, 0.6]] : [[508, 88, 1], [526, 98, 0.75]];

  const cloud = ([x, y, s], delay) =>
    `<g class="cl" style="animation-delay:${-delay}s" fill="${t.accent}" opacity="0.16">` +
    [[3, 0, 4], [1, 1, 8], [0, 2, 11]].map(([cx, cy, cw]) => `<rect x="${x + cx * s}" y="${y + cy * s}" width="${cw * s}" height="${s}"/>`).join('') + '</g>';

  const skyScene = isDark
    ? moon(t, moonX, moonY, narrow ? 15 : 19) +
      stars.map(([x, y, s], i) => `<rect class="st" style="animation-delay:${-i * 0.7}s" x="${x}" y="${y}" width="${s}" height="${s}" fill="${i % 3 === 0 ? '#a8e1ff' : t.text}"/>`).join('') +
      `<g clip-path="url(#above)">${eraMeteors(narrow)}</g>` +
      `<g clip-path="url(#above)">${iceCrystals(narrow)}</g>` +
      `<g clip-path="url(#above)">${driftingPetals(W, horizon, narrow)}</g>`
    : `<rect x="0" y="0" width="${W}" height="${horizon}" fill="url(#daymist)"/>` +
      `<rect x="0" y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#daywater)"/>` +
      `<g clip-path="url(#above)"><circle class="ry" cx="${r1(sunX)}" cy="${horizon}" r="${sunR + 12}" fill="none" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray="1 10" opacity="0.6"/></g>` +
      `<g clip-path="url(#above)"><circle class="gw" cx="${r1(sunX)}" cy="${horizon}" r="${sunR + 6}" fill="none" stroke="${t.accent}" stroke-width="6"/></g>` +
      `<path d="M${r1(sunX - sunR)} ${horizon}a${sunR} ${sunR} 0 0 1 ${sunR * 2} 0" fill="none" stroke="${t.accent}" stroke-width="1.5" opacity="0.65"/>` +
      clouds.map((c, i) => cloud(c, i * 9)).join('') +
      `<g class="bd" fill="none" stroke="${t.accent}" stroke-width="1.1" stroke-linecap="round" opacity="0.55">` +
      birds.map(([x, y, s], i) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="fp" style="animation-delay:${-i * 0.4}s" d="M-5 0q2.5 -3 5 0q2.5 -3 5 0"/></g>`).join('') + '</g>' +
      `<g clip-path="url(#above)">${driftingPetals(W, horizon, narrow)}</g>`;

  // Soft backlit twilight halo + subtle contact grounding shadows behind Frieren & Fern (no loud red/purple blobs!)
  const auras = isDark
    ? `<ellipse cx="${r1(frierenX + frierenW / 2)}" cy="${horizon}" rx="${r1(frierenW * 0.48)}" ry="3.2" fill="#06080f" opacity="0.55"/>` +
      `<ellipse cx="${r1(fernX + fernW / 2)}" cy="${horizon}" rx="${r1(fernW * 0.46)}" ry="3.4" fill="#06080f" opacity="0.55"/>`
    : `<ellipse cx="${r1(frierenX + frierenW / 2)}" cy="${horizon}" rx="${r1(frierenW * 0.48)}" ry="2.8" fill="#94a3b8" opacity="0.24"/>` +
      `<ellipse cx="${r1(fernX + fernW / 2)}" cy="${horizon}" rx="${r1(fernW * 0.46)}" ry="2.8" fill="#94a3b8" opacity="0.24"/>`;

  const motes = manaMotes({
    x0: frierenX - 18,
    x1: W - pad - 6,
    y0: horizon - 4,
    count: narrow ? 8 : 14,
    colors: isDark ? ['#a8e1ff', '#e6f4ff', '#b993ff', '#7fcdf5'] : ['#2563eb', '#6366f1', '#0ea5e9'],
  });

  const css = motion(
    RIPPLE +
    '@keyframes tw{0%,100%{opacity:0.25}50%{opacity:1}}.tw{animation:tw 3.6s ease-in-out infinite}' +
    '@keyframes au{0%,100%{opacity:.45;transform:scale(.94)}50%{opacity:.95;transform:scale(1.08)}}.au{transform-box:fill-box;transform-origin:center;animation:au 5.4s ease-in-out infinite}' +
    `@keyframes rise{0%{transform:translateY(0);opacity:0}15%{opacity:.9}80%{opacity:.65}100%{transform:translateY(-${narrow ? 115 : 148}px);opacity:0}}.rise{animation:rise 9s ease-out infinite}` +
    `@keyframes fall{0%{transform:translateY(-12px);opacity:0}7%{opacity:1}86%{opacity:1}100%{transform:translateY(${horizon + 12}px);opacity:0}}.fall{animation:fall 14s linear infinite}` +
    '@keyframes sway{0%,100%{transform:translateX(-7px)}50%{transform:translateX(7px)}}.sway{animation:sway 5s ease-in-out infinite}' +
    '@keyframes st{0%,100%{opacity:.2}50%{opacity:.95}}.st{animation:st 4.2s ease-in-out infinite}' +
    '@keyframes ha{0%,100%{opacity:.06}50%{opacity:.26}}.ha{animation:ha 6s ease-in-out infinite}' +
    '@keyframes met{0%{opacity:0;transform:translate(0,0)}4%{opacity:.95}16%{opacity:0;transform:translate(var(--mdx),var(--mdy))}100%{opacity:0;transform:translate(var(--mdx),var(--mdy))}}.met{opacity:0;animation:met 11s ease-out infinite}' +
    '@keyframes ry{to{transform:rotate(360deg)}}.ry{transform-box:fill-box;transform-origin:center;animation:ry 80s linear infinite}' +
    '@keyframes cl{0%,100%{transform:translateX(0)}50%{transform:translateX(44px)}}.cl{animation:cl 28s ease-in-out infinite}' +
    ENTER +
    '@keyframes hz{from{transform:scaleX(0)}to{transform:scaleX(1)}}.hz{transform-origin:0 0;animation:hz 1.5s .2s cubic-bezier(.3,.7,.2,1) both}' +
    `@keyframes gl{0%{transform:translateX(-90px);opacity:0}6%{opacity:1}40%{opacity:1}48%,100%{transform:translateX(${W}px);opacity:0}}.gl{animation:gl 13s ease-in-out 2s infinite both}` +
    '@keyframes gw{0%,100%{opacity:.04}50%{opacity:.22}}.gw{animation:gw 7s ease-in-out infinite}' +
    '@keyframes cn{0%,100%{opacity:.08}50%{opacity:.32}}.cn{animation:cn 9s ease-in-out infinite}' +
    '@keyframes bo{0%,100%{transform:translateX(0)}50%{transform:translateX(44px)}}.bo{animation:bo 64s ease-in-out infinite}' +
    '@keyframes bb{0%,100%{transform:translateY(0)}50%{transform:translateY(-1px)}}.bb{animation:bb 3.4s ease-in-out infinite}' +
    '@keyframes bd{0%,100%{transform:translate(0,0)}50%{transform:translate(46px,-9px)}}.bd{animation:bd 46s ease-in-out infinite}' +
    '@keyframes fp{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.25)}}.fp{transform-origin:0 0;animation:fp 1.4s ease-in-out infinite}' +
    '@keyframes aur{0%,100%{transform:translateX(-12px) scaleY(1)}50%{transform:translateX(14px) scaleY(1.08)}}.aur{transform-origin:center bottom;animation:aur 11s ease-in-out infinite}' +
    '@keyframes ltn{0%{transform:translateY(0);opacity:0}18%{opacity:.95}82%{opacity:.7}100%{transform:translateY(-86px);opacity:0}}.ltn{animation:ltn 13s ease-in-out infinite}' +
    '@keyframes spet{0%{transform:translate(0,0) rotate(0);opacity:0}18%{opacity:.85}82%{opacity:.68}100%{transform:translate(-150px,138px) rotate(-220deg);opacity:0}}.spet{transform-box:fill-box;transform-origin:center;animation:spet 11s linear infinite}' +
    '@keyframes chG{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.012)}}.chG{animation:chG 5.0s ease-in-out infinite}' +
    '@keyframes chK{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}.chK{animation:chK 4.2s ease-in-out infinite}' +
    '@keyframes blkG{0%,44%,47%,92%,95%,100%{opacity:0}45%,46%,93%,94%{opacity:1}}.blkG{opacity:0;animation:blkG 7.8s step-end infinite}' +
    '@keyframes blkK{0%,38%,41%,86%,89%,100%{opacity:0}39%,40%,87%,88%{opacity:1}}.blkK{opacity:0;animation:blkK 5.9s step-end infinite}' +
    '@keyframes glt{0%,100%{opacity:0.25;transform:scale(0.8)}50%{opacity:0.95;transform:scale(1.18)}}.glt{animation:glt 3.8s ease-in-out infinite}' +
    '@keyframes zf{0%{transform:translate(0,4px);opacity:0}20%{opacity:.9}80%{opacity:.65}100%{transform:translate(8px,-12px);opacity:0}}.zf{animation:zf 4.4s ease-in-out infinite}' +
    '@keyframes brsw{0%,100%{transform:rotate(0deg)}50%{transform:rotate(1.4deg)}}.brsw{animation:brsw 7.2s ease-in-out infinite}',
    '.rp,.tw,.au,.aur,.ltn,.spet,.rise,.fall,.sway,.st,.ha,.met,.ry,.cl,.in,.hz,.gl,.gw,.cn,.bo,.bb,.bd,.fp,.chG,.chK,.blkG,.blkK,.glt,.zf,.brsw'
  );

  const mottoText = 'I collect what reality had no room for.';
  const subText = 'Giving imaginary worlds a place to exist.';
  const mottoY = narrow ? horizon + 56 : 86;
  const mottoSize = narrow ? 19.5 : 22.5;
  const mottoEl = (() => {
    const p = typePath(pad, mottoY, mottoText, { size: mottoSize, font: 'italic' });
    return p ? `<path fill="${t.text}" d="${p.d}"/>` : `<text x="${pad}" y="${mottoY}" font-size="${mottoSize}" font-style="italic" fill="${t.text}">${esc(mottoText)}</text>`;
  })();

  const defs = `<defs>
    <linearGradient id="glint"><stop offset="0" stop-color="${t.accent}" stop-opacity="0"/><stop offset="0.5" stop-color="${t.accent}" stop-opacity="0.95"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></linearGradient>
    <linearGradient id="soulSky" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="#0d1117" stop-opacity="0"/><stop offset="0.34" stop-color="#0e1a30" stop-opacity="0.28"/><stop offset="0.66" stop-color="#172d52" stop-opacity="0.82"/><stop offset="1" stop-color="#0d182b" stop-opacity="0.72"/></linearGradient>
    <linearGradient id="soulWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15294a" stop-opacity="0.58"/><stop offset="1" stop-color="#0d1117" stop-opacity="0"/></linearGradient>
    <radialGradient id="giantMoonGlow"><stop offset="0" stop-color="#dff2ff" stop-opacity="0.44"/><stop offset="0.42" stop-color="#69b8eb" stop-opacity="0.20"/><stop offset="0.75" stop-color="#224578" stop-opacity="0.08"/><stop offset="1" stop-color="#0d1117" stop-opacity="0"/></radialGradient>
    <radialGradient id="moonDisc" cx="38%" cy="32%" r="72%"><stop offset="0" stop-color="#ffffff"/><stop offset="0.62" stop-color="#dceeff"/><stop offset="1" stop-color="#a8cce8"/></radialGradient>
    <radialGradient id="moonWaterGrad"><stop offset="0" stop-color="#cfeaff" stop-opacity="0.42"/><stop offset="0.6" stop-color="#4e94cc" stop-opacity="0.12"/><stop offset="1" stop-color="#0d1117" stop-opacity="0"/></radialGradient>
    <linearGradient id="riftLine" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="#7fd4ff" stop-opacity="0"/><stop offset="0.5" stop-color="#b8eaff" stop-opacity="0.9"/><stop offset="1" stop-color="#7fd4ff" stop-opacity="0"/></linearGradient>
    <linearGradient id="riftLine2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c4b5fd" stop-opacity="0"/><stop offset="0.5" stop-color="#e0e7ff" stop-opacity="0.9"/><stop offset="1" stop-color="#c4b5fd" stop-opacity="0"/></linearGradient>
    <linearGradient id="iceSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1117" stop-opacity="0"/><stop offset="0.58" stop-color="#0f1b30" stop-opacity="0.34"/><stop offset="1" stop-color="#172b4a" stop-opacity="0.46"/></linearGradient>
    <linearGradient id="iceWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#172b4a" stop-opacity="0.36"/><stop offset="1" stop-color="#0d1117" stop-opacity="0"/></linearGradient>
    <radialGradient id="iceGlow"><stop offset="0" stop-color="#2c5f8a" stop-opacity="0.34"/><stop offset="0.52" stop-color="#1a3456" stop-opacity="0.16"/><stop offset="1" stop-color="#0d1117" stop-opacity="0"/></radialGradient>
    <radialGradient id="violetMist"><stop offset="0" stop-color="#5b4f9a" stop-opacity="0.20"/><stop offset="0.58" stop-color="#242c54" stop-opacity="0.08"/><stop offset="1" stop-color="#0d1117" stop-opacity="0"/></radialGradient>
    <radialGradient id="wispGlow"><stop offset="0" stop-color="#7fd4ff" stop-opacity="0.52"/><stop offset="0.55" stop-color="#3b82f6" stop-opacity="0.16"/><stop offset="1" stop-color="#1d4ed8" stop-opacity="0"/></radialGradient>
    <linearGradient id="daymist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#eef5fb" stop-opacity="0.5"/></linearGradient>
    <linearGradient id="daywater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef5fb" stop-opacity="0.42"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
    <radialGradient id="moonGlow"><stop offset="0" stop-color="#d8f0ff" stop-opacity="0.36"/><stop offset="0.45" stop-color="#7fcdf5" stop-opacity="0.13"/><stop offset="1" stop-color="#3b82f6" stop-opacity="0"/></radialGradient>
    <linearGradient id="metBlue" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#a8e1ff" stop-opacity="0.95"/><stop offset="0.45" stop-color="#7fcdf5" stop-opacity="0.45"/><stop offset="1" stop-color="#7fcdf5" stop-opacity="0"/></linearGradient>
    <linearGradient id="metSilver" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f0f6fc" stop-opacity="0.92"/><stop offset="0.5" stop-color="#cbd5e1" stop-opacity="0.38"/><stop offset="1" stop-color="#cbd5e1" stop-opacity="0"/></linearGradient>
    <linearGradient id="metViolet" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#e0d4ff" stop-opacity="0.92"/><stop offset="0.5" stop-color="#a87dff" stop-opacity="0.4"/><stop offset="1" stop-color="#a87dff" stop-opacity="0"/></linearGradient>
  </defs>`;

  const body = [
    `<rect width="${W}" height="${H}" fill="${t.bg}"/>`,
    `<style>${css}</style>`,
    defs,
    `<clipPath id="above"><rect x="0" y="0" width="${W}" height="${horizon}"/></clipPath>`,
    enter(0.15, skyScene),
    enter(0.1, sakuraBranch(W, narrow, isDark)),
    enter(0.12, auras),
    `<g clip-path="url(#above)">${motes}</g>`,
    `<g clip-path="url(#above)">${winterSnow(t, isDark, { x0: narrow ? 0 : 340, x1: W, y0: 0, count: narrow ? 8 : 13 })}</g>`,
    `<g class="hz">${hairline(t, pad, horizon, W - pad * 2)}</g>`,
    `<rect class="gl" x="0" y="${horizon - 0.5}" width="90" height="2" fill="url(#glint)"/>`,
    enter(0.28,
      ripples(t, kitX + kitW / 2, horizon + 9, narrow ? [44, 26] : [56, 36, 18]) +
      ripples(t, girlX + girlW / 2, horizon + 9, narrow ? [96, 62, 34] : [126, 86, 48, 22]) +
      ripples(t, isDark ? moonX : sunX, horizon + 9, isDark ? [38, 22, 10] : [44, 24], isDark ? '#c6dcff' : null, isDark ? [0.46, 0.28, 0.14] : null)
    ),
    enter(0.16, compSvg + staffGlints),
    enter(0.18, mottoEl),
    enter(0.32,
      `<text x="${pad}" y="${mottoY + 30}" font-size="${narrow ? 14 : 16}" fill="${t.sub}">${esc(subText)}</text>`
    ),
    // Whisper-quiet live IST sleep/wake status dot below the left hairline edge
    enter(0.42,
      `<g class="tw" style="animation-duration:3.8s">` +
      `<circle cx="${pad + 4}" cy="${horizon + 18}" r="2.6" fill="${asleep ? '#b993ff' : '#6ee7b7'}"/>` +
      `</g>` +
      `<text x="${pad + 13}" y="${horizon + 22}" font-size="${narrow ? 12.5 : 10.5}" font-style="italic" letter-spacing="0.06em" fill="${t.muted}">${asleep ? 'asleep · IST' : 'awake · IST'}</text>`
    ),
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(`${mottoText} ${subText}`)}" font-family="${esc(SERIF)}">${body.join('')}</svg>\n`;
}

// Automatic IST sleep/wake clock (override with PROFILE_NOW="2026-12-24T02:00:00+05:30" to test)
const NOW = process.env.PROFILE_NOW ? new Date(process.env.PROFILE_NOW) : new Date();
const here = Object.fromEntries(
  new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', hour12: false, hour: 'numeric', minute: 'numeric' })
    .formatToParts(NOW).map((p) => [p.type, Number(p.value)])
);
const hourIST = here.hour % 24;
const isAsleepNow = hourIST < 7; // Sleeps 12:00 AM - 6:59 AM IST, Awake 7:00 AM - 11:59 PM IST

writeFileSync(new URL('assets/hero-dark-live.svg', root), renderHero('dark', isAsleepNow, false));
writeFileSync(new URL('assets/hero-light-live.svg', root), renderHero('light', isAsleepNow, false));
writeFileSync(new URL('assets/hero-narrow-v8.svg', root), renderHero('dark', isAsleepNow, true));
console.log(`IST ${String(hourIST).padStart(2, '0')}:${String(here.minute).padStart(2, '0')} -> ${isAsleepNow ? 'SLEEPING' : 'AWAKE'} | wrote assets/hero-*-live.svg`);

