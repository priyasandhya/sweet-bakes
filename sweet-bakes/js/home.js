/* =========================================================
   HOME.JS: things only the home page needs
   ========================================================= */

/* 1. Live 3D cake in the hero */
mountCake3D(document.getElementById('hero3d'), { tiers: 3, orbiters: true, parallax: true });

/* 2. Hero title: split into words so each one flips in, in 3D */
(function splitTitle() {
  const h1 = document.getElementById('heroTitle');
  let i = 0;
  const wrap = (text) => text.split(/(\s+)/).map((w) => (w.trim() ? `<span class="split-word" style="--i:${i++}">${w}</span>` : w)).join('');
  h1.innerHTML = [...h1.childNodes].map((n) =>
    n.nodeType === 3 ? wrap(n.textContent) : `<${n.tagName.toLowerCase()}>${wrap(n.textContent)}</${n.tagName.toLowerCase()}>`).join('');
})();

/* 3. Count-up numbers (50,000+ happy customers...) */
(function countUp() {
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target, end = +el.dataset.count, start = performance.now(), dur = 1800;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur), val = Math.round(end * (1 - Math.pow(1 - p, 3)));
      el.textContent = val.toLocaleString('en-IN') + (p === 1 && end > 2 ? '+' : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step); io.unobserve(el);
  }));
  $$('[data-count]').forEach((el) => io.observe(el));
})();

/* 4. Floating sprinkles in the hero background */
addSprinkles(document.getElementById('hero'));

/* 5. Bestsellers grid (waits for products from the backend) */
productsReady.then(() => {
  const best = PRODUCTS.filter((p) => ['Bestseller', 'Hot', 'Trending', 'Premium'].includes(p.tag)).slice(0, 8);
  document.getElementById('bestsellers').innerHTML = best.map(productCard).join('');
  initReveal();
});

/* 6. 3D rotating carousel: items are placed around a circle in 3D space */
(function carousel() {
  const ring = document.getElementById('ring'), stage = document.getElementById('carousel');
  const items = [...ring.children], n = items.length, step = 360 / n;
  let rot = 0, target = 0, dragging = false, startX = 0, startRot = 0, moved = 0;

  function layout() {
    const w = ring.offsetWidth, radius = Math.round(w / 2 / Math.tan(Math.PI / n)) + 40;
    items.forEach((it, i) => (it.style.transform = `rotateY(${i * step}deg) translateZ(${radius}px)`));
    ring.dataset.radius = radius;
  }
  function render() {
    rot += (target - rot) * 0.08;                          // smooth easing towards the target angle
    ring.style.transform = `translateZ(${-ring.dataset.radius}px) rotateY(${rot}deg)`;
    if (!dragging && !reduceMotion) target -= 0.06;        // slow auto-spin
    requestAnimationFrame(render);
  }
  layout(); addEventListener('resize', layout); render();

  document.getElementById('nextBtn').onclick = () => (target = Math.round(target / step) * step - step);
  document.getElementById('prevBtn').onclick = () => (target = Math.round(target / step) * step + step);

  stage.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; startX = e.clientX; startRot = target; });
  addEventListener('pointermove', (e) => { if (!dragging) return; moved = Math.abs(e.clientX - startX); target = startRot + (e.clientX - startX) * 0.35; });
  addEventListener('pointerup', () => { if (dragging) { dragging = false; target = Math.round(target / step) * step; } });
  // a drag should not count as a click on a cake
  stage.addEventListener('click', (e) => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); } }, true);
})();

/* 7. Testimonials (duplicated once so the marquee loops seamlessly) */
const reviews = [
  ['Ananya R.', 'The red velvet was unbelievably soft and it arrived 20 minutes early. My mom loved it!'],
  ['Rahul K.', 'Designed a 3-tier cake on the website and it looked exactly like the 3D preview. Magic!'],
  ['Sneha P.', 'Chocolava is my weekly comfort food now. Always warm, always gooey.'],
  ['Arjun M.', 'Ordered at 10pm for a midnight surprise. Perfectly on time. Thank you Sweet Bakes!'],
  ['Divya S.', 'The eggless truffle cake tasted better than any regular cake I have had.'],
];
const testiHTML = reviews.map(([name, text]) => `
  <div class="testi"><div class="stars">★★★★★</div><p>“${text}”</p>
  <div class="who"><span class="avatar">${name[0]}</span>${name}</div></div>`).join('');
document.getElementById('testiTrack').innerHTML = testiHTML + testiHTML;

/* 8. Newsletter */
document.getElementById('newsletterForm').addEventListener('submit', (e) => {
  e.preventDefault();
  document.getElementById('newsletterBox').innerHTML = `
    <h2>Welcome to the sweet side! 🎉</h2>
    <p>Use code <b style="color:var(--rose);font-size:1.3rem;letter-spacing:2px">SWEET10</b> at checkout for 10% off.</p>`;
  confetti(80);
});
