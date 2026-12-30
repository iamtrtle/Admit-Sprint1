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

/* ---------- ข้อมูลที่บันทึกบนเครื่องผู้ใช้ (ส่งให้ทีมเฉพาะคนที่ยินยอม ดู members.js) ---------- */
const STORAGE_KEY = 'admit-v1';

const emptyState = () => ({
  lang: (navigator.language || '').startsWith('th') ? 'th' : 'en',
  budget: null,      // บาท หรือ null ถ้ายังไม่ตั้ง
  user: null,        // { name, first, email, photo } หรือ null ถ้าไม่ได้ลงชื่อเข้าใช้
  share: null,       // { ok, at } คำตอบเรื่องความยินยอม หรือ null ถ้ายังไม่เคยตอบ
  sent: '',          // ข้อมูลชุดล่าสุดที่ส่งให้ทีมแล้ว
  withdrawn: [],     // อีเมลที่ถอนความยินยอมแล้ว แต่ยังส่งคำขอลบไม่สำเร็จ
  delivery: false,   // แสดงบรรทัดค่าส่งในสรุป
  likes: {},         // { id สินค้า: true } หัวใจ = สิ่งที่สนใจ
  cart: {},          // { id สินค้า: จำนวน } ตะกร้า = ตั้งใจซื้อ ใช้คิดงบ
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
  if (clean.user && saved.share && typeof saved.share.at === 'string') clean.share = { ok: saved.share.ok === true, at: saved.share.at };
  if (clean.share && typeof saved.sent === 'string') clean.sent = saved.sent;
  if (Array.isArray(saved.withdrawn)) clean.withdrawn = saved.withdrawn.filter((email) => typeof email === 'string');
  clean.delivery = saved.delivery === true;
  // เวอร์ชันก่อนมีรายการเดียว (wishlist) ให้ย้ายไปทั้งตะกร้าและสิ่งที่สนใจ
  for (const [id, qty] of Object.entries(saved.cart || saved.wishlist || {})) {
    if (PRODUCT_BY_ID[id] && Number.isInteger(qty) && qty > 0) clean.cart[id] = Math.min(qty, CONFIG.maxQuantity);
  }
  for (const id of Object.keys(saved.likes || saved.wishlist || {})) if (PRODUCT_BY_ID[id]) clean.likes[id] = true;
  for (const [to, from] of Object.entries(saved.swaps || {})) {
    if (clean.cart[to] && PRODUCT_BY_ID[from]) clean.swaps[to] = from;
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

// ลบข้อมูลทั้งหมด ถ้าเคยยินยอมไว้ ให้ขอทีมลบด้วย
const clearSaved = () => save({
  ...emptyState(), lang: state.lang,
  withdrawn: state.user && state.share && state.share.ok ? [...new Set([...state.withdrawn, state.user.email])] : state.withdrawn
});

// เปิดหลายแท็บพร้อมกัน ให้รายการตรงกันเสมอ
addEventListener('storage', (e) => {
  if (e.key !== STORAGE_KEY && e.key !== null) return;
  state = readState();
  listeners.forEach((fn) => fn());
});

/* ---------- หัวใจ (สิ่งที่สนใจ) และตะกร้า ---------- */
const isLiked = (id) => id in state.likes;
const toggleLike = (id) => {
  const likes = { ...state.likes };
  if (likes[id]) delete likes[id]; else likes[id] = true;
  save({ likes });
};

const inCart = (id) => id in state.cart;
const cartSize = () => Object.keys(state.cart).length;
const cartIsFull = () => !state.user && cartSize() >= CONFIG.guestCartLimit;
const addToCart = (id) => { if (!inCart(id)) save({ cart: { ...state.cart, [id]: 1 } }); };
const removeFromCart = (id) => {
  const cart = { ...state.cart }, swaps = { ...state.swaps };
  delete cart[id];
  delete swaps[id];
  save({ cart, swaps });
};

const setQuantity = (id, qty) => {
  if (!inCart(id)) return;
  save({ cart: { ...state.cart, [id]: Math.min(CONFIG.maxQuantity, Math.max(1, qty)) } });
};

// เปลี่ยนชิ้นหนึ่งเป็นอีกชิ้น โดยคงตำแหน่งและจำนวนไว้ (ถ้ามีชิ้นใหม่อยู่แล้วให้รวมจำนวน)
const replaceInCart = (from, to, swaps) => {
  const cart = {};
  for (const [id, qty] of Object.entries(state.cart)) {
    const key = id === from ? to : id;
    cart[key] = Math.min(CONFIG.maxQuantity, (cart[key] || 0) + qty);
  }
  save({ cart, swaps });
};
const swapTo = (from, to) => replaceInCart(from, to, { ...state.swaps, [to]: from });
const undoSwap = (to) => {
  const { [to]: from, ...swaps } = state.swaps;
  if (from) replaceInCart(to, from, swaps);
};

/* ---------- ร้านที่ขายรุ่นเดียวกัน ---------- */
// ร้านหลักอยู่ก่อน ตามด้วยแพลตฟอร์มที่ยืนยันแล้วว่ามีรุ่นนี้จริง (offers.js)
const sellersOf = (p) => [
  { full: STORES[p.store].full, label: p.store, badge: STORES[p.store], price: p.price, url: p.url, main: true },
  ...(OFFERS[p.id] || []).map((o) => {
    const template = CONFIG.affiliate[o.market];
    return { full: MARKETS[o.market].full, label: MARKETS[o.market].full, badge: MARKETS[o.market], price: o.price, approx: !!o.approx, checked: o.checked,
      url: template ? template.replace('{url}', encodeURIComponent(o.url)) : o.url };
  })
];

const seatsOf = (p) => p.seats || TYPE_SEATS[p.type] || 0;

/* ---------- งบ ---------- */
const summary = () => {
  const ids = Object.keys(state.cart);
  const pieces = ids.reduce((sum, id) => sum + state.cart[id], 0);
  const total = ids.reduce((sum, id) => sum + state.cart[id] * PRODUCT_BY_ID[id].price, 0);
  const hasBudget = state.budget !== null;
  return { ids, pieces, total, hasBudget, budget: state.budget, over: hasBudget && total > state.budget, gap: hasBudget ? Math.abs(total - state.budget) : 0 };
};

// ของประเภทเดียวกัน กว้างต่างกันไม่เกิน 15% คนละวัสดุ และถูกกว่า
const cheaperOption = (id) => {
  const p = PRODUCT_BY_ID[id];
  if (!p.type || !p.width) return null;
  return productsOfType(p.type)
    .filter((x) => x.price < p.price && !inCart(x.id) && x.material !== p.material && x.width && Math.abs(x.width - p.width) <= p.width * 0.15)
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
