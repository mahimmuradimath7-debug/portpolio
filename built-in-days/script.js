function bootApp() {
  initThreeScene();
  init3DTilt();
  initScrollReveals();
  initScrollHudAndTelemetry();
  initTimelineProgress();
  initNavigationAndYear();
  initContactForm();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootApp);
} else {
  bootApp();
}

/* =========================================================
   1. THREE.JS 3D WEBGL BLUEPRINT CORE & BACKGROUND
   ========================================================= */
function initThreeScene() {
  const canvas = document.getElementById('webgl-canvas');
  if (!canvas) return;

  // Retry briefly if Three.js script is still parsing
  if (typeof THREE === 'undefined') {
    let retries = 0;
    const interval = setInterval(() => {
      retries++;
      if (typeof THREE !== 'undefined') {
        clearInterval(interval);
        initThreeScene();
      } else if (retries > 20) {
        clearInterval(interval);
        console.warn('Three.js unavailable, running Canvas 3D fallback');
        initCanvas3DFallback(canvas);
      }
    }, 100);
    return;
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Scene setup
  const scene = new THREE.Scene();
  const heroSection = document.getElementById('hero') || document.body;
  
  let width = Math.max(heroSection.clientWidth || 0, window.innerWidth, 320);
  let height = Math.max(heroSection.clientHeight || 0, window.innerHeight, 480);

  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
  camera.position.z = 24;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    console.warn('WebGLRenderer error, falling back to Canvas 3D:', err);
    initCanvas3DFallback(canvas);
    return;
  }

  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // Lighting
  const ambientLight = new THREE.AmbientLight(0x0A1128, 1.2);
  scene.add(ambientLight);

  const cyanPointLight = new THREE.PointLight(0x4CC9E8, 2.5, 50);
  cyanPointLight.position.set(12, 10, 15);
  scene.add(cyanPointLight);

  const amberPointLight = new THREE.PointLight(0xFFB238, 2.0, 50);
  amberPointLight.position.set(-12, -10, 10);
  scene.add(amberPointLight);

  // Group container for the 3D Blueprint Construct
  const blueprintGroup = new THREE.Group();
  scene.add(blueprintGroup);

  // 1. Outer Wireframe Polyhedron (Icosahedron)
  const outerGeom = new THREE.IcosahedronGeometry(7.5, 1);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x4CC9E8,
    wireframe: true,
    transparent: true,
    opacity: 0.45
  });
  const outerMesh = new THREE.Mesh(outerGeom, outerMat);
  blueprintGroup.add(outerMesh);

  // 2. Inner Nested Polyhedron (Dodecahedron)
  const innerGeom = new THREE.DodecahedronGeometry(4.8, 0);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0xFFB238,
    wireframe: true,
    transparent: true,
    opacity: 0.55
  });
  const innerMesh = new THREE.Mesh(innerGeom, innerMat);
  blueprintGroup.add(innerMesh);

  // 3. Central Glowing Core Sphere
  const coreGeom = new THREE.SphereGeometry(1.6, 24, 24);
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0x8fdcef,
    wireframe: true,
    transparent: true,
    opacity: 0.8
  });
  const coreMesh = new THREE.Mesh(coreGeom, coreMat);
  blueprintGroup.add(coreMesh);

  // 4. Orbital Coordinate Blueprint Rings
  const rings = [];
  const ringMaterials = [
    new THREE.MeshBasicMaterial({ color: 0x4CC9E8, wireframe: true, transparent: true, opacity: 0.45 }),
    new THREE.MeshBasicMaterial({ color: 0xFFB238, wireframe: true, transparent: true, opacity: 0.35 }),
    new THREE.MeshBasicMaterial({ color: 0x8fdcef, wireframe: true, transparent: true, opacity: 0.4 })
  ];

  const ringRadii = [9.5, 11.2, 13.0];
  const ringTilts = [
    { x: 0.8, y: 0.3, z: 0.2 },
    { x: -0.5, y: 0.9, z: -0.4 },
    { x: 0.2, y: -0.6, z: 0.8 }
  ];

  ringRadii.forEach((radius, i) => {
    const ringGeom = new THREE.TorusGeometry(radius, 0.05, 8, 80);
    const ringMesh = new THREE.Mesh(ringGeom, ringMaterials[i]);
    ringMesh.rotation.x = ringTilts[i].x;
    ringMesh.rotation.y = ringTilts[i].y;
    ringMesh.rotation.z = ringTilts[i].z;
    blueprintGroup.add(ringMesh);
    rings.push({ mesh: ringMesh, speed: (i + 1) * 0.003 * (i % 2 === 0 ? 1 : -1) });
  });

  // 5. Floating Starfield / Blueprint Coordinate Particles
  const particleCount = 140;
  const particleGeom = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);

  for (let i = 0; i < particleCount * 3; i += 3) {
    particlePositions[i] = (Math.random() - 0.5) * 45;
    particlePositions[i + 1] = (Math.random() - 0.5) * 45;
    particlePositions[i + 2] = (Math.random() - 0.5) * 35;
  }

  particleGeom.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0x4CC9E8,
    size: 0.22,
    transparent: true,
    opacity: 0.75
  });
  const particleSystem = new THREE.Points(particleGeom, particleMat);
  scene.add(particleSystem);

  // Position construct slightly to the right on desktop for aesthetic balance with hero text
  function updateConstructPosition() {
    if (window.innerWidth > 960) {
      blueprintGroup.position.x = 7.5;
      blueprintGroup.position.y = 0.5;
    } else {
      blueprintGroup.position.x = 0;
      blueprintGroup.position.y = 0;
    }
  }
  updateConstructPosition();

  // Mouse & Scroll State with Smooth Interpolation (Lerp)
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;

  let currentScroll = 0;
  let targetScroll = 0;

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    targetScroll = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  }, { passive: true });

  // Touch support for mobile parallax
  window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      targetMouseX = (e.touches[0].clientX / window.innerWidth - 0.5) * 1.5;
      targetMouseY = (e.touches[0].clientY / window.innerHeight - 0.5) * 1.5;
    }
  }, { passive: true });

  // Handle Resize
  window.addEventListener('resize', () => {
    width = Math.max(heroSection.clientWidth || 0, window.innerWidth, 320);
    height = Math.max(heroSection.clientHeight || 0, window.innerHeight, 480);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    updateConstructPosition();
  });

  // Animation Loop
  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const elapsedTime = clock.getElapsedTime();

    if (!prefersReduced) {
      // Lerp mouse & scroll interpolation
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;
      currentScroll += (targetScroll - currentScroll) * 0.08;

      // Base auto rotation + mouse parallax + scroll rotation
      const scrollRotationMultiplier = currentScroll * Math.PI * 4; // 720 deg rotation across full scroll

      blueprintGroup.rotation.y = elapsedTime * 0.25 + mouseX * 0.6 + scrollRotationMultiplier * 0.8;
      blueprintGroup.rotation.x = elapsedTime * 0.15 + mouseY * 0.4 + scrollRotationMultiplier * 0.4;
      blueprintGroup.rotation.z = mouseX * 0.2 + currentScroll * Math.PI;

      // Counter-rotate inner mesh for intricate 3D gyroscopic effect
      innerMesh.rotation.y = -elapsedTime * 0.4 - scrollRotationMultiplier * 0.5;
      innerMesh.rotation.x = elapsedTime * 0.3;

      // Dynamic scale & depth morphing with scroll
      const scrollScale = 1 + Math.sin(currentScroll * Math.PI) * 0.35;
      blueprintGroup.scale.set(scrollScale, scrollScale, scrollScale);

      // Rotate individual orbital rings
      rings.forEach((ring) => {
        ring.mesh.rotation.z += ring.speed;
        ring.mesh.rotation.y += ring.speed * 0.5;
      });

      // Slowly drift particles
      particleSystem.rotation.y = elapsedTime * 0.04 + currentScroll * 0.5;
      particleSystem.rotation.x = -elapsedTime * 0.02;

      // Camera depth breathing
      camera.position.z = 24 - currentScroll * 4 + Math.sin(elapsedTime * 0.5) * 0.5;
    }

    renderer.render(scene, camera);
  }

  animate();
}

/* Fallback pure HTML5 Canvas 3D wireframe animator if WebGL is disabled */
function initCanvas3DFallback(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  let angle = 0;
  function renderFallback() {
    angle += 0.01;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(76, 201, 232, 0.4)';
    ctx.lineWidth = 1.5;

    const cx = window.innerWidth > 960 ? canvas.width * 0.72 : canvas.width * 0.5;
    const cy = canvas.height * 0.5;
    const size = Math.min(canvas.width, canvas.height) * 0.22;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeRect(-size/2, -size/2, size, size);
    ctx.rotate(angle * 0.5);
    ctx.strokeStyle = 'rgba(255, 178, 56, 0.45)';
    ctx.strokeRect(-size*0.7/2, -size*0.7/2, size*0.7, size*0.7);
    ctx.restore();

    requestAnimationFrame(renderFallback);
  }
  renderFallback();
}

/* =========================================================
   2. 3D CARD TILT PHYSICS & DYNAMIC SPECULAR GLARE
   ========================================================= */
function init3DTilt() {
  const tiltElements = document.querySelectorAll('[data-tilt-3d]');
  if (!tiltElements.length) return;

  const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  tiltElements.forEach(el => {
    // Inject dynamic specular glare reflection layer if not present
    if (!el.querySelector('.card-glare')) {
      const glare = document.createElement('div');
      glare.className = 'card-glare';
      el.appendChild(glare);
    }

    if (isTouchDevice) return; // keep performance locked on pure touch scrolling

    let bounds;
    let isHovering = false;

    function onMouseEnter() {
      isHovering = true;
      bounds = el.getBoundingClientRect();
    }

    function onMouseMove(e) {
      if (!isHovering) return;
      if (!bounds) bounds = el.getBoundingClientRect();

      const mouseX = e.clientX - bounds.left;
      const mouseY = e.clientY - bounds.top;

      const percentX = (mouseX / bounds.width) * 100;
      const percentY = (mouseY / bounds.height) * 100;

      // Calculate tilt angles (max 10 degrees)
      const maxTilt = 10;
      const rotateX = ((mouseY / bounds.height) - 0.5) * -maxTilt;
      const rotateY = ((mouseX / bounds.width) - 0.5) * maxTilt;

      el.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px) scale3d(1.015, 1.015, 1.015)`;
      el.style.setProperty('--glare-x', `${percentX.toFixed(1)}%`);
      el.style.setProperty('--glare-y', `${percentY.toFixed(1)}%`);
    }

    function onMouseLeave() {
      isHovering = false;
      el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale3d(1, 1, 1)';
    }

    el.addEventListener('mouseenter', onMouseEnter);
    el.addEventListener('mousemove', onMouseMove);
    el.addEventListener('mouseleave', onMouseLeave);
  });
}

/* =========================================================
   3. SCROLL-DRIVEN 3D REVEAL OBSERVER
   ========================================================= */
function initScrollReveals() {
  const revealElements = document.querySelectorAll('.reveal-3d');
  if (!revealElements.length) return;

  function revealElement(el) {
    el.classList.add('revealed-3d');
  }

  // Immediately reveal elements that are already within or near initial viewport
  revealElements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      revealElement(el);
    }
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          revealElement(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px 50px 0px'
    });

    revealElements.forEach(el => {
      if (!el.classList.contains('revealed-3d')) {
        observer.observe(el);
      }
    });
  } else {
    revealElements.forEach(revealElement);
  }

  // Safety timer: ensure all elements become visible after 1.5s in case of observer stall
  setTimeout(() => {
    revealElements.forEach(revealElement);
  }, 1500);
}

/* =========================================================
   4. SCROLL HUD & LIVE TELEMETRY
   ========================================================= */
function initScrollHudAndTelemetry() {
  const bar = document.getElementById('scrollHudBar');
  const hudSection = document.getElementById('hudSection');
  const hudCoords = document.getElementById('hudCoords');
  const hudPercent = document.getElementById('hudPercent');

  const sections = [
    { id: 'hero', name: 'SEC: // 00 HERO' },
    { id: 'about', name: 'SEC: // 01 FOUNDER' },
    { id: 'services', name: 'SEC: // 02 SERVICES' },
    { id: 'process', name: 'SEC: // 03 PROCESS' },
    { id: 'work', name: 'SEC: // 04 WORK' },
    { id: 'contact', name: 'SEC: // 05 CONTACT' }
  ];

  function updateScrollHUD() {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;
    const percentInt = Math.round(progress * 100);

    // Update top progress bar
    if (bar) {
      bar.style.width = `${(progress * 100).toFixed(1)}%`;
    }

    // Update percentage display
    if (hudPercent) {
      hudPercent.textContent = `${percentInt.toString().padStart(2, '0')}%`;
    }

    // Live 3D Euler rotation and depth calculation
    if (hudCoords) {
      const rotDeg = Math.round((progress * 720) % 360);
      const depthZ = (1.0 + progress * 0.45).toFixed(2);
      hudCoords.textContent = `ROT: ${rotDeg.toString().padStart(3, '0')}° · Z: ${depthZ}`;
    }

    // Update active section indicator based on scroll viewport
    if (hudSection) {
      let currentSection = sections[0].name;
      const scrollThreshold = scrollY + window.innerHeight * 0.35;

      for (let i = 0; i < sections.length; i++) {
        const secEl = document.getElementById(sections[i].id);
        if (secEl && secEl.offsetTop <= scrollThreshold) {
          currentSection = sections[i].name;
        }
      }
      hudSection.textContent = currentSection;
    }
  }

  window.addEventListener('scroll', updateScrollHUD, { passive: true });
  updateScrollHUD();
}

/* =========================================================
   5. 3D PROCESS TIMELINE PROGRESS TRACKER
   ========================================================= */
function initTimelineProgress() {
  const timeline = document.getElementById('timeline');
  const lineFill = document.getElementById('timelineLineFill');
  const items = document.querySelectorAll('[data-timeline-step]');

  if (!timeline) return;

  function updateTimeline() {
    const rect = timeline.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    // Calculate how far the timeline has entered the viewport
    const startY = windowHeight * 0.75;
    const endY = windowHeight * 0.25;

    const timelineTop = rect.top;
    const timelineHeight = rect.height;

    let progress = (startY - timelineTop) / (timelineHeight + (startY - endY));
    progress = Math.min(Math.max(progress, 0), 1);

    if (lineFill) {
      lineFill.style.width = `${(progress * 100).toFixed(1)}%`;
    }

    // Activate steps dynamically
    items.forEach((item, index) => {
      const stepThreshold = (index + 0.3) / items.length;
      if (progress >= stepThreshold) {
        item.classList.add('is-active');
      } else {
        item.classList.remove('is-active');
      }
    });
  }

  window.addEventListener('scroll', updateTimeline, { passive: true });
  updateTimeline();
}

/* =========================================================
   6. NAVIGATION & YEAR
   ========================================================= */
function initNavigationAndYear() {
  // Year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile menu toggle
  const burger = document.getElementById('burger');
  const mobileMenu = document.getElementById('mobileMenu');

  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      burger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

/* =========================================================
   7. CONTACT FORM HANDLING
   ========================================================= */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const note = document.getElementById('cf-note');

  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : 'Send message';

    const formData = new FormData(form);
    const name = document.getElementById('cf-name').value.trim();
    const email = document.getElementById('cf-email').value.trim();
    const message = document.getElementById('cf-message').value.trim();

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Transmitting...';
    }

    try {
      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString()
      });

      if (response.ok) {
        if (note) {
          note.innerHTML = '<span style="color:var(--cyan); font-weight:600;">✓ Message sent! I\'ll be in touch with you shortly.</span>';
        }
        form.reset();
        if (submitBtn) {
          submitBtn.textContent = 'Transmitted ✓';
          setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }, 3500);
        }
      } else {
        throw new Error('Form submission response not ok');
      }
    } catch (err) {
      // Fallback to mailto if running locally or if server handler is unavailable
      const subject = encodeURIComponent(`New project enquiry — ${name}`);
      const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
      window.location.href = `mailto:mahimmuradimath7@gmail.com?subject=${subject}&body=${body}`;
      
      if (note) {
        note.textContent = 'Opening your email client to complete transmission...';
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}
