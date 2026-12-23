// 剖面動畫共用的繪圖工具、材質與輸出。繪圖核心來自 anatomy 技能。
import { writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const SKILL = process.env.ANATOMY ?? join(homedir(), '.claude/skills/anatomy');
const load = f => import(pathToFileURL(join(SKILL, f)).href);
export const k = await load('kit/iso-kit.mjs');
const { kitScript } = await load('scripts/inline-kit.mjs');
export const RAD = Math.PI / 180;

// 依視角 P 建立一組縮寫：立體、線、點、方塊、圓柱、由遠到近排序、電線
export function drawing(P) {
  const at = p => k.iso(p, P), S = (d, o) => k.solidSvg(d, o), L = (d, o) => k.lineSvg(d, o), D = (p, o) => k.dotsSvg(p.map(at), o);
  const slab = (x, y, w, d, z, h, o = {}, r = 0.8, bevel = 0) => S(k.slabOf({ x, y, w, d, r }, z, h, P, 3, bevel), { tone: 'mid', ...o });
  const cyl = (x, y, r, z, h, o = {}, steps = 28, bevel = 0) => S(k.cylinder(x, y, r, z, h, P, steps, bevel), { tone: 'mid', ...o });
  const near = pts => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
  const g = (cls, ...x) => `<g class="${cls}">${x.join('')}</g>`;
  // 空間中的平滑曲線，投影後描三層（外框、線身、反光）
  const bez = (a, b, c, d, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return a.map((_, j) => u ** 3 * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * c[j] + t ** 3 * d[j]); });
  const cable = (pts, attr) => { const d = k.pathOf(pts.map(at)); return `<g class="cable" ${attr}><path class="c0" d="${d}"/><path class="c1" d="${d}"/><path class="c2" d="${d}"/></g>`; };
  return { at, S, L, D, slab, cyl, near, g, bez, cable };
}

const css = `
& {
  --anatomy-paper: var(--room); --anatomy-face: oklch(44% 0.015 250); --anatomy-top: oklch(38% 0.016 250);
  --anatomy-shade-0: oklch(24% 0.016 250); --anatomy-shade-1: oklch(27% 0.016 250); --anatomy-shade-2: oklch(30% 0.016 250); --anatomy-shade-3: oklch(33% 0.016 250);
  --anatomy-lit-top: oklch(82% 0.01 250); --anatomy-lit-shade: oklch(62% 0.012 250);
  --anatomy-hi: oklch(80% 0.012 250); --anatomy-mid: oklch(62% 0.014 250); --anatomy-lo: oklch(52% 0.014 250); --anatomy-faint: oklch(46% 0.014 250);
  --anatomy-lit: oklch(98% 0 0); --anatomy-dot: oklch(85% 0.01 250); --anatomy-halo: oklch(12% 0.015 250);
  --anatomy-card: transparent; --anatomy-weight: .8px;
}
.iso-plate { aspect-ratio: 504 / 392; max-height: 34rem; margin: 0 auto; background: none; box-shadow: none; border-radius: 0; padding: 0; }
.metal { --anatomy-top: oklch(68% 0.012 250); --anatomy-shade-0: oklch(42% 0.012 250); --anatomy-shade-1: oklch(47% 0.012 250); --anatomy-shade-2: oklch(52% 0.012 250); --anatomy-shade-3: oklch(58% 0.012 250); }
.dark { --anatomy-top: oklch(26% 0.012 250); --anatomy-shade-0: oklch(15% 0.01 250); --anatomy-shade-1: oklch(17% 0.01 250); --anatomy-shade-2: oklch(19% 0.01 250); --anatomy-shade-3: oklch(21% 0.01 250); }
.pcb { --anatomy-top: oklch(42% 0.065 215); --anatomy-shade-0: oklch(27% 0.05 215); --anatomy-shade-1: oklch(30% 0.05 215); --anatomy-shade-2: oklch(33% 0.05 215); --anatomy-shade-3: oklch(36% 0.05 215); }
.iso-svg { --v: 40%; --b: 66%; --volt-hi: var(--led); --volt-lo: oklch(36% 0.05 75); --band-brown: oklch(38% 0.07 50); --band-gold: oklch(66% 0.11 85); max-height: 34rem; }
.iso-svg text { font-family: var(--mono); font-weight: 600; }
.lead { stroke-width: 1.6px; }
.cable path { fill: none; stroke-linecap: round; }
.cable .c0 { stroke: oklch(14% 0.01 250); stroke-width: 5.2px; }
.cable .c1 { stroke: var(--volt-lo); stroke-width: 3.6px; }
.cable .c2 { stroke: oklch(100% 0 0 / .28); stroke-width: .9px; transform: translate(-.5px, -.5px); }
& { border-radius: 6px; padding: 1rem clamp(1rem, 4vw, 2.5rem) 1.5rem; margin: 1.5rem 0; }
.bar { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 1.25rem; align-items: end; max-width: 38rem; margin-top: .5rem; }
.bar label { font-size: .9375rem; } .bar input { display: block; width: 100%; margin: 0; }
.read { margin-top: 1rem; }
.volt { display: inline-block; width: 7rem; height: .7rem; border-radius: 2px; vertical-align: middle; margin: 0 .5rem; background: linear-gradient(90deg in oklch, oklch(36% 0.05 75), var(--led)); }
`;
const note = file => `由 tools/${file} 產生，請改那個檔案`;
// 寫出 <name>.js 與 <name>.css。live 可使用 FIGURE（SVG 字串）與繪圖核心的函式
export function write(name, file, { figure, live, extra }) {
  const js = `// ${note(file)}\n(() => {\n${kitScript()}\nconst FIGURE = ${JSON.stringify(figure)};\n${live}})();\n`;
  writeFileSync(new URL(`../${name}.js`, import.meta.url), js);
  writeFileSync(new URL(`../${name}.css`, import.meta.url), `/* ${note(file)} */\n${k.ISO_CSS}\n.inside {${css}${extra}}\n`);
  console.log(`寫入 ${name}.js`, Math.round(js.length / 1024) + ' KB', (figure.match(/iso-solid/g) || []).length, '個立體零件');
}
