/* A4 เทียบราคาสินค้าประเภทเดียวกัน พร้อมขนาด และเทียบรุ่นเดียวกันหลายร้าน
 * กติกา: เรียงตามราคาหรือขนาดเท่านั้น ร้านจ่ายเงินเพื่อขึ้นก่อนในหน้านี้ไม่ได้ */
const pricesPage = {
  title: 'Compare prices',
  sort: 'low',
  view: 'similar',   // similar = ขนาดใกล้เคียง, any = ทุกขนาด, same = รุ่นเดียวกันหลายร้าน

  enter() { this.sort = 'low'; this.view = 'similar'; },
  keep() { return { sort: this.sort, view: this.view }; },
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
    const multi = all.filter((p) => sellersOf(p).length > 1);
    const view = this.view === 'same' && !multi.length ? 'similar' : this.view, same = view === 'same';
    const seats = all.some((p) => seatsOf(p) > 1);
    const perSeat = (r) => r.seller.price / (seatsOf(r.p) || 1);
    // หนึ่งแถว = สินค้าหนึ่งรุ่นในหนึ่งร้าน  โหมด same แสดงทุกร้านที่ขายรุ่นนั้น เรียงร้านถูกสุดก่อน
    const products = [...(same ? multi : bySize && view === 'similar' ? similar : all)]
      .sort((a, b) => (this.sort === 'width' ? b.width - a.width : this.sort === 'seat' ? a.price / (seatsOf(a) || 1) - b.price / (seatsOf(b) || 1) : a.price - b.price));
    const list = products.flatMap((p) => (same ? sellersOf(p).sort((a, b) => a.price - b.price) : [sellersOf(p)[0]]).map((seller) => ({ p, seller })));
    const stores = new Set(list.map((r) => r.seller.full)).size;

    setText('#prices-title', same ? t('Same model, price by store') : sofa ? t('Compare similar-sized sofas across stores') : t('Compare prices: {t}', { t: t(TYPES[type]) }));
    setText('#prices-sub', t('{t} · {n} models from {s} · We show the full picture, you decide what is worth it',
      { t: t(sofa ? '3-seat sofas' : TYPES[type]), n: products.length, s: t(stores === 1 ? '1 store' : '{s} stores', { s: stores }) }));

    show('#prices-approx', list.some((r) => r.seller.approx) || (!same && products.some((p) => sellersOf(p).some((x) => x.approx))));
    setHTML('#prices-type', Object.entries(TYPES).map(([id, name]) => `<option value="${id}" ${id === type ? 'selected' : ''}>${esc(t(name))}</option>`).join(''));
    show('#prices-sizes', bySize || multi.length > 0);
    setHTML('#prices-size-pills', (multi.length ? pill(t('Same model in several stores · {n}', { n: multi.length }), same, 'view', 'same') : '') +
      (bySize ? pill(t('Similar ({a}–{b} cm wide) · {n}', { a: from, b: to, n: similar.length }), view === 'similar', 'view', 'similar') : '') +
      pill(t('Any size (price only) · {n}', { n: all.length }), view === 'any' || (!bySize && !same), 'view', 'any'));
    setHTML('#prices-sort-pills', pill(t('Lowest price'), this.sort === 'low', 'sort', 'low') +
      (seats ? pill(t('Price per seat'), this.sort === 'seat', 'sort', 'seat') : '') +
      (bySize ? pill(t('Width'), this.sort === 'width', 'sort', 'width') : ''));

    const lowest = Math.min(...list.map((r) => r.seller.price)), widest = Math.max(...products.map((p) => p.width));
    const seatLabel = sofa ? 'Per seat' : 'Per seat (with table)';
    const isLowest = (r) => (same ? r.seller.price === Math.min(...sellersOf(r.p).map((x) => x.price)) : r.seller.price === lowest);
    const badge = ({ p, seller }) => (isLowest({ p, seller }) ? 'Lowest price' : (PRODUCT_EXTRAS[p.id] || {}).badge || (bySize && p.width === widest ? 'Widest in this group' : ''));
    const cell = (label, content, className = '') => `<td role="cell" class="${className}" data-label="${esc(t(label))}">${content}</td>`;

    // วัสดุหลัก ตามด้วยส่วนอื่น กดชื่อเพื่อดูข้อดีข้อเสีย
    const materials = (p) => partsOf(p).map(([part, ids], i) => (i ? `<span class="compare__part">${esc(t(part))}: ${ids.map(materialLink).join(', ')}</span>` : ids.map(materialLink).join(', '))).join('');

    setHTML('#prices-head', ['Product', 'Store', 'Size (cm)', 'Material', 'Price', ...(seats ? [seatLabel] : []), 'Buy at', 'Save']
      .map((h) => `<th role="columnheader" scope="col" class="${h === 'Price' || h === seatLabel ? 'is-number' : ''}">${h === 'Save' ? `<span class="sr-only">${esc(t(h))}</span>` : esc(t(h))}</th>`).join(''));
    // มีขายที่อื่นด้วยไหม
    const also = (p) => sellersOf(p).slice(1).map((x) => `<span class="compare__part">${esc(t('Also at {store}: {p}', { store: x.label, p: sellerPrice(x) }))}</span>`).join('');

    setHTML('#prices-rows', list.map(({ p, seller }) => `
      <tr role="row" class="${isLowest({ p, seller }) ? 'is-lowest' : ''}">
        <td role="cell" class="compare__product"><img class="thumb" src="${p.img}" alt=""><div><a class="product-name" href="${productHref(p.id)}">${nameHTML(p.name)}</a>
          ${badge({ p, seller }) ? `<span class="tag">${esc(t(badge({ p, seller })))}</span>` : ''}</div></td>
        ${cell('Store', seller.full)}
        ${cell('Size (cm)', esc(tFacts(p.size).replace(/ (cm|ซม\.)$/, '')), 'nowrap')}
        ${cell('Material', materials(p))}
        ${cell('Price', `<span class="price">${esc(sellerPrice(seller))}</span>`, 'is-number')}
        ${seats ? cell(seatLabel, baht(Math.round(perSeat({ p, seller }))), 'is-number') : ''}
        ${cell('Buy at', sellerLink(p, seller) + (same ? '' : also(p)))}
        <td role="cell" class="compare__heart">${heartButton(p.id)}${cartButton(p.id, true)}</td>
      </tr>`).join(''));
  },

  actions: {
    view(id) { pricesPage.view = id; App.refresh(); },
    sort(id) { pricesPage.sort = id; App.refresh(); }
  },

  setup() {
    $('#prices-type').addEventListener('change', (e) => { location.hash = '#/prices/' + e.target.value; });
  }
};
