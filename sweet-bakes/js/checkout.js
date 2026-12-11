/* =========================================================
   CHECKOUT.JS: order summary, coupon, form validation, place order
   ========================================================= */

const COUPONS = { SWEET10: 0.10, BIRTHDAY15: 0.15 };
let discountRate = 0;

/* Pre-fill name if the user is logged in */
const user = getUser();
if (user) $('#name').value = user.name;

/* Delivery date: today or later */
const today = new Date().toISOString().split('T')[0];
$('#ddate').min = today; $('#ddate').value = today;

function renderSummary() {
  const cart = getCart();
  if (!cart.length) {
    $('#summaryItems').innerHTML = `<div class="empty-state"><i class="fa-solid fa-basket-shopping"></i><p>Your cart is empty.</p>
      <a href="shop.html" class="btn btn-primary" style="margin-top:1rem">Go shopping</a></div>`;
    $('#summaryTotals').innerHTML = ''; $('#placeBtn').disabled = true; $('#placeBtn').style.opacity = .5;
    return;
  }
  $('#summaryItems').innerHTML = cart.map((i) => `
    <div class="summary-item"><img src="${i.img}" alt="">
      <div><strong>${escapeHTML(i.name)}</strong> × ${i.qty}<br><small style="color:var(--muted)">${Object.values(i.options || {}).filter(Boolean).map(escapeHTML).join(' · ')}</small></div>
      <b>${rupee(i.price * i.qty)}</b></div>`).join('');
  const t = totals();
  $('#summaryTotals').innerHTML = `
    <div class="summary-row"><span>Subtotal</span><span>${rupee(t.subtotal)}</span></div>
    ${t.discount ? `<div class="summary-row" style="color:#1a8f3c"><span>Discount</span><span>−${rupee(t.discount)}</span></div>` : ''}
    <div class="summary-row"><span>Delivery</span><span>${t.delivery ? rupee(t.delivery) : 'FREE'}</span></div>
    ${t.midnight ? `<div class="summary-row"><span>Midnight delivery</span><span>${rupee(t.midnight)}</span></div>` : ''}
    <div class="summary-row total"><span>Total</span><span>${rupee(t.total)}</span></div>`;
}

function totals() {
  const subtotal = cartTotal();
  const discount = Math.round(subtotal * discountRate);
  const delivery = subtotal >= FREE_SHIPPING_AT ? 0 : DELIVERY_FEE;
  const midnight = $('#slot').value.includes('Midnight') ? 99 : 0;
  return { subtotal, discount, delivery, midnight, total: subtotal - discount + delivery + midnight };
}

$('#applyCoupon').onclick = () => {
  const code = $('#coupon').value.trim().toUpperCase();
  if (COUPONS[code]) {
    discountRate = COUPONS[code];
    $('#couponMsg').innerHTML = `<span style="color:#1a8f3c"><i class="fa-solid fa-circle-check"></i> ${code} applied: ${discountRate * 100}% off!</span>`;
    toast('Coupon applied 🎉', 'fa-tag');
  } else {
    discountRate = 0;
    $('#couponMsg').innerHTML = `<span style="color:#d93636">That code isn't valid.</span>`;
  }
  renderSummary();
};
$('#slot').addEventListener('change', renderSummary);
addEventListener('storage', renderSummary);

/* -------- Form validation -------- */
const rules = {
  name:    (v) => v.length >= 3 || 'Please enter your full name',
  phone:   (v) => /^[6-9]\d{9}$/.test(v) || 'Enter a valid 10-digit mobile number',
  address: (v) => v.length >= 10 || 'Please enter the full address',
  city:    (v) => v.length >= 2 || 'Please enter your city',
  pincode: (v) => /^\d{6}$/.test(v) || 'Pincode must be 6 digits',
  ddate:   (v) => (v && v >= today) || 'Choose a delivery date',
};
function validate(id) {
  const input = $('#' + id), result = rules[id](input.value.trim()), field = input.closest('.field');
  field.classList.toggle('error', result !== true);
  field.querySelector('.err').textContent = result === true ? '' : result;
  return result === true;
}
Object.keys(rules).forEach((id) => $('#' + id).addEventListener('blur', () => validate(id)));
['phone', 'pincode'].forEach((id) => $('#' + id).addEventListener('input', (e) => (e.target.value = e.target.value.replace(/\D/g, ''))));

$('#checkoutForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const ok = Object.keys(rules).map(validate).every(Boolean);
  if (!ok) { toast('Please fix the highlighted fields', 'fa-triangle-exclamation'); $('.field.error input, .field.error textarea')?.focus(); return; }
  if (!getCart().length) return;

  // Save the order in the browser (later: send it to the Python backend with fetch())
  const order = {
    id: 'SB' + Date.now().toString().slice(-8),
    items: getCart(), ...totals(),
    customer: { name: $('#name').value.trim(), phone: $('#phone').value, address: $('#address').value.trim(), city: $('#city').value.trim(), pincode: $('#pincode').value },
    delivery: { date: $('#ddate').value, slot: $('#slot').value },
    payment: document.querySelector('[name=pay]:checked').value,
    placedAt: new Date().toISOString(),
  };
  const orders = JSON.parse(localStorage.getItem('sb_orders') || '[]');
  orders.push(order); localStorage.setItem('sb_orders', JSON.stringify(orders));
  saveCart([]);

  $('#successText').innerHTML = `Thank you, <b>${escapeHTML(order.customer.name.split(' ')[0])}</b>! Your order <b>#${order.id}</b> of <b>${rupee(order.total)}</b> will be delivered on <b>${order.delivery.date}</b>, ${order.delivery.slot.split(' (')[0]}.`;
  $('#success').classList.add('open');
  confetti(150);
});

renderSummary();
