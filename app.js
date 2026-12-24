const $ = (selector, root = document) => root.querySelector(selector);
const phone = $('.phone');
const screen = $('.screen');
let current = null;
let opener = null;

/* Opening and closing apps */
function openApp(name, from) {
  const app = $(`.app[data-app="${name}"]`);
  if (!app || current) return;
  const box = screen.getBoundingClientRect();
  const icon = (from && screen.contains(from) ? $('i', from) : screen).getBoundingClientRect();
  app.style.setProperty('--x', `${icon.left + icon.width / 2 - box.left}px`);
  app.style.setProperty('--y', `${icon.top + icon.height / 2 - box.top}px`);
  current = app;
  opener = from;
  app.inert = false;
  $('.home').inert = true;
  app.classList.add('on');
  screen.classList.add('open');
  $('.bar').focus({ preventScroll: true });
}

function closeApp() {
  if (!current) return;
  current.classList.remove('on');
  current.inert = true;
  $('.home').inert = false;
  screen.classList.remove('open');
  stopBreathing();
  opener?.focus({ preventScroll: true });
  current = null;
}

document.querySelectorAll('.app').forEach(app => { app.inert = true; });
document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', () => openApp(button.dataset.open, button));
});
$('.bar').addEventListener('click', closeApp);
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeApp(); });

/* Swipe up from the bottom of the phone to go home */
let touchY = null;
screen.addEventListener('pointerdown', event => {
  touchY = event.clientY > screen.getBoundingClientRect().bottom - 48 ? event.clientY : null;
});
window.addEventListener('pointerup', event => {
  if (touchY !== null && touchY - event.clientY > 40) closeApp();
  touchY = null;
});

/* Clock */
const clock = $('.clock');
const tick = () => {
  clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M$/i, '');
};
tick();
setInterval(tick, 10000);

/* Dibs: a tiny board */
const columns = ['Backlog', 'Doing', 'Done'];
const tasks = [
  { title: 'Agree what your app should do', type: 'Plan', at: 2 },
  { title: 'Build the first screen', type: 'Feature', at: 1 },
  { title: 'Connect it to your API', type: 'Feature', at: 0 },
  { title: 'Add a Home Screen widget', type: 'Feature', at: 0 },
  { title: 'Send it to the App Store', type: 'Launch', at: 0 },
];
let column = 0;

function drawBoard() {
  const tabs = $('.tabs');
  tabs.replaceChildren(...columns.map((name, index) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.textContent = `${name} ${tasks.filter(task => task.at === index).length}`;
    tab.setAttribute('aria-pressed', index === column);
    tab.addEventListener('click', () => { column = index; drawBoard(); $('.tabs').children[index].focus({ preventScroll: true }); });
    return tab;
  }));
  const shown = tasks.filter(task => task.at === column);
  const cards = shown.map(task => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.textContent = task.title;
    const note = document.createElement('small');
    const next = columns[(task.at + 1) % columns.length];
    note.textContent = `${task.type}. Tap to move to ${next}`;
    card.append(note);
    card.addEventListener('click', () => {
      task.at = (task.at + 1) % columns.length;
      if (!tasks.some(other => other.at === column)) column = task.at;
      drawBoard();
      $('.tabs [aria-pressed=true]').focus({ preventScroll: true });
    });
    return card;
  });
  if (tasks.every(task => task.at === 2)) {
    const done = document.createElement('p');
    done.className = 'empty';
    const title = document.createElement('b');
    title.textContent = 'All done. It shipped.';
    done.append(title, 'Now let’s do it with a real app.');
    cards.push(done);
  } else if (!cards.length) {
    const none = document.createElement('p');
    none.className = 'empty';
    none.textContent = 'Nothing here yet.';
    cards.push(none);
  }
  $('.cards').replaceChildren(...cards);
}
drawBoard();

/* myMeditation: one minute of breathing */
const calm = $('.calm');
const say = $('.say', calm);
const left = $('.left', calm);
const go = $('.go', calm);
let timer = null;

function stopBreathing(message = 'Take a minute') {
  clearInterval(timer);
  timer = null;
  calm.classList.remove('breathing');
  say.textContent = message;
  left.textContent = '1:00';
  go.textContent = 'Start';
}

go.addEventListener('click', () => {
  if (timer) return stopBreathing();
  const start = Date.now();
  calm.classList.add('breathing');
  go.textContent = 'Stop';
  const update = () => {
    const passed = Math.floor((Date.now() - start) / 1000);
    if (passed >= 60) return stopBreathing('Nicely done');
    say.textContent = passed % 8 < 4 ? 'Breathe in' : 'Breathe out';
    left.textContent = `0:${String(60 - passed).padStart(2, '0')}`.replace('0:60', '1:00');
  };
  timer = setInterval(update, 250);
  update();
});

/* Hire me: writes the email */
const form = $('.form');
const send = $('.go', form);
const address = send.getAttribute('href').split('?')[0];
function writeEmail() {
  const need = $('input[name=need]:checked', form).value;
  const when = $('input[name=when]:checked', form).value;
  const body = `Hi Sebastian,\n\nI'm looking for help with ${need}, and I'd like to start ${when}.\n\nA bit about the project:\n`;
  send.href = `${address}?subject=${encodeURIComponent(`Freelance project: ${need}`)}&body=${encodeURIComponent(body)}`;
}
form.addEventListener('change', writeEmail);
form.addEventListener('submit', event => event.preventDefault());
writeEmail();
