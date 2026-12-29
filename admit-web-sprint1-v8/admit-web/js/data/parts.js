/* ส่วนประกอบของสินค้าแต่ละชิ้น ใช้กับตัวกรองวัสดุ ตารางเทียบ และหน้าสินค้า
 *
 * รูปแบบ: id สินค้า: [[ชื่อส่วน, [id วัสดุ, ...]], ...]  ส่วนหลักอยู่ก่อน
 * ตรวจจากหน้าสินค้าของแต่ละร้านเมื่อ 28 ธ.ค. 2026
 * ห้ามเดาชนิดไม้: ถ้าร้านเขียนแค่ "ไม้เนื้อแข็ง" หรือ "ไม้จริง" ให้ใช้ hardwood */
const PARTS = {
  ovana: [['Cover', ['pvc']], ['Frame', ['hardwood']], ['Legs', ['steel']]],
  sunny: [['Cover', ['polyester']], ['Frame', ['rubberwood']]],
  ektorp: [['Cover', ['polyester']], ['Frame', ['plywood', 'particle', 'fibreboard']]],
  kivik: [['Cover', ['polyester']], ['Frame', ['hardwood', 'plywood', 'particle', 'fibreboard']]],
  jaxson: [['Cover', ['pvc']], ['Frame', ['hardwood']]],
  jayden: [['Cover', ['polyester']], ['Frame', ['hardwood']], ['Legs', ['plastic']]],
  molano: [['Cover', ['fabric']], ['Frame', ['hardwood']], ['Legs', ['hardwood']]],
  moroco: [['Cover', ['polyester']], ['Frame', ['hardwood']], ['Legs', ['plastic']]],
  kayla: [['Cover', ['pu']], ['Frame', ['hardwood']]],
  hol: [['Top and frame', ['acacia']], ['Panel', ['fibreboard']]],
  besta: [['Body', ['particle', 'fibreboard']]],
  aomori: [['Frame', ['rubberwood', 'fibreboard']], ['Top', ['glass']]],

  tarva: [['Whole piece', ['pine']]],
  brimnes: [['Body', ['particle']], ['Doors and back', ['fibreboard']]],
  hemnes: [['Frame', ['pine']], ['Slats', ['plywood']], ['Centre beam', ['steel']]],
  chile: [['Frame', ['rubberwood', 'particle']]],

  mchair: [['Frame', ['rubberwood']], ['Seat', ['fabric']]],
  vihals: [['Top', ['particle']], ['Legs', ['steel']], ['Chair seats', ['plastic', 'polyester']]],
  hagernas: [['Table and chairs', ['pine']]],
  alhult: [['Top', ['ash', 'particle']], ['Chairs', ['pine']]],
  mtable: [['Top', ['oak', 'rubberwood']], ['Legs', ['oak', 'fibreboard']]],
  lisabo: [['Top', ['ash', 'birch', 'particle', 'fibreboard']], ['Legs', ['birch']], ['Chairs', ['birch', 'plywood']]],

  vesken: [['Whole piece', ['plastic']]],
  treasjon: [['Body', ['fibreboard']], ['Mirror', ['glass']]],
  enhet: [['Body', ['particle']], ['Basin', ['ceramic']]],
  angsjon: [['Body', ['particle', 'fibreboard']]],
  tannforsen: [['Body', ['fibreboard', 'particle']]],
  lettan: [['Body', ['fibreboard']], ['Mirror', ['glass']]],

  adils: [['Top', ['fibreboard', 'particle']], ['Legs', ['steel']]],
  orfjall: [['Cover', ['polyester']], ['Seat shell', ['plywood']], ['Base', ['steel']]],
  trotten: [['Top', ['particle']], ['Legs', ['steel']]],
  flintan: [['Cover', ['polyester']], ['Seat shell', ['plywood']], ['Base', ['steel']]],
  millberget: [['Cover', ['pu']], ['Base', ['steel']]],
  micke: [['Body', ['particle', 'fibreboard']]],

  askholmen: [['Whole piece', ['acacia']]],
  tarno: [['Top and seats', ['acacia']], ['Legs', ['steel']]],
  ntable: [['Whole piece', ['acacia']]],
  lounge: [['Whole piece', ['acacia']]],
  bench: [['Whole piece', ['acacia']]],
  nset: [['Whole piece', ['acacia']]],

  flyghojd: [['Stand', ['steel']], ['Shade', ['polyester']]],
  arstid: [['Stand', ['steel']], ['Shade', ['polyester']]],
  lamp: [['Shade', ['glass']], ['Stand', ['steel']]],
  lauters: [['Stand', ['ash']], ['Shade', ['polyester']]],
  stockholm: [['Stand', ['steel']], ['Shade', ['polyester']]],
  varptross: [['Shade and stand', ['bamboo']]],

  padrag: [['Whole piece', ['glass']]],
  kallarhals: [['Whole piece', ['glass']]],
  pelarbjork: [['Whole piece', ['stoneware']]],
  tiphede: [['Whole piece', ['cotton']]],
  arende: [['Pile', ['plastic']]],
  stoense: [['Pile', ['plastic']]]
};

// วัสดุที่ยังไม่มีการ์ดในหน้าเทียบวัสดุ ใช้แสดงชื่อและกรองเท่านั้น
const OTHER_MATERIALS = { fabric: 'Fabric', ceramic: 'Ceramic', stoneware: 'Stoneware', cotton: 'Cotton' };
