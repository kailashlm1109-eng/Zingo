'use strict';
// ---------- Data ----------
const RESTAURANTS = [
  {id:1,name:'Dum Biryani House',cats:['Biryani'],tag:'Biryani, Mughlai',rating:4.5,time:30,veg:false,emoji:'🍛',bg:'#ffb703,#ff7b54',offer:'50% OFF up to ₹100',
   menu:[['Chicken Dum Biryani',249,0,'🍗'],['Mutton Biryani',329,0,'🍖'],['Paneer Biryani',219,1,'🧀'],['Raita',49,1,'🥣']]},
  {id:2,name:'Dosa Darbar',cats:['Dosa'],tag:'South Indian',rating:4.6,time:25,veg:true,emoji:'🥞',bg:'#c3f584,#12c2a0',offer:'Free filter coffee',
   menu:[['Ghee Podi Dosa',99,1,'🥞'],['Idli Vada Combo',89,1,'🍘'],['Masala Dosa',89,1,'🌯'],['Filter Coffee',35,1,'☕']]},
  {id:3,name:'Slice of Napoli',cats:['Pizza'],tag:'Pizza, Italian',rating:4.3,time:35,veg:false,emoji:'🍕',bg:'#ff9a9e,#ff3d5a',offer:'Buy 1 Get 1',
   menu:[['Margherita',199,1,'🍕'],['Pepperoni Feast',329,0,'🥓'],['Garlic Bread',109,1,'🥖'],['Pasta Alfredo',189,1,'🍝']]},
  {id:4,name:'Burger Barn',cats:['Burger'],tag:'Burgers, Fries',rating:4.2,time:22,veg:false,emoji:'🍔',bg:'#fbd786,#f7797d',offer:'20% OFF',
   menu:[['Smoky Chicken Burger',169,0,'🍔'],['Veggie Crunch Burger',129,1,'🥬'],['Peri Peri Fries',89,1,'🍟'],['Choco Shake',119,1,'🥤']]},
  {id:5,name:'Wok & Roll',cats:['Chinese'],tag:'Chinese, Asian',rating:4.4,time:32,veg:false,emoji:'🥡',bg:'#a18cd1,#fbc2eb',offer:'Free spring rolls',
   menu:[['Hakka Noodles',149,1,'🍜'],['Chilli Chicken',199,0,'🌶️'],['Veg Manchurian',159,1,'🥘'],['Fried Rice',139,1,'🍚']]},
  {id:6,name:'Sweet Tooth',cats:['Desserts'],tag:'Cakes, Ice cream',rating:4.7,time:28,veg:true,emoji:'🍰',bg:'#fccb90,#d57eeb',offer:'Flat ₹75 OFF',
   menu:[['Chocolate Truffle Cake',179,1,'🍰'],['Gulab Jamun (4)',89,1,'🍡'],['Brownie Sundae',149,1,'🍨'],['Red Velvet Jar',129,1,'🧁']]},
  {id:7,name:'Green Bowl',cats:['Healthy'],tag:'Salads, Bowls',rating:4.5,time:24,veg:true,emoji:'🥗',bg:'#d4fc79,#96e6a1',offer:'Free detox shot',
   menu:[['Quinoa Power Bowl',229,1,'🥗'],['Avocado Toast',179,1,'🥑'],['Fruit Bowl',129,1,'🍓'],['Green Smoothie',139,1,'🥬']]},
  {id:8,name:'Chai Tapri',cats:['Drinks'],tag:'Chai, Snacks',rating:4.4,time:18,veg:true,emoji:'☕',bg:'#f6d365,#fda085',offer:'Buy 2 Get 1',
   menu:[['Masala Chai',30,1,'☕'],['Samosa (2)',45,1,'🥟'],['Bun Maska',49,1,'🍞'],['Cold Coffee',89,1,'🧋']]}
];
const CATEGORIES = [['All','🍽️'],['Biryani','🍛'],['Pizza','🍕'],['Burger','🍔'],['Dosa','🥞'],['Chinese','🥡'],['Desserts','🍰'],['Healthy','🥗'],['Drinks','🥤']];
const COUPONS = {FIRST50:{pct:50,max:100,min:0},SAVE20:{pct:20,max:150,min:400}};

// ---------- State ----------
const $ = s => document.querySelector(s);
const money = n => '₹' + Math.round(n);
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};
const state = {cat:'All', q:'', flags:new Set(), sort:'', cart:store.get('zingo-cart', {}), coupon:null};

// ---------- Helpers ----------
const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove('on'), 2200); };
const openDrawer = on => { $('#drawer').classList.toggle('on', on); $('#overlay').classList.toggle('on', on); };
const openModal = html => { $('#modalBox').innerHTML = html; $('#modal').classList.add('on'); };
const closeModal = () => $('#modal').classList.remove('on');

// ---------- Render ----------
function renderCats() {
  $('#cats').innerHTML = CATEGORIES.map(([n, e]) => `<button class="cat ${n === state.cat ? 'on' : ''}" data-cat="${n}"><span>${e}</span>${n}</button>`).join('');
}
function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = RESTAURANTS.filter(r =>
    (state.cat === 'All' || r.cats.includes(state.cat)) &&
    (!q || `${r.name} ${r.tag} ${r.menu.map(m => m[0]).join(' ')}`.toLowerCase().includes(q)) &&
    (!state.flags.has('veg') || r.veg) && (!state.flags.has('rate') || r.rating >= 4.5) && (!state.flags.has('fast') || r.time < 30));
  if (state.sort === 'r') list.sort((a, b) => b.rating - a.rating);
  if (state.sort === 't') list.sort((a, b) => a.time - b.time);
  return list;
}
function renderGrid() {
  const list = filtered();
  $('#resCount').textContent = `(${list.length})`;
  $('#grid').innerHTML = list.length ? list.map(r => `
    <button class="card" data-open="${r.id}">
      <div class="thumb" style="background:linear-gradient(135deg,${r.bg})">${r.emoji}<em>${r.offer}</em></div>
      <div class="info"><h3>${r.name}</h3><p>${r.tag}</p>
        <div class="meta"><span class="rate">★ ${r.rating}</span><span>${r.time} min</span><span class="vegdot ${r.veg ? '' : 'nv'}" title="${r.veg ? 'Pure veg' : 'Veg & non-veg'}"></span></div></div>
    </button>`).join('') : `<p class="empty">😕 No kitchens match. Try a different search or clear a filter.</p>`;
}
function openMenu(id) {
  const r = RESTAURANTS.find(x => x.id === id);
  openModal(`<div class="m-head" style="background:linear-gradient(135deg,${r.bg})"><div><h2 style="margin:0">${r.name}</h2><p>★ ${r.rating} · ${r.time} min · ${r.tag}</p></div><span class="big">${r.emoji}</span></div>
    ${r.menu.map(([n, p, v, e], i) => `<div class="dish"><span>${e}</span><div><b>${n}</b> <span class="vegdot ${v ? '' : 'nv'}"></span><small>${money(p)}</small></div><button class="add" data-add="${r.id}-${i}">ADD</button></div>`).join('')}
    <div class="dish"><button class="chip" data-close>Close</button></div>`);
}

// ---------- Cart ----------
const cartEntries = () => Object.entries(state.cart);
function bill() {
  const sub = cartEntries().reduce((s, [, i]) => s + i.price * i.qty, 0);
  const c = state.coupon && sub >= COUPONS[state.coupon].min ? COUPONS[state.coupon] : null;
  const disc = c ? Math.min(sub * c.pct / 100, c.max) : 0;
  const fee = sub && sub < 500 ? 35 : 0, tax = (sub - disc) * .05;
  return {sub, disc, fee, tax, total: sub - disc + fee + tax};
}
function renderCart() {
  const items = cartEntries(), count = items.reduce((s, [, i]) => s + i.qty, 0);
  $('#cartCount').textContent = count;
  $('#cartItems').innerHTML = items.length ? items.map(([k, i]) => `
    <div class="line"><div><b>${i.name}</b><br><small>${i.rest} · ${money(i.price)}</small></div>
    <div class="qty"><button data-dec="${k}" aria-label="Remove one">−</button><b>${i.qty}</b><button data-inc="${k}" aria-label="Add one">+</button></div>
    <b>${money(i.price * i.qty)}</b></div>`).join('') : `<p class="empty">🛒 Your cart is empty.<br>Pick a kitchen and add something tasty.</p>`;
  const b = bill();
  $('#bill').innerHTML = `<div class="row"><span>Subtotal</span><span>${money(b.sub)}</span></div>
    ${b.disc ? `<div class="row save"><span>Coupon ${state.coupon}</span><span>−${money(b.disc)}</span></div>` : ''}
    <div class="row"><span>Delivery ${b.sub >= 500 ? '(free over ₹500)' : ''}</span><span>${b.fee ? money(b.fee) : 'FREE'}</span></div>
    <div class="row"><span>GST 5%</span><span>${money(b.tax)}</span></div>
    <div class="row tot"><span>To pay</span><span>${money(b.total)}</span></div>`;
  store.set('zingo-cart', state.cart);
}
function addItem(key) {
  const [rid, idx] = key.split('-').map(Number), r = RESTAURANTS.find(x => x.id === rid), [name, price] = r.menu[idx];
  const cur = state.cart[key];
  state.cart[key] = cur ? {...cur, qty: cur.qty + 1} : {name, price, qty: 1, rest: r.name};
  renderCart(); toast(`${name} added 😋`);
  const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
}
function change(key, d) {
  const i = state.cart[key]; if (!i) return;
  i.qty += d; if (i.qty <= 0) delete state.cart[key];
  renderCart();
}
function applyCoupon() {
  const code = $('#coupon').value.trim().toUpperCase(), c = COUPONS[code];
  if (!c) return toast('Invalid coupon ❌');
  if (bill().sub < c.min) return toast(`Add items worth ${money(c.min)} to use ${code}`);
  state.coupon = code; renderCart(); toast(`${code} applied 🎉`);
}
function checkout() {
  if (!cartEntries().length) return toast('Add something to your cart first');
  const total = bill().total, id = 'ZG' + Math.floor(Math.random() * 90000 + 10000);
  state.cart = {}; state.coupon = null; renderCart(); openDrawer(false);
  openModal(`<div class="done"><span class="big">🛵</span><h2>Order placed!</h2><p>Order <b>#${id}</b> · ${money(total)} · arriving in ~28 min</p>
    <div class="track"><span>Confirmed</span><span>Cooking</span><span>On the way</span><span>Delivered</span></div><div class="pg"><i></i></div><br><button class="btn" data-close>Done</button></div>`);
}

// ---------- Events ----------
document.addEventListener('click', e => {
  const t = e.target.closest('button, .card'); if (!t) return;
  const d = t.dataset;
  if (d.cat) { state.cat = d.cat; renderCats(); renderGrid(); $('#restaurants').scrollIntoView(); }
  else if (d.open) openMenu(+d.open);
  else if (d.add) addItem(d.add);
  else if (d.inc) change(d.inc, 1);
  else if (d.dec) change(d.dec, -1);
  else if (d.f) { state.flags.has(d.f) ? state.flags.delete(d.f) : state.flags.add(d.f); t.classList.toggle('on'); renderGrid(); }
  else if ('close' in d) closeModal();
});
$('#search').addEventListener('input', e => { state.q = e.target.value; renderGrid(); });
$('#sort').addEventListener('change', e => { state.sort = e.target.value; renderGrid(); });
$('#cartBtn').addEventListener('click', () => openDrawer(true));
$('#closeCart').addEventListener('click', () => openDrawer(false));
$('#overlay').addEventListener('click', () => openDrawer(false));
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
$('#apply').addEventListener('click', applyCoupon);
$('#checkout').addEventListener('click', checkout);
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); openDrawer(false); } });
$('#theme').addEventListener('click', () => {
  const dark = document.documentElement.dataset.theme !== 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  $('#theme').textContent = dark ? '☀️' : '🌙'; store.set('zingo-theme', dark);
});

// ---------- Init ----------
if (store.get('zingo-theme', false)) { document.documentElement.dataset.theme = 'dark'; $('#theme').textContent = '☀️'; }
renderCats(); renderGrid(); renderCart();
