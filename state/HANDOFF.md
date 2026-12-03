# HANDOFF
เริ่ม session ใหม่: อ่าน state/*.md → `npm install` → `npm test` → `npm run dev` (client) ; e2e: `BUILD_TARGET=single npm run build -w @roka/client && node scripts/e2e.mjs packages/client/dist-single/index.html <shotdir>` (ต้องมี playwright)
โค้ดหลัก: packages/client/src/game/{mapgen,GameScene,net,telemetry}.ts , ui/{App,DebugPanel,Joystick}.tsx
ห้ามเริ่ม v0.2.0 จนกว่าผู้ใช้ APPROVE
