/* ชิ้นส่วนที่ใช้ซ้ำหลายหน้า แต่ละฟังก์ชันคืนค่าเป็น HTML */

const HEART = 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z';
const CART = 'M3 4h2l2.4 11h10.2L20 7H6M9 20a1 1 0 1 0 0-.01M16.5 20a1 1 0 1 0 0-.01';
const icon = (path, className = 'icon') => `<svg class="${className}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;

// ลูกศรออกไปเว็บอื่น ใช้ SVG เพราะ iPhone เปลี่ยน ↗ เป็นอีโมจิ
const withArrow = (text) => esc(text).replace(/ ?↗/, icon('M7 17L17 7M9 7h8v8', 'icon icon--out'));
const noArrow = (text) => text.replace(/ ?↗/, '');

// ไม่ให้ "3 ที่นั่ง" ถูกตัดกลางคำ
const nameHTML = (name) => esc(t(name)).replace(/\d ที่นั่ง|\d-seat/, '<span class="nowrap">$&</span>');

const materialLink = (id) => {
  const m = MATERIAL_BY_ID[id], name = esc(t(materialName(id)));
  return m ? `<a href="${materialHref(m)}">${name}</a>` : name;
};

// ส่วนที่เป็นไม้แต่ชื่อวัสดุหลักยังไม่ได้บอก เช่น โซฟาผ้าที่โครงเป็นไม้ยางพารา
const woodNote = (p) => {
  const isWood = (id) => MATERIAL_BY_ID[id] && MATERIAL_BY_ID[id].groups.some((g) => g === 'wood' || g === 'board');
  const part = partsOf(p).slice(1).find(([, ids]) => ids.some(isWood));
  return part ? `${t(part[0])}: ${part[1].filter(isWood).map((id) => t(materialName(id))).join(', ')}` : '';
};

const productHref = (id) => '#/product/' + id;

const heartButton = (id) => {
  const on = isLiked(id), name = t(PRODUCT_BY_ID[id].name);
  return `<button type="button" class="heart" data-action="like" data-id="${id}" aria-pressed="${on}"
    aria-label="${esc(t(on ? 'Remove from wishlist: {name}' : 'Add to wishlist: {name}', { name }))}">${icon(HEART)}</button>`;
};

const storeBadge = (store) => `<span class="store-badge" style="background:${store.color}" aria-hidden="true">${store.short}</span>`;

// ปุ่มใส่ตะกร้า  small = เฉพาะไอคอน (ใช้ในตาราง)
const cartButton = (id, small = false) => {
  const on = inCart(id), name = t(PRODUCT_BY_ID[id].name);
  return `<button type="button" class="${small ? 'round cart-icon' : 'cart-button'}" data-action="cart" data-id="${id}" aria-pressed="${on}"
    aria-label="${esc(t(on ? 'Remove from cart: {name}' : 'Add to cart: {name}', { name }))}">${icon(on ? 'M5 12l5 5 9-10' : CART)}${small ? '' : esc(t(on ? 'In cart' : 'Add to cart'))}</button>`;
};

// ปุ่มไปหน้าสินค้าของร้าน (use case: Visit store)
const sellerLink = (p, seller, large = false) => `
  <a class="store-link${large ? ' store-link--large' : ''}" href="${esc(seller.url)}" target="_blank" rel="noopener${seller.main ? '' : ' sponsored'}"
    ${large ? '' : `aria-label="${esc(noArrow(t('Go to the product page at {store} ↗', { store: seller.label })) + ' ' + t(p.name))}"`}>
    ${storeBadge(seller.badge)}${withArrow(large ? t('Go to the product page at {store} ↗', { store: seller.label }) : seller.label + ' ↗')}</a>`;
const storeLink = (p, large = false) => sellerLink(p, sellersOf(p)[0], large);

const sellerPrice = (s) => (s.approx ? t('about {p}', { p: baht(s.price) }) : baht(s.price));

const productCard = (p, { facts, withStore = false, badge = '', note = woodNote(p) }) => `
  <article class="card product-card">
    <div class="product-card__photo">
      <a href="${productHref(p.id)}" tabindex="-1" aria-hidden="true"><img src="${p.img}" alt="" loading="lazy"></a>
      ${badge ? `<span class="badge badge--white">${esc(badge)}</span>` : ''}
      ${heartButton(p.id)}
    </div>
    <div class="product-card__body">
      <a class="product-name" href="${productHref(p.id)}">${nameHTML(p.name)}</a>
      <span class="caption">${esc(facts)}</span>
      ${note ? `<span class="caption">${esc(note)}</span>` : ''}
      <div class="product-card__buy"><span class="price">${baht(p.price)}</span>${withStore ? storeLink(p) : ''}</div>
      ${cartButton(p.id)}
    </div>
  </article>`;

const pill = (label, on, action, id) =>
  `<button type="button" class="pill" aria-pressed="${on}" data-action="${action}" data-id="${esc(id)}">${esc(label)}</button>`;
