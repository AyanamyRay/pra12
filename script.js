
const LOGIN_RE = /^[A-Za-z][A-Za-z0-9_]{3,15}$/;
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@(?!.*(?:^|\.)(?:temp\.com|mailinator\.com)$)[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/i;
const FORBIDDEN_DOMAIN_RE = /@(?:[A-Za-z0-9-]+\.)*(?:temp\.com|mailinator\.com)$/i;
const DATE_RE = /^(?<day>\d{2})\.(?<month>\d{2})\.(?<year>\d{4})$/;
const PHONE_RE = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
const CARD_RE = /^\d{4} \d{4} \d{4} \d{4}$/;
const PASSWORD_RE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])(?=\S{8,}$)/;
const SPECIAL_RE = /[!@#$%^&*]/;


function formatDateInput(value) {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return digits.replace(/(\d{2})(\d+)/, '$1.$2');
  return digits.replace(/(\d{2})(\d{2})(\d+)/, '$1.$2.$3');
}

function formatPhoneInput(value) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('8')) digits = '7' + digits.slice(1);
  if (!digits.startsWith('7')) digits = '7' + digits;
  digits = digits.slice(0, 11);

  const rest = digits.slice(1);
  let out = '+7';
  if (rest.length > 0) out += ' (' + rest.slice(0, 3);
  if (rest.length >= 3) out += ')';
  if (rest.length > 3) out += ' ' + rest.slice(3, 6);
  if (rest.length > 6) out += '-' + rest.slice(6, 8);
  if (rest.length > 8) out += '-' + rest.slice(8, 10);
  return out;
}

function formatCardInput(value) {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}


function detectCardSystem(value) {
  const first = value.replace(/\D/g, '').charAt(0);
  if (first === '2') return 'Мир';
  if (first === '4') return 'Visa';
  if (first === '5') return 'Mastercard';
  if (first === '') return '';
  return 'Неизвестная';
}


function isRealDate(day, month, year) {
  const d = Number(day), m = Number(month), y = Number(year);
  if (m < 1 || m > 12) return false;
  if (d < 1 || d > 31) return false;
  const date = new Date(y, m - 1, d);
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) {
    return false;
  }
  const currentYear = new Date().getFullYear();
  return y >= 1920 && y <= currentYear;
}


function validateLogin(value) {
  if (!value) return { valid: false, message: 'Введите логин' };
  if (!LOGIN_RE.test(value)) {
    return { valid: false, message: '4–16 символов, начинается с латинской буквы, далее буквы, цифры или _' };
  }
  return { valid: true, message: '' };
}

function validateEmail(value) {
  if (!value) return { valid: false, message: 'Введите email' };
  if (FORBIDDEN_DOMAIN_RE.test(value)) {
    return { valid: false, message: 'Временные домены temp.com и mailinator.com запрещены' };
  }
  if (!EMAIL_RE.test(value)) {
    return { valid: false, message: 'Некорректный адрес почты' };
  }
  return { valid: true, message: '' };
}

function validateBirthdate(value) {
  if (!value) return { valid: false, message: 'Введите дату рождения' };
  const match = DATE_RE.exec(value);
  if (!match) {
    return { valid: false, message: 'Формат ДД.ММ.ГГГГ' };
  }
  const { day, month, year } = match.groups;
  if (!isRealDate(day, month, year)) {
    return { valid: false, message: 'Такой даты не существует или год вне диапазона 1920–текущий' };
  }
  return { valid: true, message: '' };
}

function validatePhone(value) {
  if (!value) return { valid: false, message: 'Введите телефон' };
  if (!PHONE_RE.test(value)) {
    return { valid: false, message: 'Формат: +7 (999) 123-45-67' };
  }
  return { valid: true, message: '' };
}

function validateCard(value) {
  if (!value) return { valid: false, message: 'Введите номер карты' };
  if (!CARD_RE.test(value)) {
    return { valid: false, message: '16 цифр в формате 1234 5678 9012 3456' };
  }
  return { valid: true, message: '' };
}

function validatePassword(value) {
  if (!value) return { valid: false, message: 'Введите пароль' };
  if (/\s/.test(value)) return { valid: false, message: 'Пробелы внутри пароля запрещены' };
  if (!PASSWORD_RE.test(value)) {
    return { valid: false, message: 'Пароль не соответствует всем 5 требованиям' };
  }
  return { valid: true, message: '' };
}

function validateConfirm(password, confirm) {
  if (!confirm) return { valid: false, message: 'Повторите пароль' };
  if (password !== confirm) return { valid: false, message: 'Пароли не совпадают' };
  return { valid: true, message: '' };
}


function getPasswordChecks(value) {
  return {
    length:  value.length >= 8 && !/\s/.test(value),
    lower:   /[a-z]/.test(value),
    upper:   /[A-Z]/.test(value),
    digit:   /\d/.test(value),
    special: SPECIAL_RE.test(value) && !/\s/.test(value)
  };
}

function updatePasswordUI(value) {
  const checks = getPasswordChecks(value);
  const items = document.querySelectorAll('#passwordChecklist li');
  let passed = 0;
  items.forEach(li => {
    const rule = li.dataset.rule;
    const ok = checks[rule];
    li.classList.toggle('ok', ok);
    if (ok) passed++;
  });

  const strengthEl = document.getElementById('passwordStrength');
  strengthEl.classList.remove('weak', 'medium', 'strong');
  if (passed <= 2) {
    strengthEl.textContent = 'Сложность: Слабый';
    strengthEl.classList.add('weak');
  } else if (passed <= 4) {
    strengthEl.textContent = 'Сложность: Средний';
    strengthEl.classList.add('medium');
  } else {
    strengthEl.textContent = 'Сложность: Надёжный';
    strengthEl.classList.add('strong');
  }
  return passed;
}


function setFieldState(input, errorEl, result) {
  if (result.valid) {
    input.classList.remove('invalid');
    input.classList.add('valid');
    errorEl.textContent = '';
    errorEl.classList.remove('show');
  } else {
    input.classList.remove('valid');
    input.classList.add('invalid');
    errorEl.textContent = result.message;
    errorEl.classList.add('show');
  }
}

function clearFieldState(input, errorEl) {
  input.classList.remove('valid', 'invalid');
  errorEl.textContent = '';
  errorEl.classList.remove('show');
}


const form = document.getElementById('regForm');
const loginInput = document.getElementById('login');
const emailInput = document.getElementById('email');
const birthdateInput = document.getElementById('birthdate');
const phoneInput = document.getElementById('phone');
const cardInput = document.getElementById('card');
const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirm');

const loginError = document.getElementById('loginError');
const emailError = document.getElementById('emailError');
const birthdateError = document.getElementById('birthdateError');
const phoneError = document.getElementById('phoneError');
const cardError = document.getElementById('cardError');
const passwordError = document.getElementById('passwordError');
const confirmError = document.getElementById('confirmError');

const cardSystemEl = document.getElementById('cardSystem');
const resultEl = document.getElementById('result');
const resultDataEl = document.getElementById('resultData');


loginInput.addEventListener('input', () => {
  if (loginInput.value === '') { clearFieldState(loginInput, loginError); return; }
  setFieldState(loginInput, loginError, validateLogin(loginInput.value));
});
loginInput.addEventListener('blur', () => {
  if (loginInput.value === '') return;
  setFieldState(loginInput, loginError, validateLogin(loginInput.value));
});

emailInput.addEventListener('input', () => {
  if (emailInput.value === '') { clearFieldState(emailInput, emailError); return; }
  setFieldState(emailInput, emailError, validateEmail(emailInput.value));
});
emailInput.addEventListener('blur', () => {
  if (emailInput.value === '') return;
  setFieldState(emailInput, emailError, validateEmail(emailInput.value));
});

birthdateInput.addEventListener('input', () => {
  const formatted = formatDateInput(birthdateInput.value);
  if (birthdateInput.value !== formatted) birthdateInput.value = formatted;
  if (formatted === '') { clearFieldState(birthdateInput, birthdateError); return; }
  if (formatted.length < 10) {
    birthdateInput.classList.remove('valid', 'invalid');
    birthdateError.classList.remove('show');
    birthdateError.textContent = '';
    return;
  }
  setFieldState(birthdateInput, birthdateError, validateBirthdate(formatted));
});
birthdateInput.addEventListener('blur', () => {
  if (birthdateInput.value === '') return;
  setFieldState(birthdateInput, birthdateError, validateBirthdate(birthdateInput.value));
});

phoneInput.addEventListener('input', () => {
  const formatted = formatPhoneInput(phoneInput.value);
  if (phoneInput.value !== formatted) phoneInput.value = formatted;
  if (formatted === '' || formatted === '+7') { clearFieldState(phoneInput, phoneError); return; }
  if (formatted.length < 18) {
    phoneInput.classList.remove('valid', 'invalid');
    phoneError.classList.remove('show');
    phoneError.textContent = '';
    return;
  }
  setFieldState(phoneInput, phoneError, validatePhone(formatted));
});
phoneInput.addEventListener('blur', () => {
  if (phoneInput.value === '' || phoneInput.value === '+7') return;
  setFieldState(phoneInput, phoneError, validatePhone(phoneInput.value));
});

cardInput.addEventListener('input', () => {
  const formatted = formatCardInput(cardInput.value);
  if (cardInput.value !== formatted) cardInput.value = formatted;

  const system = detectCardSystem(formatted);
  cardSystemEl.textContent = system ? 'Платёжная система: ' + system : '';

  if (formatted === '') { clearFieldState(cardInput, cardError); return; }
  if (formatted.replace(/\D/g, '').length < 16) {
    cardInput.classList.remove('valid', 'invalid');
    cardError.classList.remove('show');
    cardError.textContent = '';
    return;
  }
  setFieldState(cardInput, cardError, validateCard(formatted));
});
cardInput.addEventListener('blur', () => {
  if (cardInput.value === '') return;
  setFieldState(cardInput, cardError, validateCard(cardInput.value));
});

passwordInput.addEventListener('input', () => {
  updatePasswordUI(passwordInput.value);
  if (passwordInput.value === '') { clearFieldState(passwordInput, passwordError); return; }
  setFieldState(passwordInput, passwordError, validatePassword(passwordInput.value));

  if (confirmInput.value !== '') {
    setFieldState(confirmInput, confirmError, validateConfirm(passwordInput.value, confirmInput.value));
  }
});
passwordInput.addEventListener('blur', () => {
  if (passwordInput.value === '') return;
  setFieldState(passwordInput, passwordError, validatePassword(passwordInput.value));
});

confirmInput.addEventListener('input', () => {
  if (confirmInput.value === '') { clearFieldState(confirmInput, confirmError); return; }
  setFieldState(confirmInput, confirmError, validateConfirm(passwordInput.value, confirmInput.value));
});
confirmInput.addEventListener('blur', () => {
  if (confirmInput.value === '') return;
  setFieldState(confirmInput, confirmError, validateConfirm(passwordInput.value, confirmInput.value));
});


function maskCard(cardValue) {
  return cardValue.replace(/\d(?=(\d{4}\s?)*\d{4}$)/g, '*');
}

function toISODate(value) {
  return value.replace(/^(\d{2})\.(\d{2})\.(\d{4})$/, '$3-$2-$1');
}


function renderResult(data) {
  resultDataEl.textContent = '';

  const rows = [
    ['Логин', data.login],
    ['Email', data.email],
    ['Дата рождения', data.birthdateISO],
    ['Телефон', data.phone],
    ['Карта', data.cardMasked],
    ['Платёжная система', data.cardSystem],
    ['Пароль', 'Пароль задан']
  ];

  rows.forEach(([label, value]) => {
    const dt = document.createElement('dt');
    dt.textContent = label;
    const dd = document.createElement('dd');
    dd.textContent = value;
    resultDataEl.appendChild(dt);
    resultDataEl.appendChild(dd);
  });

  resultEl.classList.add('show');
}


form.addEventListener('submit', (e) => {
  e.preventDefault();

  const validations = [
    { input: loginInput,     error: loginError,     result: validateLogin(loginInput.value) },
    { input: emailInput,     error: emailError,     result: validateEmail(emailInput.value) },
    { input: birthdateInput, error: birthdateError, result: validateBirthdate(birthdateInput.value) },
    { input: phoneInput,     error: phoneError,     result: validatePhone(phoneInput.value) },
    { input: cardInput,      error: cardError,      result: validateCard(cardInput.value) },
    { input: passwordInput,  error: passwordError,  result: validatePassword(passwordInput.value) },
    { input: confirmInput,   error: confirmError,   result: validateConfirm(passwordInput.value, confirmInput.value) }
  ];

  let firstInvalid = null;
  validations.forEach(v => {
    setFieldState(v.input, v.error, v.result);
    if (!v.result.valid && !firstInvalid) firstInvalid = v.input;
  });

  if (firstInvalid) {
    resultEl.classList.remove('show');
    firstInvalid.focus();
    return;
  }

  renderResult({
    login: loginInput.value,
    email: emailInput.value,
    birthdateISO: toISODate(birthdateInput.value),
    phone: phoneInput.value,
    cardMasked: maskCard(cardInput.value),
    cardSystem: detectCardSystem(cardInput.value)
  });
});

updatePasswordUI('');