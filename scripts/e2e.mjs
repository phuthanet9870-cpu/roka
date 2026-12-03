import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { pathToFileURL } from 'node:url';
const file = process.argv[2], shotDir = process.argv[3];
const results = []; const ok = (n, c, d = '') => { results.push({ n, c: !!c, d }); console.log(c ? 'PASS' : 'FAIL', n, d); };
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1000, height: 640 }, hasTouch: true });
const errors = []; p.on('pageerror', e => errors.push(String(e))); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
await p.goto(pathToFileURL(file).href);
ok('start screen shows version + start button', (await p.textContent('body')).includes('v0.1.0') && await p.getByText('เริ่มเกม').count());
await p.screenshot({ path: `${shotDir}/01-start.png` });
await p.getByText('เริ่มเกม').click();
await p.waitForFunction(() => window.__ROKA__?.getState().ready, null, { timeout: 15000 });
const S = () => p.evaluate(() => window.__ROKA__.getState());
await p.waitForTimeout(800);
let s0 = await S(); ok('game ready, map id', s0.mapId === 'TEST_FIELD_01', JSON.stringify(s0));
ok('FPS measured', s0.fps > 0, `fps=${s0.fps}`);
ok('loaded chunks (spawn chunk 2,2 -> 9)', s0.loadedChunks === 9, `loaded=${s0.loadedChunks}`);
ok('ping/tick/monsters N/A (not faked)', s0.ping === null && s0.tickRate === null && s0.monsters === null);
ok('debug panel visible', await p.getByTestId('debug-panel').isVisible());
// keyboard move right
await p.keyboard.down('d'); await p.waitForTimeout(700); await p.keyboard.up('d');
let s1 = await S(); ok('keyboard D moves right', s1.x > s0.x + 30 && Math.abs(s1.y - s0.y) < 2, `dx=${s1.x - s0.x}`);
// diagonal speed ≈ same as straight (normalised)
await p.keyboard.down('w'); await p.keyboard.down('a'); await p.waitForTimeout(500); await p.keyboard.up('w'); await p.keyboard.up('a');
let s2 = await S(); ok('diagonal W+A moves up-left', s2.x < s1.x - 15 && s2.y < s1.y - 15, `d=(${s2.x - s1.x},${s2.y - s1.y})`);
await p.screenshot({ path: `${shotDir}/02-playing.png` });
// walk far right until blocked / chunk change
await p.keyboard.down('d'); await p.waitForTimeout(4500); await p.keyboard.up('d');
let s3 = await S(); ok('chunk changed while walking', s3.chunk !== s0.chunk, `${s0.chunk} -> ${s3.chunk}, loaded=${s3.loadedChunks}`);
ok('loaded chunks stays bounded (<=9)', s3.loadedChunks <= 9 && s3.loadedChunks >= 4, `loaded=${s3.loadedChunks}`);
await p.keyboard.down('d'); let prev = -1, cur = (await S()).x, n = 0;
while (n++ < 40 && cur !== prev) { prev = cur; await p.waitForTimeout(500); cur = (await S()).x; }
await p.waitForTimeout(500); const s5 = await S(); await p.keyboard.up('d');
ok('collision stops movement while key still held', s5.x === cur && n < 40, `stopped at x=${cur} after ${n} samples`);
// mouse click-to-move (click left of player)
const before = await S(); await p.mouse.click(300, 320); await p.waitForTimeout(1200);
let s6 = await S(); ok('mouse click moves toward target', s6.x < before.x - 20, `x ${before.x} -> ${s6.x}`);
// touch joystick
const j = await p.getByTestId('joystick').boundingBox(); const cx = j.x + j.width / 2, cy = j.y + j.height / 2;
const cdp = await p.context().newCDPSession(p); const t0 = await S();
await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: cx, y: cy }] });
await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: cx, y: cy + 50 }] });
await p.waitForTimeout(800);
await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
const t1 = await S(); ok('touch joystick moves down', t1.y > t0.y + 20, `y ${t0.y} -> ${t1.y}`);
// F3 toggle
await p.keyboard.press('F3'); ok('F3 hides debug panel', !(await p.getByTestId('debug-panel').isVisible()));
await p.keyboard.press('F3'); ok('F3 shows debug panel', await p.getByTestId('debug-panel').isVisible());
await p.screenshot({ path: `${shotDir}/03-debug.png` });
// memory: walk back and forth, heap should not balloon (Chrome only)
const heap = () => p.evaluate(() => performance.memory?.usedJSHeapSize ?? null);
const h0 = await heap();
for (let i = 0; i < 4; i++) { await p.keyboard.down('a'); await p.waitForTimeout(2500); await p.keyboard.up('a'); await p.keyboard.down('d'); await p.waitForTimeout(2500); await p.keyboard.up('d'); }
const h1 = await heap(); const fin = await S();
ok('loaded chunks still bounded after chunk churn', fin.loadedChunks <= 9, `loaded=${fin.loadedChunks}`);
ok('heap growth < 40MB after churn', h0 === null || h1 - h0 < 40e6, `heap ${(h0/1e6).toFixed(1)} -> ${(h1/1e6).toFixed(1)} MB (indicative only)`);
ok('no JS errors', errors.length === 0, errors.join(' | '));
await b.close();
const failed = results.filter(r => !r.c); console.log(`\n${results.length - failed.length}/${results.length} passed`);
process.exit(failed.length ? 1 : 0);
