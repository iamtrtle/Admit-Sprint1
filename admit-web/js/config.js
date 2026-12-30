/* ค่าที่ทีมปรับได้โดยไม่ต้องแก้โค้ดส่วนอื่น */
const CONFIG = {
  // ลิงก์ค่านายหน้า: เมื่อสมัคร affiliate แล้ว ให้วางรูปแบบลิงก์ที่แพลตฟอร์มออกให้
  // โดยใส่ {url} ในตำแหน่งของลิงก์ปลายทาง  ถ้าเว้นว่างไว้ ปุ่มจะเปิดลิงก์ปกติที่ไม่มีค่านายหน้า
  affiliate: { shopee: '', lazada: '' },

  // ลงชื่อเข้าใช้ด้วย Google: ใส่ OAuth client ID (วิธีขออยู่ใน README)
  // ถ้าเว้นว่างไว้ ปุ่มจะแจ้งว่ายังไม่ได้เชื่อมต่อ
  googleClientId: '169979056063-hiiqe333liq4lch424ouqvagp7vb2qpp.apps.googleusercontent.com',

  // หน้านโยบายความเป็นส่วนตัว (#/privacy)
  teamEmail: '',       // อีเมลติดต่อของทีม ใส่ก่อนเปิดใช้จริง ถ้าเว้นว่างไว้จะไม่แสดง
  keepDataMonths: 6,   // เก็บข้อมูลสมาชิกไม่เกินกี่เดือน ทีมต้องลบใน Netlify ตามนี้จริง

  itemsPerPage: 6,
  maxQuantity: 99,
  guestCartLimit: 5,   // ผู้เยี่ยมชมใส่ตะกร้าได้กี่รายการ (ลงชื่อเข้าใช้แล้วไม่จำกัด)
  budgetPresets: [30000, 50000, 100000, 200000],

  // สินค้าที่แสดงในหน้าแรก (id จาก js/data/products.js)
  homeProducts: ['kivik', 'aomori', 'mchair', 'lamp'],

  landingSeconds: 3,
  bannerSeconds: 3   // เวลาก่อนแบนเนอร์เลื่อนไปชิ้นถัดไป
};
