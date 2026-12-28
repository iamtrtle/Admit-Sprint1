/* A4 เทียบราคาสินค้าประเภทเดียวกัน พร้อมขนาด
 * กติกา: เรียงตามราคาหรือขนาดเท่านั้น ร้านจ่ายเงินเพื่อขึ้นก่อนในหน้านี้ไม่ได้ */
const pricesPage = {
  title: 'Compare prices',
  sort: 'low',
  anySize: false,

  enter() { this.sort = 'low'; this.anySize = false; },
  keep() { return { sort: this.sort, anySize: this.anySize }; },
  restore(view) { Object.assign(this, view); },

  // ช่วงความกว้างที่ถือว่า "ขนาดใกล้เคียง"
  sizeRange(type, products) {
    if (type === 'sofa') return [200, 230];
    const widths = products.map((p) => p.width).filter(Boolean).sort((a, b) => a - b);
    const middle = widths[Math.floor(widths.length / 2)] || 0;
    return [Math.floor(middle * 0.085) * 10, Math.ceil(middle * 0.115) * 10];
  },

  render(arg) {
    const type = TYPES[arg] ? arg : 'sofa', sofa = type === 'sofa';
    const all = productsOfType(type);
    const [from, to] = this.sizeRange(type, all);
    const similar = all.filter((p) => p.width && p.width >= from && p.width <= to);
    const bySize = similar.length > 1;
    const list = [...(bySize && !this.anySize ? similar : all)].sort((a, b) => (this.sort === 'width' ? b.width - a.width : a.price - b.price));
    const stores = new Set(list.map((p) => p.store)).size;

    setText('#prices-title', sofa ? t('Compare similar-sized sofas across stores') : t('Compare prices: {t}', { t: t(TYPES[type]) }));
    setText('#prices-sub', t('{t} · {n} models from {s} · We show the full picture, you decide what is worth it',
      { t: t(sofa ? '3-seat sofas' : TYPES[type]), n: list.length, s: t(stores === 1 ? '1 store' : '{s} stores', { s: stores }) }));

    setHTML('#prices-type', Object.entries(TYPES).map(([id, name]) => `<option value="${id}" ${id === type ? 'selected' : ''}>${esc(t(name))}</option>`).join(''));
    show('#prices-sizes', bySize);
    setHTML('#prices-size-pills', pill(t('Similar ({a}–{b} cm wide) · {n}', { a: from, b: to, n: similar.length }), !this.anySize, 'size', 'similar') +
      pill(t('Any size (price only) · {n}', { n: all.length }), this.anySize, 'size', 'any'));
    setHTML('#prices-sort-pills', pill(t('Lowest price'), this.sort === 'low', 'sort', 'low') +
      (sofa ? pill(t('Price per seat'), this.sort === 'seat', 'sort', 'seat') : '') +
      (bySize ? pill(t('Width'), this.sort === 'width', 'sort', 'width') : ''));

    const lowest = Math.min(...list.map((p) => p.price)), widest = Math.max(...list.map((p) => p.width));
    const badge = (p) => (p.price === lowest ? 'Lowest price' : (PRODUCT_EXTRAS[p.id] || {}).badge || (bySize && p.width === widest ? 'Widest in this group' : ''));
    const cell = (label, content, className = '') => `<td role="cell" class="${className}" data-label="${esc(t(label))}">${content}</td>`;

    // วัสดุหลัก ตามด้วยส่วนอื่น กดชื่อเพื่อดูข้อดีข้อเสีย
    const materials = (p) => partsOf(p).map(([part, ids], i) => (i ? `<span class="compare__part">${esc(t(part))}: ${ids.map(materialLink).join(', ')}</span>` : ids.map(materialLink).join(', '))).join('');

    setHTML('#prices-head', ['Product', 'Store', 'Size (cm)', 'Material', 'Price', ...(sofa ? ['Per seat'] : []), 'Buy at', 'Wishlist']
      .map((h) => `<th role="columnheader" scope="col" class="${h === 'Price' || h === 'Per seat' ? 'is-number' : ''}">${h === 'Wishlist' ? `<span class="sr-only">${esc(t(h))}</span>` : esc(t(h))}</th>`).join(''));
    setHTML('#prices-rows', list.map((p) => `
      <tr role="row" class="${p.price === lowest ? 'is-lowest' : ''}">
        <td role="cell" class="compare__product"><img class="thumb" src="${p.img}" alt=""><div><a class="product-name" href="${productHref(p.id)}">${nameHTML(p.name)}</a>
          ${badge(p) ? `<span class="tag">${esc(t(badge(p)))}</span>` : ''}</div></td>
        ${cell('Store', STORES[p.store].full)}
        ${cell('Size (cm)', esc(tFacts(p.size).replace(/ (cm|ซม\.)$/, '')), 'nowrap')}
        ${cell('Material', materials(p))}
        ${cell('Price', `<span class="price">${baht(p.price)}</span>`, 'is-number')}
        ${sofa ? cell('Per seat', baht(Math.round(p.price / 3)), 'is-number') : ''}
        ${cell('Buy at', storeLink(p))}
        <td role="cell" class="compare__heart">${heartButton(p.id)}</td>
      </tr>`).join(''));
  },

  actions: {
    size(id) { pricesPage.anySize = id === 'any'; App.refresh(); },
    sort(id) { pricesPage.sort = id; App.refresh(); }
  },

  setup() {
    $('#prices-type').addEventListener('change', (e) => { location.hash = '#/prices/' + e.target.value; });
  }
};
