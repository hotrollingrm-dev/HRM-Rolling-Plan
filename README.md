# HRM ROLLING PLAN

เว็บแอปเขียน TWI ลง Hot Order List (UACJ Hot Rolling · RM Team) — deploy ที่ Vercel

- ไม่มีรหัสผ่าน เปิดแล้วเลือกส่วนงาน (RM/FM หรือ PF) · ปกแผนใช้ข้อมูลกลางผ่าน `/api/plan` (Supabase)
- ไฟล์ PDF / Excel ที่เปิดในโปรแกรมทำงานในเครื่องเท่านั้น ไม่ถูกส่งขึ้นเน็ต
- อัปเดต: คัดลอกไฟล์โปรแกรมทับ `index.html` แล้ว push → Vercel deploy เอง
