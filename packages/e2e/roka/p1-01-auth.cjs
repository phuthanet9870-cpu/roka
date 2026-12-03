// ROKA P1-01 end-to-end auth/persistence test. Needs: hub + server (DATABASE=file) + client running (see artifacts/P1-01/REPORT.md).
// Usage: node p1-01-auth.cjs <outDir> <restartCommandFile>
const { chromium } = require('playwright'), { execSync } = require('node:child_process'), fs = require('node:fs');
const OUT = process.argv[2], RESTART = process.argv[3], URL = 'http://localhost:9000/';
const results = []; const rec = (name, ok, note = '') => { results.push({ name, ok, note }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (note ? ' - ' + note : '')); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function fresh(b) { const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message.slice(0, 120))); await p.goto(URL,{waitUntil:'domcontentloaded'}); await p.waitForTimeout(3500); return p; }
const text = (p, sel) => p.evaluate((s) => document.querySelector(s)?.textContent?.trim() ?? '', sel);
const inGame = (p) => p.evaluate(() => !!document.querySelector('#game, #canvas') && getComputedStyle(document.querySelector('#intro') ?? document.body).display === 'none');
async function login(p, u, pw) { await p.fill('#login-name-input', u); await p.fill('#login-password-input', pw); await p.click('#login'); await p.waitForTimeout(6000); }
async function register(p, u, pw, pw2, email) { await p.click('#new-account'); await p.waitForTimeout(800); await p.fill('#register-name-input', u); await p.fill('#register-password-input', pw); await p.fill('#register-password-confirmation-input', pw2); await p.fill('#register-email-input', email); await p.click('#play'); await p.waitForTimeout(6000); }
const hp = (p) => p.evaluate(() => document.body.innerText.includes('/') ? 'hud' : 'none');
(async () => {
  const b = await chromium.launch();
  const U = 'rokatest' + Math.floor(Math.random() * 9000 + 1000), PW = 'Passw0rd!x', EM = U + '@example.test';
  // 1. invalid input rejected
  let p = await fresh(b); await register(p, U, PW, 'different', EM); await p.screenshot({ path: OUT + '/01_mismatch.png' });
  rec('register with mismatching password is refused', !(await inGame(p)), await text(p, '#create-character .validation-summary')); await p.context().close();
  // 2. register ok
  p = await fresh(b); await register(p, U, PW, PW, EM); await p.screenshot({ path: OUT + '/02_registered.png' });
  const regOk = await p.evaluate(() => !!document.querySelector('#canvas') && document.body.classList.contains('game') || document.body.classList.contains('game'));
  rec('register a new account and enter the game', regOk); await p.keyboard.down('ArrowRight'); await wait(1500); await p.keyboard.up('ArrowRight'); await wait(1500); await p.context().close();
  // 3. duplicate username refused
  p = await fresh(b); await register(p, U, PW, PW, 'other' + EM); await p.screenshot({ path: OUT + '/03_duplicate.png' });
  rec('duplicate username refused', !(await p.evaluate(() => document.body.classList.contains('game'))), await text(p, '#create-character .validation-summary')); await p.context().close();
  // 4. wrong password refused
  p = await fresh(b); await login(p, U, 'wrongpass1'); await p.screenshot({ path: OUT + '/04_wrongpass.png' });
  rec('wrong password refused', !(await p.evaluate(() => document.body.classList.contains('game'))), await text(p, '#login-form .validation-summary, .validation-summary')); await p.context().close();
  // 5. unknown user refused
  p = await fresh(b); await login(p, 'nobody' + U, PW);
  rec('unknown account refused', !(await p.evaluate(() => document.body.classList.contains('game')))); await p.context().close();
  // 6. restart the server, then log in again: account must still exist
  execSync(RESTART, { stdio: 'inherit' }); await wait(2000);
  p = await fresh(b); await login(p, U, PW); await p.screenshot({ path: OUT + '/06_after_restart.png' });
  rec('login works after full server restart (account persisted)', await p.evaluate(() => document.body.classList.contains('game'))); 
  // 7. duplicate session refused
  const p2 = await fresh(b); await login(p2, U, PW); await p2.screenshot({ path: OUT + '/07_second_session.png' });
  const msg2 = await text(p2, '.validation-summary'); rec('second simultaneous session for the same account refused (message must be about the session, not connectivity)', !(await p2.evaluate(() => document.body.classList.contains('game'))) && !/Could not connect/.test(msg2), msg2); await p2.context().close(); await p.context().close();
  fs.writeFileSync(OUT + '/results.json', JSON.stringify({ user: '(random test user)', results }, null, 1));
  await b.close(); process.exit(results.every((r) => r.ok) ? 0 : 1);
})();
