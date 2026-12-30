/* ลงชื่อเข้าใช้ด้วยบัญชี Google ของผู้ใช้เอง (ไม่บังคับ)
 *
 * รหัสผ่านพิมพ์ในหน้าต่างของ Google เท่านั้น เว็บนี้ได้รับแค่ชื่อ อีเมล และรูป
 * ต้องใส่ CONFIG.googleClientId และเปิดเว็บผ่าน http(s) ก่อน ดูวิธีใน README
 * งบ ตะกร้า และสิ่งที่สนใจเก็บในเครื่องนี้ ไม่ซิงก์ข้ามเครื่อง  การส่งข้อมูลให้ทีมอยู่ใน members.js */
const userPhoto = () => (state.user && state.user.photo) || 'assets/img/user-default.webp';

const SignIn = {
  step: 'sheet',   // sheet = ปุ่ม Google, busy = รอ Google
  note: '',        // ข้อความเมื่อเข้าไม่สำเร็จ
  reason: '',      // เหตุผลที่เปิดหน้าต่าง เช่น ตะกร้าผู้เยี่ยมชมเต็ม
  pending: null,   // id สินค้าที่จะใส่ตะกร้าให้หลังลงชื่อเข้าใช้
  attempt: 0,      // เพิ่มทุกครั้งที่ปิด เพื่อทิ้งคำตอบที่มาช้า

  // เหตุผลที่ยังใช้ไม่ได้ หรือ '' ถ้าพร้อม
  problem() {
    if (!/^https?:$/.test(location.protocol)) return 'Google sign-in needs a web address. It does not work from a file opened on this computer.';
    if (!CONFIG.googleClientId) return 'Google sign-in is not connected yet. You can continue as a guest.';
    return '';
  },

  open(reason = '', pending = null) {
    this.reason = reason;
    this.pending = pending;
    this.step = 'sheet';
    this.note = '';
    if (!this.problem() && !$('#google-script')) {
      document.head.append(Object.assign(document.createElement('script'), { id: 'google-script', src: 'https://accounts.google.com/gsi/client', async: true }));
    }
    this.render();
    this.fit();
    $('#signin').showModal();
    $('#signin-google').focus();
  },
  close() { $('#signin').close(); },

  render() {
    show('#signin-sheet', this.step === 'sheet');
    show('#signin-busy', this.step === 'busy');
    const line = this.note || this.reason;
    setText('#signin-note', line ? t(line, { n: CONFIG.guestCartLimit }) : '');
    $('#signin-note').classList.toggle('is-bad', !!this.note);
  },
  go(step, note = '') { this.step = step; this.note = note; this.render(); },

  // จอเตี้ยกว่าหน้าต่าง ให้ย่อทั้งภาพ
  fit() { $('#signin').style.setProperty('--fit', Math.min(1, (innerHeight - 32) / 660)); },

  finish(user) {
    const id = this.pending;
    this.close();
    save({ user, cart: id && !inCart(id) ? { ...state.cart, [id]: 1 } : state.cart });
    if (App.route()[0] === 'budget') { scrollTo(0, 0); $('#sign-out').focus({ preventScroll: true }); }
    if (!state.share) Members.ask();
  },

  askGoogle() {
    const attempt = this.attempt;
    const current = () => attempt === this.attempt;
    const fail = () => { if (current()) this.go('sheet', 'Google sign-in did not finish. Please try again.'); };
    if (!window.google || !google.accounts) { fail(); return; }
    this.go('busy');
    google.accounts.oauth2.initTokenClient({
      client_id: CONFIG.googleClientId,
      scope: 'openid email profile',
      error_callback: fail,
      callback: async (answer) => {
        if (!answer.access_token) { fail(); return; }
        try {
          const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + answer.access_token } });
          if (!res.ok) throw new Error('userinfo ' + res.status);
          const me = await res.json();
          if (current()) this.finish({ name: me.name || me.email, first: me.given_name || me.name || me.email, email: me.email, photo: me.picture || '' });
        } catch (e) { fail(); }
      }
    }).requestAccessToken({ prompt: 'select_account' });   // ให้เลือกอีเมลเองทุกครั้ง
  },

  actions: {
    'sign-in'() { SignIn.open(); },
    // ใส่หรือเอาออกจากตะกร้า  ถ้าผู้เยี่ยมชมใส่ครบจำนวนแล้ว ให้ชวนลงชื่อเข้าใช้
    cart(id) {
      if (inCart(id)) removeFromCart(id);
      else if (cartIsFull()) SignIn.open('Guests can keep {n} items in the cart. Sign in to add as many as you like.', id);
      else addToCart(id);
    },
    'close-signin'() { SignIn.close(); },
    'signin-google'() { if (SignIn.problem()) SignIn.go('sheet', SignIn.problem()); else SignIn.askGoogle(); },
    'sign-out'() { Members.sync(); save({ user: null, share: null, sent: '' }); $('#sign-in').focus(); }
  },

  setup() {
    const box = $('#signin');
    box.addEventListener('close', () => { this.attempt += 1; });
    box.addEventListener('click', (e) => { if (e.target === box) this.close(); });
    addEventListener('resize', () => this.fit());
  }
};
