// =====================================================================
// ЛР №7, завдання 1. Кошик з пагінацією.
// Вміст кошика зберігається у localStorage (Web Storage API) у форматі
// JSON, тому не зникає після оновлення сторінки.
// Список товарів у кошику розбивається на сторінки по PAGE_SIZE позицій.
// =====================================================================
const CART_KEY = 'gadgetmarket-cart';
const PAGE_SIZE = 3;

const cartModal = document.getElementById('cart-modal');
const cartList = document.getElementById('cart-list');
const cartPager = document.getElementById('cart-pager');
const cartTotal = document.getElementById('cart-total');
const cartCount = document.getElementById('cart-count');
const cartToast = document.getElementById('cart-toast');

let cart = loadCart();   // [{ id: 'nova-x', qty: 2 }, ...]
let currentPage = 1;

// ---------- робота зі сховищем ----------
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // пошкоджені дані у сховищі — починаємо з порожнього кошика
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// ---------- дії з кошиком ----------
function addToCart(id) {
  const line = cart.find(item => item.id === id);
  if (line) line.qty += 1;
  else cart.push({ id, qty: 1 });
  saveCart();
  updateCount();
  const { title } = products.find(p => p.id === id);
  showToast(`«${title}» додано в кошик`);
  console.log('Кошик:', cart);
}

function changeQty(id, delta) {
  const line = cart.find(item => item.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty < 1) cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

function clearCart() {
  cart = [];
  localStorage.removeItem(CART_KEY);
  currentPage = 1;
  renderCart();
}

// ---------- відображення ----------
function updateCount() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  cartCount.textContent = count;
  cartCount.classList.remove('bump');
  void cartCount.offsetWidth;            // перезапуск анімації
  cartCount.classList.add('bump');
}

function renderCart() {
  updateCount();

  if (cart.length === 0) {
    cartList.innerHTML = '<li class="cart-empty">Кошик порожній. Додайте товари з каталогу 🛍️</li>';
    cartPager.innerHTML = '';
    cartTotal.textContent = formatPrice(0);
    return;
  }

  // пагінація: скільки всього сторінок і які позиції показати на поточній
  const totalPages = Math.ceil(cart.length / PAGE_SIZE);
  currentPage = Math.min(currentPage, totalPages);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageItems = cart.slice(start, start + PAGE_SIZE);

  cartList.innerHTML = pageItems
    .map(({ id, qty }) => {
      const { title, price, img } = products.find(p => p.id === id);
      return `
        <li class="cart-item" data-id="${id}">
          <img src="${img}" alt="${title}" width="64" height="52">
          <div class="cart-name">${title}<small>${formatPrice(price)} × ${qty}</small></div>
          <div class="qty">
            <button type="button" data-action="minus" aria-label="Менше">−</button>
            <span>${qty}</span>
            <button type="button" data-action="plus" aria-label="Більше">+</button>
          </div>
          <b class="cart-sum">${formatPrice(price * qty)}</b>
          <button type="button" class="cart-remove" data-action="remove" aria-label="Видалити">✕</button>
        </li>`;
    })
    .join('');

  // кнопки сторінок: «‹», 1, 2, …, «›»
  let pagesHtml = `<button type="button" data-page="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>‹</button>`;
  for (let page = 1; page <= totalPages; page += 1) {
    pagesHtml += `<button type="button" data-page="${page}" class="${page === currentPage ? 'active' : ''}">${page}</button>`;
  }
  pagesHtml += `<button type="button" data-page="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>›</button>`;
  cartPager.innerHTML = totalPages > 1 ? pagesHtml : '';

  const total = cart.reduce((sum, { id, qty }) => sum + products.find(p => p.id === id).price * qty, 0);
  cartTotal.textContent = formatPrice(total);
}

let toastTimer;
function showToast(text) {
  cartToast.textContent = text;
  cartToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => cartToast.classList.remove('show'), 2000);
}

// ---------- відкриття / закриття ----------
function openCart() {
  currentPage = 1;
  renderCart();
  cartModal.hidden = false;
  requestAnimationFrame(() => cartModal.classList.add('open'));
}

function closeCart() {
  cartModal.classList.remove('open');
  setTimeout(() => { cartModal.hidden = true; }, 250);
}

document.getElementById('cart-open').addEventListener('click', openCart);

// делегування: один обробник на всі кнопки всередині вікна кошика
cartModal.addEventListener('click', event => {
  const target = event.target;
  if (target.closest('[data-close]')) return closeCart();
  if (target.closest('#cart-clear')) return clearCart();

  const pageBtn = target.closest('[data-page]');
  if (pageBtn && !pageBtn.disabled) {
    currentPage = Number(pageBtn.dataset.page);
    return renderCart();
  }

  const actionBtn = target.closest('[data-action]');
  if (!actionBtn) return;
  const { id } = actionBtn.closest('.cart-item').dataset;
  const action = actionBtn.dataset.action;
  if (action === 'plus') changeQty(id, 1);
  if (action === 'minus') changeQty(id, -1);
  if (action === 'remove') removeFromCart(id);
});

document.getElementById('cart-checkout').addEventListener('click', () => {
  if (cart.length === 0) return showToast('Кошик порожній');
  console.log('Замовлення оформлено:', cart);
  showToast('Дякуємо! Замовлення прийнято, менеджер зв\'яжеться з вами');
  clearCart();
  closeCart();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !cartModal.hidden) closeCart();
});

// при завантаженні сторінки — лічильник з localStorage
cartCount.textContent = cart.reduce((sum, item) => sum + item.qty, 0);
