/* รุ่นเดียวกันที่ขายในแพลตฟอร์มอื่น ใช้เทียบราคา "รุ่นนี้ในแต่ละร้าน"
 *
 * กติกา: ใส่เฉพาะเมื่อเปิดลิงก์แล้วเป็นรุ่นเดียวกันจริง ห้ามใส่ลิงก์ค้นหา เพราะจะพาไปเจอรุ่นอื่น
 *   market = shopee หรือ lazada (ดู MARKETS), price = ราคาเป็นบาท, checked = วันที่ดูราคา
 *   approx = true ถ้าราคามาจากผลค้นหา ยังไม่ได้เปิดหน้าสินค้ายืนยัน (เว็บจะขึ้น "ประมาณ")
 *            เปิดดูราคาจริงแล้วให้แก้ price กับ checked และลบ approx ออก */
const MARKETS = {
  shopee: { full: 'Shopee', short: 'SP', color: '#B93A1B' },
  lazada: { full: 'Lazada', short: 'LZ', color: '#1A1F7A' }
};

const OFFERS = {
  jaxson: [{ market: 'lazada', price: 13430, checked: '29 Dec 2026', approx: true, url: 'https://www.lazada.co.th/products/index-living-mall-pvc-3-i4320724381.html' }],
  jayden: [{ market: 'lazada', price: 13200, checked: '29 Dec 2026', approx: true, url: 'https://www.lazada.co.th/products/index-living-mall-3-i4243106065.html' }]
};
