// ROKA P1-02 end-to-end test: character create/select, 4 classes + locked demon, unique names, ownership.
// Needs hub + server (DATABASE=file) + client running. Usage: node p1-02-characters.cjs <outDir> <restartScript>
const { chromium } = require('playwright'), WebSocket = require('ws'), { execSync } = require('node:child_process'), fs = require('node:fs');
const OUT = process.argv[2], RESTART = process.argv[3], URL = 'http://localhost:9000/', WS = 'ws://localhost:9001';
const R = []; const rec = (n, ok, x = '') => { R.push({ n, ok, x }); console.log((ok ? 'PASS ' : 'FAIL ') + n + (x ? ' - ' + x : '')); };
const rnd = () => Math.floor(Math.random() * 9000 + 1000), PW = 'Passw0rd!x';
const A = 'acca' + rnd(), B = 'accb' + rnd(), K = 'knight' + rnd(), AR = 'archer' + rnd(), MG = 'mage' + rnd();
const msg = (p) => p.evaluate(() => document.querySelector('#character-message')?.textContent ?? '');
const rows = (p) => p.evaluate(() => [...document.querySelectorAll('#character-select .character-row span')].map((e) => e.textContent));
const inGame = (p) => p.evaluate(() => document.body.classList.contains('game') && !document.querySelector('#character-select'));
const hasSel = (p) => p.evaluate(() => !!document.querySelector('#character-select'));
async function fresh(b) { const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); await p.goto(URL, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500); return p; }
async function login(p, u) { await p.fill('#login-name-input', u); await p.fill('#login-password-input', PW); await p.click('#login'); await p.waitForTimeout(5000); }
async function register(p, u) { await p.click('#new-account'); await p.waitForTimeout(600); await p.fill('#register-name-input', u); await p.fill('#register-password-input', PW); await p.fill('#register-password-confirmation-input', PW); await p.fill('#register-email-input', u + '@example.test'); await p.click('#play'); await p.waitForTimeout(5000); }
async function create(p, name, cls) { await p.fill('#character-name-input', name); await p.check('#character-class-' + cls); await p.click('#character-create'); await p.waitForTimeout(2500); }
// Raw protocol client for the ownership attack: log in as account B, try to select account A's character.
function raw(account, character) {
  return new Promise((resolve) => {
    const ws = new WebSocket(WS), seen = []; let t = setTimeout(() => { ws.close(); resolve(seen); }, 9000);
    ws.on('message', (m) => { const d = JSON.parse(m.toString()); const list = Array.isArray(d[0]) ? d : [d]; for (const pk of list) {
      seen.push(JSON.stringify(pk).slice(0, 160));
      if (pk[0] === 0) ws.send(JSON.stringify([1, { gVer: '0.5.5-beta' }]));
      if (pk[0] === 1) ws.send(JSON.stringify([2, { opcode: 0, username: account, password: PW }]));
      if (pk[0] === 60 && !raw.sent) { raw.sent = 1; ws.send(JSON.stringify([2, { opcode: 4, name: character }])); setTimeout(() => { clearTimeout(t); ws.close(); resolve(seen); }, 2500); } } });
    ws.on('error', () => resolve(seen));
  });
}
(async () => {
  const b = await chromium.launch();
  let p = await fresh(b); await register(p, A); await p.screenshot({ path: OUT + '/c1_empty_select.png' });
  rec('after registering, the character window opens with 0 characters', await hasSel(p) && (await rows(p)).length === 0);
  rec('demon class is listed and locked', await p.evaluate(() => { const r = document.querySelector('#character-class-demon'); return !!r && r.disabled; }));
  await create(p, 'ab', 'knight'); rec('too-short character name refused', (await rows(p)).length === 0, await msg(p));
  await create(p, 'bad name!', 'knight'); rec('invalid characters in name refused', (await rows(p)).length === 0, await msg(p));
  await create(p, K, 'knight'); rec('create Holy Sword Knight', (await rows(p)).some((t) => t.includes(K) && t.includes('Holy Sword Knight')), (await rows(p)).join(' | '));
  const forced = await p.evaluate(async () => { const r = document.querySelector('#character-class-demon'); r.disabled = false; r.checked = true; document.querySelector('#character-name-input').value = 'demonx' + Math.floor(Math.random()*999); document.querySelector('#character-create').click(); await new Promise(r => setTimeout(r, 2500)); return document.querySelector('#character-message')?.textContent; });
  rec('server refuses the locked Demon class even if the client is tampered with', (await rows(p)).length === 1, forced);
  await create(p, AR, 'archer'); await create(p, MG, 'mage'); await p.screenshot({ path: OUT + '/c2_three_characters.png' });
  rec('three characters with classes shown', (await rows(p)).length === 3, (await rows(p)).join(' | '));
  rec('create form disappears when all slots are used', await p.evaluate(() => !document.querySelector('#character-create')));
  const p2 = await fresh(b); await register(p2, B); await create(p2, K, 'priest'); rec('character name already used by another account refused', (await rows(p2)).length === 0, await msg(p2)); await create(p2, 'priest' + rnd(), 'priest'); rec('create Divine Priest on another account', (await rows(p2)).some((t) => t.includes('Divine Priest'))); await p2.context().close();
  await p.click(`button[data-character="${K}"]`); await p.waitForTimeout(7000); await p.screenshot({ path: OUT + '/c3_in_game.png' });
  rec('Play enters the game with the chosen character', await inGame(p)); await p.context().close();
  execSync(RESTART, { stdio: 'inherit' });
  p = await fresh(b); await login(p, A); await p.screenshot({ path: OUT + '/c4_after_restart.png' });
  rec('after a server restart the same 3 characters and classes are listed', (await rows(p)).length === 3 && (await rows(p)).some((t) => t.includes(MG) && t.includes('Royal Arcane Mage')), (await rows(p)).join(' | '));
  await p.click(`button[data-character="${MG}"]`); await p.waitForTimeout(7000); rec('select a different character after restart', await inGame(p));
  const seen = await raw(B, AR); const entered = seen.some((s) => s.startsWith('[3,'));
  rec('another account cannot select a character it does not own', !entered && seen.some((s) => s.includes('nocharacter')), seen.slice(-2).join(' ; ').slice(0, 200));
  fs.writeFileSync(OUT + '/p1-02-results.json', JSON.stringify({ accounts: 'random test accounts', results: R }, null, 1));
  await b.close(); process.exit(R.every((r) => r.ok) ? 0 : 1);
})();
