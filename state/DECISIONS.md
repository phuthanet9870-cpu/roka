# DECISIONS
- D-001 Phaser 3.90 (ไม่ใช่ Phaser 4.x ที่ npm ให้เป็น latest) เพื่อความเสถียรของ API/ตัวอย่างที่ใช้กันแพร่หลาย
- D-002 Asset pixel art generate ด้วย canvas ในโค้ด ไม่มีไฟล์ภายนอก → artifact ไฟล์เดียวได้ ; จะแทนด้วย asset จริงภายหลัง
- D-003 v0.1.0 ไม่มี server: ใช้ NetworkAdapter (OfflineAdapter) ; ไม่ใส่ผู้เล่น/NPC ปลอม ; Ping/Tick/Monsters แสดง N/A
- D-004 Chunk streaming ทำที่ชั้น render (Tilemap ต่อ chunk สร้าง/ทำลายตามระยะ) ข้อมูลทั้งแมพยังอยู่ใน memory ; streaming ข้อมูลจาก server ทำใน v0.3.0
- D-005 Debug Panel อ่านอย่างเดียว ไม่มี API เขียน Gold/EXP/HP ; window.__ROKA__ เปิดเฉพาะ getState (read-only)
- D-006 ยังไม่ได้ใช้ Opus Advisor: ไม่มีการตัดสินใจยากใน task นี้
