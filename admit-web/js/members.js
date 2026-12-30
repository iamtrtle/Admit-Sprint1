/* ข้อมูลสมาชิก: ส่งให้ทีม Admit เฉพาะคนที่ลงชื่อเข้าใช้และกดยินยอม
 *
 * ปลายทางคือ Netlify Forms (ฟอร์ม admit-members ใน index.html) ทีมเปิดดูได้ที่ Netlify > Forms
 * ส่ง 3 แบบ: join = เริ่มแบ่งปัน, update = รายการเปลี่ยน, withdraw = ถอนความยินยอม ให้ทีมลบข้อมูลของอีเมลนั้น
 * ถ้าส่งไม่สำเร็จ จะลองใหม่เมื่อเปิดเว็บครั้งหน้า */
const Members = {
  busy: false,
  failed: false,

  sharing: () => !!(state.user && state.share && state.share.ok),

  // ข้อมูลทั้งหมดที่ส่ง ถ้าเพิ่มช่อง ต้องเพิ่มในฟอร์มใน index.html และในหน้า #/privacy ด้วย
  snapshot() {
    const line = ([id, qty]) => `${PRODUCT_BY_ID[id].name} (${PRODUCT_BY_ID[id].store}) x${qty}`;
    const cart = Object.entries(state.cart);
    return {
      name: state.user.name,
      email: state.user.email,
      language: state.lang,
      budget: state.budget || '',
      cart: cart.map(line).join(' | '),
      cart_total: cart.reduce((sum, [id, qty]) => sum + PRODUCT_BY_ID[id].price * qty, 0),
      wishlist: Object.keys(state.likes).map((id) => `${PRODUCT_BY_ID[id].name} (${PRODUCT_BY_ID[id].store})`).join(' | '),
      consent_at: state.share.at
    };
  },

  async post(fields) {
    try {
      const res = await fetch('/', {
        method: 'POST',
        keepalive: true,   // ส่งต่อจนจบแม้ปิดหน้าไปแล้ว
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ 'form-name': 'admit-members', ...fields }).toString()
      });
      return res.ok;
    } catch (e) { return false; }
  },

  // ส่งทีละรายการ และส่งเฉพาะเมื่อมีอะไรเปลี่ยนจากครั้งก่อน
  async sync() {
    if (this.busy) return;
    const leaving = state.withdrawn[0];
    const data = !leaving && this.sharing() ? this.snapshot() : null, text = JSON.stringify(data);
    if (!leaving && (!data || text === state.sent)) return;
    this.busy = true;
    const ok = await this.post(leaving ? { event: 'withdraw', email: leaving } : { event: state.sent ? 'update' : 'join', ...data });
    this.busy = false;
    this.failed = !ok;
    if (!ok) { App.refresh(); return; }
    if (leaving) save({ withdrawn: state.withdrawn.filter((email) => email !== leaving) });
    else if (this.sharing() && state.user.email === data.email) save({ sent: text });
    this.sync();
  },

  choose(ok) {
    const was = this.sharing();
    save({
      share: { ok, at: new Date().toISOString() }, sent: '',
      withdrawn: was && !ok ? [...new Set([...state.withdrawn, state.user.email])] : state.withdrawn
    });
    this.sync();
  },

  // ถามหลังลงชื่อเข้าใช้ ปิดหน้าต่างโดยไม่เลือก = ไม่ส่ง
  ask() { $('#consent').showModal(); $('#consent-title').focus(); },

  render() {
    $('#share').checked = this.sharing();
    setText('#share-status', !this.sharing() ? t('Off. Your details stay on this device.')
      : this.failed ? t('Could not send yet. We will try again next time you open Admit.')
        : state.sent ? t('On. Your details have been sent to the team.') : t('Sending...'));
  },

  actions: {
    'consent-yes'() { $('#consent').close(); Members.choose(true); },
    'consent-no'() { $('#consent').close(); Members.choose(false); }
  },

  setup() {
    $('#consent').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close(); });
    $('#share').addEventListener('change', (e) => this.choose(e.target.checked));
    // ส่งครั้งเดียวตอนออกจากหน้า แทนการส่งทุกครั้งที่กด
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.sync(); });
    this.sync();
  }
};

const privacyPage = {
  title: 'Privacy',
  render() {
    show('#privacy-contact', !!CONFIG.teamEmail);
    setText('#privacy-contact', t('Contact the team: {email}', { email: CONFIG.teamEmail }));
    setText('#privacy-keep', t('We delete it when you withdraw, or after {n} months at the latest', { n: CONFIG.keepDataMonths }));
  }
};
