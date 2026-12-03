# TEST LOG
## v0.1.0 (Chromium headless via Playwright, SwiftShader GPU)
- tsc --noEmit: PASSED (ผ่านใน `npm run build`)
- vite build (multi-file + single-file): PASSED
- Unit (vitest) 11 tests: PASSED
- E2E scripts/e2e.mjs: 18/18 PASSED — start screen, game ready, FPS 60, 9 chunks at spawn, keyboard, diagonal, chunk change, collision (หยุดที่ x=2491), mouse click-to-move, touch joystick (CDP touch), F3 toggle, chunk bounded หลังเดินไป-กลับ, no JS errors
- Heap: 10.0→10.0 MB หลังเดินไป-กลับ 8 รอบ (ชี้นำเท่านั้น ไม่ใช่ leak test เต็มรูปแบบ)
- NOT_TESTED: Multiplayer sync (ไม่มี server), เครื่องมือถือจริง/Safari/Firefox, ประสิทธิภาพเครื่องอ่อน, Memory leak ระยะยาว
- Artifact URL (private, owner only): https://claude.ai/artifact/4xoCdA9GHE78Kwt2civN6B — NOT_TESTED inside the artifact viewer sandbox (e2e ran on the local single-file build)
