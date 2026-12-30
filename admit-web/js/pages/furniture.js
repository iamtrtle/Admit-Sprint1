/* A2 เลือกดูตามหมวด (#/furniture/living) ผลการค้นหา (#/search/คำค้น)
 * และสินค้าทุกห้องที่ใช้วัสดุเดียวกัน (#/material/oak) */
const furniturePage = {
  title: 'Furniture',
  filters: null,

  enter() {
    this.filters = { min: '', max: '', stores: new Set(), mats: new Set(), sort: 'low', page: 0 };
    $('#filter-min').value = '';
    $('#filter-max').value = '';
    $('#filter-sort').value = 'low';
    this.togglePanel(false);
  },

  // จำตัวกรองไว้เมื่อผู้ใช้กดย้อนกลับ
  keep() { return this.filters; },
  restore(filters) {
    this.filters = filters;
    $('#filter-min').value = filters.min;
    $('#filter-max').value = filters.max;
    $('#filter-sort').value = filters.sort;
  },

  togglePanel(open) {
    $('#filter-panel').classList.toggle('is-open', open);
    $('#filter-toggle').setAttribute('aria-expanded', open);
  },

  search(query) {
    // ตัด s ท้ายคำอังกฤษ เพื่อให้ "sofas" เจอ "sofa"
    const words = query.toLowerCase().split(/\s+/).filter(Boolean).map((w) => w.replace(/([a-z]{3})s$/, '$1'));
    const matches = (facts) => {
      const text = facts.concat(facts.map((f) => TH[f] || '')).join(' ').toLowerCase();
      return words.length > 0 && words.every((w) => text.includes(w));
    };
    return {
      products: PRODUCTS.filter((p) => matches([p.name, p.size, ...p.material.split(', '), p.material, STORES[p.store].full,
        CATEGORIES.find((c) => c.id === p.category).name, p.type ? TYPES[p.type] : '', ...materialIdsOf(p).flatMap((id) => [materialName(id), (MATERIAL_BY_ID[id] || {}).aka || ''])])),
      materials: MATERIALS.filter((m) => matches([m.name, m.aka || '']))
    };
  },

  render(arg, route) {
    const f = this.filters, searching = route === 'search', byMaterial = route === 'material';
    const category = searching || byMaterial ? null : CATEGORIES.find((c) => c.id === arg) || CATEGORIES[0];
    const madeOf = byMaterial ? MATERIAL_BY_ID[arg] : null;
    const found = searching ? this.search(arg) : byMaterial ? { products: productsWith(arg), materials: madeOf ? [madeOf] : [] } : { products: productsInCategory(category.id), materials: [] };
    const pool = found.products;
    const heading = searching ? t('Results for “{q}”', { q: arg }) : byMaterial ? t('Products with {m}', { m: madeOf ? t(materialName(arg)) : arg }) : t(category.name);

    setText('#furniture-title', heading);
    setText('#furniture-crumb', heading);

    setHTML('#category-tabs', CATEGORIES.map((c) => `
      <a class="category-tab" href="#/furniture/${c.id}" ${c === category ? 'aria-current="page"' : ''}>${icon(c.icon)}<span>${esc(t(c.name))}</span></a>`).join(''));

    setHTML('#filter-stores', [...new Set(pool.map((p) => p.store))].map((s) => `
      <label class="check"><input type="checkbox" data-action="filter-store" data-id="${s}" ${f.stores.has(s) ? 'checked' : ''}>
        ${STORES[s].full} · ${pool.filter((p) => p.store === s).length}</label>`).join(''));

    // วัสดุที่มีจริงในหน้านี้ เรียงจากที่มีมากที่สุด
    const counts = {};
    pool.forEach((p) => materialIdsOf(p).forEach((id) => { counts[id] = (counts[id] || 0) + 1; }));
    const choices = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
    show('#filter-material-box', choices.length > 1);
    setHTML('#filter-materials', choices.map((id) => `
      <label class="check"><input type="checkbox" data-action="filter-material" data-id="${id}" ${f.mats.has(id) ? 'checked' : ''}>
        ${esc(t(materialName(id)))} · ${counts[id]}</label>`).join(''));
    const picked = [...f.mats], single = category && picked.length === 1 && MATERIAL_BY_ID[picked[0]];
    setHTML('#filter-everywhere', single ? `<a href="#/material/${single.id}">${esc(t('See {m} in every room →', { m: t(materialName(single.id)) }))}</a>` : '');

    const min = digits(f.min), max = digits(f.max);
    const list = pool.filter((p) => (!f.stores.size || f.stores.has(p.store)) && (!f.mats.size || materialIdsOf(p).some((id) => f.mats.has(id))) && p.price >= min && (!max || p.price <= max))
      .sort((a, b) => (f.sort === 'low' ? a.price - b.price : b.price - a.price));

    const stores = new Set(list.map((p) => p.store)).size;
    const count = list.length === 1 ? '1 item from 1 store' : stores === 1 ? '{n} items from 1 store' : '{n} items from {s} stores';
    setText('#furniture-count', t(count, { n: list.length, s: stores }));

    const pages = Math.ceil(list.length / CONFIG.itemsPerPage);
    const page = Math.min(f.page, Math.max(0, pages - 1));
    const start = page * CONFIG.itemsPerPage;
    // ถ้ากรองด้วยวัสดุ ให้บอกว่าวัสดุนั้นอยู่ส่วนไหนของสินค้า
    const wanted = byMaterial ? [arg] : picked;
    const partNote = (p) => partsOf(p).filter(([, ids]) => ids.some((id) => wanted.includes(id)))
      .map(([part, ids]) => `${t(part)}: ${ids.filter((id) => wanted.includes(id)).map((id) => t(materialName(id))).join(', ')}`).join(' · ') || woodNote(p);
    setHTML('#furniture-list', list.slice(start, start + CONFIG.itemsPerPage)
      .map((p) => productCard(p, { facts: tFacts(p.size + ' · ' + p.material), withStore: true, note: partNote(p) })).join(''));
    show('#furniture-none', list.length === 0);
    setText('#furniture-none', t(byMaterial && !pool.length ? 'No products in Admit use this material yet.' : 'No products match these filters. Try a wider price range or clear the filters.'));
    setText('#filter-done', t('Show {n} items', { n: list.length }));

    setHTML('#furniture-pages', pages > 1 ? Array.from({ length: pages }, (_, i) => `
      <button type="button" class="page-number" data-action="page" data-id="${i}" aria-label="${esc(t('Page {n}', { n: i + 1 }))}"
        ${i === page ? 'aria-current="page"' : ''}>${i + 1}</button>`).join('') : '');
    // จำนวนตัวกรองที่ใช้อยู่ แสดงบนปุ่ม "ตัวกรอง" ในมือถือ
    const active = (min ? 1 : 0) + (max ? 1 : 0) + f.stores.size + f.mats.size;
    show('#filter-count', active > 0);
    $('#filter-clear').disabled = !active;
    setText('#filter-count', active);
    show('#furniture-compare', !!category && category.id === 'living');

    show('#search-materials', found.materials.length > 0);
    setHTML('#search-materials-list', found.materials.map((m) =>
      `<a class="pill" href="${materialHref(m)}">${esc(t(m.name))}</a>`).join(''));
  },

  actions: {
    'toggle-filters'() {
      furniturePage.togglePanel(!$('#filter-panel').classList.contains('is-open'));
    },
    'filter-done'() { furniturePage.togglePanel(false); $('#filter-toggle').focus(); $('#furniture-title').scrollIntoView(); },
    'filter-material'(id) {
      const { mats } = furniturePage.filters;
      if (mats.has(id)) mats.delete(id); else mats.add(id);
      furniturePage.filters.page = 0;
      App.refresh();
    },
    page(id) { furniturePage.filters.page = Number(id); App.refresh(); $('#furniture-title').scrollIntoView({ block: 'nearest' }); },
    'filter-store'(id) {
      const { stores } = furniturePage.filters;
      if (stores.has(id)) stores.delete(id); else stores.add(id);
      furniturePage.filters.page = 0;
      App.refresh();
    },
    'clear-filters'() { const open = $('#filter-panel').classList.contains('is-open'); furniturePage.enter(); furniturePage.togglePanel(open); App.refresh(); }
  },

  setup() {
    const bind = (selector, event, key) => $(selector).addEventListener(event, (e) => {
      this.filters[key] = e.target.value;
      this.filters.page = 0;
      App.refresh();
    });
    bind('#filter-min', 'input', 'min');
    bind('#filter-max', 'input', 'max');
    bind('#filter-sort', 'change', 'sort');
  }
};
