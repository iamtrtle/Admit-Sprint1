/* ชิ้นส่วนที่ใช้ซ้ำหลายหน้า แต่ละฟังก์ชันคืนค่าเป็น HTML */

const HEART = 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z';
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
  const on = isWished(id), name = t(PRODUCT_BY_ID[id].name);
  return `<button type="button" class="heart" data-action="wish" data-id="${id}" aria-pressed="${on}"
    aria-label="${esc(t(on ? 'Remove from wishlist: {name}' : 'Add to wishlist: {name}', { name }))}">${icon(HEART)}</button>`;
};

const storeBadge = (store) => `<span class="store-badge" style="background:${store.color}" aria-hidden="true">${store.short}</span>`;

// ปุ่มไปหน้าสินค้าที่ร้าน (use case: Visit store)
const storeLink = (p, large = false) => `
  <a class="store-link${large ? ' store-link--large' : ''}" href="${esc(p.url)}" target="_blank" rel="noopener"
    ${large ? '' : `aria-label="${esc(noArrow(t('Go to the product page at {store} ↗', { store: p.store })) + ' ' + t(p.name))}"`}>
    ${storeBadge(STORES[p.store])}${withArrow(large ? t('Go to the product page at {store} ↗', { store: p.store }) : p.store + ' ↗')}</a>`;

// ลิงก์ค้นหารุ่นเดียวกันบน Shopee / Lazada  ถ้าตั้ง CONFIG.affiliate ไว้จะเป็นลิงก์ค่านายหน้า
const MARKETS = {
  shopee: { full: 'Shopee', short: 'SP', color: '#B93A1B', search: 'https://shopee.co.th/search?keyword=' },
  lazada: { full: 'Lazada', short: 'LZ', color: '#1A1F7A', search: 'https://www.lazada.co.th/catalog/?q=' }
};
const marketUrl = (key, p) => {
  const url = MARKETS[key].search + encodeURIComponent(STORES[p.store].full + ' ' + p.name.split(',')[0]);
  const template = CONFIG.affiliate[key];
  return template ? template.replace('{url}', encodeURIComponent(url)) : url;
};
const marketLinks = (p) => Object.entries(MARKETS).map(([key, m]) => `
  <a class="store-link" href="${esc(marketUrl(key, p))}" target="_blank" rel="noopener sponsored">
    ${storeBadge(m)}${withArrow(t('Search on {store} ↗', { store: m.full }))}</a>`).join('');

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
    </div>
  </article>`;

const pill = (label, on, action, id) =>
  `<button type="button" class="pill" aria-pressed="${on}" data-action="${action}" data-id="${esc(id)}">${esc(label)}</button>`;
