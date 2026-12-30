/* A3 รายละเอียดสินค้า */
const productPage = {
  title: 'Product',
  shot: 0,
  dimensions: false,

  enter() { this.shot = 0; this.dimensions = false; },

  render(id) {
    const p = PRODUCT_BY_ID[id];
    show('#product-missing', !p);
    show('#product-view', !!p);
    if (!p) return;

    const extra = PRODUCT_EXTRAS[p.id] || {};
    const category = CATEGORIES.find((c) => c.id === p.category);
    const photos = [p.img, ...(extra.photos || [])];
    const title = extra.title || [p.name];

    setHTML('#product-crumb', `<a href="#/furniture/${category.id}">${esc(t(category.name))}</a> / ${esc(t(title[0]))}`);
    setHTML('#product-photo', `
      <img class="${this.shot ? 'is-cover' : ''}" src="${photos[this.shot]}" alt="${esc(t(p.name))}">
      ${this.dimensions ? `<div class="dim dim--width"><i></i>${esc(t(extra.dimensions.across))}</div>
        <div class="dim dim--height"><span>${esc(t(extra.dimensions.height))}</span><i></i></div>` : ''}`);
    setHTML('#product-shots', photos.length > 1 ? photos.map((src, i) => `
      <button type="button" class="shot" data-action="shot" data-id="${i}" aria-pressed="${!this.dimensions && i === this.shot}"
        aria-label="${esc(t('Photo'))} ${i + 1}"><img class="${i ? 'is-cover' : ''}" src="${src}" alt=""></button>`).join('') +
      (extra.dimensions ? pill(t('Show dimensions'), this.dimensions, 'dimensions', '') : '') : '');
    setText('#product-credit', t('Reference price from the store website, Oct–Dec 2026, may change with promotions · Product photos from {store}', { store: p.store }));

    setHTML('#product-badges', `<span class="badge badge--green">${esc(t(p.category === 'garden' ? 'Outdoor' : 'Indoor'))}</span><span class="badge">${esc(t(category.name))}</span>`);
    setHTML('#product-title', title.map(nameHTML).join('<br>'));
    setText('#product-facts', tFacts(extra.facts || p.size + ' · ' + p.material));
    setText('#product-price', baht(p.price));
    const seats = seatsOf(p);
    show('#product-per-seat', seats > 1);
    if (seats > 1) setText('#product-per-seat', t(p.type === 'sofa' ? '{p} per seat · {n} seats' : '{p} per seat, table included · {n} seats', { p: baht(Math.round(p.price / seats)), n: seats }));

    // รุ่นเดียวกันในแต่ละร้าน
    const sellers = sellersOf(p), others = sellers.length > 1, cheapest = Math.min(...sellers.map((x) => x.price));
    setHTML('#product-sellers', sellers.map((x) => `
      <li class="row"><span class="row__text"><strong>${esc(x.full)}</strong>
          <span class="caption">${esc(x.main ? t('Price from the store page') : x.approx ? t('From search results, {d}. Open to see the current price', { d: tFacts(x.checked) }) : t('Checked {d}', { d: tFacts(x.checked) }))}</span>
          ${others && x.price === cheapest ? `<span class="tag">${esc(t('Lowest price'))}</span>` : ''}</span>
        <span class="price">${esc(sellerPrice(x))}</span>${sellerLink(p, x)}</li>`).join(''));
    show('#product-no-offers', !others);
    show('#product-affiliate', others);

    // สินค้าประเภทเดียวกัน 3 ชิ้นที่ราคาใกล้ที่สุด
    const near = (p.type ? productsOfType(p.type) : productsInCategory(p.category)).filter((x) => x !== p)
      .sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price)).slice(0, 3).sort((a, b) => a.price - b.price);
    setText('#product-near-title', t(p.type === 'sofa' ? 'Other sofas of a similar size' : 'Other models like this'));
    setHTML('#product-near', near.map((x) => `
      <li class="row"><img class="thumb" src="${x.img}" alt="">
        <div class="row__text"><a class="product-name" href="${productHref(x.id)}">${nameHTML(x.name)}</a><span class="caption">${esc(tFacts(x.size + ' · ' + x.material))}</span></div>
        <span class="price">${baht(x.price)}</span>${storeLink(x)}</li>`).join(''));

    const liked = isLiked(p.id), added = inCart(p.id);
    setHTML('#product-actions', `
      <button type="button" class="button" data-action="cart" data-id="${p.id}" aria-pressed="${added}">${icon(added ? 'M5 12l5 5 9-10' : CART)}${esc(t(added ? 'In cart' : 'Add to cart'))}</button>
      <button type="button" class="button button--outline button--like" data-action="like" data-id="${p.id}" aria-pressed="${liked}">${icon(HEART)}${esc(t(liked ? 'In your wishlist' : 'Add to wishlist'))}</button>`);
    setHTML('#product-more', `<a href="${p.type ? '#/prices/' + p.type : '#/furniture/' + p.category}">${esc(t(p.type ? 'Compare with other models →' : 'See the whole category →'))}</a>`);

    setHTML('#product-parts', partsOf(p).map(([part, ids]) => `<div><dt>${esc(t(part))}</dt><dd>${ids.map(materialLink).join(', ')}</dd></div>`).join(''));
    show('#product-wood-note', materialIdsOf(p).includes('hardwood'));

    const m = materialOf(p);
    show('#product-material', !!m);
    if (m) {
      const name = state.lang === 'th' || /^(PU|PVC)/.test(m.name) ? t(m.name) : m.name.toLowerCase();
      const line = (label, list) => `<p><strong>${esc(t(label))}:</strong> ${list.map((x) => esc(t(x))).join(' · ')}</p>`;
      setHTML('#product-material', `<h2 class="heading-small">${esc(t('Is {m} right for you?', { m: name }))}</h2>
        ${line('Pros', m.pros)}${line('Cons', m.cons)}${line('Care', m.care)}
        <a href="${materialHref(m)}">${esc(t('Compare with other materials →'))}</a>`);
    }
  },

  actions: {
    shot(id) { productPage.shot = Number(id); productPage.dimensions = false; App.refresh(); },
    dimensions() { productPage.dimensions = !productPage.dimensions; productPage.shot = 0; App.refresh(); }
  }
};
