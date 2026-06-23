const dialog = document.querySelector('#booking-dialog');
const bookingMain = document.querySelector('#booking-main');
const guide = document.querySelector('#guide');
const topicCopy = document.querySelector('#booking-topic');

function openBooking(topic = '') {
  guide.hidden = true;
  bookingMain.hidden = false;
  topicCopy.textContent = topic
    ? `Вы выбрали: «${topic}». Администратор поможет записаться на консультацию и подскажет стоимость.`
    : 'Администратор клиники подскажет ближайшее время и стоимость.';
  dialog.showModal();
  document.body.classList.add('modal-open');
}

document.querySelectorAll('.open-booking').forEach(button => button.addEventListener('click', () => openBooking()));
document.querySelectorAll('.help-card[data-topic], .brain-point[data-topic], .mind-state[data-topic]').forEach(card => card.addEventListener('click', () => openBooking(card.dataset.topic)));

document.querySelector('#start-guide').addEventListener('click', () => {
  bookingMain.hidden = true;
  guide.hidden = false;
  dialog.showModal();
  document.body.classList.add('modal-open');
});

document.querySelectorAll('[data-answer]').forEach(button => button.addEventListener('click', () => openBooking(button.dataset.answer)));
document.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
  if (!inside) dialog.close();
});
dialog.addEventListener('close', () => document.body.classList.remove('modal-open'));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: .08 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
document.querySelector('#year').textContent = new Date().getFullYear();

const readabilityToggle = document.querySelector('#readability-toggle');
try {
  if (localStorage.getItem('large-readable-text') === 'on') document.body.classList.add('large-readable-text');
} catch (_) {}
readabilityToggle.setAttribute('aria-pressed', String(document.body.classList.contains('large-readable-text')));
readabilityToggle.addEventListener('click', () => {
  const enabled = document.body.classList.toggle('large-readable-text');
  readabilityToggle.setAttribute('aria-pressed', String(enabled));
  readabilityToggle.querySelector('span').textContent = enabled ? 'Обычно' : 'Крупнее';
  try { localStorage.setItem('large-readable-text', enabled ? 'on' : 'off'); } catch (_) {}
  showToast(enabled ? 'Крупный текст включён' : 'Обычный размер текста');
});

document.querySelectorAll('.faq-list details').forEach(item => item.addEventListener('toggle', () => {
  if (item.open) document.querySelectorAll('.faq-list details').forEach(other => { if (other !== item) other.open = false; });
}));

// A private one-minute breathing pause. Nothing is transmitted or stored.
const breathSpace = document.querySelector('.breath-space');
const breathStart = document.querySelector('#breath-start');
const breathStop = document.querySelector('#breath-stop');
const breathWord = document.querySelector('#breath-word');
const breathCount = document.querySelector('#breath-count');
let breathTimer;
let breathPhaseTimer;

function stopBreathing(completed = false) {
  clearInterval(breathTimer);
  clearInterval(breathPhaseTimer);
  breathSpace.classList.remove('active');
  breathSpace.classList.toggle('done', completed);
  breathStop.hidden = true;
  breathStart.disabled = false;
  breathStart.innerHTML = completed ? 'Повторить паузу <span>→</span>' : 'Начать 60 секунд <span>→</span>';
  breathWord.textContent = completed ? 'Вы справились' : 'Я здесь';
  breathCount.textContent = completed ? 'Можно двигаться дальше' : '60';
}

breathStart.addEventListener('click', () => {
  stopBreathing(false);
  let seconds = 60;
  let inhale = true;
  breathSpace.classList.add('active');
  breathStart.disabled = true;
  breathStart.textContent = 'Пауза началась';
  breathStop.hidden = false;
  breathWord.textContent = 'Медленный вдох';
  breathCount.textContent = seconds;
  breathPhaseTimer = setInterval(() => {
    inhale = !inhale;
    breathWord.textContent = inhale ? 'Медленный вдох' : 'Спокойный выдох';
  }, 5000);
  breathTimer = setInterval(() => {
    seconds -= 1;
    breathCount.textContent = seconds;
    if (seconds <= 0) stopBreathing(true);
  }, 1000);
});
breathStop.addEventListener('click', () => stopBreathing(false));

// Generic preparation ticks may stay on the visitor's own device.
const prepChecks = [...document.querySelectorAll('[data-prep]')];
const prepBar = document.querySelector('#prep-bar');
const prepStatus = document.querySelector('#prep-status');

function updatePrep() {
  const checked = prepChecks.filter(item => item.checked).length;
  prepBar.style.width = `${checked / prepChecks.length * 100}%`;
  prepStatus.textContent = checked === prepChecks.length ? 'Всё готово' : `${checked} из ${prepChecks.length} отмечено`;
  try {
    localStorage.setItem('visit-preparation', JSON.stringify(prepChecks.map(item => item.checked)));
  } catch (_) {}
}

try {
  const saved = JSON.parse(localStorage.getItem('visit-preparation'));
  if (Array.isArray(saved)) prepChecks.forEach((item, index) => { item.checked = Boolean(saved[index]); });
} catch (_) {}
prepChecks.forEach(item => item.addEventListener('change', updatePrep));
updatePrep();

const toast = document.querySelector('#toast');
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2200);
}

document.querySelector('#share-site').addEventListener('click', async () => {
  const shareData = { title: 'Ринат Уразбахтин — врач-психотерапевт', text: 'Контакты и запись на приём к Ринату Меннагарифовичу Уразбахтину', url: window.location.href };
  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Ссылка скопирована');
    }
  } catch (error) {
    if (error.name !== 'AbortError') showToast('Скопируйте адрес из строки браузера');
  }
});
