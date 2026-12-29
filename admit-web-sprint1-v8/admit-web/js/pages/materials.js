/* A5 เทียบวัสดุ: ข้อดี ข้อเสีย วิธีดูแล ใช้ในร่มหรือกลางแจ้ง
 * #/materials/top/glass = เปิดกลุ่มท็อปโต๊ะแล้วเลื่อนไปที่กระจกทันที */
const materialsPage = {
  title: 'Compare materials',
  added: [],
  target: '',   // วัสดุที่กำลังเน้น

  enter() { this.added = []; this.target = ''; },
  keep() { return { added: this.added, target: this.target }; },
  restore(view) { Object.assign(this, view); },

  // เลื่อนไปที่การ์ดของวัสดุ แล้วคืนหัวข้อของการ์ดเพื่อย้ายโฟกัสไป
  jump(id) {
    const card = document.getElementById('material-' + id);
    if (!card) return null;
    this.target = id;
    $$('.material-card').forEach((el) => el.classList.toggle('is-target', el === card));
    card.scrollIntoView({ block: 'start' });
    return $('h2', card);
  },
  arrive(arg) { return this.jump(arg.split('/')[1]); },

  render(arg) {
    const group = MATERIAL_GROUPS[arg.split('/')[0]] ? arg.split('/')[0] : 'up';
    const base = MATERIALS.filter((m) => m.groups.includes(group));
    const list = [...base, ...this.added.map((id) => MATERIAL_BY_ID[id])];

    setHTML('#material-groups', Object.entries(MATERIAL_GROUPS).map(([id, name]) =>
      `<a class="pill" href="#/materials/${id}" ${id === group ? 'aria-current="page"' : ''}>${esc(t(name))}</a>`).join(''));
    setHTML('#material-add', `<option value="">${esc(t('+ Add a material to compare'))}</option>` +
      MATERIALS.filter((m) => !list.includes(m)).map((m) => `<option value="${m.id}">${esc(t(m.name))}</option>`).join(''));

    show('#material-jump', list.length > 2);
    setHTML('#material-jump-list', list.map((m) => pill(t(m.name), false, 'jump-material', m.id).replace(' aria-pressed="false"', '')).join(''));

    const use = (ok, label) => `<span class="badge ${ok ? 'badge--green' : 'badge--muted'}">${ok ? '✓' : '✕'} ${esc(t(label))}</span>`;
    const points = (items) => `<ul>${items.map((x) => `<li>${esc(t(x))}</li>`).join('')}</ul>`;
    setHTML('#material-list', list.map((m) => `
      <article id="material-${m.id}" class="card material-card ${m.id === this.target ? 'is-target' : ''}">
        <img class="material-card__photo" src="${m.img}" alt="" loading="lazy">
        ${this.added.includes(m.id) ? `<button type="button" class="round material-card__remove" data-action="drop-material" data-id="${m.id}" aria-label="${esc(t('Remove {m}', { m: t(m.name) }))}">✕</button>` : ''}
        <div class="material-card__body">
          <span class="caption">${esc(t(m.photo))}</span>
          <div class="split"><h2 class="heading-medium" tabindex="-1">${esc(t(m.name))}</h2><span class="caption">${esc(t(m.level))}</span></div>
          <div class="badges">${use(m.indoor, 'Indoor')}${use(m.outdoor, 'Outdoor')}</div>
          ${m.note ? `<p class="material-card__note">${esc(t(m.note))}</p>` : ''}
          <div><h3 class="is-good">${esc(t('Pros'))}</h3>${points(m.pros)}</div>
          <div><h3 class="is-bad">${esc(t('Cons'))}</h3>${points(m.cons)}</div>
          <div class="care"><h3>${esc(t('Care'))}</h3>${m.care.map((x) => `<p>${esc(t(x))}</p>`).join('')}</div>
          <span class="caption">${esc(t(m.example))}</span>
          ${productsWith(m.id).length ? `<a href="#/material/${m.id}">${esc(t('See products in this material →'))} (${productsWith(m.id).length})</a>` : ''}
        </div>
      </article>`).join(''));
  },

  actions: {
    'jump-material'(id) { const heading = materialsPage.jump(id); if (heading) heading.focus({ preventScroll: true }); },
    'drop-material'(id) { materialsPage.added = materialsPage.added.filter((x) => x !== id); App.refresh(); $('#material-add').focus(); }
  },

  setup() {
    $('#material-add').addEventListener('change', (e) => { if (e.target.value) { const id = e.target.value; this.added.push(id); App.refresh(); this.jump(id); } });
  }
};
