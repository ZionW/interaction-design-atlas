// 產生旋鈕條目的剖面動畫：02-knob-inside.js 和 02-knob-inside.css。用法：node tools/build-anatomy-knob.mjs
// 說明文字與控制項在 02-knob-light.html。繪圖工具來自 anatomy 技能；產生後的網頁不需要它。
import { k, RAD, drawing, write } from './figure.mjs';

const W = 680, H = 400;
const POT = [-98, 0], BOARD = { x: -6, y: -46, w: 74, d: 92, r: 3 }, BREAD = { x: 96, y: -42, w: 58, d: 84, r: 2 };
const PLATE = { x: -158, y: -62, w: 322, d: 124, r: 8 };
const KNOB_Z = 76, KNOB_H = 17;
const PINS = [['5V', -24], ['A0', 0], ['GND', 24]];
const P = k.fitProjection([...k.boxCorners(PLATE, -14, 0), [POT[0], POT[1], KNOB_Z + KNOB_H + 14]], W, H, { pad: 14, azimuth: 52, elevation: 36 });

const { at, S, L, D, slab, cyl, near, g, bez, cable } = drawing(P);
const arc = (r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * RAD; return [POT[0] + r * Math.cos(a), POT[1] + r * Math.sin(a)]; });
const sector = (r0, r1, a0, a1, n) => [...arc(r1, a0, a1, n), ...arc(r0, a1, a0, n)];

function base() {
  const o = [`<path class="iso-halo" d="${k.haloOf(PLATE, -14, 9, P)}"/>`];
  for (const [x, y] of near(k.corners(PLATE, 18))) o.push(cyl(x, y, 7, -14, 1.6, { tone: 'lo' }), cyl(x, y, 5.4, -12.4, 3.4));
  o.push(S(k.slabOf(PLATE, -9, 9, P, 8, 1.4), { tone: 'mid', inner: L(k.sideSeam(PLATE, -4.5, P, 8), { tone: 'faint' }) }));
  o.push(L(k.planOutline(k.insetPlan(PLATE, 4), 0, P), { tone: 'lo' }));
  const sc = k.corners(PLATE, 9);
  o.push(L(sc.map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(''), { tone: 'lo' }), D(sc.map(([x, y]) => [x, y, 0]), { size: 0.7 }));
  return o.join('');
}

// 可變電阻：不會動的部分
function potBody() {
  const [x, y] = POT, o = [];
  o.push(slab(x - 52, y - 14, 104, 28, 0, 3, {}, 3, 0.4));  // 固定座
  o.push(D([[x - 49, y - 9, 3], [x - 49, y + 9, 3], [x + 49, y - 9, 3], [x + 49, y + 9, 3]], { size: 0.7 }));
  o.push(S(k.cylinder(x, y, 47, 3, 13, P, 72, 0.6), { tone: 'mid', inner: L(k.sideArc(x, y, 47, 7, P, 48) + k.sideArc(x, y, 47, 12, P, 48), { tone: 'faint' }) }));
  o.push(g('wafer', cyl(x, y, 44, 16, 4, { tone: 'hi' }, 72, 0.5)));
  o.push(S(k.extrude(sector(44, 47, 142, 322, 40), 16, 17, P, { convex: false }), { tone: 'hi' }));  // 切開的外殼，只留後半圈
  // 端子與導片
  const lug = (yy, x0) => g('metal', slab(x + x0, y + yy - 4, 63 - x0, 8, 20, 1.4, { tone: 'hi' }, 2), L(k.ring(x + 58, y + yy, 2.2, 21.4, P, 16), { tone: 'mid' }));
  o.push(lug(-24, 19), lug(0, 13), lug(24, 19));
  // 電阻片：每一小段的亮度代表該處電壓
  const N = 54;
  o.push(S(k.extrude(sector(29, 41, 45, 315, 72), 20, 1.6, P, { convex: false }), { tone: 'hi', crease: 'none' }));
  for (let i = 0; i < N; i++) {
    const a = 45 + 270 * i / N, b = 45 + 270 * (i + 1) / N + (i < N - 1 ? 0.6 : 0);
    o.push(`<path d="${k.onTop(sector(30, 40, a, b, 2), 21.6, P, true)}" style="fill:color-mix(in oklch, var(--volt-hi) ${Math.round((i + .5) / N * 100)}%, var(--volt-lo))"/>`);
  }
  o.push(L(k.onTop(sector(30, 40, 45, 315, 72), 21.6, P, true), { tone: 'mid' }));
  // 中央集電環，接到中間腳
  o.push(g('metal', cyl(x, y, 17, 20, 1.6, { tone: 'hi' }, 40), L(k.ring(x, y, 14, 21.6, P, 36), { tone: 'mid' })));
  return o.join('');
}

function board() {
  const { x, y, w, d } = BOARD, o = [];
  o.push(...near(k.corners(BOARD, 5)).map(([a, b]) => cyl(a, b, 3, 0, 6, {}, 18)));
  o.push(g('pcb', S(k.slabOf(BOARD, 6, 2, P, 4, 0.4), { tone: 'hi' }), L(k.planOutline(k.insetPlan(BOARD, 1.6), 8, P), { tone: 'faint' })));
  o.push(D(k.corners(BOARD, 4).map(([a, b]) => [a, b, 8]), { size: 0.8 }));
  // USB 與電源插座在後方短邊
  o.push(g('metal', slab(x + 16, y - 4, 12, 12, 8, 5, { tone: 'hi' }, 1, 0.3)));
  o.push(g('dark', slab(x + 38, y - 3, 14, 18, 8, 12, {}, 1.2, 0.4)));
  o.push(g('metal', cyl(x + 14, y + 17, 2.8, 8, 5, {}, 20), cyl(x + 21, y + 17, 2.8, 8, 5, {}, 20)));
  o.push(g('metal', slab(x + 30, y + 21, 5, 11, 8, 3, {}, 2.4)));  // 石英振盪器
  // 主晶片與接腳
  const c = { x: x + 24, y: y + 37, w: 19, d: 19 }, legs = [];
  for (let i = 0; i < 8; i++) { const t = 2 + i * 15 / 7; legs.push(k.segment([c.x + t, c.y - 2, 8], [c.x + t, c.y, 8], P), k.segment([c.x + t, c.y + c.d, 8], [c.x + t, c.y + c.d + 2, 8], P), k.segment([c.x - 2, c.y + t, 8], [c.x, c.y + t, 8], P), k.segment([c.x + c.w, c.y + t, 8], [c.x + c.w + 2, c.y + t, 8], P)); }
  o.push(L(legs.join(''), { tone: 'hi', free: true }), g('dark', slab(c.x, c.y, c.w, c.d, 8, 3, {}, 0.6, 0.4)), D([[c.x + 3, c.y + 3, 11]], { size: 0.8 }));
  for (const yy of [64, 69, 74]) o.push(slab(x + 24, y + yy, 6, 2.6, 8, 1.4, { crease: 'none' }, 0.4));
  o.push(g('metal', slab(x + 38, y + 70, 9, 9, 8, 2.4, {}, 0.8)), g('dark', cyl(x + 42.5, y + 74.5, 2.6, 10.4, 1.6, {}, 18)));  // RESET
  // 兩排母座
  for (const hx of [x + 3, x + 65]) {
    o.push(g('dark', slab(hx, y + 14, 6, 66, 8, 8, {}, 0.4, 0.3)));
    o.push(D(Array.from({ length: 13 }, (_, i) => [hx + 3, y + 17 + i * 5, 16]), { size: 0.9, tone: 'lo' }));
  }
  const label = (t, lx, ly) => k.faceTextSvg(k.topMatrix([lx, ly], 8, P, 'x'), t, { size: 5.6, tone: 'hi' });
  for (const [t, yy] of PINS) o.push(label(t, x + 10.5, yy + 2));
  o.push(label('9', x + 54, 22), label('GND', x + 39.5, -20));
  return o.join('');
}

const ROW9 = 20, ROWG = -10, HOLE = 102, LED = [118, -5];
function bread() {
  const { x, y, w, d } = BREAD, o = [];
  o.push(g('bread', S(k.slabOf(BREAD, 0, 9, P, 3, 0.6), { tone: 'hi' }), slab(x + 27, y, 4, d, 9, 0.01, { tone: 'lo', crease: 'none' }, 0)));
  const dots = [];
  for (const x0 of [HOLE - 1, HOLE + 27]) for (let i = 0; i < 5; i++) for (let j = 0; j < 15; j++) dots.push([x0 + i * 4.6, -35 + j * 5, 9]);
  o.push(D(dots, { size: 0.95, tone: 'lo' }));
  return o.join('');
}

function resistor() {
  const x = HOLE + 8, o = [];
  o.push(L(k.onTop([[x, 0], [x, ROW9]], 14, P) + k.rise([x, 0], 9, 14, P) + k.rise([x, ROW9], 9, 14, P), { tone: 'hi', className: 'lead' }));
  o.push(g('resist', slab(x - 2.4, 4, 4.8, 12, 11.5, 5, { tone: 'hi' }, 2, 0.3)));
  // 220Ω：紅、紅、棕、金
  for (const [yy, c] of [[6, '--w-red'], [8, '--w-red'], [10, '--band-brown'], [13, '--band-gold']])
    o.push(`<path d="${k.segment([x - 2.4, yy, 16.5], [x + 2.4, yy, 16.5], P)}${k.segment([x + 2.4, yy, 16.5], [x + 2.4, yy, 11.5], P)}" style="fill:none;stroke:var(${c});stroke-width:1.8"/>`);
  return o.join('');
}

function led() {
  const [x, y] = LED, o = [];
  o.push(L(k.rise([x, y + 5], 9, 24, P) + k.rise([x, y - 5], 9, 24, P), { tone: 'hi', className: 'lead' }));
  const parts = [cyl(x, y, 8.4, 24, 2.6, { tone: 'hi' }, 36), cyl(x, y, 7, 26.6, 10, { tone: 'hi', crease: 'none' }, 36)];
  // 圓頂由薄片疊成，只描最外側輪廓
  for (let i = 0; i < 7; i++) { const a = i / 7 * 90 * RAD, b = (i + 1) / 7 * 90 * RAD; const s = k.cylinder(x, y, 7 * Math.cos(a), 36.6 + 7 * Math.sin(a), 7 * (Math.sin(b) - Math.sin(a)), P, 36); parts.push(`<path class="iso-top" d="${s.fill}"/>`); }
  const sil = Array.from({ length: 25 }, (_, i) => { // 球面在此視角的外框近似
    const t = Math.PI * i / 24, [cx, cy] = at([x, y, 36.6]), R = 7 * P.scale * Math.sqrt(1.6);
    return [cx + R * Math.cos(t), cy - R * Math.sin(t) * 0.98];
  });
  parts.push(L(k.pathOf(sil), { tone: 'hi' }));
  return `<g id="inLed">${o.join('')}${parts.join('')}</g>`;
}

// 電線插頭
const plug = (x, y, z) => g('dark', slab(x - 2.3, y - 2.3, 4.6, 4.6, z, 11, {}, 0.5, 0.3));

function wires() {
  const o = [], hx = BOARD.x + 6, lx = POT[0] + 58;
  for (const [t, y] of PINS) {
    o.push(plug(hx, y, 16));
    o.push(cable(bez([lx, y, 21.8], [lx + 8, y, 44], [hx, y, 52], [hx, y, 27]), `data-pin="${t}"`));
    o.push(D([[lx, y, 21.8]], { size: 1.6, tone: 'hi' }));
  }
  return o.join('');
}
function wiresOut() {
  const hx = BOARD.x + 68, o = [];
  for (const [t, y] of [['GND', ROWG], ['9', ROW9]]) {
    o.push(plug(hx, y, 16), plug(HOLE - 1, y, 9));
    o.push(cable(bez([hx, y, 27], [hx + 2, y, 46], [HOLE - 1, y, 44], [HOLE - 1, y, 20]), `data-pin="${t}"`));
  }
  return o.join('');
}

// 會轉動的部分：每次重畫。這個函式也會放進網頁執行，所以只用參數和工具函式
function turning(f, k, P, C) {
  const [x, y] = C.POT, a = (45 + 270 * f) * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a);
  const pt = (r, s) => [x + r * cos - s * sin, y + r * sin + s * cos];
  const S = (d, o) => k.solidSvg(d, { tone: 'mid', ...o }), cyl = (r, z, h, o, n = 36, b = 0) => S(k.cylinder(x, y, r, z, h, P, n, b), o);
  const finger = r => S(k.extrude([pt(r - 1.6, -2.6), pt(r + 1.6, -2.6), pt(r + 1.6, 2.6), pt(r - 1.6, 2.6)], 21.6, 4, P), { tone: 'hi', crease: 'none', lit: true });
  const tip = k.iso([...pt(35, 0), 28], P);
  const arm = [
    cyl(10, 21.6, 4, { tone: 'mid' }),
    '<g class="wiper">', finger(32), finger(38),
    S(k.extrude([pt(4, -6.5), pt(28, -4.5), pt(41, -4.5), pt(41, 4.5), pt(28, 4.5), pt(4, 6.5)], 25.6, 1.8, P), { tone: 'hi', lit: true }),
    k.lineSvg(k.onTop([pt(14, -2), pt(29, -1.4), pt(29, 1.4), pt(14, 2)], 27.4, P, true), { tone: 'mid' }), '</g>',
    `<circle class="tip" cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="3.4"/>`,
    cyl(8, 27.4, 5, { tone: 'hi' }), cyl(5.6, 32.4, 2, {}, 28),
    S(k.cylinder(x, y, 4, 34.4, C.KNOB_Z - 34.4, P, 28), { tone: 'hi', crease: 'none', inner: k.lineSvg([42, 45, 66].map(z => k.sideArc(x, y, 4, z, P, 16)).join(''), { tone: 'lo' }) }),
  ].join('');
  const z = C.KNOB_Z, top = z + C.KNOB_H;
  const ribs = []; // 旋鈕側面的紋路跟著轉
  const [vx, vy] = k.towardViewer(P);
  for (let i = 0; i < 40; i++) { const b = a + i / 40 * 2 * Math.PI, c = Math.cos(b), s = Math.sin(b); if (c * vx + s * vy > 0.06) ribs.push(k.rise([x + 21 * c, y + 21 * s], z + 4, top, P)); }
  const knob = [
    cyl(24, z, 4, { tone: 'hi' }, 56, 0.4),
    S(k.cylinder(x, y, 21, z + 4, C.KNOB_H - 4, P, 56, 0.8), { tone: 'hi', inner: k.lineSvg(ribs.join(''), { tone: 'lo' }) }),
    k.lineSvg(k.ring(x, y, 17, top, P, 48), { tone: 'lo' }),
    S(k.extrude([pt(3, -1.5), pt(20, -1.5), pt(20, 1.5), pt(3, 1.5)], top, 1, P), { className: 'pointer', crease: 'none' }),
  ].join('');
  return [arm, knob];
}
const C = { POT, KNOB_Z, KNOB_H };
const [arm0, knob0] = turning(0.4, k, P, C);
const glow = at([LED[0], LED[1], 34]);

const svg = k.figureSvg({
  width: W, height: H,
  label: '剖開的可變電阻、Leonardo 開發板，以及麵包板上的 LED。轉動旋鈕時，金屬接點在馬蹄形電阻片上滑動，取出該處的電壓，送到 A0，LED 的亮度跟著改變。',
  body: [
    `<defs><radialGradient id="inGlowFill"><stop offset="0" stop-color="var(--led)" stop-opacity=".95"/><stop offset=".35" stop-color="var(--led)" stop-opacity=".32"/><stop offset="1" stop-color="var(--led)" stop-opacity="0"/></radialGradient></defs>`,
    base(), potBody(), `<g id="inArm">${arm0}</g>`, `<g id="inKnob">${knob0}</g>`,
    board(), wires(), bread(), wiresOut(), 
    `<circle id="inGlow" cx="${glow[0].toFixed(1)}" cy="${glow[1].toFixed(1)}" r="88" fill="url(#inGlowFill)"/>`,
    led(), resistor(),
  ],
});

const figure = svg.replace(`viewBox="0 0 ${W} ${H}"`, `viewBox="88 4 504 ${H - 8}"`);  // 裁掉左右空白，手機上才夠大
const kitNames = ['iso', 'solidSvg', 'lineSvg', 'cylinder', 'extrude', 'onTop', 'sideArc', 'rise', 'ring', 'towardViewer'];
const live = `
const kit = { ${kitNames.join(', ')} };
const P = ${JSON.stringify(P)}, C = ${JSON.stringify(C)};
${turning.toString()}
const still = matchMedia('(prefers-reduced-motion: reduce)');
const mapTo = (x, a, b, c, d) => Math.trunc((x - a) * (d - c) / (b - a)) + c;  // 與 Arduino 的 map() 相同
const input = $('inTurn'), plate = $('inPlate');
plate.innerHTML = FIGURE;
const svg = plate.firstElementChild;
let shown = input.value / 1023, frame = 0, last = 0, touring = !still.matches, clock = 0, visible = true;

function draw() {
  const reading = Math.round(shown * 1023), out = mapTo(reading, 0, 1023, +$('MIN_BRIGHTNESS').value, +$('MAX_BRIGHTNESS').value);
  const [arm, knob] = turning(shown, kit, P, C);
  $('inArm').innerHTML = arm; $('inKnob').innerHTML = knob;
  svg.style.setProperty('--v', (shown * 100).toFixed(1) + '%');
  svg.style.setProperty('--b', (Math.pow(out / 255, 1 / 2.2) * 100).toFixed(1) + '%');  // PWM 轉成眼睛看到的亮度
  $('inReading').textContent = reading;
  $('inVolt').textContent = (shown * 5).toFixed(2);
  $('inBright').textContent = out;
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, .05) : 1 / 60;
  last = now;
  if (touring) { clock += dt; input.value = 1023 * (.5 - .46 * Math.cos(clock / 7 * 2 * Math.PI)); }
  const target = input.value / 1023;
  shown = still.matches || touring ? target : shown + (target - shown) * (1 - Math.exp(-dt / .07));
  if (Math.abs(target - shown) < .0004) shown = target;
  draw();
  frame = visible && (touring || shown !== target) ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
const setTour = on => { touring = on; $('inTour').textContent = on ? '停止自動轉動' : '自動轉動'; if (on) clock = Math.acos((.5 - input.value / 1023) / .46 > 1 ? 1 : Math.max(-1, (.5 - input.value / 1023) / .46)) / (2 * Math.PI) * 7; run(); };
$('inTour').onclick = () => setTour(!touring);
input.addEventListener('input', () => { if (touring) setTour(false); run(); });
new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }).observe(svg);

// 直接轉動旋鈕：把指標位置換回旋鈕所在平面的角度
const angle = e => {
  const m = svg.getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
  const top = C.KNOB_Z + C.KNOB_H, o = iso([C.POT[0], C.POT[1], top], P), a = P.azimuth * Math.PI / 180, s = Math.sin(P.elevation * Math.PI / 180);
  const u = q.x - o[0], v = (q.y - o[1]) / s;
  return Math.atan2(v * Math.sin(a) - u * Math.cos(a), u * Math.sin(a) + v * Math.cos(a)) * 180 / Math.PI;
};
let from = 0, value = 0;
$('inKnob').addEventListener('pointerdown', e => { setTour(false); $('inKnob').setPointerCapture(e.pointerId); from = angle(e); value = +input.value; e.preventDefault(); });
$('inKnob').addEventListener('pointermove', e => {
  if (!$('inKnob').hasPointerCapture(e.pointerId)) return;
  const a = angle(e), d = ((a - from + 540) % 360) - 180;
  from = a; value = Math.min(1023, Math.max(0, value + d / 270 * 1023)); input.value = value; run();
});
// 上方改了亮度參數，這裡也跟著更新
for (const id of ['MIN_BRIGHTNESS', 'MAX_BRIGHTNESS']) $(id).addEventListener('input', draw);
$('reset').addEventListener('click', draw);
setTour(touring); draw();
`;

const extra = `
.wafer { --anatomy-top: oklch(33% 0.045 55); --anatomy-shade-0: oklch(23% 0.035 55); --anatomy-shade-1: oklch(25% 0.035 55); --anatomy-shade-2: oklch(27% 0.04 55); --anatomy-shade-3: oklch(29% 0.04 55); }
.bread { --anatomy-top: oklch(74% 0.01 240); --anatomy-shade-0: oklch(48% 0.012 240); --anatomy-shade-1: oklch(53% 0.012 240); --anatomy-shade-2: oklch(58% 0.012 240); --anatomy-shade-3: oklch(64% 0.012 240); --anatomy-lo: oklch(34% 0.012 240); }
.resist { --anatomy-top: oklch(82% 0.045 80); --anatomy-shade-0: oklch(58% 0.045 80); --anatomy-shade-1: oklch(63% 0.045 80); --anatomy-shade-2: oklch(68% 0.045 80); --anatomy-shade-3: oklch(74% 0.045 80); }
.pointer { --anatomy-top: var(--led); --anatomy-mid: var(--led); }
.tip { fill: color-mix(in oklch, var(--volt-hi) var(--v), var(--volt-lo)); stroke: var(--room); stroke-width: 1; }
.cable[data-pin="5V"] .c1 { stroke: var(--volt-hi); }
.cable[data-pin="A0"] .c1 { stroke: color-mix(in oklch, var(--volt-hi) var(--v), var(--volt-lo)); }
.cable[data-pin="9"] .c1 { stroke: color-mix(in oklch, var(--volt-hi) var(--b), var(--volt-lo)); }
#inLed { --lamp: color-mix(in oklch, var(--led) var(--b), oklch(38% 0.05 85)); --anatomy-top: var(--lamp); --anatomy-shade-3: color-mix(in oklch, var(--lamp) 92%, black); --anatomy-shade-2: color-mix(in oklch, var(--lamp) 85%, black); --anatomy-shade-1: color-mix(in oklch, var(--lamp) 78%, black); --anatomy-shade-0: color-mix(in oklch, var(--lamp) 72%, black); }
#inGlow { opacity: calc(var(--b) * .8); pointer-events: none; }
#inKnob { cursor: grab; touch-action: none; } #inKnob:active { cursor: grabbing; }
`;

write('02-knob-inside', 'build-anatomy-knob.mjs', { figure, live, extra });
