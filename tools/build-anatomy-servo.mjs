// 產生伺服馬達條目的剖面動畫：05-servo-inside.js 和 05-servo-inside.css。用法：node tools/build-anatomy-servo.mjs
// 說明文字與控制項在 05-distance-pointer.html。
import { k, RAD, drawing, write } from './figure.mjs';

const W = 680, H = 470;
const PLATE = { x: -90, y: -52, w: 218, d: 104, r: 8 };
const MOTOR = [-34, 0], IDLER = [-0.4, 0], OUT = [33.2, 0], POT_Z = 30;  // 齒輪中心距 = 節圓半徑相加
const DECK = 92, HORN = 128;
const P = k.fitProjection([...k.boxCorners(PLATE, -14, 0), [OUT[0], OUT[1] - 52, HORN + 4], [OUT[0] - 52, OUT[1], HORN + 4]], W, H, { pad: 14, azimuth: 52, elevation: 33 });
const { at, S, L, D, slab, cyl, near, g, bez, cable } = drawing(P);
const arc = (c, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * RAD; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; });
const sector = (c, r0, r1, a0, a1, n) => [...arc(c, r1, a0, a1, n), ...arc(c, r0, a1, a0, n)];

function base() {
  const o = [`<path class="iso-halo" d="${k.haloOf(PLATE, -14, 9, P)}"/>`];
  for (const [x, y] of near(k.corners(PLATE, 16))) o.push(cyl(x, y, 7, -14, 1.6, { tone: 'lo' }), cyl(x, y, 5.4, -12.4, 3.4));
  o.push(S(k.slabOf(PLATE, -9, 9, P, 8, 1.4), { tone: 'mid', inner: L(k.sideSeam(PLATE, -4.5, P, 8), { tone: 'faint' }) }));
  o.push(L(k.planOutline(k.insetPlan(PLATE, 4), 0, P), { tone: 'lo' }));
  const sc = k.corners(PLATE, 9);
  o.push(L(sc.map(([x, y]) => k.ring(x, y, 2.4, 0, P, 16)).join(''), { tone: 'lo' }), D(sc.map(([x, y]) => [x, y, 0]), { size: 0.7 }));
  return o.join('');
}

// 外殼：前側與右側切開，只留矮邊
const post = (x, y) => g('metal', cyl(x, y, 1.8, 4, DECK - 4, { tone: 'mid', crease: 'none' }, 16));
function shellBack() {
  return g('shell', slab(-60, -30, 120, 60, 0, 4, { tone: 'hi' }, 2), slab(-60, -30, 120, 3, 4, 52, { tone: 'hi' }, 0.6), slab(-60, -27, 3, 57, 4, 52, { tone: 'hi' }, 0.6),
    slab(-76, -11, 16, 22, 44, 4, { tone: 'hi' }, 3), L(k.ring(-69, 0, 3, 48, P, 18), { tone: 'mid' })) + post(-53, -23) + post(53, -23);
}
const shellFront = () => post(-53, 25) + post(0, 25) + g('shell', slab(-57, 27, 117, 3, 4, 7, { tone: 'hi' }, 0.6), slab(57, -27, 3, 54, 4, 7, { tone: 'hi' }, 0.6));

function circuit() {
  const o = [g('pcb', slab(-52, -20, 104, 44, 7, 2, { tone: 'hi' }, 2, 0.3))];
  o.push(g('dark', slab(-6, 6, 14, 12, 9, 3, {}, 0.6, 0.3)), D([[-3.5, 8.5, 12]], { size: 0.8 }));
  for (const x of [14, 20, 26]) o.push(slab(x, 17, 3.4, 4.4, 9, 1.6, { crease: 'none' }, 0.4));
  o.push(D([[-48, 20, 9], [48, 20, 9], [48, -16, 9]], { size: 0.8 }));
  return o.join('');
}
function motor() {
  const [x, y] = MOTOR;
  return g('metal', S(k.cylinder(x, y, 17, 11, 40, P, 56, 0.6), { tone: 'hi', inner: L(k.sideArc(x, y, 17, 17, P, 40) + k.sideArc(x, y, 17, 46, P, 40), { tone: 'mid' }) }),
    cyl(x, y, 6, 51, 3, { tone: 'hi' }, 28), cyl(x, y, 2, 54, DECK - 54, { tone: 'hi', crease: 'none' }, 16));
}
// 可變電阻：和旋鈕條目相同的馬蹄形電阻片
function pot() {
  const [x, y] = OUT, z = POT_Z, o = [], N = 40;
  o.push(cyl(x, y, 9, 9, z - 15, {}, 32), cyl(x, y, 20, z - 6, 4, { tone: 'mid' }, 56), g('wafer', cyl(x, y, 19, z - 2, 2, { tone: 'hi' }, 56)));
  for (let i = 0; i < N; i++) o.push(`<path d="${k.onTop(sector(OUT, 10, 17, 135 + 270 * i / N, 135 + 270 * (i + 1) / N + (i < N - 1 ? 0.8 : 0), 2), z, P, true)}" style="fill:color-mix(in oklch, var(--volt-lo) ${Math.round((i + .5) / N * 100)}%, var(--volt-hi))"/>`);
  o.push(L(k.onTop(sector(OUT, 10, 17, 135, 405, 60), z, P, true), { tone: 'mid' }));
  return o.join('');
}
function inner() {
  const [mx, my] = MOTOR, [x, y] = OUT;
  return [cable(bez([mx - 8, my + 15.2, 15], [mx - 8, my + 26, 15], [-22, 24, 20], [-22, 16, 9]), 'data-pin="M"'), cable(bez([mx + 6, my + 16, 15], [mx + 6, my + 26, 15], [-12, 24, 20], [-12, 16, 9]), 'data-pin="M"'),
    cable(bez([x, y + 19.6, POT_Z - 4], [x, y + 28, POT_Z - 6], [11, 24, 24], [11, 12, 12]), 'data-pin="S"')].join('');
}
// 三條外接線與插頭
function lead() {
  const o = [], names = [['GND', 'brown'], ['5V', 'red'], ['9', 'orange']];
  names.forEach(([t, c], i) => { const y = 6 + i * 6; o.push(cable(bez([48, y, 9.6], [66, y, 24], [74, y, 5], [94, y, 5]), `data-pin="${c}"`)); });
  o.push(g('dark', slab(92, 1.5, 17, 21, 0.4, 9, {}, 0.8, 0.4)));
  names.forEach(([t], i) => o.push(k.faceTextSvg(k.topMatrix([111, 6.8 + i * 6], 0, P, 'x'), t, { size: 5.4, tone: 'hi' })));
  return o.join('');
}
const deck = () => g('shell', S(k.slabOf({ x: -60, y: -30, w: 120, d: 60, r: 4 }, DECK, 3, P, 5, 0.5), { tone: 'hi' }))
  + D([[-53, -23, DECK + 3], [53, -23, DECK + 3], [-53, 25, DECK + 3], [0, 25, DECK + 3]], { size: 1 });

// 會動的部分：每次重畫。a 是輸出軸角度（弧度），齒輪依真實齒數比轉動
function moving(a, k, P, C) {
  const S = (d, o) => k.solidSvg(d, { tone: 'hi', ...o });
  const cyl = (c, r, z, h, o, n = 28) => S(k.cylinder(c[0], c[1], r, z, h, P, n), o);
  const pt = (c, a, r, s) => [c[0] + r * Math.cos(a) - s * Math.sin(a), c[1] + r * Math.sin(a) + s * Math.cos(a)];
  const gear = (c, teeth, phase, z, h) => {
    const r = teeth * .8, step = 2 * Math.PI / teeth, ring = [];
    for (let i = 0; i < teeth; i++) for (const [f, q] of [[-.3, -1.6], [-.14, 1.3], [.14, 1.3], [.3, -1.6]]) { const t = phase + (i + f) * step; ring.push([c[0] + (r + q) * Math.cos(t), c[1] + (r + q) * Math.sin(t)]); }
    return S(k.extrude(ring, z, h, P, { convex: false }), {});
  };
  const spokes = (c, phase, r, z) => k.lineSvg([0, 1, 2, 3].map(i => k.ring(...pt(c, phase + i * Math.PI / 2, r, 0), 3.4, z, P, 16)).join(''), { tone: 'mid' });
  const [x, y] = C.OUT, half = Math.PI / 32, z = C.DECK + 3;
  // 小齒輪 10 齒帶動 32 齒，兩級共 10.24:1
  const pinion = a * 10.24, idler = -a * 3.2, out = -(idler * 10 / 32);
  // 可變電阻的接點
  const wiper = '<g class="wiper">' + S(k.extrude([pt(C.OUT, a, 3, -2.6), pt(C.OUT, a, 18, -2), pt(C.OUT, a, 18, 2), pt(C.OUT, a, 3, 2.6)], C.POT_Z + 1, 1.8, P), { lit: true }) + '</g>';
  const tip = k.iso([...pt(C.OUT, a, 13.5, 0), C.POT_Z + 2.8], P);
  const low = wiper + `<circle class="tip" cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="2.8"/>` + cyl(C.OUT, 3.6, C.POT_Z + 2.8, C.DECK - C.POT_Z - 2.8, { crease: 'none', tone: 'mid' });
  const high = [
    '<g class="brass">', gear(C.MOTOR, 10, pinion, z, 6), cyl(C.MOTOR, 2, z + 6, 2, {}, 16), '</g>',
    '<g class="nylon">', gear(C.IDLER, 32, idler + half, z, 5), spokes(C.IDLER, idler, 17, z + 5), gear(C.IDLER, 10, idler, z + 5, 7), cyl(C.IDLER, 2, z + 12, 3, {}, 16),
    gear(C.OUT, 32, out + half, z + 6, 5), spokes(C.OUT, a, 17, z + 11), '</g>',
    cyl(C.OUT, 5, z + 11, C.HORN - z - 11, { tone: 'hi' }),
    '<g class="pointer">', cyl(C.OUT, 8, C.HORN, 3, { tone: 'mid' }, 36),
    S(k.extrude([pt(C.OUT, a, -12, -4), pt(C.OUT, a, 6, -5), pt(C.OUT, a, 50, -1), pt(C.OUT, a, 50, 1), pt(C.OUT, a, 6, 5), pt(C.OUT, a, -12, 4)], C.HORN + 3, 1.6, P), { tone: 'mid', crease: 'none' }), '</g>',
    cyl(C.OUT, 2.6, C.HORN + 4.6, 1.4, { tone: 'hi' }, 20),
  ].join('');
  return [low, high];
}
const C = { MOTOR, IDLER, OUT, POT_Z, DECK, HORN };
const [low0, high0] = moving(-Math.PI / 2, k, P, C);

const svg = k.figureSvg({
  width: W, height: H,
  label: '切開外殼的伺服馬達。下層是電路板、小馬達和可變電阻，上層是減速齒輪，最上方是指針。指定角度改變時，馬達帶動齒輪和指針，可變電阻的接點跟著轉，到達指定角度後馬達停止。',
  body: [base(), shellBack(), circuit(), motor(), pot(), `<g id="inLow">${low0}</g>`, inner(), shellFront(), lead(), deck(), `<g id="inHigh">${high0}</g>`],
});
const box = `viewBox="86 2 508 ${H - 4}"`;
const figure = svg.replace(`viewBox="0 0 ${W} ${H}"`, box);  // 裁掉左右空白，手機上才夠大

const live = `
const kit = { iso, solidSvg, lineSvg, cylinder, extrude, ring };
const P = ${JSON.stringify(P)}, C = ${JSON.stringify(C)};
${moving.toString()}
const still = matchMedia('(prefers-reduced-motion: reduce)');
const input = $('inTurn'), plate = $('inPlate');
plate.innerHTML = FIGURE;
const svg = plate.firstElementChild;
const STOPS = [150, 40, 110, 20, 90];
let now = +input.value, driving = false, frame = 0, last = 0, clock = 0, stop = 0, touring = !still.matches, visible = true;

function draw() {
  const [low, high] = moving(-now * Math.PI / 180, kit, P, C);
  $('inLow').innerHTML = low; $('inHigh').innerHTML = high;
  svg.style.setProperty('--v', ((now + 45) / 270 * 100).toFixed(1) + '%');  // 電阻片全長 270 度，指針只用中間 180 度
  svg.style.setProperty('--m', driving ? '100%' : '0%');
  $('inWant').textContent = input.value;
  $('inNow').textContent = Math.round(now);
  $('inState').textContent = driving ? '轉動中' : '停止';
}
function tick(t) {
  const dt = last ? Math.min((t - last) / 1000, .05) : 1 / 60;
  last = t;
  if (touring && (clock += dt) > 2.6) { clock = 0; input.value = STOPS[stop++ % STOPS.length]; }
  const gap = input.value - now, speed = Math.min(70, Math.abs(gap) * 5 + 6);  // 接近時減速
  driving = !still.matches && Math.abs(gap) > .2;
  now = driving ? now + Math.sign(gap) * Math.min(Math.abs(gap), speed * dt) : +input.value;
  draw();
  frame = visible && (touring || driving) ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
const setTour = on => { touring = on; $('inTour').textContent = on ? '停止自動示範' : '自動示範'; clock = 2; run(); };
$('inTour').onclick = () => setTour(!touring);
input.addEventListener('input', () => { if (touring) setTour(false); run(); });
new IntersectionObserver(e => { visible = e[e.length - 1].isIntersecting; if (visible) run(); }).observe(svg);
setTour(touring); draw();
`;

const extra = `
.iso-plate { aspect-ratio: 508 / ${H - 4}; }
.iso-svg { --m: 0%; }
.shell { --anatomy-top: oklch(45% 0.075 255); --anatomy-shade-0: oklch(27% 0.055 255); --anatomy-shade-1: oklch(30% 0.06 255); --anatomy-shade-2: oklch(34% 0.065 255); --anatomy-shade-3: oklch(38% 0.07 255); }
.nylon { --anatomy-top: oklch(84% 0.012 240); --anatomy-shade-0: oklch(58% 0.012 240); --anatomy-shade-1: oklch(62% 0.012 240); --anatomy-shade-2: oklch(67% 0.012 240); --anatomy-shade-3: oklch(73% 0.012 240); --anatomy-hi: oklch(38% 0.012 250); }
.brass { --anatomy-top: oklch(74% 0.08 85); --anatomy-shade-0: oklch(46% 0.06 80); --anatomy-shade-1: oklch(51% 0.06 80); --anatomy-shade-2: oklch(56% 0.07 82); --anatomy-shade-3: oklch(62% 0.07 84); --anatomy-hi: oklch(34% 0.04 80); }
.wafer { --anatomy-top: oklch(33% 0.045 55); --anatomy-shade-0: oklch(23% 0.035 55); --anatomy-shade-1: oklch(25% 0.035 55); --anatomy-shade-2: oklch(27% 0.04 55); --anatomy-shade-3: oklch(29% 0.04 55); }
.pointer { --anatomy-top: var(--room-ink); --anatomy-shade-0: oklch(60% 0.01 240); --anatomy-shade-1: oklch(64% 0.01 240); --anatomy-shade-2: oklch(69% 0.01 240); --anatomy-shade-3: oklch(74% 0.01 240); }
.tip { fill: color-mix(in oklch, var(--volt-hi) var(--v), var(--volt-lo)); stroke: var(--room); stroke-width: 1; }
.cable[data-pin="M"] .c1 { stroke: color-mix(in oklch, var(--volt-hi) var(--m), var(--volt-lo)); }
.cable[data-pin="S"] .c1 { stroke: color-mix(in oklch, var(--volt-hi) var(--v), var(--volt-lo)); }
.cable[data-pin="brown"] .c1 { stroke: var(--band-brown); }
.cable[data-pin="red"] .c1 { stroke: oklch(56% 0.2 27); }
.cable[data-pin="orange"] .c1 { stroke: oklch(64% 0.16 55); }
`;
write('05-servo-inside', 'build-anatomy-servo.mjs', { figure, live, extra });
