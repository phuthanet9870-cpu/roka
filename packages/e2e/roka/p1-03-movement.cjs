// ROKA P1-03 end-to-end test: shared movement, collision, portal, server-side rejection of invalid positions.
// Needs hub + server (DATABASE=file, test room 144x144, spawn 72,72) + client. Usage: node p1-03-movement.cjs <outDir>
const { chromium } = require('playwright'), WebSocket = require('ws'), fs = require('node:fs');
const OUT = process.argv[2], URL = 'http://localhost:9000/', WS = 'ws://localhost:9001', PW = 'Passw0rd!x';
const R = []; const rec = (n, ok, x = '') => { R.push({ n, ok, x }); console.log((ok ? 'PASS ' : 'FAIL ') + n + (x ? ' - ' + x : '')); };
const rnd = () => Math.floor(Math.random() * 9000 + 1000), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LAKE = { x1: 78, x2: 86, y1: 69, y2: 74 };            // water tiles (collision), see tools/roka/make-testroom.mjs
const inLake = (x, y) => x >= LAKE.x1 && x <= LAKE.x2 && y >= LAKE.y1 && y <= LAKE.y2;
const ROCKS = [[68, 69], [68, 75], [75, 68], [74, 77], [64, 72]];
const DOOR1 = [66, 72], DOOR2 = [74, 82];
async function enter(b, user, cls, charName) {
  const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage();
  await p.goto(URL, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(3500);
  await p.click('#new-account'); await p.waitForTimeout(600);
  await p.fill('#register-name-input', user); await p.fill('#register-password-input', PW);
  await p.fill('#register-password-confirmation-input', PW); await p.fill('#register-email-input', user + '@example.test');
  await p.click('#play'); await p.waitForTimeout(5000);
  await p.fill('#character-name-input', charName); await p.check('#character-class-' + cls); await p.click('#character-create'); await p.waitForTimeout(2500);
  await p.click(`button[data-character="${charName}"]`); await p.waitForTimeout(7000);
  return p;
}
const me = (p) => p.evaluate(() => { const g = globalThis.__rokaGame; return g ? [g.player.gridX, g.player.gridY] : null; });
const seen = (p, name) => p.evaluate((n) => { const g = globalThis.__rokaGame; const e = Object.values(g.entities.entities).find((x) => String(x.name).toLowerCase() === n.toLowerCase()); return e ? [e.gridX, e.gridY] : null; }, name);
const goto = (p, x, y) => p.evaluate(([x, y]) => globalThis.__rokaGame.player.go(x, y), [x, y]);
// Raw protocol client acting as a hostile client: registers, creates a character, enters, then sends forged movement.
function rawClient(user, charName) {
  return new Promise((resolve) => {
    const ws = new WebSocket(WS), log = []; const send = (id, d) => ws.send(JSON.stringify([id, d]));
    ws.on('message', (m) => { const d = JSON.parse(m.toString()); const list = Array.isArray(d[0]) ? d : [d]; for (const pk of list) {
      if (pk[0] === 0) send(1, { gVer: '0.5.5-beta' });
      else if (pk[0] === 1) send(2, { opcode: 1, username: user, password: PW, email: user + '@example.test' });
      else if (pk[0] === 60 && !ws.created) { ws.created = 1; send(2, { opcode: 3, name: charName, charClass: 'archer' }); }
      else if (pk[0] === 60 && ws.created && !ws.selected) { ws.selected = 1; send(2, { opcode: 4, name: charName }); }
      else if (pk[0] === 3) { log.push('welcome'); send(9, { hasMapData: true, regionsLoaded: 1, userAgent: 'p1-03-raw' }); ws.entered = 1; } } });
    ws.on('error', () => resolve({ ws, log }));
    const t = setInterval(() => { if (ws.entered) { clearInterval(t); resolve({ ws, log, send }); } }, 200);
    setTimeout(() => { clearInterval(t); resolve({ ws, log, send }); }, 20000);
  });
}
(async () => {
  const b = await chromium.launch(); const A = 'mova' + rnd(), B = 'movb' + rnd();
  const pa = await enter(b, A, 'knight', A), pb = await enter(b, B, 'mage', B);
  const sa = await me(pa), sb = await me(pb); rec('both clients are in the game with the test hook available', !!sa && !!sb, `A=${sa} B=${sb}`);
  rec('both clients spawn on the server spawn tile (72,72)', JSON.stringify(sa) === '[72,72]' && JSON.stringify(sb) === '[72,72]');
  await pa.screenshot({ path: OUT + '/m1_client_A_spawn.png' });
  // 1. Real movement, seen by the other client.
  await goto(pa, 72, 77); await sleep(4000);
  rec('client A walks 5 tiles south', JSON.stringify(await me(pa)) === '[72,77]', 'A=' + (await me(pa)));
  rec('client B sees A at the same tile', JSON.stringify(await seen(pb, A)) === '[72,77]', 'B sees A at ' + (await seen(pb, A)));
  await goto(pb, 66, 77); await sleep(4500);
  rec('client B walks west', JSON.stringify(await me(pb)) === '[66,77]', 'B=' + (await me(pb)));
  rec('client A sees B at the same tile', JSON.stringify(await seen(pa, B)) === '[66,77]', 'A sees B at ' + (await seen(pa, B)));
  await pa.screenshot({ path: OUT + '/m2_client_A_sees_B.png' }); await pb.screenshot({ path: OUT + '/m3_client_B_sees_A.png' });
  // 2. Collision: walk toward the lake, never end up on a water tile, both on the client and on what the other client sees.
  await goto(pa, 76, 72); await sleep(4500); await goto(pa, 82, 72); await sleep(4500);
  const ca = await me(pa), cs = await seen(pb, A);
  rec('client A cannot walk into the lake (client position)', !!ca && !inLake(...ca), 'A=' + ca);
  rec('what client B sees of A is never a water tile (server position)', !!cs && !inLake(...cs), 'B sees A at ' + cs);
  await pa.screenshot({ path: OUT + '/m4_lake_collision.png' });
  // 3. Collision on a rock pillar.
  await goto(pa, 68, 74); await sleep(3500); await goto(pa, 68, 76); await sleep(3500);
  const ra = await me(pa); rec('client A does not stand on a rock tile', !!ra && !ROCKS.some(([x, y]) => x === ra[0] && y === ra[1]), 'A=' + ra);
  // 4. Portal (door pair): walking onto the pad teleports to the other pad, observed by client B.
  await goto(pb, 66, 73); await sleep(3000); await goto(pb, DOOR1[0], DOOR1[1]); await sleep(4500);
  const pbpos = await me(pb), pbSeenByA = await seen(pa, B);
  rec('portal pad moves client B to the other pad (74,82)', JSON.stringify(pbpos) === JSON.stringify(DOOR2), `B=${pbpos}`);
  rec('client A sees B appear at the destination pad', JSON.stringify(pbSeenByA) === JSON.stringify(DOOR2), `A sees B at ${pbSeenByA}`);
  await pb.screenshot({ path: OUT + '/m5_after_portal.png' });
  // 5. Invalid position rejected: hostile raw client forges movement packets.
  const H = 'hack' + rnd(), raw = await rawClient('rawu' + rnd(), H);
  rec('hostile raw client enters the game through the real login protocol', raw.log.includes('welcome'));
  await sleep(1500);
  const start = await seen(pb, H); rec('hostile client is visible to client B at spawn', JSON.stringify(start) === '[72,72]', 'B sees ' + start);
  const MOVE = 11; // Packets.Movement
  const fire = (o) => raw.send(MOVE, { timestamp: Math.floor(performance.now()), ...o });
  const step = (x, y, nx, ny) => fire({ opcode: 2, playerX: x, playerY: y, nextGridX: nx, nextGridY: ny });
  fire({ opcode: 1, playerX: 72, playerY: 72, requestX: 77, requestY: 72, movementSpeed: 250 });
  for (let x = 73; x <= 76; x++) { await sleep(300); step(x, 72, x + 1, 72); }
  await sleep(1200);
  const legit = await seen(pb, H); rec('control: valid forged steps up to (76,72) are accepted', JSON.stringify(legit) === '[76,72]', 'B sees ' + legit);
  await sleep(3500); step(77, 72, 78, 72); await sleep(1200); step(78, 72, 79, 72); await sleep(1200);
  const w = await seen(pb, H); rec('step onto a water tile (78,72) is rejected and the player is put back', !!w && !inLake(...w), 'B sees ' + w);
  await sleep(3500); step(120, 120, 121, 120); await sleep(1200);
  const far = await seen(pb, H); rec('position jump to (120,120) is rejected', !!far && far[0] < 80 && far[1] < 80, 'B sees ' + far);
  await sleep(3500); step(-5, 3, -4, 3); await sleep(1000); step(72.5, 72, 73, 72); await sleep(1000); step(1000000, 72, 72, 72); await sleep(1000);
  const odd = await seen(pb, H); rec('out-of-map, fractional and huge coordinates are rejected', !!odd && Number.isInteger(odd[0]) && odd[0] >= 0 && odd[0] < 80, 'B sees ' + odd);
  await sleep(3500); fire({ opcode: 3, playerX: 100, playerY: 100, orientation: 0 }); await sleep(1200);
  const stop = await seen(pb, H); rec('forged stop at (100,100) is rejected', !!stop && stop[0] < 80, 'B sees ' + stop);
  const still = await seen(pb, H); rec('hostile client never appears outside its allowed area for any other client', !!still && !inLake(...still), 'B sees ' + still);
  await pb.screenshot({ path: OUT + '/m6_after_forged_packets.png' });
  // Repeated forgery is punished: 20 forged steps in a row get the connection rejected.
  for (let i = 0; i < 20; i++) { step(110 + i, 110, 111 + i, 110); await sleep(60); }
  await sleep(2500);
  rec('flooding forged positions gets the hostile connection closed by the server', raw.ws.readyState !== 1, 'socket state ' + raw.ws.readyState);
  await sleep(4000);
  rec('after the kick the hostile player is gone from other clients', (await seen(pb, H)) === null, 'B sees ' + (await seen(pb, H)));
  const pc = await enter(b, 'movc' + rnd(), 'priest', 'movc' + rnd());
  rec('a client joining after the kick does not see the hostile player either (server has really removed it)', (await seen(pc, H)) === null, 'C sees ' + (await seen(pc, H)));
  raw.ws.close();
  await pa.context().close(); await sleep(4000);
  rec('after client A disconnects, client B no longer sees A', (await seen(pb, A)) === null, 'B sees ' + (await seen(pb, A)));
  await b.close();
  fs.writeFileSync(OUT + '/p1-03-results.json', JSON.stringify({ results: R }, null, 1));
  process.exit(R.every((r) => r.ok) ? 0 : 1);
})();
