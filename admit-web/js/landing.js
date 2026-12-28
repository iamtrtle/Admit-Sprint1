/* A0 หน้าบ้าน: รอ 3 วินาทีแล้วซูมผ่านประตูเข้าหน้าหลัก
 * แสดงเฉพาะตอนเปิดเว็บโดยไม่ระบุหน้า (ไม่มี #/ ใน URL) */
const Landing = {
  start() {
    const landing = $('#landing');
    if (location.hash.length > 2) { landing.remove(); return; }

    landing.hidden = false;
    document.body.classList.add('is-landing');
    $('#site').inert = true;
    this.fit();
    this.onResize = () => this.fit();
    addEventListener('resize', this.onResize);
    $('#skip').addEventListener('click', () => this.enter(false));

    const ready = $$('#house img').map((img) => img.decode().catch(() => {}));
    Promise.all(ready).then(() => setTimeout(() => this.enter(true), CONFIG.landingSeconds * 1000));
  },

  // ย่อขยายบ้านให้พอดีจอ  บนมือถือตัดสนามหญ้าด้านข้างออกเพื่อให้บ้านไม่เล็กเกินไป
  fit() {
    const w = innerWidth, h = innerHeight;
    const scale = Math.min(w / (w < 700 ? 900 : 1300), h / 900);
    $('#house').style.transform = `translate(${(w - 1200 * scale) / 2}px, ${h - (667 + 37) * scale - (w < 700 ? h * 0.12 : 0)}px) scale(${scale})`;
    this.scale = scale;
  },

  finish() {
    removeEventListener('resize', this.onResize);
    $('#landing').remove();
    document.body.classList.remove('is-landing', 'is-entering');
    $('#site').inert = false;
    if (location.hash.length <= 2) history.replaceState(null, '', '#/home');
  },

  enter(zoom) {
    if (this.going) return;
    this.going = true;
    if (!zoom || matchMedia('(prefers-reduced-motion: reduce)').matches) { this.finish(); return; }

    const house = $('#house'), site = $('#site'), app = $('#app');
    const door = $('#door').getBoundingClientRect(), from = house.getBoundingClientRect();
    const W = innerWidth, H = innerHeight;
    const cx = door.left + door.width / 2, cy = door.top + door.height / 2;
    const grow = Math.max(W / door.width, (H / door.height) * 1.5) * 1.15;
    const time = { duration: 1500, delay: 450, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'both' };
    // ช่องประตูโค้งด้านบน
    const arch = (l, top, r, b, radius) => `path("M ${l} ${b} L ${l} ${top + radius} A ${radius} ${radius} 0 0 1 ${r} ${top + radius} L ${r} ${b} Z")`;
    const dw = (door.width * grow) / 2, dh = (door.height * grow) / 2;

    document.body.classList.add('is-entering');
    $('#door-open').style.opacity = 1;
    $$('#landing .fade').forEach((el) => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 300, fill: 'both' }));

    house.style.transformOrigin = '0 0';
    const s = this.scale, k = s * grow;
    const x = W / 2 - ((cx - from.left) / s) * k, y = H / 2 - ((cy - from.top) / s) * k;
    house.animate([{ transform: house.style.transform }, { transform: `translate(${x}px, ${y}px) scale(${k})` }], time);

    app.style.transformOrigin = `${cx}px ${cy}px`;
    const zoomIn = app.animate([{ transform: 'scale(.3)' }, { transform: 'none' }], time);
    const fade = site.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 270, delay: 450, fill: 'both' });
    const open = site.animate([
      { clipPath: arch(door.left, door.top, door.right, door.bottom, door.width / 2) },
      { clipPath: arch(W / 2 - dw, H / 2 - dh, W / 2 + dw, H / 2 + dh, dw) }
    ], time);
    open.onfinish = () => {
      [zoomIn, fade, open].forEach((a) => a.cancel());
      app.style.transformOrigin = '';
      this.finish();
    };
  }
};
