/* =========================================================
   CUSTOM.JS: the "Design a Cake" builder
   Every choice updates the 3D cake and the price.
   ========================================================= */

const OPTIONS = {
  shape: [
    { key: 'round',  label: 'Round',  icon: 'fa-circle', price: 0 },
    { key: 'square', label: 'Square', icon: 'fa-square', price: 100 },
  ],
  tiers: [
    { key: 1, label: '1 tier · 1 kg', price: 899 },
    { key: 2, label: '2 tiers · 2 kg', price: 1599 },
    { key: 3, label: '3 tiers · 3 kg', price: 2399 },
  ],
  flavour: [
    { key: 'chocolate',    label: 'Chocolate',    color: '#4a2219', price: 0 },
    { key: 'vanilla',      label: 'Vanilla',      color: '#f6e3c4', price: 0 },
    { key: 'redvelvet',    label: 'Red Velvet',   color: '#9e1b32', price: 150 },
    { key: 'strawberry',   label: 'Strawberry',   color: '#f4a7b9', price: 100 },
    { key: 'butterscotch', label: 'Butterscotch', color: '#d9a55b', price: 100 },
  ],
  drip: [
    { key: 'dark',      label: 'Dark Chocolate',  color: '#2a0f0a', price: 0 },
    { key: 'white',     label: 'White Chocolate', color: '#f5ead8', price: 50 },
    { key: 'caramel',   label: 'Caramel',         color: '#b8742a', price: 50 },
    { key: 'pink',      label: 'Strawberry',      color: '#e4517c', price: 50 },
    { key: 'blueberry', label: 'Blueberry',       color: '#4b3a8c', price: 80 },
  ],
  toppings: [
    { key: 'cream',     label: 'Cream Rosettes',  icon: 'fa-cloud',        price: 0 },
    { key: 'balls',     label: 'Choco Pearls',    icon: 'fa-circle-dot',   price: 80 },
    { key: 'cherries',  label: 'Cherries',        icon: 'fa-apple-whole',  price: 60 },
    { key: 'sprinkles', label: 'Sprinkles',       icon: 'fa-star',         price: 30 },
    { key: 'candles',   label: 'Candles',         icon: 'fa-fire',         price: 20 },
  ],
};

const choice = { shape: 'round', tiers: 2, flavour: 'chocolate', drip: 'dark', toppings: ['cream', 'balls', 'cherries', 'candles'] };
const pick = (group, key) => OPTIONS[group].find((o) => o.key === key);

/* Draw the option buttons */
$$('[data-group]').forEach((box) => {
  const group = box.dataset.group;
  box.innerHTML = OPTIONS[group].map((o) => `
    <button class="option" data-key="${o.key}">
      ${o.color ? `<span class="swatch" style="background:${o.color}"></span>` : ''}
      ${o.icon ? `<i class="fa-solid ${o.icon}"></i>` : ''}
      ${o.label}${o.price && group !== 'tiers' ? ` <small>+₹${o.price}</small>` : ''}
    </button>`).join('');
});

/* Clicking an option */
document.querySelector('.builder-panel').addEventListener('click', (e) => {
  const btn = e.target.closest('.option'); if (!btn) return;
  const group = btn.parentElement.dataset.group;
  let key = btn.dataset.key; if (group === 'tiers') key = +key;
  if (group === 'toppings') {
    choice.toppings = choice.toppings.includes(key) ? choice.toppings.filter((t) => t !== key) : [...choice.toppings, key];
  } else {
    choice[group] = key;
  }
  refresh(true);
});

let cake3d = null;
mountCake3D($('#preview'), {}).then((c) => { cake3d = c; refresh(true); });

function total() {
  return pick('tiers', choice.tiers).price + pick('shape', choice.shape).price + pick('flavour', choice.flavour).price +
    pick('drip', choice.drip).price + choice.toppings.reduce((s, t) => s + pick('toppings', t).price, 0) +
    ($('#eggless').checked ? 100 : 0);
}

function refresh(rebuild3D) {
  // highlight selected buttons
  $$('[data-group]').forEach((box) => {
    const g = box.dataset.group;
    $$('.option', box).forEach((b) => {
      const k = g === 'tiers' ? +b.dataset.key : b.dataset.key;
      b.classList.toggle('selected', g === 'toppings' ? choice.toppings.includes(k) : choice[g] === k);
    });
  });
  // animate the price change
  const el = $('#total'), from = parseInt(el.textContent.replace(/\D/g, '')) || 0, to = total(), start = performance.now();
  (function step(now) { const p = Math.min(1, (now - start) / 400); el.textContent = rupee(from + (to - from) * p); if (p < 1) requestAnimationFrame(step); })(start);
  $('#weightInfo').textContent = `${choice.tiers} kg · serves ${choice.tiers * 8}–${choice.tiers * 10} people`;

  if (rebuild3D && cake3d) cake3d.update({
    tiers: choice.tiers, shape: choice.shape,
    body: pick('flavour', choice.flavour).color, drip: pick('drip', choice.drip).color,
    toppings: choice.toppings,
  });
}

$('#msg').addEventListener('input', (e) => ($('#previewMsg').textContent = e.target.value));
$('#eggless').addEventListener('change', () => refresh(false));

// delivery date: earliest = tomorrow (custom cakes need a day)
const tomorrow = new Date(Date.now() + 864e5).toISOString().split('T')[0];
$('#date').min = tomorrow; $('#date').value = tomorrow;

$('#addCustom').addEventListener('click', () => {
  const msg = $('#msg').value.trim();
  addToCart({
    id: 'custom', name: `Custom ${pick('flavour', choice.flavour).label} Cake`, img: 'images/customisedcake.jpg', price: total(),
    options: {
      design: `${choice.tiers}-tier ${choice.shape}, ${pick('drip', choice.drip).label} drip`,
      toppings: choice.toppings.map((t) => pick('toppings', t).label).join(', '),
      eggless: $('#eggless').checked ? 'Eggless' : '',
      message: msg ? `“${msg}”` : '',
      date: 'Deliver ' + $('#date').value,
    },
  });
  confetti(60);
  setTimeout(openCart, 600);
});

addSprinkles($('#banner'), 14);
refresh(false);
