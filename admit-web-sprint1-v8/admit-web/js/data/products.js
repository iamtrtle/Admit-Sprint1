/* หมวดสินค้า ประเภทสินค้า ร้านค้า และสินค้าทั้งหมด
 *
 * เพิ่มสินค้าใหม่: ก๊อปปี้หนึ่งรายการแล้วแก้ค่า
 *   type  = ประเภทที่ใช้เทียบราคา (ดู TYPES) ใส่ null ถ้ายังไม่มีสินค้าอื่นให้เทียบ
 *   width = ความกว้างเป็นซม. (ตัวเลข) ใช้หาสินค้าขนาดใกล้เคียง ใส่ 0 ถ้าไม่มี
 *   price = ราคาเป็นบาท (ตัวเลข)
 */
const CATEGORIES = [
  { id: 'living', name: 'Living room', sub: 'Sofas, coffee tables, TV benches', icon: 'M3 10h18v6H3zM5 10V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v2M6 16v3M18 16v3' },
  { id: 'bed', name: 'Bedroom', sub: 'Beds, wardrobes', icon: 'M3 18V8M3 13h18v5M21 18v-5a3 3 0 0 0-3-3h-7v3' },
  { id: 'dining', name: 'Kitchen / Dining', sub: 'Dining tables and chairs', icon: 'M4 10h16v3H4zM6 13v7M18 13v7M9 4v6M15 4v6' },
  { id: 'bath', name: 'Bathroom', sub: 'Wash-stands, mirror cabinets', icon: 'M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM6 12V6a2 2 0 0 1 4 0' },
  { id: 'work', name: 'Workspace', sub: 'Desks, office chairs', icon: 'M3 8h18v3H3zM5 11v9M19 11v9M8 4h8v4H8z' },
  { id: 'garden', name: 'Garden and outdoor', sub: 'Benches, tables, garden chairs', icon: 'M5 19C5 10 11 5 20 4c-1 9-6 15-15 15zM5 19l8-8' },
  { id: 'lamp', name: 'Lighting', sub: 'Floor lamps', icon: 'M8 3h8l3 8H5zM12 11v8M9 21h6' },
  { id: 'decor', name: 'Decor', sub: 'Rugs, vases', icon: 'M8 3h8M9 3v4l-3 5v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7l-3-5V3' }
];

const TYPES = {
  sofa: 'Sofas',
  coffee: 'Coffee tables',
  bed: 'Beds',
  set: 'Dining sets',
  washstand: 'Wash-stands',
  mirror: 'Mirror cabinets',
  desk: 'Desks',
  chair: 'Office chairs',
  outdoor: 'Outdoor table sets',
  lamp: 'Floor lamps',
  vase: 'Vases',
  rug: 'Rugs'
};

// จำนวนที่นั่งของแต่ละประเภท ใช้คิดราคาต่อที่นั่ง (ถ้าสินค้าชิ้นไหนไม่เท่านี้ ให้ใส่ seats ในสินค้านั้น)
const TYPE_SEATS = { sofa: 3, set: 4, outdoor: 2 };

const STORES = {
  Index: { full: 'Index Living Mall', short: 'IN', color: '#3A3634' },
  IKEA: { full: 'IKEA', short: 'IK', color: '#0058A3' },
  HomePro: { full: 'HomePro', short: 'HP', color: '#1D5FA8' }
};

const PRODUCTS = [

  // Living room
  { id: 'ovana', category: 'living', type: 'sofa', store: 'Index', name: 'Ovana 3-seat sofa', size: '226 × 86 cm', width: 226, material: 'PVC faux leather', price: 8990,
    img: 'assets/img/products/ovana.webp',
    url: 'https://www.indexlivingmall.com/ovana-sofa-3s' },
  { id: 'sunny', category: 'living', type: 'sofa', store: 'Index', name: 'Sunny 3-seat sofa, cream', size: '202 × 87 cm', width: 202, material: 'Polyester fabric', price: 10990,
    img: 'assets/img/products/sunny.webp',
    url: 'https://www.indexlivingmall.com/120025328' },
  { id: 'ektorp', category: 'living', type: 'sofa', store: 'IKEA', name: 'EKTORP 3-seat sofa, light beige', size: '218 × 88 cm', width: 218, material: 'Polyester fabric', price: 11590,
    img: 'assets/img/products/ektorp.webp',
    url: 'https://www.ikea.com/th/en/p/ektorp-3-seat-sofa-kilanda-light-beige-s49509011/' },
  { id: 'kivik', category: 'living', type: 'sofa', store: 'IKEA', name: 'KIVIK 3-seat sofa, beige/grey', size: '228 × 95 cm', width: 228, material: 'Polyester fabric', price: 12990,
    img: 'assets/img/products/kivik.webp',
    url: 'https://www.ikea.com/th/en/p/kivik-3-seat-sofa-tibbleby-beige-grey-s59440592/' },
  { id: 'jaxson', category: 'living', type: 'sofa', store: 'Index', name: 'Jaxson 3-seat recliner sofa, brown', size: '203 × 97 cm', width: 203, material: 'PVC faux leather', price: 12990,
    img: 'assets/img/products/jaxson.webp',
    url: 'https://www.indexlivingmall.com/jaxson-recliner-3s' },
  { id: 'jayden', category: 'living', type: 'sofa', store: 'Index', name: 'Jayden 3-seat recliner sofa, dark grey', size: '203 × 97 cm', width: 203, material: 'Polyester fabric', price: 12990,
    img: 'assets/img/products/jayden.webp',
    url: 'https://www.indexlivingmall.com/jayden-recliner-3s' },
  { id: 'molano', category: 'living', type: 'sofa', store: 'HomePro', name: 'BENETTA MOLANO 3-seat sofa, beige', size: '213 × 87 cm', width: 213, material: 'Fabric', price: 13990,
    img: 'assets/img/products/molano.webp',
    url: 'https://www.homepro.co.th/p/1323027' },
  { id: 'moroco', category: 'living', type: 'sofa', store: 'HomePro', name: 'FURDINI MOROCO 3-seat sofa bed', size: '209 × 86 cm', width: 209, material: 'Polyester fabric', price: 14990,
    img: 'assets/img/products/moroco.webp',
    url: 'https://www.homepro.co.th/p/1277566' },
  { id: 'kayla', category: 'living', type: 'sofa', store: 'Index', name: 'Kayla 3-seat sofa', size: '217 × 94 cm', width: 217, material: 'PU faux leather', price: 17990,
    img: 'assets/img/products/kayla.webp',
    url: 'https://www.indexlivingmall.com/kayla-sofa-3s' },
  { id: 'hol', category: 'living', type: 'coffee', store: 'IKEA', name: 'HOL storage table', size: '98 × 50 cm', width: 98, material: 'Acacia', price: 2290,
    img: 'assets/img/products/hol.webp',
    url: 'https://www.ikea.com/th/en/p/hol-storage-table-acacia-70353022/' },
  { id: 'besta', category: 'living', type: null, store: 'IKEA', name: 'BESTÅ TV bench, white', size: '180 × 40 cm', width: 180, material: 'Particleboard', price: 3300,
    img: 'assets/img/products/besta.webp',
    url: 'https://www.ikea.com/th/en/p/besta-tv-bench-white-90294526/' },
  { id: 'aomori', category: 'living', type: 'coffee', store: 'Index', name: 'Aomori coffee table', size: '100 × 55 cm', width: 100, material: 'Rubberwood, glass top', price: 9990,
    img: 'assets/img/products/aomori.webp',
    url: 'https://www.indexlivingmall.com/120028019' },

  // Bedroom
  { id: 'tarva', category: 'bed', type: 'bed', store: 'IKEA', name: 'TARVA bed frame', size: '158 × 209 cm', width: 158, material: 'Pine', price: 3290,
    img: 'assets/img/products/tarva.webp',
    url: 'https://www.ikea.com/th/en/p/tarva-bed-frame-pine-30354467/' },
  { id: 'brimnes', category: 'bed', type: null, store: 'IKEA', name: 'BRIMNES wardrobe with 2 doors, white', size: '78 × 50 × 190 cm', width: 78, material: 'Particleboard', price: 5990,
    img: 'assets/img/products/brimnes.webp',
    url: 'https://www.ikea.com/th/en/p/brimnes-wardrobe-with-2-doors-white-20400479/' },
  { id: 'hemnes', category: 'bed', type: 'bed', store: 'IKEA', name: 'HEMNES bed frame, white', size: '167 × 211 cm', width: 167, material: 'Pine', price: 7990,
    img: 'assets/img/products/hemnes.webp',
    url: 'https://www.ikea.com/th/en/p/hemnes-bed-frame-white-stain-luroey-s59198396/' },
  { id: 'chile', category: 'bed', type: 'bed', store: 'Index', name: 'Chile bed, 5 ft', size: '160 × 209 cm', width: 160, material: 'Rubberwood', price: 9990,
    img: 'assets/img/products/chile.webp',
    url: 'https://www.indexlivingmall.com/chile-bed' },

  // Kitchen / Dining
  { id: 'mchair', category: 'dining', type: null, store: 'Index', name: 'Muguet dining chair', size: '53 × 57 cm', width: 53, material: 'Rubberwood, fabric seat', price: 2990,
    img: 'assets/img/products/mchair.webp',
    url: 'https://www.indexlivingmall.com/110051110' },
  { id: 'vihals', category: 'dining', type: 'set', store: 'IKEA', name: 'VIHALS table and 4 chairs', size: 'Table 125 × 74 cm', width: 125, material: 'Particleboard, steel legs', price: 6900,
    img: 'assets/img/products/vihals.webp',
    url: 'https://www.ikea.com/th/en/p/vihals-vihals-table-and-4-chairs-white-white-white-tibbleby-beige-grey-s79599524/' },
  { id: 'hagernas', category: 'dining', type: 'set', store: 'IKEA', name: 'HÄGERNÄS table and 4 chairs', size: 'Table 118 × 74 cm', width: 118, material: 'Pine', price: 6990,
    img: 'assets/img/products/hagernas.webp',
    url: 'https://www.ikea.com/th/en/p/haegernaes-table-and-4-chairs-antique-stain-pine-00576035/' },
  { id: 'alhult', category: 'dining', type: 'set', store: 'IKEA', name: 'ÅLHULT table and 4 chairs', size: 'Table 120 × 80 cm', width: 120, material: 'Ash veneer', price: 12590,
    img: 'assets/img/products/alhult.webp',
    url: 'https://www.ikea.com/th/en/p/alhult-alhult-table-and-4-chairs-beige-brown-kabusa-light-beige-beige-s39611617/' },
  { id: 'mtable', category: 'dining', type: null, store: 'Index', name: 'Muguet dining table', size: '120 × 120 cm', width: 120, material: 'Oak veneer', price: 12900,
    img: 'assets/img/products/mtable.webp',
    url: 'https://www.indexlivingmall.com/110050783' },
  { id: 'lisabo', category: 'dining', type: 'set', store: 'IKEA', name: 'LISABO table and 4 chairs', size: 'Table 140 × 78 cm', width: 140, material: 'Ash veneer, birch legs', price: 15350,
    img: 'assets/img/products/lisabo.webp',
    url: 'https://www.ikea.com/th/en/p/lisabo-lisabo-table-and-4-chairs-ash-tallmyra-white-black-s79554827/' },

  // Bathroom
  { id: 'vesken', category: 'bath', type: null, store: 'IKEA', name: 'VESKEN corner shelf unit, white', size: '33 × 33 × 71 cm', width: 33, material: 'Polypropylene plastic', price: 169,
    img: 'assets/img/products/vesken.webp',
    url: 'https://www.ikea.com/th/en/p/vesken-corner-shelf-unit-white-10453883/' },
  { id: 'treasjon', category: 'bath', type: 'mirror', store: 'IKEA', name: 'TREASJÖN mirror cabinet with lighting', size: '50 × 17 × 75 cm', width: 50, material: 'Fibreboard, glass', price: 5950,
    img: 'assets/img/products/treasjon.webp',
    url: 'https://www.ikea.com/th/en/p/treasjoen-mirror-cab-1-door-built-in-lighting-70580048/' },
  { id: 'enhet', category: 'bath', type: 'washstand', store: 'IKEA', name: 'ENHET / TVÄLLEN wash-stand with basin, white', size: '64 × 43 × 65 cm', width: 64, material: 'Particleboard, ceramic basin', price: 6490,
    img: 'assets/img/products/enhet.webp',
    url: 'https://www.ikea.com/th/en/p/enhet-tvaellen-wash-stnd-w-doors-wash-basin-white-s39615936/' },
  { id: 'angsjon', category: 'bath', type: 'washstand', store: 'IKEA', name: 'ÄNGSJÖN wash-stand, oak effect', size: '80 × 48 × 63 cm', width: 80, material: 'Particleboard, foil finish', price: 8950,
    img: 'assets/img/products/angsjon.webp',
    url: 'https://www.ikea.com/th/en/p/aengsjoen-wash-stand-with-drawers-oak-effect-60535344/' },
  { id: 'tannforsen', category: 'bath', type: 'washstand', store: 'IKEA', name: 'TÄNNFORSEN wash-stand, white', size: '80 × 48 × 63 cm', width: 80, material: 'Fibreboard, foil finish', price: 10950,
    img: 'assets/img/products/tannforsen.webp',
    url: 'https://www.ikea.com/th/en/p/taennforsen-wash-stand-with-drawers-white-60535443/' },
  { id: 'lettan', category: 'bath', type: 'mirror', store: 'IKEA', name: 'LETTAN mirror cabinet', size: '80 × 15 × 95 cm', width: 80, material: 'Fibreboard, glass', price: 11990,
    img: 'assets/img/products/lettan.webp',
    url: 'https://www.ikea.com/th/en/p/lettan-mirror-cabinet-with-doors-mirror-effect-mirror-glass-10535501/' },

  // Workspace
  { id: 'adils', category: 'work', type: 'desk', store: 'IKEA', name: 'LAGKAPTEN / ADILS desk, white', size: '140 × 60 cm', width: 140, material: 'Fibreboard, steel legs', price: 1590,
    img: 'assets/img/products/adils.webp',
    url: 'https://www.ikea.com/th/en/p/lagkapten-adils-desk-white-s39417154/' },
  { id: 'orfjall', category: 'work', type: 'chair', store: 'IKEA', name: 'ÖRFJÄLL swivel chair, white/light grey', size: '68 × 68 cm', width: 68, material: 'Polyester fabric, steel base', price: 1990,
    img: 'assets/img/products/orfjall.webp',
    url: 'https://www.ikea.com/th/en/p/oerfjaell-swivel-chair-white-vissle-light-grey-s29416013/' },
  { id: 'trotten', category: 'work', type: 'desk', store: 'IKEA', name: 'TROTTEN desk, white', size: '120 × 70 cm', width: 120, material: 'Particleboard, steel legs', price: 2190,
    img: 'assets/img/products/trotten.webp',
    url: 'https://www.ikea.com/th/en/p/trotten-desk-white-s39621918/' },
  { id: 'flintan', category: 'work', type: 'chair', store: 'IKEA', name: 'FLINTAN chair with armrests, beige', size: '71 × 71 cm', width: 71, material: 'Polyester fabric, steel base', price: 2790,
    img: 'assets/img/products/flintan.webp',
    url: 'https://www.ikea.com/th/en/p/flintan-office-chair-with-armrests-beige-s99424463/' },
  { id: 'millberget', category: 'work', type: 'chair', store: 'IKEA', name: 'MILLBERGET swivel chair, beige', size: '70 × 70 cm', width: 70, material: 'PU-coated fabric, steel base', price: 2990,
    img: 'assets/img/products/millberget.webp',
    url: 'https://www.ikea.com/th/en/p/millberget-swivel-chair-murum-beige-10489392/' },
  { id: 'micke', category: 'work', type: 'desk', store: 'IKEA', name: 'MICKE desk, white', size: '142 × 50 cm', width: 142, material: 'Particleboard, fibreboard', price: 3990,
    img: 'assets/img/products/micke.webp',
    url: 'https://www.ikea.com/th/en/p/micke-desk-white-40354278/' },

  // Garden and outdoor
  { id: 'askholmen', category: 'garden', type: null, store: 'IKEA', name: 'ASKHOLMEN foldable table, dark brown', size: '60 × 62 cm', width: 60, material: 'Acacia', price: 1190,
    img: 'assets/img/products/askholmen.webp',
    url: 'https://www.ikea.com/th/en/p/askholmen-table-outdoor-foldable-dark-brown-50557497/' },
  { id: 'tarno', category: 'garden', type: 'outdoor', store: 'IKEA', name: 'TÄRNÖ table and 2 chairs', size: 'Table 55 × 54 cm', width: 55, material: 'Acacia, steel legs', price: 2190,
    img: 'assets/img/products/tarno.webp',
    url: 'https://www.ikea.com/th/en/p/taernoe-table-2-chairs-outdoor-black-light-brown-stained-s49898416/' },
  { id: 'ntable', category: 'garden', type: null, store: 'IKEA', name: 'NÄMMARÖ outdoor table', size: '75 × 63 cm', width: 75, material: 'Acacia', price: 2590,
    img: 'assets/img/products/ntable.webp',
    url: 'https://www.ikea.com/th/en/p/naemmaroe-table-outdoor-light-brown-stained-00511204/' },
  { id: 'lounge', category: 'garden', type: null, store: 'IKEA', name: 'NÄMMARÖ lounge chair', size: '69 × 78 cm', width: 69, material: 'Acacia', price: 2790,
    img: 'assets/img/products/lounge.webp',
    url: 'https://www.ikea.com/th/en/p/naemmaroe-lounge-chair-outdoor-light-brown-stained-20510345/' },
  { id: 'bench', category: 'garden', type: null, store: 'IKEA', name: 'NÄMMARÖ bench with backrest', size: '106 × 62 cm', width: 106, material: 'Acacia', price: 3790,
    img: 'assets/img/products/bench.webp',
    url: 'https://www.ikea.com/th/en/p/naemmaroe-bench-with-backrest-outdoor-light-brown-stained-50510339/' },
  { id: 'nset', category: 'garden', type: 'outdoor', store: 'IKEA', name: 'NÄMMARÖ table and 2 chairs', size: 'Table 75 × 63 cm', width: 75, material: 'Acacia', price: 6490,
    img: 'assets/img/products/nset.webp',
    url: 'https://www.ikea.com/th/en/p/naemmaroe-table-2-chairs-w-armrests-outdoor-light-brown-stained-s99544578/' },

  // Lighting
  { id: 'flyghojd', category: 'lamp', type: 'lamp', store: 'IKEA', name: 'FLYGHÖJD floor lamp', size: 'Height 143 cm', width: 0, material: 'Steel, polyester shade', price: 1490,
    img: 'assets/img/products/flyghojd.webp',
    url: 'https://www.ikea.com/th/en/p/flyghoejd-floor-lamp-brass-beige-50574473/' },
  { id: 'arstid', category: 'lamp', type: 'lamp', store: 'IKEA', name: 'ÅRSTID floor lamp', size: 'Height 155 cm', width: 0, material: 'Steel, polyester shade', price: 1790,
    img: 'assets/img/products/arstid.webp',
    url: 'https://www.ikea.com/th/en/p/arstid-floor-lamp-brass-white-00321317/' },
  { id: 'lamp', category: 'lamp', type: 'lamp', store: 'IKEA', name: 'AKTERSPRING floor lamp', size: 'Height 162 cm', width: 0, material: 'Glass, brass-plated', price: 1990,
    img: 'assets/img/products/lamp.webp',
    url: 'https://www.ikea.com/th/en/p/akterspring-floor-lamp-opal-white-glass-brass-plated-30614314/' },
  { id: 'lauters', category: 'lamp', type: 'lamp', store: 'IKEA', name: 'LAUTERS floor lamp', size: 'Height 151 cm', width: 0, material: 'Ash, polyester shade', price: 2490,
    img: 'assets/img/products/lauters.webp',
    url: 'https://www.ikea.com/th/en/p/lauters-floor-lamp-ash-white-30405042/' },
  { id: 'stockholm', category: 'lamp', type: 'lamp', store: 'IKEA', name: 'STOCKHOLM 2025 floor lamp', size: 'Height 159 cm', width: 0, material: 'Brass-plated', price: 2990,
    img: 'assets/img/products/stockholm.webp',
    url: 'https://www.ikea.com/th/en/p/stockholm-2025-floor-lamp-white-textile-brass-plated-50585914/' },
  { id: 'varptross', category: 'lamp', type: 'lamp', store: 'IKEA', name: 'VARPTROSS floor lamp', size: 'Height 118 cm', width: 0, material: 'Bamboo', price: 2990,
    img: 'assets/img/products/varptross.webp',
    url: 'https://www.ikea.com/th/en/p/varptross-floor-lamp-bamboo-40595131/' },

  // Decor
  { id: 'padrag', category: 'decor', type: 'vase', store: 'IKEA', name: 'PÅDRAG vase, clear glass', size: 'Height 17 cm', width: 0, material: 'Glass', price: 49,
    img: 'assets/img/products/padrag.webp',
    url: 'https://www.ikea.com/th/en/p/padrag-vase-clear-glass-50470989/' },
  { id: 'kallarhals', category: 'decor', type: 'vase', store: 'IKEA', name: 'KÄLLARHALS vase, orange', size: 'Height 26 cm', width: 0, material: 'Glass', price: 299,
    img: 'assets/img/products/kallarhals.webp',
    url: 'https://www.ikea.com/th/en/p/kaellarhals-vase-orange-00583719/' },
  { id: 'pelarbjork', category: 'decor', type: 'vase', store: 'IKEA', name: 'PELARBJÖRK vase, white', size: 'Height 14 cm', width: 0, material: 'Stoneware', price: 299,
    img: 'assets/img/products/pelarbjork.webp',
    url: 'https://www.ikea.com/th/en/p/pelarbjoerk-vase-white-40607313/' },
  { id: 'tiphede', category: 'decor', type: 'rug', store: 'IKEA', name: 'TIPHEDE flatwoven rug', size: '120 × 180 cm', width: 120, material: 'Cotton', price: 399,
    img: 'assets/img/products/tiphede.webp',
    url: 'https://www.ikea.com/th/en/p/tiphede-rug-flatwoven-natural-black-00456759/' },
  { id: 'arende', category: 'decor', type: 'rug', store: 'IKEA', name: 'ÄRENDE high-pile rug, off-white', size: '160 × 230 cm', width: 160, material: 'Polypropylene', price: 1990,
    img: 'assets/img/products/arende.webp',
    url: 'https://www.ikea.com/th/en/p/aerende-rug-high-pile-off-white-90614976/' },
  { id: 'stoense', category: 'decor', type: 'rug', store: 'IKEA', name: 'STOENSE low-pile rug, off-white', size: '133 × 195 cm', width: 133, material: 'Polypropylene', price: 2490,
    img: 'assets/img/products/stoense.webp',
    url: 'https://www.ikea.com/th/en/p/stoense-rug-low-pile-off-white-90425527/' },
];

/* ข้อมูลเพิ่มเติมเฉพาะบางสินค้า */
const PRODUCT_EXTRAS = {
  kivik: {
    title: ['KIVIK 3-seat sofa', 'Tibbleby beige/grey'],
    facts: 'W 228 × D 95 × H 83 cm · Polyester fabric',
    photos: ['assets/img/products/kivik-2.webp', 'assets/img/products/kivik-3.webp', 'assets/img/products/kivik-4.webp'],
    dimensions: { across: 'Width 228 cm · Depth 95 cm', height: 'Height 83 cm' }
  },
  moroco: { badge: 'Converts to a bed' },
  jaxson: { badge: 'Reclines by hand' },
  jayden: { badge: 'Reclines by hand' }
};

/* คำอธิบายเมื่อแนะนำให้เปลี่ยนสินค้า  รูปแบบ 'ชิ้นเดิม>ชิ้นใหม่' */
const SWAP_NOTES = {
  'kivik>ovana': 'Almost the same width. Switches fabric for PVC faux leather: easy to wipe, but warmer to sit on.',
  'aomori>hol': 'Almost the same size. Switches to acacia with storage, without the glass top.',
  'chile>tarva': 'Same 5 ft mattress size. Switches rubberwood for pine.'
};

/* แบนเนอร์หน้าแรก */
const BANNERS = [
  { product: 'mtable', line: 'Oak veneer, 120 × 120 cm · Price checked 24 Dec 2026', was: 17900, color: '#F4EFE6' },
  { product: 'molano', line: 'Fabric sofa, 213 cm wide', was: 21990, color: '#EFF1EC' },
  { product: 'ovana', line: 'Easy-clean PVC faux leather, 226 cm wide', was: 12990, color: '#F3EDE8' }
];
