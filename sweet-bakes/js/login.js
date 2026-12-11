/* =========================================================
   LOGIN.JS: login & signup on a 3D flip card
   ⚠ DEMO ONLY: accounts are saved in this browser (localStorage).
   A real website must check passwords on the server.
   You'll replace this with Django's built-in authentication later.
   ========================================================= */

addSprinkles($('#authPage'), 20);
const card = $('#authCard');
$$('[data-flip]').forEach((b) => (b.onclick = () => card.classList.toggle('flipped')));
if (location.hash === '#signup') card.classList.add('flipped');

// show / hide password
$$('.toggle-pw').forEach((b) => (b.onclick = () => {
  const input = b.previousElementSibling, show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  b.innerHTML = `<i class="fa-regular ${show ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
}));

function setError(id, msg) {
  const field = $('#' + id).closest('.field');
  field.classList.toggle('error', !!msg);
  field.querySelector('.err').textContent = msg || '';
  return !msg;
}
const emailOK = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// Never store a plain password, even in a demo: store a SHA-256 hash
async function hash(text) {
  if (!crypto.subtle) return 'plain:' + btoa(text);
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const getUsers = () => JSON.parse(localStorage.getItem('sb_users') || '{}');

function loginDone(user, msg) {
  localStorage.setItem('sb_user', JSON.stringify({ name: user.name, email: user.email }));
  toast(msg, 'fa-heart');
  confetti(60);
  setTimeout(() => { sessionStorage.setItem('sb_doors', '1'); $('#doors').classList.remove('open'); setTimeout(() => (location.href = 'index.html'), 750); }, 1200);
}

$('#signupForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('#suName').value.trim(), email = $('#suEmail').value.trim().toLowerCase(), pass = $('#suPass').value;
  const ok = [
    setError('suName', name.length < 3 && 'Please enter your name'),
    setError('suEmail', !emailOK(email) && 'Enter a valid email'),
    setError('suPass', pass.length < 6 && 'Password must be at least 6 characters'),
  ].every(Boolean);
  if (!ok) return;
  const users = getUsers();
  if (users[email]) return setError('suEmail', 'An account with this email already exists');
  users[email] = { name, email, pass: await hash(pass) };
  localStorage.setItem('sb_users', JSON.stringify(users));
  loginDone(users[email], `Welcome, ${escapeHTML(name.split(' ')[0])}! Use code SWEET10 🎉`);
});

$('#loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#loginEmail').value.trim().toLowerCase(), pass = $('#loginPass').value;
  if (![setError('loginEmail', !emailOK(email) && 'Enter a valid email'), setError('loginPass', !pass && 'Enter your password')].every(Boolean)) return;
  const u = getUsers()[email];
  if (!u || u.pass !== (await hash(pass))) {
    setError('loginPass', 'Email or password is incorrect');
    card.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-12px)' }, { transform: 'translateX(12px)' }, { transform: 'translateX(0)' }], { duration: 350 });
    return;
  }
  loginDone(u, `Welcome back, ${escapeHTML(u.name.split(' ')[0])}!`);
});
