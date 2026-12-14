# HRM ROLLING PLAN

เว็บแอปเขียน TWI ลง Hot Order List (UACJ Hot Rolling · RM Team) — deploy ที่ Vercel

- ตัวโปรแกรมใน `index.html` ถูกเข้ารหัส (AES-GCM + PBKDF2) ต้องใส่รหัสทีมก่อนใช้ เครื่องเดิมจำไว้ 7 วัน
- ไฟล์ PDF / Excel ที่เปิดในโปรแกรมทำงานในเครื่องเท่านั้น ไม่ถูกส่งขึ้นเน็ต
- อัปเดต: สร้าง `index.html` ใหม่ด้วย `node tools/build.js <app.html> <รหัส> index.html` แล้ว push → Vercel deploy เอง
