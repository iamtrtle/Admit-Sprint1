/* สิ่งที่สนใจ: สินค้าที่กดหัวใจไว้ ยังไม่นับในงบจนกว่าจะใส่ตะกร้า */
const likesPage = {
  title: 'Wishlist',

  render() {
    const list = Object.keys(state.likes).map((id) => PRODUCT_BY_ID[id]).reverse();
    setText('#likes-count', t('{n} items you like · Not counted in your budget until you add them to the cart', { n: list.length }));
    show('#likes-empty', !list.length);
    setHTML('#likes-list', list.map((p) => productCard(p, { facts: tFacts(p.size + ' · ' + p.material), withStore: true })).join(''));
  }
};
