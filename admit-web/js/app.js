/* เชื่อมทุกหน้าเข้าด้วยกัน: เส้นทาง เมนู ภาษา และปุ่มทั้งหมด */
const PAGES = {
  // ชื่อใน URL: [ไฟล์ที่ดูแล, id ของ section, เมนูที่ไฮไลต์]
  home: [homePage, 'page-home', 'home'],
  furniture: [furniturePage, 'page-furniture', 'furniture'],
  search: [furniturePage, 'page-furniture', 'furniture'],
  material: [furniturePage, 'page-furniture', 'furniture'],
  product: [productPage, 'page-product', 'furniture'],
  prices: [pricesPage, 'page-prices', 'compare'],
  materials: [materialsPage, 'page-materials', 'compare'],
  recommend: [recommendPage, 'page-recommend', 'recommend'],
  budget: [budgetPage, 'page-budget', ''],
  cart: [cartPage, 'page-cart', 'cart'],
  wishlist: [likesPage, 'page-likes', 'wishlist'],
  privacy: [privacyPage, 'page-privacy', '']
};

const App = {
  views: {},     // ตำแหน่งเลื่อนและตัวกรองของแต่ละหน้าที่เคยเปิด
  view: null,

  // '#/product/kivik' -> ['product', 'kivik']
  route() {
    const [name, ...rest] = location.hash.replace(/^#\/?/, '').split('/');
    let arg = rest.join('/');
    try { arg = decodeURIComponent(arg); } catch (e) { /* ใช้ตามที่พิมพ์มา */ }
    return [Object.hasOwn(PAGES, name) ? name : 'home', arg];
  },

  // เปิดหน้าใหม่
  // กดย้อนกลับ = คืนตัวกรองและตำแหน่งเลื่อนเดิม  คืนค่าเป็นจุดที่ควรย้ายโฟกัสไป
  open() {
    const [name, arg] = this.route(), [page, section] = PAGES[name];
    const before = this.view;
    if (before) this.views[before.key] = { scroll: scrollY, page: before.kept };
    let key = (history.state || {}).key;
    if (!key) { key = Date.now() + '-' + Math.random(); history.replaceState({ key }, ''); }
    const seen = this.views[key];
    $$('.page').forEach((el) => { el.hidden = el.id !== section; });
    document.body.dataset.page = name;
    this.closeMenu();
    $('#search-input').value = name === 'search' ? arg : '';
    if (page.enter) page.enter();
    if (seen && seen.page && page.restore) page.restore(seen.page);
    this.view = { key, name, kept: page.keep && page.keep() };
    this.refresh();
    scrollTo(0, seen ? seen.scroll : 0);
    const focus = !seen && page.arrive ? page.arrive(arg, before && before.name) : null;
    // มือถือ: เลื่อนแถบหมวดให้เห็นหมวดที่เลือก
    const tabs = $('#category-tabs'), tab = $('[aria-current]', tabs);
    if (tab) tabs.scrollLeft = tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2;
    return focus;
  },

  // วาดหน้าปัจจุบันใหม่ เรียกทุกครั้งที่ข้อมูลหรือภาษาเปลี่ยน
  refresh() {
    const [name, arg] = this.route(), [page, , menu] = PAGES[name];
    this.translate();
    setText('#like-number', Object.keys(state.likes).length);
    setText('#cart-number', cartSize());
    setText('#tab-cart-number', cartSize());
    $$('[data-menu]').forEach((el) => el.classList.toggle('is-active', el.dataset.menu === menu));
    $$('[data-action="lang"]').forEach((el) => el.setAttribute('aria-pressed', el.dataset.id === state.lang));
    const user = state.user;
    show('#topbar-guest', !user);
    show('#topbar-user', !!user);
    if (user) { $('#topbar-photo').src = userPhoto(); setText('#topbar-name', user.first); }
    $$('.tabbar a').forEach((el) => { if (el.dataset.menu === menu) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); });
    page.render(arg, name);
    if (this.view && page.keep) this.view.kept = page.keep();
    document.title = name === 'home' ? 'Admit' : ((name === 'product' && PRODUCT_BY_ID[arg] ? t(PRODUCT_BY_ID[arg].name) : t(page.title)) + ' · Admit');
  },

  // แปลข้อความที่เขียนไว้ใน index.html  (data-t = เนื้อหา, data-t-attr = แอตทริบิวต์)
  translate() {
    document.documentElement.lang = state.lang;
    $$('[data-t]').forEach((el) => {
      el.dataset.t = el.dataset.t || el.textContent.trim().replace(/\s+/g, ' ');
      el.textContent = t(el.dataset.t);
    });
    $$('[data-t-attr]').forEach((el) => {
      const originals = (el.originals = el.originals || {});
      for (const name of el.dataset.tAttr.split(' ')) {
        originals[name] = originals[name] || el.getAttribute(name);
        el.setAttribute(name, t(originals[name]));
      }
    });
  },

  /* ---------- ป๊อปอัปเลือกหมวด ---------- */
  openMenu() {
    setHTML('#menu-list', CATEGORIES.map((c) => `
      <a class="menu-item" href="#/furniture/${c.id}"><span class="menu-item__icon">${icon(c.icon)}</span>
        <strong>${esc(t(c.name))}</strong><span class="caption">${esc(t(c.sub))}</span>
        <span class="tag">${esc(t('{n} items', { n: productsInCategory(c.id).length }))}</span></a>`).join(''));
    show('#menu', true);
    $('#menu-button').setAttribute('aria-expanded', 'true');
  },
  closeMenu() {
    show('#menu', false);
    $('#menu-button').setAttribute('aria-expanded', 'false');
  },

  actions: {
    ...SignIn.actions,
    ...Members.actions,
    like: toggleLike,
    'skip-to-content'() { $('#main').focus(); },
    lang(id) { save({ lang: id }); },
    'flip-lang'() { save({ lang: state.lang === 'th' ? 'en' : 'th' }); },
    menu() { if ($('#menu').hidden) App.openMenu(); else App.closeMenu(); },
    'close-menu'() { App.closeMenu(); $('#menu-button').focus(); },
    // กดสองครั้งเพื่อยืนยัน กันลบโดยไม่ตั้งใจ
    clear() {
      const button = $('#clear-data');
      if (button.dataset.armed) {
        delete button.dataset.armed;
        button.dataset.t = 'Clear my saved data';
        clearSaved();
        Members.sync();
        App.open();
        return;
      }
      button.dataset.armed = '1';
      button.dataset.t = 'Press again to delete all saved data';
      App.translate();
      setTimeout(() => {
        if (!button.dataset.armed) return;
        delete button.dataset.armed;
        button.dataset.t = 'Clear my saved data';
        App.translate();
      }, 5000);
    }
  },

  start() {
    history.scrollRestoration = 'manual';
    // ทุกปุ่มใช้ data-action  ช่องติ๊กใช้ event change แยกต่างหาก
    const run = (el) => {
      const page = PAGES[this.route()[0]][0], { action, id } = el.dataset;
      const fn = (page.actions && page.actions[action]) || this.actions[action];
      if (fn) fn(id);
    };
    document.addEventListener('click', (e) => {
      const el = e.target.closest('[data-action]');
      if (el) { if (el.type !== 'checkbox' && el.getAttribute('aria-disabled') !== 'true') run(el); }
      if (!e.target.closest('#menu, #menu-button') || e.target.closest('#menu a')) this.closeMenu();
    });
    document.addEventListener('change', (e) => { if (e.target.matches('input[type=checkbox][data-action]')) run(e.target); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#menu').hidden) this.actions['close-menu'](); });

    $$('form.search').forEach((form) => form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = form.elements.q.value.trim();
      if (q) location.hash = '#/search/' + encodeURIComponent(q);
    }));

    new Set(Object.values(PAGES).map(([page]) => page)).forEach((page) => page.setup && page.setup());
    SignIn.setup();
    Members.setup();
    onChange(() => { this.refresh(); SignIn.render(); if (!$('#menu').hidden) this.openMenu(); });
    addEventListener('hashchange', () => { (this.open() || $('#main')).focus({ preventScroll: true }); });
    this.open();
    Landing.start();
  }
};

App.start();
