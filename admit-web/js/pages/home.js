/* A1 หน้าหลัก + แบนเนอร์ + เตือนเมื่อเกินงบ */

/* แบนเนอร์: กดตรงไหนก็ไปหน้ารายละเอียดสินค้า (ที่นั่นมีลิงก์ไปร้านและแพลตฟอร์มอื่น)
 * ปัดด้วยนิ้วได้ และเลื่อนเองทุก CONFIG.bannerSeconds วินาที
 * หยุดเลื่อนเองเมื่อ: กำลังแตะหรือชี้เมาส์อยู่ กดปุ่มหยุด หรือผู้ใช้ปิดภาพเคลื่อนไหวในเครื่อง
 * ท้ายแถวมีสำเนาของชิ้นแรก เพื่อให้วนต่อได้โดยไม่ย้อนกลับ */
const Banner = {
  slide: 0,
  stopped: false,   // ผู้ใช้กดปุ่มหยุด
  touching: false,
  lang: '',

  track: () => $('#banner-track'),
  still: () => matchMedia('(prefers-reduced-motion: reduce)').matches,

  slideHTML(b, copy = false) {
    const p = PRODUCT_BY_ID[b.product];
    return `<article class="banner__slide" style="background:${b.color}" ${copy ? 'inert aria-hidden="true"' : ''}>
      <div class="banner__text">
        <span class="badge badge--white">${esc(t('Store promotion'))} · ${p.store}</span>
        <h2 class="banner__title"><a href="${productHref(p.id)}" draggable="false">${nameHTML(p.name)}</a></h2>
        <span class="banner__line">${esc(t(b.line))}</span>
        <div class="banner__buy">
          <span class="price price--large">${baht(p.price)}</span><s class="caption">${baht(b.was)}</s>
          <span class="button button--small" aria-hidden="true">${esc(t('See details and stores →'))}</span>
        </div>
      </div>
      <img class="banner__photo" src="${p.img}" alt="" draggable="false">
    </article>`;
  },

  render() {
    if (this.lang !== state.lang) {
      this.lang = state.lang;
      setHTML('#banner-track', BANNERS.map((b) => this.slideHTML(b)).join('') + this.slideHTML(BANNERS[0], true));
      this.jump(this.slide);
    }
    setHTML('#banner-dots', BANNERS.map((_, i) => `<button type="button" class="dot" data-action="banner" data-id="${i}"
      aria-label="${esc(t('Banner'))} ${i + 1}" aria-current="${i === this.slide}"><span></span></button>`).join('') +
      (this.still() ? '' : `<button type="button" class="banner__pause" data-action="banner-pause" data-id=""
        aria-label="${esc(t(this.stopped ? 'Play banner' : 'Pause banner'))}">${icon(this.stopped ? 'M8 5l11 7-11 7z' : 'M8 5v14M16 5v14')}</button>`));
  },

  // ไปทันทีโดยไม่มีแอนิเมชัน
  jump(i) { const el = this.track(); el.scrollTo({ left: i * el.clientWidth, behavior: 'instant' }); },

  go(i) {
    const el = this.track();
    el.scrollTo({ left: i * el.clientWidth, behavior: this.still() ? 'instant' : 'smooth' });
    this.wait();
  },

  // เริ่มนับเวลาใหม่
  wait() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      const box = $('#banner');
      const busy = this.stopped || this.touching || this.still() || document.hidden || $('#page-home').hidden ||
        document.body.classList.contains('is-landing') || box.matches(':hover') && matchMedia('(hover: hover)').matches || $(':focus-visible', box);
      if (busy) this.wait(); else this.go(this.slide + 1);
    }, CONFIG.bannerSeconds * 1000);
  },

  setup() {
    const el = this.track();
    let settle;
    el.addEventListener('scroll', () => {
      if (!el.clientWidth) return;
      const at = Math.round(el.scrollLeft / el.clientWidth), slide = at % BANNERS.length;
      if (slide !== this.slide) { this.slide = slide; this.render(); }
      clearTimeout(settle);
      // ถึงสำเนาชิ้นแรกแล้ว กลับไปชิ้นแรกจริง
      settle = setTimeout(() => { if (at === BANNERS.length && !this.touching) this.jump(0); }, 120);
    }, { passive: true });

    el.addEventListener('touchstart', () => { this.touching = true; }, { passive: true });
    for (const end of ['touchend', 'touchcancel']) {
      el.addEventListener(end, () => { this.touching = false; this.wait(); el.dispatchEvent(new Event('scroll')); }, { passive: true });
    }
    addEventListener('resize', () => this.jump(this.slide));
    this.wait();
  }
};

const homePage = {
  title: 'Home',

  enter() { Banner.jump(Banner.slide); Banner.wait(); },

  render() {
    const m = summary();
    show('#home-alert', m.over);
    if (m.over) {
      setText('#home-alert-gap', t('Over budget by {gap}', { gap: baht(m.gap) }));
      setText('#home-alert-text', t('Your wishlist totals {total} against a budget of {budget}', { total: baht(m.total), budget: baht(m.budget) }));
    }
    Banner.render();
    setHTML('#home-products', CONFIG.homeProducts.map((id) => PRODUCT_BY_ID[id])
      .map((x) => productCard(x, { facts: tFacts(x.size) + ' · ' + x.store })).join(''));
  },

  actions: {
    banner(id) { Banner.go(Number(id)); },
    'banner-pause'() { Banner.stopped = !Banner.stopped; Banner.render(); Banner.wait(); }
  },

  setup() { Banner.setup(); }
};
