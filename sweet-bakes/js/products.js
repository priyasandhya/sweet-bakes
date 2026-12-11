/* =========================================================
   PRODUCTS — all the items in the shop live here.
   To add a new cake: copy one object, give it a new id,
   and put its photo in the /images folder.
   (Later, this list will come from your Python/Django database.)
   ========================================================= */

const CATEGORIES = {
  cakes:    { name: 'Cakes & Pastries',   icon: 'fa-cake-candles' },
  theme:    { name: 'Theme Cakes',        icon: 'fa-wand-magic-sparkles' },
  desserts: { name: 'Desserts',           icon: 'fa-ice-cream' },
  cookies:  { name: 'Biscuits & Cookies', icon: 'fa-cookie-bite' },
};

const PRODUCTS = [
  { id: 1,  name: 'Chocolate Truffle Cake', cat: 'cakes', price: 649, mrp: 799, img: 'images/bake3.jpg', rating: 4.8, reviews: 1240, tag: 'Bestseller', byWeight: true,
    desc: 'Layers of moist dark-chocolate sponge filled with silky truffle ganache and finished with chocolate shavings.' },
  { id: 2,  name: 'Classic Red Velvet', cat: 'cakes', price: 749, mrp: 899, img: 'images/redvelvet.jpg', rating: 4.9, reviews: 980, tag: 'Bestseller', byWeight: true,
    desc: 'Velvety crimson sponge with a whisper of cocoa, layered with tangy cream-cheese frosting.' },
  { id: 3,  name: 'Strawberry Bliss Cake', cat: 'cakes', price: 599, mrp: 699, img: 'images/strawberry.jpg', rating: 4.7, reviews: 640, tag: 'New', byWeight: true,
    desc: 'Fluffy vanilla sponge, fresh strawberry compote and clouds of whipped cream.' },
  { id: 4,  name: 'Choco Ball Celebration', cat: 'cakes', price: 899, mrp: 1049, img: 'images/bake2.jpg', rating: 4.8, reviews: 410, tag: 'Premium', byWeight: true,
    desc: 'Rich chocolate buttercream cake crowned with milk and white chocolate pearls.' },
  { id: 5,  name: 'Chocolava Cake', cat: 'cakes', price: 129, mrp: 159, img: 'images/chocolava.jpg', rating: 4.9, reviews: 2210, tag: 'Hot', byWeight: false,
    desc: 'A warm chocolate cake with a gooey molten centre. Best served warm!' },
  { id: 6,  name: 'Dream Cake', cat: 'theme', price: 999, mrp: 1199, img: 'images/dreamcake.jpg', rating: 4.8, reviews: 530, tag: 'Trending', byWeight: true,
    desc: 'Our signature dreamy celebration cake with layers of mousse, cream and crunchy praline.' },
  { id: 7,  name: 'Designer Custom Cake', cat: 'theme', price: 1499, mrp: 1799, img: 'images/customisedcake.jpg', rating: 4.9, reviews: 312, tag: 'Customisable', byWeight: true,
    desc: 'A one-of-a-kind cake designed around your theme: birthdays, anniversaries, baby showers and more.' },
  { id: 8,  name: 'Birthday Surprise Box', cat: 'theme', price: 1199, mrp: 1399, img: 'images/cupcakes.jpg', rating: 4.6, reviews: 205, tag: 'Gift', byWeight: false,
    desc: 'A party box of 6 frosted cupcakes, candles and a greeting card. Perfect for surprises.' },
  { id: 9,  name: 'Mini Cheesecake', cat: 'desserts', price: 199, mrp: 249, img: 'images/minicheesecake.jpg', rating: 4.7, reviews: 760, tag: 'Bestseller', byWeight: false,
    desc: 'Creamy New-York-style baked cheesecake on a buttery biscuit base.' },
  { id: 10, name: 'Dessert Jar Combo', cat: 'desserts', price: 349, mrp: 449, img: 'images/deserts.jpg', rating: 4.6, reviews: 330, tag: 'Combo', byWeight: false,
    desc: 'Three layered dessert jars: tiramisu, chocolate mousse and berry cheesecake.' },
  { id: 11, name: 'Cupcake Box (6 pcs)', cat: 'desserts', price: 399, mrp: 479, img: 'images/cupcakes.jpg', rating: 4.8, reviews: 890, tag: 'Popular', byWeight: false,
    desc: 'Six soft cupcakes swirled with buttercream in assorted flavours.' },
  { id: 12, name: 'Choco Chip Cookies', cat: 'cookies', price: 249, mrp: 299, img: 'images/cookies.jpg', rating: 4.8, reviews: 1430, tag: 'Bestseller', byWeight: false,
    desc: 'Crispy edges, chewy centres and loaded with Belgian chocolate chips (pack of 10).' },
  { id: 13, name: 'Assorted Cookie Tin', cat: 'cookies', price: 549, mrp: 649, img: 'images/cookies.jpg', rating: 4.7, reviews: 420, tag: 'Gift', byWeight: false,
    desc: 'A keepsake tin of butter, oatmeal-raisin, almond and double-chocolate cookies.' },
];

/* Weight options for cakes sold by weight: label + price multiplier */
const WEIGHTS = [
  { label: '0.5 kg', factor: 1 },
  { label: '1 kg',   factor: 1.9 },
  { label: '2 kg',   factor: 3.6 },
];
const EGGLESS_EXTRA = 50;      // ₹ extra for eggless
const FREE_SHIPPING_AT = 999;  // free delivery above this amount
const DELIVERY_FEE = 49;

/* ---------------------------------------------------------
   LOAD PRODUCTS FROM THE DJANGO BACKEND
   When the site runs through Django (http://localhost:8000), the real
   products come from /api/products/ and replace the list above.
   If the backend isn't running (e.g. you double-clicked index.html),
   the list above is used instead, so the site always works.
   Pages wait for this with:  productsReady.then(() => { ... })
   --------------------------------------------------------- */
const productsReady = (async () => {
  if (!location.protocol.startsWith('http')) return;
  try {
    const res = await fetch('/api/products/', { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    Object.keys(CATEGORIES).forEach((k) => delete CATEGORIES[k]);
    Object.assign(CATEGORIES, data.categories);
    PRODUCTS.splice(0, PRODUCTS.length, ...data.products);
  } catch (err) {
    console.info('Backend not available, using the built-in product list.', err.message);
  }
})();
