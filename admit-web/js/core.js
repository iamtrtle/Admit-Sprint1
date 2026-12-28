/* แกนกลางของเว็บ: ภาษา ข้อมูลที่บันทึกไว้ และการคำนวณงบ
 * ทุกหน้าเรียกใช้จากไฟล์นี้ */

/* ---------- ค้นหาข้อมูล ---------- */
const PRODUCT_BY_ID = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const MATERIAL_BY_ID = Object.fromEntries(MATERIALS.map((m) => [m.id, m]));
const productsOfType = (type) => PRODUCTS.filter((p) => p.type === type);
const productsInCategory = (id) => PRODUCTS.filter((p) => p.category === id);

// ชื่อวัสดุเมื่อใช้เป็นส่วนประกอบ เช่น 'Glass' แทน 'Glass top'
const materialName = (id) => (MATERIAL_BY_ID[id] ? MATERIAL_BY_ID[id].short || MATERIAL_BY_ID[id].name : OTHER_MATERIALS[id]);
const materialHref = (m) => `#/materials/${m.groups[0]}/${m.id}`;
const partsOf = (p) => PARTS[p.id] || [];
const materialIdsOf = (p) => [...new Set(partsOf(p).flatMap(([, ids]) => ids))];
const productsWith = (id) => PRODUCTS.filter((p) => materialIdsOf(p).includes(id));
// วัสดุหลักของสินค้า (null ถ้ายังไม่มีการ์ดวัสดุนั้น)
const materialOf = (p) => MATERIAL_BY_ID[((partsOf(p)[0] || [])[1] || [])[0]] || null;

/* ---------- ข้อมูลที่บันทึกบนเครื่องผู้ใช้ (ไม่มีการส่งออกไปไหน) ---------- */
const STORAGE_KEY = 'admit-v1';

const emptyState = () => ({
  lang: (navigator.language || '').startsWith('th') ? 'th' : 'en',
  budget: null,      // บาท หรือ null ถ้ายังไม่ตั้ง
  user: null,        // { name, first, email, photo } หรือ null ถ้าไม่ได้ลงชื่อเข้าใช้
  delivery: false,   // แสดงบรรทัดค่าส่งในสรุป
  wishlist: {},      // { id สินค้า: จำนวน }
  swaps: {}          // { id ชิ้นใหม่: id ชิ้นเดิม } ใช้ปุ่ม "ใช้ชิ้นเดิม"
});

const readState = () => {
  const clean = emptyState();
  let saved;
  try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch (e) { return clean; }
  if (!saved || typeof saved !== 'object') return clean;
  // ตรวจทุกค่า เพราะสินค้าอาจถูกลบไปแล้ว หรือข้อมูลเก่าอาจเสีย
  if (saved.lang === 'th' || saved.lang === 'en') clean.lang = saved.lang;
  if (Number.isInteger(saved.budget) && saved.budget > 0) clean.budget = saved.budget;
  // บัญชีตัวอย่างจากเวอร์ชันก่อนถูกตัดออก
  if (saved.user && !saved.user.demo && typeof saved.user.name === 'string' && typeof saved.user.email === 'string') {
    const { name, first, email, photo } = saved.user;
    clean.user = { name, first: String(first || name), email, photo: /^https:\/\//.test(photo) ? photo : '' };
  }
  clean.delivery = saved.delivery === true;
  for (const [id, qty] of Object.entries(saved.wishlist || {})) {
    if (PRODUCT_BY_ID[id] && Number.isInteger(qty) && qty > 0) clean.wishlist[id] = Math.min(qty, CONFIG.maxQuantity);
  }
  for (const [to, from] of Object.entries(saved.swaps || {})) {
    if (clean.wishlist[to] && PRODUCT_BY_ID[from]) clean.swaps[to] = from;
  }
  return clean;
};

let state = readState();
const listeners = [];
const onChange = (fn) => listeners.push(fn);

const save = (patch) => {
  state = { ...state, ...patch };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* โหมดส่วนตัว: จำไว้จนกว่าจะปิดแท็บ */ }
  listeners.forEach((fn) => fn());
};

const clearSaved = () => save({ ...emptyState(), lang: state.lang });

// เปิดหลายแท็บพร้อมกัน ให้รายการตรงกันเสมอ
addEventListener('storage', (e) => {
  if (e.key !== STORAGE_KEY && e.key !== null) return;
  state = readState();
  listeners.forEach((fn) => fn());
});

/* ---------- รายการที่อยากได้ ---------- */
const isWished = (id) => id in state.wishlist;

const toggleWish = (id) => {
  const wishlist = { ...state.wishlist }, swaps = { ...state.swaps };
  if (wishlist[id]) { delete wishlist[id]; delete swaps[id]; } else wishlist[id] = 1;
  save({ wishlist, swaps });
};

const setQuantity = (id, qty) => {
  if (!isWished(id)) return;
  save({ wishlist: { ...state.wishlist, [id]: Math.min(CONFIG.maxQuantity, Math.max(1, qty)) } });
};

// เปลี่ยนชิ้นหนึ่งเป็นอีกชิ้น โดยคงตำแหน่งและจำนวนไว้ (ถ้ามีชิ้นใหม่อยู่แล้วให้รวมจำนวน)
const replaceWish = (from, to, swaps) => {
  const wishlist = {};
  for (const [id, qty] of Object.entries(state.wishlist)) {
    const key = id === from ? to : id;
    wishlist[key] = Math.min(CONFIG.maxQuantity, (wishlist[key] || 0) + qty);
  }
  save({ wishlist, swaps });
};
const swapTo = (from, to) => replaceWish(from, to, { ...state.swaps, [to]: from });
const undoSwap = (to) => {
  const { [to]: from, ...swaps } = state.swaps;
  if (from) replaceWish(to, from, swaps);
};

/* ---------- งบ ---------- */
const summary = () => {
  const ids = Object.keys(state.wishlist);
  const pieces = ids.reduce((sum, id) => sum + state.wishlist[id], 0);
  const total = ids.reduce((sum, id) => sum + state.wishlist[id] * PRODUCT_BY_ID[id].price, 0);
  const hasBudget = state.budget !== null;
  return { ids, pieces, total, hasBudget, budget: state.budget, over: hasBudget && total > state.budget, gap: hasBudget ? Math.abs(total - state.budget) : 0 };
};

// ของประเภทเดียวกัน กว้างต่างกันไม่เกิน 15% คนละวัสดุ และถูกกว่า
const cheaperOption = (id) => {
  const p = PRODUCT_BY_ID[id];
  if (!p.type || !p.width) return null;
  return productsOfType(p.type)
    .filter((x) => x.price < p.price && !isWished(x.id) && x.material !== p.material && x.width && Math.abs(x.width - p.width) <= p.width * 0.15)
    .sort((a, b) => a.price - b.price)[0] || null;
};

/* ---------- ภาษา ---------- */
// ข้อความภาษาอังกฤษคือ key  คำแปลอยู่ใน js/data/th.js  ใส่ค่าด้วย {ชื่อ}
const t = (text, values = {}) => {
  const line = state.lang === 'th' && TH[text] !== undefined ? TH[text] : text;
  return line.replace(/\{(\w+)\}/g, (whole, key) => (key in values ? values[key] : whole));
};

// '226 × 86 cm · PVC faux leather' -> แปลทีละส่วน
const tFacts = (text) => {
  if (state.lang !== 'th') return text;
  if (TH[text] !== undefined) return TH[text];
  return text.split(' · ').map((part) => TH[part] || part.replace(/^Table /, 'โต๊ะ ').replace(/^Height /, 'สูง ').replace(/ cm$/, ' ซม.')).join(' · ');
};

/* ---------- ตัวช่วย ---------- */
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const baht = (n) => '฿' + n.toLocaleString('en-US');
const digits = (text) => Number(String(text).replace(/[^0-9]/g, ''));
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ใส่ HTML ใหม่โดยไม่ทำให้คนที่ใช้คีย์บอร์ดเสียตำแหน่งโฟกัส
const setHTML = (selector, html) => {
  const el = $(selector), active = document.activeElement;
  const key = el.contains(active) && active.dataset.action ? `[data-action="${active.dataset.action}"][data-id="${CSS.escape(active.dataset.id || '')}"]` : null;
  el.innerHTML = html;
  if (key) { const again = $(key, el); if (again) again.focus({ preventScroll: true }); }
};
const setText = (selector, text) => { $(selector).textContent = text; };
const show = (selector, visible) => { $(selector).hidden = !visible; };
