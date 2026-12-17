// =====================================================================
// ЛР №6, п. 3. Делегування подій: при виборі елемента колекції (картки
// товару) відкривається модальне вікно з описом цього товару.
// Один обробник click висить на батьківському контейнері .cards, а не на
// кожній картці окремо.
// =====================================================================
const cardsList = document.querySelector('#products .cards');
const productModal = document.getElementById('product-modal');
const productBody = productModal.querySelector('.product-body');

// делегування: слухаємо клік на контейнері
cardsList.addEventListener('click', event => {
  const card = event.target.closest('.card');   // елемент, по якому клікнули
  if (!card) return;                             // клік між картками — нічого не робимо

  const product = products.find(item => item.id === card.dataset.id);
  if (!product) return;

  // кнопка «У кошик» на картці — додаємо одразу, без модального вікна (ЛР №7)
  if (event.target.closest('[data-add]')) {
    addToCart(product.id);
    return;
  }

  openProductModal(product);
});

function openProductModal(product) {
  const { title, category, price, oldPrice, img, description, specs, id } = product;
  productBody.innerHTML = `
    <img class="product-img" src="${img}" alt="${title}" width="200" height="160">
    <div class="product-info">
      <span class="product-cat">${category}</span>
      <h2 id="product-title">${title}</h2>
      <p class="product-price">${formatPrice(price)} <s>${formatPrice(oldPrice)}</s></p>
      <p>${description}</p>
      <ul class="product-specs">${specs.map(spec => `<li>${spec}</li>`).join('')}</ul>
      <button type="button" class="auth-submit" data-add-modal="${id}">🛒 Додати в кошик</button>
    </div>`;
  productModal.hidden = false;
  requestAnimationFrame(() => productModal.classList.add('open'));
  console.log(`Відкрито опис товару: ${title}`);
}

function closeProductModal() {
  productModal.classList.remove('open');
  setTimeout(() => { productModal.hidden = true; }, 250);
}

// усередині модального вікна теж делегування: закриття і «Додати в кошик»
productModal.addEventListener('click', event => {
  if (event.target.closest('[data-close]')) closeProductModal();
  const addBtn = event.target.closest('[data-add-modal]');
  if (addBtn) {
    addToCart(addBtn.dataset.addModal);
    closeProductModal();
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !productModal.hidden) closeProductModal();
});
