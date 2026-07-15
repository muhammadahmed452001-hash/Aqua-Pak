/* ============================================================
   AQUA PAK - script.js
   ============================================================ */

/* ---- LOADER ---- */
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('loader').classList.add('hidden'), 950);
});

/* ---- CURSOR GLOW ---- */
const cursorGlow = document.getElementById('cursorGlow');
document.addEventListener('mousemove', e => {
  cursorGlow.style.left = e.clientX + 'px';
  cursorGlow.style.top  = e.clientY + 'px';
});

/* ---- NAV SCROLL ---- */
window.addEventListener('scroll', () => {
  document.getElementById('nav').classList.toggle('scrolled', window.scrollY > 40);
});

/* ---- MOBILE BURGER ---- */
const burger   = document.getElementById('navBurger');
const navLinks = document.querySelector('.nav-links');
burger.addEventListener('click', () => navLinks.classList.toggle('open'));
document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

/* ---- HERO BUBBLE CANVAS ---- */
(function () {
  const canvas = document.getElementById('bottleCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, bubbles = [];

  function resize() { W = canvas.width = canvas.offsetWidth; H = canvas.height = canvas.offsetHeight; }
  resize();
  window.addEventListener('resize', resize);

  function make() {
    return { x: Math.random() * W, y: H + 20, r: 2 + Math.random() * 12, speed: 0.3 + Math.random() * 0.7, alpha: 0.08 + Math.random() * 0.22, drift: (Math.random() - 0.5) * 0.35 };
  }
  for (let i = 0; i < 70; i++) { const b = make(); b.y = Math.random() * H; bubbles.push(b); }

  (function draw() {
    ctx.clearRect(0, 0, W, H);
    bubbles.forEach((b, i) => {
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(168,85,247,${b.alpha})`; ctx.lineWidth = 1; ctx.stroke();
      b.y -= b.speed; b.x += b.drift;
      if (b.y + b.r < 0) bubbles[i] = make();
    });
    requestAnimationFrame(draw);
  })();
})();

/* ---- HERO STAT COUNTERS ---- */
function animateCounters() {
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const decimal = parseInt(el.dataset.decimal || 0);
    const suffix  = el.dataset.suffix || '';
    let start = null;
    (function step(ts) {
      if (!start) start = ts;
      const p = Math.min((ts - start) / 1800, 1);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = decimal ? (target * e).toFixed(decimal) + suffix : Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  });
}

/* ---- INTERSECTION OBSERVER ---- */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); } });
}, { threshold: 0.13 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

const heroStats = document.querySelector('.hero-stats');
if (heroStats) {
  const so = new IntersectionObserver(e => { if (e[0].isIntersecting) { animateCounters(); so.disconnect(); } }, { threshold: 0.5 });
  so.observe(heroStats);
}

/* ---- MINERAL GRID ---- */
const minerals = [
  { icon: '💧', name: 'TDS',       range: '150–250', unit: 'mg/L',  pct: 65 },
  { icon: '🔵', name: 'Calcium',   range: '40–50',   unit: 'mg/L',  pct: 55 },
  { icon: '🟢', name: 'Magnesium', range: '5–25',    unit: 'mg/L',  pct: 40 },
  { icon: '🟡', name: 'Potassium', range: '0.5–5',   unit: 'mg/L',  pct: 20 },
  { icon: '🧂', name: 'Sodium',    range: '5–30',    unit: 'mg/L',  pct: 35 },
  { icon: '🔶', name: 'Sulphate',  range: '30–110',  unit: 'mg/L',  pct: 60 },
  { icon: '⚪', name: 'Chloride',  range: '10–100',  unit: 'mg/L',  pct: 50 },
  { icon: '⚗️', name: 'pH',        range: '6.5–8.5', unit: 'units', pct: 75 },
];

const grid = document.getElementById('mineralGrid');
if (grid) {
  minerals.forEach(m => {
    const c = document.createElement('div');
    c.className = 'mineral-card reveal';
    c.innerHTML = `<div class="mineral-icon">${m.icon}</div><div class="mineral-name">${m.name}</div><div class="mineral-range">${m.range}</div><div class="mineral-unit">${m.unit}</div><div class="mineral-bar-wrap"><div class="mineral-bar" data-pct="${m.pct}"></div></div>`;
    grid.appendChild(c);
    revealObs.observe(c);
  });

  const barObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { const b = e.target.querySelector('.mineral-bar'); if (b) b.style.width = b.dataset.pct + '%'; barObs.unobserve(e.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.mineral-card').forEach(c => barObs.observe(c));
}

/* ---- 3D BOTTLE WIREFRAME ---- */
(function () {
  if (typeof THREE === 'undefined') return;
  const canvas = document.getElementById('sketchCanvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setClearColor(0x000000, 0);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 4.5);

  function resizeR() { const s = canvas.parentElement.clientWidth; renderer.setSize(s, s); }
  resizeR(); window.addEventListener('resize', resizeR);

  const mat = new THREE.LineBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.85 });

  const pts = [
    new THREE.Vector2(0.18, -1.6),
    new THREE.Vector2(0.38, -1.5),
    new THREE.Vector2(0.38, -0.2),
    new THREE.Vector2(0.32,  0.2),
    new THREE.Vector2(0.16,  0.55),
    new THREE.Vector2(0.18,  0.75),
    new THREE.Vector2(0.18,  1.0),
  ];

  const lathe  = new THREE.LatheGeometry(pts, 24);
  const edges  = new THREE.EdgesGeometry(lathe);
  const bottle = new THREE.LineSegments(edges, mat);
  scene.add(bottle);
  window.__sketchBottleMesh = bottle;
  canvas.style.opacity = 0;

  const gMat = new THREE.LineBasicMaterial({ color: 0x7c3aed, transparent: true, opacity: 0.12 });
  const gGeo = new THREE.BufferGeometry();
  const gPts = [];
  for (let i = -2; i <= 2; i++) { gPts.push(-2,-1.7,i, 2,-1.7,i, i,-1.7,-2, i,-1.7,2); }
  gGeo.setAttribute('position', new THREE.Float32BufferAttribute(gPts, 3));
  scene.add(new THREE.LineSegments(gGeo, gMat));

  let isDragging = false, prevX = 0, rotY = 0, velX = 0;
  canvas.addEventListener('mousedown', e => { isDragging = true; prevX = e.clientX; });
  window.addEventListener('mouseup',   () => isDragging = false);
  window.addEventListener('mousemove', e => { if (!isDragging) return; velX = (e.clientX - prevX) * 0.015; rotY += velX; prevX = e.clientX; });
  canvas.addEventListener('touchstart', e => { isDragging = true; prevX = e.touches[0].clientX; });
  window.addEventListener('touchend',   () => isDragging = false);
  window.addEventListener('touchmove',  e => { if (!isDragging) return; velX = (e.touches[0].clientX - prevX) * 0.015; rotY += velX; prevX = e.touches[0].clientX; });

  (function animate() {
    requestAnimationFrame(animate);
    if (!isDragging) { velX *= 0.95; rotY += velX; rotY += 0.004; }
    bottle.rotation.y = rotY;
    renderer.render(scene, camera);
  })();
})();

/* ---- BOTTLE INSPECTOR (size tabs + photo/wireframe toggle) ---- */
(function () {
  const sizeTabs   = document.querySelectorAll('.sketch-size-tab');
  const viewBtns   = document.querySelectorAll('.sketch-view-btn');
  const photoStage = document.getElementById('sketchPhotoStage');
  const photoImg   = document.getElementById('sketchPhotoImg');
  const wireCanvas = document.getElementById('sketchCanvas');
  if (!sizeTabs.length || !photoImg) return;

  const bottleData = {
    '300ml': { img: 'assets/bottle-300ml-cut.png', cap: '27 mm', body: '47 mm',  height: '~140 mm', material: 'Recyclable PET', capType: 'HDPE, tamper-proof', scale: 0.62 },
    '500ml': { img: 'assets/bottle-500ml-cut.png', cap: '27 mm', body: '55 mm',  height: '~205 mm', material: 'Recyclable PET', capType: 'HDPE, tamper-proof', scale: 0.78 },
    '1.5l':  { img: 'assets/bottle-1.5l-cut.png',  cap: '27 mm', body: '62 mm',  height: '~295 mm', material: 'Recyclable PET', capType: 'HDPE, tamper-proof', scale: 1.0 },
    '19l':   { img: 'assets/bottle-19l-cut.png',   cap: '55 mm', body: '250 mm', height: '~480 mm', material: 'Recyclable PET', capType: 'HDPE, tamper-proof', scale: 1.55 },
  };

  function applySize(size) {
    const d = bottleData[size];
    if (!d) return;
    photoImg.style.opacity = 0;
    setTimeout(() => { photoImg.src = d.img; photoImg.style.opacity = 1; }, 180);
    document.querySelectorAll('[data-spec]').forEach(el => {
      const key = el.dataset.spec;
      if (d[key]) el.textContent = d[key];
    });
    if (window.__sketchBottleMesh) window.__sketchBottleMesh.scale.y = d.scale;
  }

  sizeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      sizeTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      applySize(tab.dataset.size);
    });
  });

  viewBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      viewBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const showPhoto = btn.dataset.view === 'photo';
      photoStage.classList.toggle('active', showPhoto);
      wireCanvas.style.opacity = showPhoto ? 0 : 1;
    });
  });

  wireCanvas.style.transition = 'opacity 0.3s ease';
})();

/* ---- CONTACT FORM ---- */
const form = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');
if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const span = form.querySelector('button[type="submit"] span');
    span.textContent = 'Sending…';
    setTimeout(() => {
      form.reset(); span.textContent = 'Send message';
      formSuccess.classList.add('visible');
      setTimeout(() => formSuccess.classList.remove('visible'), 4000);
    }, 1200);
  });
}

/* ---- SUBSCRIBE BUTTONS ---- */
document.querySelectorAll('.btn-subscribe').forEach(btn => {
  btn.addEventListener('click', () => {
    const size = btn.dataset.size;
    const select = document.getElementById('csize');
    if (select && size) {
      [...select.options].forEach(o => { if (o.value === size) select.value = size; });
    }
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    const nameInput = document.getElementById('cname');
    if (nameInput) setTimeout(() => nameInput.focus({ preventScroll: true }), 550);
  });
});

/* ---- PRODUCT CARD TILT ---- */
document.querySelectorAll('[data-tilt]').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width  - 0.5;
    const y = (e.clientY - r.top)  / r.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x*9}deg) rotateX(${-y*9}deg) translateY(-8px)`;
  });
  card.addEventListener('mouseleave', () => card.style.transform = '');
});
