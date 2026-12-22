(() => {
  document.documentElement.classList.add('js');
  const screen = document.querySelector('.screen');
  let z = 1;
  const front = (win) => { win.style.zIndex = ++z; };

  document.querySelectorAll('[data-open]').forEach((el) => el.addEventListener('click', () => {
    const win = document.getElementById(el.dataset.open);
    win.classList.add('open');
    front(win);
  }));

  document.querySelectorAll('.window').forEach((win) => {
    const bar = win.querySelector('.titlebar');
    win.addEventListener('pointerdown', () => front(win));
    win.querySelector('.close').addEventListener('click', () => win.classList.remove('open'));
    win.querySelector('.min').addEventListener('click', () => win.classList.remove('open'));
    win.querySelector('.max').addEventListener('click', () => win.classList.toggle('max'));

    // Drag by the title bar
    let grab = null;
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || win.classList.contains('max') || innerWidth <= 640) return;
      grab = { x: e.clientX - win.offsetLeft, y: e.clientY - win.offsetTop };
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', (e) => {
      if (!grab) return;
      const clamp = (v, max) => Math.min(Math.max(v, 0), max);
      win.style.left = clamp(e.clientX - grab.x, screen.clientWidth - 80) + 'px';
      win.style.top = clamp(e.clientY - grab.y, screen.clientHeight - 30) + 'px';
    });
    ['pointerup', 'pointercancel'].forEach((type) => bar.addEventListener(type, () => { grab = null; }));
  });

  // Showcase side menu
  const content = document.querySelector('.content');
  function show(id) {
    document.querySelectorAll('.page').forEach((p) => p.classList.toggle('active', p.id === 'page-' + id));
    document.querySelectorAll('[data-page]').forEach((b) => b.classList.toggle('active', b.dataset.page === id));
    content.scrollTop = 0;
  }
  document.querySelectorAll('[data-page]').forEach((b) => b.addEventListener('click', () => show(b.dataset.page)));
  show('home');
  document.getElementById('showcase').classList.add('open');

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

  const tick = () => { document.getElementById('clock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
  tick();
  setInterval(tick, 1000);
})();
