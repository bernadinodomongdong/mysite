(() => {
  const intro = document.getElementById('intro');
  const monitor = document.querySelector('.monitor');
  // No intro inside the 3D screen, on phones, or if 3D is unavailable
  if (window !== window.top || !window.THREE || innerWidth < 700) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); } catch (e) { return; }

  const $ = (id) => document.getElementById(id);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let running = true;
  let zoomed = false;
  monitor.inert = true;
  intro.hidden = false;
  $('skip').addEventListener('click', () => { running = false; intro.classList.add('done'); monitor.inert = false; });

  // Click sounds
  let audio;
  let sound = true;
  function click() {
    if (!sound) return;
    audio = audio || new AudioContext();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'square';
    osc.frequency.value = 180;
    gain.gain.setValueAtTime(0.05, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.04);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.04);
  }
  intro.addEventListener('pointerdown', click);
  $('sound').addEventListener('click', () => {
    sound = !sound;
    $('sound').textContent = sound ? 'Sound on' : 'Sound off';
    $('sound').setAttribute('aria-pressed', sound);
  });

  // Loading screen
  const lines = ['Starting DomonsOS...', 'Loading SQL scripts... OK', 'Loading ETL pipelines... OK', 'Checking data quality... OK', 'Ready.'];
  const log = $('boot').querySelector('ul');
  const timer = setInterval(() => {
    log.appendChild(document.createElement('li')).textContent = lines.shift();
    if (!lines.length) { clearInterval(timer); $('start').hidden = false; }
  }, 450);
  $('start').addEventListener('click', () => { $('boot').hidden = true; $('hud').hidden = false; });
  const tick = () => { $('hud-clock').textContent = new Date().toLocaleTimeString(); };
  tick();
  setInterval(tick, 1000);

  // Scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb9b9be);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  intro.appendChild(renderer.domElement);
  renderer.shadowMap.enabled = true;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x55555a, 0.75));
  const lamp = new THREE.DirectionalLight(0xffffff, 0.4);
  lamp.position.set(-4, 8, 6);
  lamp.castShadow = true;
  Object.assign(lamp.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 });
  scene.add(lamp);

  function add(geometry, color, x, y, z) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ color }));
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  }
  const box = (w, h, d, c, x, y, z) => add(new THREE.BoxGeometry(w, h, d), c, x, y, z);
  const cyl = (top, bottom, h, c, x, y, z) => add(new THREE.CylinderGeometry(top, bottom, h, 32), c, x, y, z);
  const beige = 0xd6d2c4;

  box(16, 0.3, 7, 0x4a4744, 0, -0.15, 0.5);                 // desk
  box(5, 1, 2.6, beige, 0, 0.5, -0.8);                      // base unit
  box(1.5, 0.25, 0.05, 0x8d897d, 1.4, 0.5, 0.52);           // disk drive
  box(1.3, 0.04, 0.05, 0x222222, 1.4, 0.52, 0.55);
  cyl(0.9, 1.1, 0.25, beige, 0, 1.12, -0.8);                // swivel stand
  box(5, 3.8, 1.2, beige, 0, 3.05, -0.8);                   // monitor front
  box(3.8, 3, 1.2, 0xc8c4b6, 0, 3.05, -1.9);                // tube housing
  box(4.3, 2.9, 0.04, 0x33322e, 0, 3.2, -0.2);              // screen frame
  box(0.1, 0.1, 0.05, 0x3fbf6a, 2.1, 1.4, -0.19);           // power light
  box(3.9, 0.18, 1.3, beige, -0.3, 0.1, 1.7);               // keyboard
  for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) box(0.21, 0.1, 0.21, 0xf0eee6, -2.05 + c * 0.265, 0.23, 1.3 + r * 0.27);
  box(0.55, 0.22, 0.8, beige, 2.3, 0.11, 1.7);              // mouse
  cyl(0.38, 0.34, 0.9, 0xf4f4f2, 3.5, 0.45, 0.8);           // mug
  cyl(0.31, 0.31, 0.02, 0x3a2418, 3.5, 0.91, 0.8);          // coffee
  add(new THREE.TorusGeometry(0.24, 0.07, 12, 24), 0xf4f4f2, 3.93, 0.45, 0.8);
  [3.6, 4.4].forEach((x) => box(0.55, 2.3, 1.2, 0x4b332b, x, 1.15, -1.3));       // binders
  for (let i = 0; i < 12; i++) box(1.7, 0.07, 1.2, 0xf6f5f0, -4 + (i % 3) * 0.03, 0.04 + i * 0.075, 0.2); // papers
  box(1.2, 0.02, 1.6, 0xffffff, -4, 0.02, 2).rotation.y = 0.3;
  cyl(0.5, 0.35, 0.9, 0xa9603f, 5.9, 0.45, -0.3);           // plant
  for (let i = 0; i < 9; i++) {
    const leaf = add(new THREE.SphereGeometry(0.5, 16, 12), 0x4f8a55, 5.9 + Math.cos(i * 0.7) * 0.6, 1.3 + i * 0.18, -0.3 + Math.sin(i * 0.7) * 0.5);
    leaf.scale.set(1.3, 0.18, 0.55);
    leaf.rotation.set(0, -i * 0.7, 0.5);
  }

  // Picture shown on the monitor from a distance
  const art = document.createElement('canvas');
  art.width = 1024;
  art.height = 672;
  const g = art.getContext('2d');
  const rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  rect('#5fa8a8', 0, 0, 1024, 672);
  rect('#c3c3c3', 110, 20, 894, 600);
  rect('#2a2fa8', 114, 24, 886, 30);
  rect('#ffffff', 114, 58, 886, 558);
  rect('#c3c3c3', 0, 636, 1024, 36);
  g.fillStyle = '#222';
  g.font = '900 64px Georgia';
  g.fillText('Bernadino', 360, 210);
  g.fillText('Domongdong', 360, 280);
  g.font = '30px Georgia';
  g.fillText('Data Quality Specialist', 360, 340);
  g.fillStyle = '#2323c8';
  ['HOME', 'ABOUT', 'EXPERIENCE', 'PROJECTS', 'SKILLS', 'CONTACT'].forEach((t, i) => g.fillText(t, 140, 220 + i * 50));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.625), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(art) }));
  glass.position.set(0, 3.2, -0.17);
  scene.add(glass);

  // The working desktop: laid flat over the screen once zoomed in, so scroll and drag work
  const page = document.createElement('iframe');
  page.src = 'index.html?screen';
  page.title = 'Portfolio desktop';
  page.style.visibility = 'hidden';
  intro.appendChild(page);
  page.addEventListener('load', () => {
    page.contentDocument.addEventListener('pointerdown', click);
    page.contentDocument.addEventListener('keydown', click);
  });
  function place() {
    const corner = (x, y) => {
      const v = new THREE.Vector3(x, y, glass.position.z).project(camera);
      return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
    };
    const a = corner(-2, 3.2 + 1.3125);
    const b = corner(2, 3.2 - 1.3125);
    page.style.transform = `translate(${a.x}px, ${a.y}px) scale(${(b.x - a.x) / 1024})`;
    page.style.visibility = 'visible';
  }

  function zoom(on) {
    zoomed = on;
    page.style.visibility = 'hidden';
    intro.classList.toggle('using', on);
    $('view').textContent = on ? 'Step back' : 'Zoom in';
  }
  $('view').addEventListener('click', () => zoom(!zoomed));
  renderer.domElement.addEventListener('click', () => zoom(!zoomed));
  renderer.domElement.addEventListener('wheel', (e) => { if (zoomed !== e.deltaY > 0) zoom(e.deltaY > 0); }, { passive: true });

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);
    page.style.visibility = 'hidden';
  }
  addEventListener('resize', resize);
  resize();

  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });
  camera.position.set(6, 6, 12);
  const target = new THREE.Vector3(0, 2, 0);
  const goal = new THREE.Vector3();
  const look = new THREE.Vector3();

  (function frame() {
    if (!running) return;
    const far = Math.max(1, 1.5 / camera.aspect);
    const sway = calm ? 0 : 1;
    if (zoomed) {
      goal.set(0, 3.2, glass.position.z + 4.3 * far);
      look.copy(glass.position);
    } else {
      goal.set(mouse.x * 5 * sway, (4 - mouse.y * 3 * sway) * far, 10.5 * far);
      look.set(0, 2, 0);
    }
    camera.position.lerp(goal, calm ? 1 : 0.07);
    target.lerp(look, calm ? 1 : 0.09);
    camera.lookAt(target);
    if (zoomed && page.style.visibility === 'hidden' && camera.position.distanceTo(goal) < 0.02) {
      camera.position.copy(goal);
      camera.lookAt(look);
      camera.updateMatrixWorld();
      place();
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  })();
})();
