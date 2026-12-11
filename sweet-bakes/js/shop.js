/* =========================================================
   SHOP.JS: filter, search and sort the products
   The page reads the URL:  shop.html?cat=cakes   or   shop.html?q=chocolate
   ========================================================= */

const params = new URLSearchParams(location.search);
const state = {
  cat: params.get('cat') || 'all',
  q: params.get('q') || '',
  sort: 'popular',
  budget: false,
};

const grid = $('#productGrid');
$('#shopSearch').value = state.q;
addSprinkles($('#banner'), 14);

/* Category chips */
function renderChips() {
  const all = { all: { name: 'All', icon: 'fa-border-all' }, ...CATEGORIES };
  $('#chips').innerHTML = Object.entries(all).map(([key, c]) =>
    `<button class="chip ${state.cat === key ? 'active' : ''}" data-cat="${key}"><i class="fa-solid ${c.icon}"></i> ${c.name}</button>`).join('');
}

function render() {
  const title = state.cat === 'all' ? (state.q ? `Results for “${escapeHTML(state.q)}”` : 'All Treats') : CATEGORIES[state.cat].name;
  $('#shopTitle').innerHTML = title;
  $('#crumb').innerHTML = title;
  document.title = `${state.cat === 'all' ? 'Shop' : CATEGORIES[state.cat].name} | Sweet Bakes`;

  // highlight the matching link in the navbar
  $$('.nav-links a').forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `shop.html?cat=${state.cat}`));

  const q = state.q.toLowerCase();
  let list = PRODUCTS.filter((p) =>
    (state.cat === 'all' || p.cat === state.cat) &&
    (!q || (p.name + ' ' + p.desc).toLowerCase().includes(q)) &&
    (!state.budget || p.price < 500));

  const sorters = {
    popular: (a, b) => b.reviews - a.reviews,
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
  };
  list.sort(sorters[state.sort]);

  $('#resultCount').textContent = `${list.length} ${list.length === 1 ? 'treat' : 'treats'} found`;
  grid.innerHTML = list.length ? list.map(productCard).join('') :
    `<div class="empty-state" style="grid-column:1/-1"><i class="fa-solid fa-magnifying-glass"></i>
     <p>No treats match your search.<br><button class="btn btn-dark" style="margin-top:1rem" id="resetBtn">Show everything</button></p></div>`;
  initReveal(grid);

  // keep the URL in sync, so the page can be shared or refreshed
  const url = new URLSearchParams();
  if (state.cat !== 'all') url.set('cat', state.cat);
  if (state.q) url.set('q', state.q);
  history.replaceState(null, '', 'shop.html' + (url.toString() ? '?' + url : ''));
}

$('#chips').addEventListener('click', (e) => {
  const chip = e.target.closest('[data-cat]'); if (!chip) return;
  state.cat = chip.dataset.cat; renderChips(); render();
});
let typing;
$('#shopSearch').addEventListener('input', (e) => { clearTimeout(typing); typing = setTimeout(() => { state.q = e.target.value.trim(); render(); }, 200); });
$('#sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
$('#underBudget').addEventListener('change', (e) => { state.budget = e.target.checked; render(); });
grid.addEventListener('click', (e) => {
  if (e.target.id === 'resetBtn') { Object.assign(state, { cat: 'all', q: '', budget: false }); $('#shopSearch').value = ''; $('#underBudget').checked = false; renderChips(); render(); }
});

// wait for the products from the backend, then draw the page
productsReady.then(() => {
  if (!CATEGORIES[state.cat]) state.cat = 'all';
  renderChips();
  render();
});
