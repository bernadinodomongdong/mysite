(() => {
  const intro = document.getElementById('intro');
  const monitor = document.querySelector('.monitor');
  const boot = document.getElementById('boot');
  const start = document.getElementById('start');
  const enter = document.getElementById('enter');
  let running = true;

  function finish() {
    running = false;
    intro.classList.add('done');
    monitor.inert = false;
  }

  // No intro inside the 3D monitor, or if the 3D libraries did not load
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window !== window.top || !window.THREE || !THREE.CSS3DRenderer) {
    intro.remove();
    return;
  }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch (error) {
    intro.remove();
    return;
  }
  monitor.inert = true;
  intro.hidden = false;
  document.getElementById('skip').addEventListener('click', finish);

  // Loading screen
  const lines = ['Starting DomonsOS...', 'Loading SQL scripts... OK', 'Loading ETL pipelines... OK', 'Checking data quality... OK', 'Ready.'];
  const log = boot.querySelector('ul');
  const timer = setInterval(() => {
    log.appendChild(document.createElement('li')).textContent = lines.shift();
    if (!lines.length) {
      clearInterval(timer);
      start.hidden = false;
    }
  }, 450);

  // 3D scene
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1d1d26);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  intro.appendChild(renderer.domElement);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x333344, 0.85));
  const lamp = new THREE.DirectionalLight(0xffe2b0, 0.6);
  lamp.position.set(4, 6, 5);
  scene.add(lamp);

  function box(w, h, d, color, x, y, z) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }
  box(14, 0.3, 6, 0x8a5a3b, 0, -0.15, 0);          // desk
  box(30, 16, 0.2, 0x3b3f55, 0, 3, -3.2);          // wall
  box(1.6, 0.15, 1.2, 0xc9c2ae, 0, 0.08, -0.6);    // stand base
  box(0.5, 0.6, 0.4, 0xc9c2ae, 0, 0.4, -0.7);      // stand neck
  box(4.4, 3, 1.2, 0xd8d2c0, 0, 2.2, -0.8);        // monitor
  box(3.4, 0.18, 1.1, 0xc9c2ae, -0.3, 0.1, 1.4);   // keyboard
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 12; col++) box(0.22, 0.08, 0.18, 0xf2efe6, -1.8 + col * 0.27, 0.23, 1.05 + row * 0.23);
  }
  box(0.45, 0.2, 0.7, 0xc9c2ae, 2.2, 0.1, 1.4);    // mouse
  box(0.6, 0.8, 0.6, 0xb5473a, -3.6, 0.4, 0);      // mug
  box(1.3, 2.6, 2.4, 0xbdb6a3, 4.3, 1.3, -0.6);    // computer tower

  // Screen image drawn on a canvas
  const art = document.createElement('canvas');
  art.width = 1024;
  art.height = 672;
  const g = art.getContext('2d');
  g.fillStyle = '#0f766e';
  g.fillRect(0, 0, 1024, 672);
  g.fillStyle = '#ffffff';
  g.textAlign = 'center';
  g.font = 'bold 60px sans-serif';
  g.fillText('Bernadino Domongdong', 512, 320);
  g.font = '34px sans-serif';
  g.fillText('Data Quality, ETL and SQL', 512, 380);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.625), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(art) }));
  screen.position.set(0, 2.2, -0.19);
  scene.add(screen);

  // The real, working desktop on the 3D monitor
  const css = new THREE.CSS3DRenderer();
  css.domElement.id = 'screen-layer';
  intro.appendChild(css.domElement);
  const page = document.createElement('iframe');
  page.src = 'index.html?screen';
  page.title = 'Portfolio desktop';
  const live = new THREE.CSS3DObject(page);
  live.scale.setScalar(4 / 1024);
  live.position.copy(screen.position);
  const cssScene = new THREE.Scene();
  cssScene.add(live);
  const back = document.getElementById('back');

  function resize() {
    css.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight);
  }
  addEventListener('resize', resize);
  resize();

  const mouse = { x: 0, y: 0 };
  addEventListener('pointermove', (e) => {
    mouse.x = e.clientX / innerWidth - 0.5;
    mouse.y = e.clientY / innerHeight - 0.5;
  });

  let zoomStart = 0;
  const target = new THREE.Vector3(0, 1.8, 0);
  const goal = new THREE.Vector3();

  function frame() {
    if (!running) return;
    const far = Math.max(1, 1.4 / camera.aspect); // step back on narrow screens
    if (zoomStart) {
      goal.set(0, 2.2, screen.position.z + 4 * far);
      camera.position.lerp(goal, calm ? 1 : 0.06);
      target.lerp(screen.position, calm ? 1 : 0.08);
    } else {
      const sway = calm ? 0 : 1;
      camera.position.set((5 + mouse.x * 3 * sway) * far, (4.5 - mouse.y * 2 * sway) * far, 9.5 * far);
      target.set(0, 1.8, 0);
    }
    camera.lookAt(target);
    renderer.render(scene, camera);
    css.render(cssScene, camera);
    requestAnimationFrame(frame);
  }

  function zoom() {
    if (innerWidth < 700) return finish(); // phones get the full-screen desktop
    zoomStart = 1;
    enter.hidden = true;
    back.hidden = false;
    intro.classList.add('using');
  }

  back.addEventListener('click', () => {
    zoomStart = 0;
    back.hidden = true;
    enter.hidden = false;
    intro.classList.remove('using');
  });

  start.addEventListener('click', () => {
    boot.hidden = true;
    enter.hidden = false;
  });
  enter.addEventListener('click', zoom);
  intro.addEventListener('click', (e) => {
    if (boot.hidden && !e.target.closest('button')) zoom();
  });
  requestAnimationFrame(frame);
})();
