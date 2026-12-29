/* A9 ตะกร้า: ปรับจำนวน รวมราคา เตือนเกินงบ และแนะนำของที่ถูกกว่า */
const cartPage = {
  title: 'Cart',

  // รายการแนะนำสูงสุด 3 ชิ้น: ที่เปลี่ยนไปแล้วก่อน ตามด้วยที่ประหยัดได้มากที่สุด
  alternatives(ids) {
    const done = Object.entries(state.swaps).map(([to, from]) => ({ from, to, done: true }));
    const open = ids.filter((id) => !state.swaps[id]).map((id) => ({ from: id, to: (cheaperOption(id) || {}).id, done: false })).filter((x) => x.to)
      .map((x) => ({ ...x, saves: (PRODUCT_BY_ID[x.from].price - PRODUCT_BY_ID[x.to].price) * state.cart[x.from] }))
      .sort((a, b) => b.saves - a.saves);
    // ของที่จะเปลี่ยนไปหาต้องไม่ซ้ำกัน
    const unique = open.filter((x, i) => open.findIndex((y) => y.to === x.to) === i);
    return { done, open: unique.slice(0, Math.max(0, 3 - done.length)) };
  },

  overTip(open, gap) {
    if (!open.length) return 'Try removing an item or adjusting your budget.';
    if (Math.max(...open.map((x) => x.saves)) >= gap) return 'Swapping one item below can get you back within budget';
    if (open.reduce((sum, x) => sum + x.saves, 0) >= gap) return 'Swap some of the items below to get back within budget';
    return 'Swapping every item below still leaves you over. Try adjusting your budget.';
  },

  render() {
    const m = summary(), { done, open } = this.alternatives(m.ids);

    setText('#cart-count', t('{n} items ({p} pieces) · Reference prices from store websites, Oct–Dec 2026, may change with promotions', { n: m.ids.length, p: m.pieces }));
    // ผู้เยี่ยมชมมีจำนวนจำกัด
    show('#cart-limit', !state.user);
    setText('#cart-limit-text', t(cartIsFull() ? 'Guest cart is full: {n} of {max} items' : 'Guest cart: {n} of {max} items', { n: m.ids.length, max: CONFIG.guestCartLimit }));
    $('#cart-limit').classList.toggle('is-full', cartIsFull());
    show('#cart-empty', !m.ids.length);
    show('#cart-items', m.ids.length > 0);
    setHTML('#cart-items', m.ids.map((id) => {
      const p = PRODUCT_BY_ID[id], qty = state.cart[id], name = t(p.name);
      const step = (action, sign, label, off) => `<button type="button" data-action="${action}" data-id="${id}" aria-label="${esc(t(label, { name }))}" ${off ? 'aria-disabled="true"' : ''}>${sign}</button>`;
      return `<li class="row wish-row">
        <img class="thumb" src="${p.img}" alt="">
        <div class="row__text"><a class="product-name" href="${productHref(id)}">${nameHTML(p.name)}</a>
          <span class="caption">${esc(tFacts(p.size + ' · ' + p.material))}${qty > 1 ? ` · ${qty} × ${baht(p.price)}` : ''}</span></div>
        <div class="wish-row__store">${storeLink(p)}</div>
        <div class="stepper" role="group" aria-label="${esc(t('Quantity: {name}', { name }))}">
          ${step('less', '−', 'One fewer: {name}', qty <= 1)}<span aria-live="polite">${qty}</span>${step('more', '+', 'One more: {name}', qty >= CONFIG.maxQuantity)}</div>
        <span class="price wish-row__price">${baht(p.price * qty)}</span>
        <button type="button" class="round" data-action="remove" data-id="${id}" aria-label="${esc(t('Remove from cart: {name}', { name }))}">✕</button>
      </li>`;
    }).join(''));

    setText('#sum-label', t('Price of {p} pieces', { p: m.pieces }));
    setText('#sum-price', baht(m.total));
    setText('#sum-budget', m.hasBudget ? t('{budget} · Edit', { budget: baht(m.budget) }) : t('Set budget'));
    show('#sum-delivery', state.delivery);
    setText('#sum-total', baht(m.total));
    $('#sum-total').classList.toggle('is-over', m.over);

    show('#sum-bar', m.hasBudget);
    $('#sum-bar').classList.toggle('is-over', m.over);
    $('#sum-bar span').style.width = m.hasBudget ? Math.min(100, (m.total / m.budget) * 100) + '%' : 0;
    show('#sum-over', m.over);
    show('#sum-under', m.hasBudget && !m.over);
    if (m.over) {
      setText('#sum-over-gap', t('Over budget by {gap}', { gap: baht(m.gap) }));
      setText('#sum-over-tip', t(this.overTip(open, m.gap)));
    } else if (m.hasBudget) setText('#sum-under', t('Within budget, {gap} left', { gap: baht(m.gap) }));

    show('#alternatives', done.length + open.length > 0);
    setHTML('#alternatives-list', [...done, ...open].map((x) => {
      const a = PRODUCT_BY_ID[x.from], b = PRODUCT_BY_ID[x.to], qty = state.cart[x.done ? x.to : x.from];
      const mat = materialOf(b);
      const note = SWAP_NOTES[x.from + '>' + x.to];
      return `<li class="alternative">
        <div class="alternative__from"><img class="thumb" src="${b.img}" alt=""><span class="caption">${esc(t('Instead of {from}', { from: t(a.name) + ' ' + baht(a.price) }))}</span></div>
        <div class="split"><a class="product-name" href="${productHref(b.id)}">${esc(t(b.name))} · ${b.store}</a><span class="price">${baht(b.price)}</span></div>
        <p>${esc(note ? t(note) : t('{a} instead of {b}', { a: tFacts(b.size + ' · ' + b.material), b: tFacts(a.size + ' · ' + a.material) }))}</p>
        <div class="split"><strong class="is-good">${esc(t('Save {save}', { save: baht((a.price - b.price) * qty) }))}</strong>
          <span class="alternative__actions"><a href="${mat ? materialHref(mat) : '#/materials/up'}">${esc(t('Compare materials'))}</a>
          <button type="button" class="button button--mini" data-action="${x.done ? 'unswap' : 'swap'}" data-id="${x.done ? x.to : x.from + '>' + x.to}">${esc(t(x.done ? 'Use original' : 'Swap'))}</button></span></div>
      </li>`;
    }).join(''));
  },

  actions: {
    more(id) { setQuantity(id, state.cart[id] + 1); },
    less(id) { setQuantity(id, state.cart[id] - 1); },
    remove(id) { removeFromCart(id); $('#cart-title').focus(); },
    swap(id) { swapTo(...id.split('>')); },
    unswap(id) { undoSwap(id); }
  }
};
