/* A8 ตั้งงบรวม */
const budgetPage = {
  title: 'Set your budget',
  note: '',   // '' | 'saved' | 'invalid'

  enter() {
    this.note = '';
    $('#budget-input').value = state.budget ? state.budget.toLocaleString('en-US') : '';
  },

  render() {
    const typed = digits($('#budget-input').value), n = cartSize();
    setHTML('#budget-presets', CONFIG.budgetPresets.map((v) => pill(baht(v), typed === v, 'preset', v)).join(''));
    $('#budget-delivery').checked = state.delivery;

    const note = $('#budget-note');
    note.className = 'budget-note' + (this.note === 'saved' ? ' is-good' : this.note === 'invalid' ? ' is-bad' : '');
    note.textContent = this.note === 'saved' ? t('Budget saved: {b}', { b: baht(state.budget) })
      : this.note === 'invalid' ? (state.budget ? t('Enter a budget above 0 baht. Still using your previous budget of {b}', { b: baht(state.budget) }) : t('Enter a budget above 0 baht'))
        : t('Type your own amount or pick one of the buttons above');
    $('#budget-input').setAttribute('aria-invalid', this.note === 'invalid');

    setText('#budget-cart-link', t('Cart ({n})', { n }));
    setText('#budget-have', t(n === 1 ? '1 item in your cart' : '{n} items in your cart', { n }));

    setText('#budget-likes-link', t('Wishlist ({n})', { n: Object.keys(state.likes).length }));
    setText('#guest-limit', t('Guests can keep {n} items in the cart. Sign in with Google for no limit.', { n: CONFIG.guestCartLimit }));

    const user = state.user;
    show('#profile-guest', !user);
    show('#profile-user', !!user);
    if (user) {
      $('#profile-photo').src = userPhoto();
      setText('#profile-name', user.name);
      setText('#profile-email', user.email);
      Members.render();
    }
  },

  commit() {
    const value = digits($('#budget-input').value);
    this.note = value > 0 ? 'saved' : 'invalid';
    if (value > 0) { $('#budget-input').value = value.toLocaleString('en-US'); save({ budget: value }); } else App.refresh();
  },

  actions: {
    preset(id) { $('#budget-input').value = id; budgetPage.commit(); }
  },

  setup() {
    $('#budget-form').addEventListener('submit', (e) => { e.preventDefault(); this.commit(); });
    $('#budget-input').addEventListener('input', (e) => {
      const el = e.target, clean = el.value.replace(/[^0-9,]/g, '');
      if (clean !== el.value) el.value = clean;
      this.note = '';
      App.refresh();
    });
    $('#budget-delivery').addEventListener('change', (e) => save({ delivery: e.target.checked }));
  }
};
