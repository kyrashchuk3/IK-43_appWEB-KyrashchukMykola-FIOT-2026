// ===== Вікно авторизації з валідацією (ЛР №4, завдання 10) =====

const modal = document.getElementById('auth-modal');
const form = document.getElementById('auth-form');
const openBtn = document.getElementById('login-open');
const email = document.getElementById('auth-email');
const pass = document.getElementById('auth-pass');
const result = document.getElementById('auth-result');

// правила валідації
const rules = {
  'auth-email': value => {
    if (value.trim() === '') return 'Введіть e-mail';
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim())) return 'Невірний формат e-mail, напр. name@mail.com';
    return '';
  },
  'auth-pass': value => {
    if (value === '') return 'Введіть пароль';
    if (value.length < 8) return `Пароль закороткий: ${value.length} з 8 символів`;
    if (!/[A-Za-zА-Яа-яІіЇїЄєҐґ]/.test(value)) return 'Пароль має містити хоча б одну літеру';
    if (!/\d/.test(value)) return 'Пароль має містити хоча б одну цифру';
    if (/\s/.test(value)) return 'Пароль не може містити пробіли';
    return '';
  },
};

// перевірка одного поля: показує/ховає повідомлення та підсвітку
function validateField(input) {
  const message = rules[input.id](input.value);
  const error = form.querySelector(`.error[data-for="${input.id}"]`);
  error.textContent = message;
  input.classList.toggle('invalid', message !== '');
  input.classList.toggle('valid', message === '' && input.value !== '');
  return message === '';
}

function openModal() {
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('open'));
  email.focus();
}

function closeModal() {
  modal.classList.remove('open');
  setTimeout(() => { modal.hidden = true; }, 250);
}

openBtn.addEventListener('click', openModal);
modal.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeModal));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });

// перевірка «на льоту» після першого виходу з поля
[email, pass].forEach(input => {
  input.addEventListener('blur', () => validateField(input));
  input.addEventListener('input', () => { if (input.classList.contains('invalid') || input.classList.contains('valid')) validateField(input); });
});

document.getElementById('pass-toggle').addEventListener('click', () => {
  pass.type = pass.type === 'password' ? 'text' : 'password';
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const ok = [email, pass].map(validateField).every(Boolean);

  if (!ok) {
    result.textContent = 'Виправте помилки у формі';
    result.className = 'auth-result fail';
    form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    return;
  }

  const name = email.value.trim().split('@')[0];
  result.textContent = `Вітаємо, ${name}! Ви успішно увійшли.`;
  result.className = 'auth-result ok';
  console.log(`Авторизація: ${email.value.trim()}, запам'ятати: ${document.getElementById('auth-remember').checked}`);
  openBtn.textContent = `👤 ${name}`;
  setTimeout(closeModal, 1500);
});
