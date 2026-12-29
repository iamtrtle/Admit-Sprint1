/* วัสดุทั้งหมดในหน้าเทียบวัสดุ
 *   groups = กลุ่มที่แสดง (กลุ่มแรกคือกลุ่มที่ลิงก์จากหน้าอื่นจะพาไป)
 *   short  = ชื่อสั้นเมื่อใช้เป็นส่วนประกอบ, aka = คำอื่นที่คนอาจพิมพ์ค้นหา, note = ข้อควรรู้
 * สินค้าที่ใช้วัสดุแต่ละชนิดอยู่ใน parts.js */
const MATERIAL_GROUPS = { up: 'Upholstery', wood: 'Wood', board: 'Wood boards', floor: 'Flooring', top: 'Tabletops', other: 'Metal, glass, plastic' };

const MATERIALS = [
  {
    id: 'polyester', groups: ['up'], name: 'Polyester fabric', level: 'Mid price', indoor: true, outdoor: false,
    img: 'assets/img/materials/polyester.webp', photo: 'Material scan: ambientCG',
    pros: ['Durable, resists wrinkles', 'Cool to sit on, many colours'],
    cons: ['Collects dust and pet hair', 'Not proof against pet claws'],
    care: ['Vacuum every week', 'Wipe stains at once with a damp cloth'],
    example: 'KIVIK · IKEA ฿12,990'
  },
  {
    id: 'pu', groups: ['up'], name: 'PU faux leather', level: 'Mid to high price', indoor: true, outdoor: false,
    img: 'assets/img/materials/pu.webp', photo: 'Leather-look surface, sample scan: Poly Haven',
    pros: ['Soft feel, close to real leather', 'Easy to wipe clean'],
    cons: ['Warm after long sitting', 'Surface can peel after some years'],
    care: ['Wipe with a well-wrung damp cloth', 'Avoid sunlight and alcohol'],
    example: 'MILLBERGET chair · IKEA ฿2,990'
  },
  {
    id: 'pvc', groups: ['up'], name: 'PVC faux leather', level: 'Budget price', indoor: true, outdoor: false,
    img: 'assets/img/materials/pvc.webp', photo: 'Leather-look surface, sample scan: ambientCG',
    pros: ['Cheaper than fabric and PU', 'Waterproof, easy to wipe'],
    cons: ['Stiffer and warmer than PU', 'Turns brittle in long sunlight'],
    care: ['Use a soft brush and mild soapy water', 'Keep in a well-ventilated spot'],
    example: 'Ovana · Index ฿8,990'
  },
  {
    id: 'rattan', groups: ['up'], name: 'Synthetic rattan', level: 'Mid price', indoor: true, outdoor: true,
    img: 'assets/img/materials/rattan.webp', photo: 'Material scan: ambientCG',
    pros: ['Withstands sun and rain', 'Light and easy to move'],
    cons: ['Needs cushions for comfort', 'Weave collects dust'],
    care: ['Wash with mild soapy water', 'Bring fabric cushions in when it rains'],
    example: 'VITTSKÄR chair · IKEA ฿4,950'
  },
  {
    id: 'acacia', groups: ['wood','top'], name: 'Acacia', level: 'Mid price', indoor: true, outdoor: true,
    img: 'assets/img/materials/acacia.webp', photo: 'Close-up of real wood: ASKHOLMEN · IKEA',
    pros: ['Dense and strong', 'Handles outdoor use when sealed'],
    cons: ['Heavier than pine', 'Colour greys without sealer'],
    care: ['Apply wood sealer from time to time', 'Wipe dry after rain'],
    example: 'HOL storage table · IKEA ฿2,290'
  },
  {
    id: 'pine', groups: ['wood'], name: 'Pine', level: 'Budget price', indoor: true, outdoor: false,
    img: 'assets/img/materials/pine.webp', photo: 'Material scan: Poly Haven',
    pros: ['Light and affordable', 'Easy to paint or stain'],
    cons: ['Soft, dents and scratches easily', 'Yellows over time'],
    care: ['Wipe with a dry or slightly damp cloth', 'Keep away from standing water'],
    example: 'TARVA bed frame · IKEA ฿3,290'
  },
  {
    id: 'rubberwood', groups: ['wood'], name: 'Rubberwood', level: 'Mid price', indoor: true, outdoor: false,
    img: 'assets/img/materials/rubberwood.webp', photo: 'Close-up of real wood: Muguet chair · Index',
    pros: ['Hard with an even grain', 'Made from retired rubber trees'],
    cons: ['Can swell or mould when damp', 'Not for outdoor use'],
    care: ['Wipe with a well-wrung cloth', 'Keep the room ventilated'],
    example: 'Chile bed · Index ฿9,990'
  },
  {
    id: 'oak', groups: ['wood','top'], name: 'Oak veneer', level: 'Mid price', indoor: true, outdoor: false,
    img: 'assets/img/materials/oak.webp', photo: 'Material scan: Poly Haven',
    pros: ['Looks like solid oak for less', 'Less likely to warp than solid wood'],
    cons: ['Thin top layer, hard to sand', 'Edges can lift when wet'],
    care: ['Use coasters and wipe spills quickly', 'Avoid harsh cleaners'],
    example: 'Muguet dining table · Index ฿12,900'
  },
  {
    id: 'birch', groups: ['wood'], name: 'Birch', level: 'Mid price', indoor: true, outdoor: false,
    img: 'assets/img/materials/birch.webp', photo: 'Close-up of real wood: LISABO · IKEA',
    pros: ['Hard and strong for legs and chairs', 'Light, even colour'],
    cons: ['Yellows with age and sunlight', 'Not for damp or outdoor use'],
    care: ['Wipe with a well-wrung cloth', 'Keep out of strong sunlight'],
    example: 'LISABO dining set · IKEA'
  },
  {
    id: 'ash', groups: ['wood', 'top'], name: 'Ash', level: 'Mid to high price', indoor: true, outdoor: false,
    img: 'assets/img/materials/ash.webp', photo: 'Material scan: Poly Haven',
    pros: ['Tough and springy, handles knocks', 'Clear, attractive grain'],
    cons: ['Not for damp or outdoor use', 'Veneered pieces cannot be sanded much'],
    care: ['Wipe with a well-wrung cloth', 'Wipe spills at once'],
    example: 'LAUTERS floor lamp · IKEA'
  },
  {
    id: 'bamboo', groups: ['wood'], name: 'Bamboo', level: 'Budget to mid price', indoor: true, outdoor: false,
    img: 'assets/img/materials/bamboo.webp', photo: 'Material scan: Poly Haven',
    pros: ['Light but strong', 'Grows back quickly'],
    cons: ['Can mould if it stays damp', 'Can crack in very dry air or strong sun'],
    care: ['Dust with a dry or slightly damp cloth', 'Keep the room ventilated'],
    example: 'VARPTROSS floor lamp · IKEA'
  },
  {
    id: 'hardwood', groups: ['wood'], name: 'Hardwood (type not stated)', level: 'Depends on the wood', indoor: true, outdoor: false,
    img: 'assets/img/materials/hardwood.webp', photo: 'Sample wood only, not the actual type · ambientCG',
    note: 'The store page only says “hardwood” or “solid wood”. We do not guess the type.', aka: 'solid wood ไม้จริง ไม้เนื้อแข็ง',
    pros: ['Strong enough for sofa frames', 'Holds screws better than particleboard'],
    cons: ['The store does not say which wood it is', 'Hard to compare quality or termite resistance'],
    care: ['Ask the store for the wood type before you buy', 'Keep the frame dry and off damp floors'],
    example: 'Used in sofa frames'
  },
  {
    id: 'plywood', groups: ['board'], name: 'Plywood and layered wood', level: 'Mid price', indoor: true, outdoor: false,
    img: 'assets/img/materials/plywood.webp', photo: 'Edge of plywood, scan: ambientCG',
    aka: 'ไม้อัด veneer lumber',
    pros: ['Strong for its weight', 'Warps less than solid wood'],
    cons: ['Edges can split when wet', 'Usually hidden, so quality is hard to see'],
    care: ['Keep dry', 'Tighten screws once a year'],
    example: 'EKTORP sofa frame · IKEA'
  },
  {
    id: 'fibreboard', groups: ['board'], name: 'Fibreboard (MDF)', level: 'Budget price', indoor: true, outdoor: false,
    img: 'assets/img/materials/fibreboard.webp', photo: 'Similar board surface, sample scan: ambientCG',
    aka: 'mdf ไม้เอ็มดีเอฟ',
    pros: ['Very smooth, good for painted doors', 'Even, with no knots'],
    cons: ['Swells when wet', 'Heavy, and screws can strip'],
    care: ['Wipe with a well-wrung cloth and dry at once', 'Keep off wet floors'],
    example: 'TANNFORSEN wash-stand · IKEA'
  },
  {
    id: 'laminate', groups: ['floor'], name: 'Laminate', level: 'Budget price', indoor: true, outdoor: false,
    img: 'assets/img/materials/laminate.webp', photo: 'Material scan: Poly Haven',
    pros: ['Wood look at a low price', 'Resists scratches, quick to install'],
    cons: ['Swells if water gets in', 'Can sound hollow underfoot'],
    care: ['Vacuum or use a nearly dry mop', 'Do not flood with water'],
    example: 'Good for bedrooms and living rooms'
  },
  {
    id: 'parquet', groups: ['floor'], name: 'Hardwood parquet', aka: 'ไม้ปาเก้ ปาเก้ ปาเก้ต์ ปาร์เก้ ปาร์เก', level: 'High price', indoor: true, outdoor: false,
    img: 'assets/img/materials/parquet.webp', photo: 'Material scan: Poly Haven',
    pros: ['Warm feel, long life', 'Can be sanded and refinished'],
    cons: ['Expensive to buy and install', 'Sensitive to water and termites'],
    care: ['Sweep often, nearly dry mop', 'Recoat when the finish wears'],
    example: 'Good for living rooms and bedrooms'
  },
  {
    id: 'tile', groups: ['floor'], name: 'Ceramic tile', level: 'Budget to mid price', indoor: true, outdoor: true,
    img: 'assets/img/materials/tile.webp', photo: 'Material scan: Poly Haven',
    pros: ['Waterproof and heat-proof', 'Cool underfoot, easy to clean'],
    cons: ['Slippery when wet if glossy', 'Grout lines collect dirt'],
    care: ['Mop with mild cleaner', 'Scrub the grout regularly'],
    example: 'Good for kitchens and bathrooms'
  },
  {
    id: 'stone', groups: ['floor'], name: 'Natural stone tile', level: 'High price', indoor: true, outdoor: true,
    img: 'assets/img/materials/stone.webp', photo: 'Material scan: Poly Haven',
    pros: ['Every piece looks different', 'Cool and very durable'],
    cons: ['Heavy and costly', 'Stains from acids if not sealed'],
    care: ['Use pH-neutral cleaner', 'Reseal as the supplier advises'],
    example: 'Good for entrances and living rooms'
  },
  {
    id: 'glass', groups: ['top', 'other'], name: 'Glass top', short: 'Glass', level: 'Mid price', indoor: true, outdoor: false,
    img: 'assets/img/materials/glass.webp', photo: 'Real photo: Aomori · Index',
    pros: ['Waterproof, wipes clean', 'Makes a small room feel lighter'],
    cons: ['Shows fingerprints and dust', 'Can chip or break on impact'],
    care: ['Wipe with glass cleaner', 'Avoid sudden heat and knocks'],
    example: 'Aomori coffee table · Index ฿9,990'
  },
  {
    id: 'particle', groups: ['board', 'top'], name: 'Particleboard', level: 'Budget price', indoor: true, outdoor: false,
    img: 'assets/img/materials/particle.webp', photo: 'Material scan: ambientCG',
    pros: ['Lowest price', 'Flat, even and light to move'],
    cons: ['Swells when wet', 'Screws loosen if moved often'],
    care: ['Wipe spills at once', 'Keep off damp floors'],
    example: 'BESTÅ TV bench · IKEA ฿3,300'
  },
  {
    id: 'aluminium', groups: ['other', 'top'], name: 'Powder-coated aluminium', level: 'Mid price', indoor: true, outdoor: true,
    img: 'assets/img/materials/aluminium.webp', photo: 'Real close-up of a coated frame',
    pros: ['Does not rust, light to move', 'Handles sun and rain'],
    cons: ['Feels hot in direct sun', 'Deep scratches show the metal'],
    care: ['Wash with mild soapy water', 'Do not use steel wool'],
    example: 'Good for balconies and wet areas'
  },
  {
    id: 'steel', groups: ['other'], name: 'Steel', level: 'Budget to mid price', indoor: true, outdoor: false,
    img: 'assets/img/materials/steel.webp', photo: 'Material scan: ambientCG',
    aka: 'iron metal เหล็ก โลหะ',
    pros: ['Very strong with thin legs', 'Easy to wipe clean'],
    cons: ['Rusts where the coating is scratched', 'Heavier than aluminium'],
    care: ['Wipe dry after spills', 'Touch up scratches early'],
    example: 'TROTTEN desk legs · IKEA'
  },
  {
    id: 'plastic', groups: ['other'], name: 'Polypropylene plastic', level: 'Budget price', indoor: true, outdoor: false,
    img: 'assets/img/materials/plastic.webp', photo: 'Material scan: ambientCG',
    aka: 'พลาสติก',
    pros: ['Waterproof, does not rust', 'Light and easy to wash'],
    cons: ['Scratches easily', 'Fades in long sunlight'],
    care: ['Wash with mild soapy water', 'Keep away from heat'],
    example: 'VESKEN shelf · IKEA'
  },
];
