(() => {
  document.documentElement.classList.add('js');
  const windows = document.querySelectorAll('.window');
  let top = 1;

  function open(id) {
    const win = document.getElementById(id);
    win.classList.add('open');
    win.style.zIndex = ++top;
    win.querySelector('.close').focus({ preventScroll: true });
  }

  document.querySelectorAll('[data-open]').forEach((icon) => {
    icon.addEventListener('click', () => open(icon.dataset.open));
  });
  windows.forEach((win) => {
    win.querySelector('.close').addEventListener('click', () => win.classList.remove('open'));
  });
  open('about');

  // Data cleaning demo
  const button = document.getElementById('clean-btn');
  function showData(clean) {
    document.querySelectorAll('.demo td').forEach((cell) => {
      cell.textContent = clean ? cell.dataset.clean : cell.dataset.raw;
      cell.classList.toggle('ok', clean);
    });
    button.textContent = clean ? 'Show the messy version' : 'Clean this data';
    button.setAttribute('aria-pressed', clean);
  }
  button.addEventListener('click', () => showData(button.getAttribute('aria-pressed') !== 'true'));
  showData(false);

  // Clock in the visitor's local time
  const clock = document.getElementById('clock');
  const tick = () => {
    clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  tick();
  setInterval(tick, 1000);
})();
