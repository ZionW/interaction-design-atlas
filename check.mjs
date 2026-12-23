// 從各條目的 .html 取出每段 Arduino 程式並編譯。用法：node check.mjs
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CLI = process.env.ARDUINO_CLI ?? '/Applications/Arduino IDE.app/Contents/Resources/app/lib/backend/resources/arduino-cli';
const FQBN = { leonardo: 'arduino:avr:leonardo', esp32: 'esp32:esp32:esp32' };
const dir = new URL('./', import.meta.url);
const html = readdirSync(dir).filter(f => f.endsWith('.html')).sort().map(f => readFileSync(new URL(f, dir), 'utf8')).join('\n');
const blocks = [...html.matchAll(/<code data-sketch="(\w+)" data-boards="(\w+)">([\s\S]*?)<\/code>/g)];
if (!blocks.length) throw new Error('找不到程式');

const root = join(tmpdir(), 'interaction-guide-sketches');  // 固定位置，arduino-cli 才能沿用快取
const names = blocks.map(b => b[1]);
if (new Set(names).size !== names.length) throw new Error('程式名稱重複');
let failed = 0;
const compile = ([, name, board, raw]) => new Promise(done => {
  const code = raw.replace(/<[^>]+>/g, '').replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
  mkdirSync(join(root, name), { recursive: true });
  writeFileSync(join(root, name, name + '.ino'), code);
  execFile(CLI, ['compile', '--warnings', 'all', '-b', FQBN[board], join(root, name)], { maxBuffer: 1e8 }, (err, _out, stderr) => {
    if (err) failed++;
    console.log(`${err ? '失敗' : '通過'}  ${name} (${board})`);
    const lines = stderr.split('\n').filter(l => l.includes(name) || err);
    if (lines.length) console.log(lines.join('\n'));
    if (err && !stderr) console.log(err.message);
    done();
  });
});
// 同時編譯三段
await Promise.all([0, 1, 2].map(async () => { while (blocks.length) await compile(blocks.shift()); }));
process.exit(failed ? 1 : 0);
