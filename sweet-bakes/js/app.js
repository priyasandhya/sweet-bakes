/* =========================================================
   APP.JS: code shared by every page
   - builds the navbar, footer, cart drawer & quick-view modal
   - cart (saved in localStorage so it survives page reloads)
   - animations: loader, 3D doors, scroll reveal, 3D tilt
   ========================================================= */

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const rupee = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- 1. SHARED LAYOUT ---------------- */
function renderLayout() {
  const page = document.body.dataset.page || '';
  const link = (href, text, key) =>
    `<li><a href="${href}" class="${page === key ? 'active' : ''}">${text}</a></li>`;

  // Loader (only on the very first visit of the session) + 3D doors
  const firstVisit = !sessionStorage.getItem('sb_seen');
  document.body.insertAdjacentHTML('afterbegin', `
    ${firstVisit ? `
    <div class="loader" id="loader">
      <div class="css-cake"><div class="spin">
        <div class="layer" style="--w:150px;--b:0;--c1:#5a2a1f;--c2:#8b4a36;--top:#6b3427"></div>
        <div class="layer" style="--w:118px;--b:38px;--c1:#f3c9d4;--c2:#ffe4ec;--top:#ffd6e0"></div>
        <div class="layer" style="--w:86px;--b:76px;--c1:#5a2a1f;--c2:#8b4a36;--top:#6b3427"></div>
        <div class="cherry"></div>
      </div></div>
      <div class="loader-text">${[...'Sweet Bakes'].map((c, i) => `<span style="--i:${i}">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</div>
    </div>` : ''}
    <div class="doors ${sessionStorage.getItem('sb_doors') ? '' : 'open'}" id="doors">
      <div class="door door-left"><span>Sweet</span></div>
      <div class="door door-right"><span>&nbsp;Bakes</span></div>
    </div>

    <header class="navbar ${page === 'home' ? '' : 'solid'}" id="navbar">
      <div class="container nav-inner">
        <a href="index.html" class="logo"><i class="fa-solid fa-cake-candles"></i> Sweet Bakes</a>
        <ul class="nav-links" id="navLinks">
          ${link('index.html', 'Home', 'home')}
          ${link('shop.html?cat=cakes', 'Cakes & Pastries', 'cakes')}
          ${link('shop.html?cat=theme', 'Theme Cakes', 'theme')}
          ${link('shop.html?cat=desserts', 'Desserts', 'desserts')}
          ${link('shop.html?cat=cookies', 'Cookies', 'cookies')}
          ${link('custom-cake.html', 'Design a Cake', 'custom')}
        </ul>
        <div class="nav-actions">
          <button class="icon-btn" id="searchBtn" aria-label="Search"><i class="fa-solid fa-magnifying-glass"></i></button>
          <button class="icon-btn" id="cartBtn" aria-label="Cart"><i class="fa-solid fa-bag-shopping"></i><span class="cart-count" id="cartCount">0</span></button>
          <span id="userSlot"></span>
          <button class="icon-btn menu-toggle" id="menuToggle" aria-label="Menu"><i class="fa-solid fa-bars"></i></button>
        </div>
      </div>
    </header>

    <div class="search-overlay" id="searchOverlay">
      <button class="search-close" id="searchClose" aria-label="Close search"><i class="fa-solid fa-xmark"></i></button>
      <div class="search-box">
        <input type="search" id="searchInput" placeholder="Search cakes, cookies, desserts…" autocomplete="off">
        <div class="search-results" id="searchResults"></div>
      </div>
    </div>`);

  document.body.insertAdjacentHTML('beforeend', `
    <footer class="footer">
      <div class="container footer-grid">
        <div class="about">
          <a href="index.html" class="logo"><i class="fa-solid fa-cake-candles"></i> Sweet Bakes</a>
          <p>Freshly baked happiness since 2026. Handmade cakes, desserts and cookies delivered to your door, on time, every time.</p>
          <div class="socials">
            <a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
            <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
            <a href="#" aria-label="X"><i class="fa-brands fa-x-twitter"></i></a>
            <a href="#" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
          </div>
        </div>
        <div><h4>Know Us</h4><ul>
          <li><a href="index.html#why">Our Story</a></li><li><a href="#">Locate Us</a></li><li><a href="#">Careers</a></li></ul></div>
        <div><h4>Need Help</h4><ul>
          <li><a href="#">Contact Us</a></li><li><a href="#">Terms and Conditions</a></li><li><a href="#">Cancellation and Refund</a></li></ul></div>
        <div><h4>More Info</h4><ul>
          <li><a href="#">Corporate Orders</a></li><li><a href="custom-cake.html">Custom Cakes</a></li><li><a href="shop.html?cat=theme">Gifting</a></li></ul></div>
      </div>
      <p class="copyright">© 2026 Sweet Bakes Pvt. Ltd. · Made with <i class="fa-solid fa-heart" style="color:var(--rose)"></i> and lots of butter</p>
    </footer>

    <button class="back-top" id="backTop" aria-label="Back to top"><i class="fa-solid fa-arrow-up"></i></button>

    <div class="drawer-backdrop" id="drawerBackdrop"></div>
    <aside class="cart-drawer" id="cartDrawer" aria-label="Shopping cart">
      <div class="drawer-head"><h3><i class="fa-solid fa-bag-shopping"></i> Your Cart</h3>
        <button class="icon-btn" id="cartClose" aria-label="Close cart"><i class="fa-solid fa-xmark"></i></button></div>
      <div class="drawer-items" id="drawerItems"></div>
      <div class="drawer-foot" id="drawerFoot"></div>
    </aside>

    <div class="modal" id="quickModal"><div class="modal-box" id="quickBox"></div></div>
    <div class="toast-wrap" id="toasts"></div>`);

  // First visit: hide loader after a moment
  if (firstVisit) {
    sessionStorage.setItem('sb_seen', '1');
    window.addEventListener('load', () => setTimeout(() => $('#loader').classList.add('hide'), 900));
  }
  // Coming from another page of ours: swing the doors open
  if (sessionStorage.getItem('sb_doors')) {
    sessionStorage.removeItem('sb_doors');
    requestAnimationFrame(() => setTimeout(() => $('#doors').classList.add('open'), 150));
  }
}

/* ---------------- 2. PAGE TRANSITIONS (3D doors close, then go) ---------------- */
function initPageTransitions() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto')) return;
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname && url.search === location.search) return; // same page
    e.preventDefault();
    if (reduceMotion) return (location.href = href);
    sessionStorage.setItem('sb_doors', '1');
    const doors = $('#doors');
    doors.classList.remove('open');
    setTimeout(() => (location.href = href), 750);
  });
  // When the user presses the browser "Back" button the page comes from cache: open the doors again
  window.addEventListener('pageshow', (e) => { if (e.persisted) $('#doors').classList.add('open'); });
}

/* ---------------- 3. NAVBAR, SEARCH, BACK-TO-TOP ---------------- */
function initNavbar() {
  const nav = $('#navbar'), backTop = $('#backTop');
  const onScroll = () => {
    nav.classList.toggle('scrolled', scrollY > 40);
    backTop.classList.toggle('show', scrollY > 600);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  backTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

  $('#menuToggle').onclick = () => {
    const open = $('#navLinks').classList.toggle('open');
    $('#menuToggle').innerHTML = `<i class="fa-solid ${open ? 'fa-xmark' : 'fa-bars'}"></i>`;
  };

  // Search overlay with live results
  const overlay = $('#searchOverlay'), input = $('#searchInput'), results = $('#searchResults');
  const openSearch = () => { overlay.classList.add('open'); setTimeout(() => input.focus(), 200); };
  const closeSearch = () => overlay.classList.remove('open');
  $('#searchBtn').onclick = openSearch;
  $('#searchClose').onclick = closeSearch;
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeSearch(); });
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    const found = q ? PRODUCTS.filter((p) => (p.name + ' ' + CATEGORIES[p.cat].name).toLowerCase().includes(q)) : [];
    results.innerHTML = found.slice(0, 6).map((p) => `
      <a class="search-item" href="#" data-quick="${p.id}"><img src="${p.img}" alt="">
        <div><strong>${p.name}</strong><br><small>${CATEGORIES[p.cat].name} · ${rupee(p.price)}</small></div></a>`).join('')
      || (q ? '<p style="color:var(--bisque);padding:1rem">No treats found. Try "chocolate" 🍫</p>' : '');
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && input.value.trim()) location.href = 'shop.html?q=' + encodeURIComponent(input.value.trim());
  });
  results.addEventListener('click', (e) => { if (e.target.closest('[data-quick]')) closeSearch(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeSearch(); closeCart(); closeModal(); }
    if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
  });

  renderUserSlot();
}

/* ---------------- 4. USER (demo login stored in the browser) ---------------- */
const getUser = () => JSON.parse(localStorage.getItem('sb_user') || 'null');
function renderUserSlot() {
  const user = getUser();
  $('#userSlot').innerHTML = user
    ? `<button class="user-btn" id="logoutBtn" title="Log out"><i class="fa-solid fa-circle-user"></i><span>Hi, ${escapeHTML(user.name.split(' ')[0])}</span></button>`
    : `<a class="user-btn" href="login.html"><i class="fa-regular fa-circle-user"></i><span>Login / Signup</span></a>`;
  const out = $('#logoutBtn');
  if (out) out.onclick = () => { localStorage.removeItem('sb_user'); toast('You have been logged out', 'fa-face-smile'); renderUserSlot(); };
}

/* ---------------- 5. CART ---------------- */
const getCart  = () => JSON.parse(localStorage.getItem('sb_cart') || '[]');
const saveCart = (cart) => { localStorage.setItem('sb_cart', JSON.stringify(cart)); updateCartUI(); };
const cartTotal = (cart = getCart()) => cart.reduce((sum, i) => sum + i.price * i.qty, 0);

/* Work out the price of a product with the chosen options */
function priceFor(p, weightIndex = 0, eggless = false) {
  const factor = p.byWeight ? WEIGHTS[weightIndex].factor : 1;
  const base = factor === 1 ? p.price : Math.round((p.price * factor) / 10) * 10 - 1; // e.g. ₹1,419 instead of ₹1,423
  return base + (eggless ? EGGLESS_EXTRA : 0);
}

/* item = { id, name, img, price, qty, options: {...} } */
function addToCart(item, fromEl) {
  const cart = getCart();
  const key = item.id + '|' + JSON.stringify(item.options || {});
  const existing = cart.find((i) => i.key === key);
  if (existing) existing.qty += item.qty || 1;
  else cart.push({ ...item, key, qty: item.qty || 1 });
  saveCart(cart);
  if (fromEl) flyToCart(fromEl);
  toast(`<b>${escapeHTML(item.name)}</b> added to cart`, 'fa-circle-check');
  const badge = $('#cartCount'); badge.classList.remove('bump'); void badge.offsetWidth; badge.classList.add('bump');
}

function addProductById(id, fromEl) {
  const p = PRODUCTS.find((x) => x.id === +id);
  addToCart({ id: p.id, name: p.name, img: p.img, price: priceFor(p),
    options: p.byWeight ? { weight: WEIGHTS[0].label } : {} }, fromEl);
}

/* The product photo flies in an arc into the cart icon */
function flyToCart(imgEl) {
  if (reduceMotion || !imgEl) return;
  const from = imgEl.getBoundingClientRect(), to = $('#cartBtn').getBoundingClientRect();
  const clone = document.createElement('img');
  clone.src = imgEl.src; clone.className = 'fly-img';
  const size = Math.min(from.width, 120);
  Object.assign(clone.style, { width: size + 'px', height: size + 'px', left: from.left + from.width / 2 - size / 2 + 'px', top: from.top + from.height / 2 - size / 2 + 'px' });
  document.body.appendChild(clone);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
  clone.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * .5}px, ${dy - 120}px) scale(.6) rotate(180deg)`, opacity: 1, offset: .55 },
    { transform: `translate(${dx}px, ${dy}px) scale(.1) rotate(360deg)`, opacity: .3 },
  ], { duration: 900, easing: 'cubic-bezier(.5,0,.4,1)' }).onfinish = () => clone.remove();
}

function updateCartUI() {
  const cart = getCart();
  const count = cart.reduce((n, i) => n + i.qty, 0);
  $('#cartCount').textContent = count;
  $('#cartCount').style.display = count ? '' : 'none';
  const items = $('#drawerItems'), foot = $('#drawerFoot');
  if (!cart.length) {
    items.innerHTML = `<div class="empty-state"><i class="fa-solid fa-cookie-bite"></i><p>Your cart is empty.<br>Let's fill it with something sweet!</p></div>`;
    foot.innerHTML = `<a href="shop.html" class="btn btn-primary btn-block">Start shopping</a>`;
    return;
  }
  items.innerHTML = cart.map((i, idx) => `
    <div class="cart-item">
      <img src="${i.img}" alt="">
      <div>
        <h4>${escapeHTML(i.name)}</h4>
        <small>${Object.values(i.options || {}).filter(Boolean).map(escapeHTML).join(' · ')}</small>
        <div class="qty" style="margin-top:.4rem">
          <button data-dec="${idx}" aria-label="Decrease">−</button><span>${i.qty}</span><button data-inc="${idx}" aria-label="Increase">+</button>
        </div>
      </div>
      <div style="text-align:right"><strong>${rupee(i.price * i.qty)}</strong><br>
        <button class="remove" data-remove="${idx}" aria-label="Remove"><i class="fa-regular fa-trash-can"></i></button></div>
    </div>`).join('');
  const total = cartTotal(cart), left = FREE_SHIPPING_AT - total;
  foot.innerHTML = `
    <p class="free-ship">${left > 0 ? `Add <b>${rupee(left)}</b> more for <b>FREE delivery</b> 🚚` : '🎉 You unlocked <b>FREE delivery!</b>'}</p>
    <div class="ship-bar"><div style="width:${Math.min(100, (total / FREE_SHIPPING_AT) * 100)}%"></div></div>
    <div class="row"><span>Subtotal</span><span>${rupee(total)}</span></div>
    <a href="checkout.html" class="btn btn-primary btn-block">Checkout <i class="fa-solid fa-arrow-right"></i></a>`;
}

function initCart() {
  $('#cartBtn').onclick = openCart;
  $('#cartClose').onclick = closeCart;
  $('#drawerBackdrop').onclick = closeCart;
  $('#drawerItems').addEventListener('click', (e) => {
    const cart = getCart(), b = e.target.closest('button'); if (!b) return;
    if (b.dataset.inc) cart[b.dataset.inc].qty++;
    if (b.dataset.dec) { const i = cart[b.dataset.dec]; i.qty > 1 ? i.qty-- : cart.splice(b.dataset.dec, 1); }
    if (b.dataset.remove) cart.splice(b.dataset.remove, 1);
    saveCart(cart);
  });
  updateCartUI();
  // keep cart in sync if it changes in another tab
  addEventListener('storage', (e) => { if (e.key === 'sb_cart') updateCartUI(); });
}
function openCart()  { $('#cartDrawer').classList.add('open'); $('#drawerBackdrop').classList.add('open'); document.body.classList.add('no-scroll'); }
function closeCart() { $('#cartDrawer').classList.remove('open'); $('#drawerBackdrop').classList.remove('open'); document.body.classList.remove('no-scroll'); }

/* ---------------- 6. PRODUCT CARD + QUICK VIEW MODAL ---------------- */
function productCard(p, i = 0) {
  return `
  <article class="product-card tilt reveal" style="--d:${(i % 4) * 0.08}s">
    <div class="img-wrap" data-quick="${p.id}">
      ${p.tag ? `<span class="badge">${p.tag}</span>` : ''}
      <span class="veg-badge" title="Eggless available"></span>
      <img src="${p.img}" alt="${p.name}" loading="lazy">
      <span class="quick-view"><i class="fa-regular fa-eye"></i> Quick view</span>
    </div>
    <div class="product-info">
      <h3>${p.name}</h3>
      <div class="rating"><b>${p.rating} ★</b> ${p.reviews.toLocaleString('en-IN')} reviews</div>
      <div class="price-row">
        <span class="price">${rupee(p.price)}<s>${rupee(p.mrp)}</s></span>
        <button class="add-btn" data-add="${p.id}" aria-label="Add ${p.name} to cart"><i class="fa-solid fa-plus"></i></button>
      </div>
    </div>
    <span class="glare"></span>
  </article>`;
}

function openQuickView(id) {
  const p = PRODUCTS.find((x) => x.id === +id); if (!p) return;
  let w = 0, eggless = false, qty = 1;
  const box = $('#quickBox');
  box.innerHTML = `
    <button class="modal-close" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>
    <div class="modal-img"><img src="${p.img}" alt="${p.name}" id="qvImg"></div>
    <div class="modal-body">
      <span class="badge" style="position:static;width:max-content">${CATEGORIES[p.cat].name}</span>
      <h2>${p.name}</h2>
      <div class="rating"><b>${p.rating} ★</b> ${p.reviews.toLocaleString('en-IN')} reviews</div>
      <div class="price" id="qvPrice"></div>
      <p class="desc">${p.desc}</p>
      ${p.byWeight ? `<span class="label">Choose weight</span>
        <div class="options" id="qvWeights">${WEIGHTS.map((x, i) => `<button class="option ${i ? '' : 'selected'}" data-w="${i}">${x.label}</button>`).join('')}</div>` : ''}
      <label class="switch"><input type="checkbox" id="qvEggless"> Make it eggless (+${rupee(EGGLESS_EXTRA)})</label>
      ${p.byWeight ? `<div class="field"><label for="qvMsg">Message on cake (optional)</label><input id="qvMsg" maxlength="30" placeholder="Happy Birthday Priya!"></div>` : ''}
      <div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap">
        <div class="qty"><button id="qvMinus">−</button><span id="qvQty">1</span><button id="qvPlus">+</button></div>
        <button class="btn btn-primary" id="qvAdd"><i class="fa-solid fa-bag-shopping"></i> Add to cart</button>
      </div>
      <p class="note"><i class="fa-solid fa-truck-fast"></i> Same-day delivery available · Free delivery above ${rupee(FREE_SHIPPING_AT)}</p>
    </div>`;
  const refresh = () => { const unit = priceFor(p, w, eggless);
    $('#qvPrice').innerHTML = `${rupee(unit * qty)} <s>${rupee(p.mrp * (p.byWeight ? WEIGHTS[w].factor : 1) * qty)}</s>`; $('#qvQty').textContent = qty; };
  refresh();
  box.querySelector('.modal-close').onclick = closeModal;
  $('#qvEggless').onchange = (e) => { eggless = e.target.checked; refresh(); };
  $('#qvMinus').onclick = () => { qty = Math.max(1, qty - 1); refresh(); };
  $('#qvPlus').onclick = () => { qty = Math.min(20, qty + 1); refresh(); };
  $$('#qvWeights .option').forEach((b) => (b.onclick = () => {
    $$('#qvWeights .option').forEach((x) => x.classList.remove('selected')); b.classList.add('selected'); w = +b.dataset.w; refresh(); }));
  $('#qvAdd').onclick = () => {
    const msg = $('#qvMsg')?.value.trim();
    addToCart({ id: p.id, name: p.name, img: p.img, price: priceFor(p, w, eggless), qty,
      options: { weight: p.byWeight ? WEIGHTS[w].label : '', eggless: eggless ? 'Eggless' : '', message: msg ? `“${msg}”` : '' } }, $('#qvImg'));
    setTimeout(closeModal, 300);
  };
  $('#quickModal').classList.add('open'); document.body.classList.add('no-scroll');
}
function closeModal() { $('#quickModal')?.classList.remove('open'); if (!$('#cartDrawer')?.classList.contains('open')) document.body.classList.remove('no-scroll'); }

function initProductClicks() {
  document.addEventListener('click', (e) => {
    const add = e.target.closest('[data-add]');
    if (add) { e.preventDefault(); const card = add.closest('.product-card'); addProductById(add.dataset.add, card?.querySelector('img')); return; }
    const quick = e.target.closest('[data-quick]');
    if (quick) { e.preventDefault(); openQuickView(quick.dataset.quick); }
  });
  $('#quickModal').addEventListener('click', (e) => { if (e.target.id === 'quickModal') closeModal(); });
}

/* ---------------- 7. MOTION: scroll reveal, 3D tilt, sprinkles ---------------- */
let revealObserver;
function initReveal(root = document) {
  revealObserver ??= new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); revealObserver.unobserve(en.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal:not(.in)', root).forEach((el) => revealObserver.observe(el));
}

/* Cards lean towards the mouse like a real 3D object, with a light "glare" */
function initTilt() {
  if (reduceMotion || matchMedia('(hover: none)').matches) return;
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest('.tilt'); if (!card) return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--ry', (x - 0.5) * 14 + 'deg');
    card.style.setProperty('--rx', (0.5 - y) * 14 + 'deg');
    card.style.setProperty('--gx', x * 100 + '%');
    card.style.setProperty('--gy', y * 100 + '%');
  });
  document.addEventListener('pointerout', (e) => {
    const card = e.target.closest('.tilt');
    if (card && !card.contains(e.relatedTarget)) { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); }
  });
}

/* Colourful sprinkles floating up in a section's background */
function addSprinkles(container, count = 22) {
  if (reduceMotion) return;
  const colors = ['#e4517c', '#ffe4c4', '#d9a85b', '#ffffff', '#ff9fb8', '#7bd3c4'];
  for (let i = 0; i < count; i++) {
    const s = document.createElement('span');
    s.className = 'sprinkle';
    s.style.cssText = `left:${Math.random() * 100}%;background:${colors[i % colors.length]};animation-duration:${12 + Math.random() * 14}s;animation-delay:-${Math.random() * 20}s;transform:scale(${0.6 + Math.random()})`;
    container.appendChild(s);
  }
}

/* ---------------- 8. HELPERS ---------------- */
function toast(html, icon = 'fa-circle-info') {
  const t = document.createElement('div');
  t.className = 'toast'; t.innerHTML = `<i class="fa-solid ${icon}"></i><span>${html}</span>`;
  $('#toasts').appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 2600);
}
function confetti(n = 120) {
  const colors = ['#e4517c', '#ffe4c4', '#d9a85b', '#7bd3c4', '#ffffff', '#c23a63'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('span');
    c.className = 'confetti';
    c.style.cssText = `left:${Math.random() * 100}vw;background:${colors[i % colors.length]};animation-duration:${2 + Math.random() * 2.5}s;animation-delay:${Math.random() * .6}s;border-radius:${Math.random() > .5 ? '50%' : '2px'}`;
    document.body.appendChild(c); setTimeout(() => c.remove(), 5500);
  }
}
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

/* ---------------- START ---------------- */
renderLayout();
initPageTransitions();
initNavbar();
initCart();
initProductClicks();
initTilt();
document.addEventListener('DOMContentLoaded', () => initReveal());
