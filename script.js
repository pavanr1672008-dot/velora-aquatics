/**
 * VELORA AQUATICS — GPU-Accelerated 3D Underwater Experience
 * WebGL Caustic Shader + 3D Perspective Particle Canvas + CSS 3D Stage & Card Tilt
 */

document.addEventListener('DOMContentLoaded', () => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-cta');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const specimenCards = document.querySelectorAll('.specimen-card');
  const enquireSpecimenBtns = document.querySelectorAll('.enquire-specimen-btn');
  const interestSelect = document.getElementById('interest');
  const enquiryForm = document.getElementById('enquiryForm');
  const formFeedback = document.getElementById('formFeedback');
  const mailtoFallback = document.getElementById('mailtoFallback');
  const yearSpan = document.getElementById('currentYear');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Modal elements
  const modal = document.getElementById('specimenModal');
  const modalClose = document.getElementById('modalClose');
  const modalImg = document.getElementById('modalImg');
  const modalOrigin = document.getElementById('modalOrigin');
  const modalTitle = document.getElementById('modalTitle');
  const modalLatin = document.getElementById('modalLatin');
  const modalSize = document.getElementById('modalSize');
  const modalWater = document.getElementById('modalWater');
  const modalTank = document.getElementById('modalTank');
  const modalNotes = document.getElementById('modalNotes');
  const modalEnquireBtn = document.getElementById('modalEnquireBtn');

  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Shared normalized pointer state (-1 to 1) for 3D camera parallax
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.targetY = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  // 1. Sticky Header Scroll State
  const handleScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 36);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Navigation Drawer
  const setDrawerState = (isOpen) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.classList.toggle('open', isOpen);
    mobileDrawer.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  };

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      setDrawerState(!mobileDrawer.classList.contains('open'));
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setDrawerState(false));
  });

  // 3. 28-Frame Apple-Style Cinematic Scroll-Scrubbed Underwater Sequence
  const initCinematicSequence = () => {
    const canvas = document.getElementById('cinemaCanvas');
    const loader = document.getElementById('cinemaLoader');
    const loaderProgress = document.getElementById('loaderProgress');
    const progressFill = document.getElementById('scrollProgressFill');
    const depthValue = document.getElementById('depthValue');
    const depthDots = Array.from(document.querySelectorAll('.depth-dot'));
    const chapters = Array.from(document.querySelectorAll('.cinema-chapter'));

    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const frameStart = 2; // frame-02.jpg .. frame-29.jpg (28 full-bleed 16:9 frames)
    const totalFrames = 28;
    const images = new Array(totalFrames);
    let loadedCount = 0;
    let dismissed = false;

    const hideLoader = () => {
      if (dismissed || !loader) return;
      dismissed = true;
      loader.classList.add('hidden');
    };
    setTimeout(hideLoader, 1400);

    // Load key milestone frames first for fast mobile startup, then fill in-between frames
    const keyFrames = [0, 4, 8, 12, 16, 20, 24, 27];
    const remainingFrames = Array.from({ length: totalFrames }, (_, i) => i).filter(
      (i) => !keyFrames.includes(i)
    );
    const loadOrder = [...keyFrames, ...remainingFrames];

    const loadFrame = (i) => {
      const img = new Image();
      const num = String(frameStart + i).padStart(2, '0');
      img.src = `assets/sequence/frame-${num}.jpg`;
      img.onload = () => {
        loadedCount += 1;
        if (loaderProgress) {
          loaderProgress.style.width = `${Math.round((loadedCount / totalFrames) * 100)}%`;
        }
        if (loadedCount >= 4) {
          hideLoader();
        }
      };
      img.onerror = () => {
        loadedCount += 1;
      };
      images[i] = img;
    };

    keyFrames.forEach(loadFrame);
    setTimeout(() => remainingFrames.forEach(loadFrame), 350);

    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', resize, { passive: true });
    resize();

    const drawCover = (img, alpha, zoomOffset, panX, panY) => {
      if (!img || !img.complete || !img.naturalWidth) return;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      const viewRatio = width / Math.max(height, 1);
      let drawW;
      let drawH;

      if (viewRatio > imgRatio) {
        drawW = width * zoomOffset;
        drawH = drawW / imgRatio;
      } else {
        drawH = height * zoomOffset;
        drawW = drawH * imgRatio;
      }

      const dx = (width - drawW) * 0.5 + panX;
      const dy = (height - drawH) * 0.5 + panY;

      ctx.globalAlpha = alpha;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    };

    let currentFrame = 0;
    let targetFrame = 0;

    const updateScrollTargets = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const frac = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      targetFrame = frac * (totalFrames - 1);

      if (progressFill) {
        progressFill.style.width = `${(frac * 100).toFixed(2)}%`;
      }
      if (depthValue) {
        const meters = Math.round(2 + frac * 40);
        depthValue.textContent = `${String(meters).padStart(2, '0')}m`;
      }

      const probeY = window.scrollY + window.innerHeight * 0.45;
      let activeIdx = 0;
      for (let i = 0; i < chapters.length; i += 1) {
        if (probeY >= chapters[i].offsetTop) activeIdx = i;
      }
      depthDots.forEach((dot, i) => dot.classList.toggle('active', i === activeIdx));
    };

    window.addEventListener('scroll', updateScrollTargets, { passive: true });
    updateScrollTargets();

    depthDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const target = document.querySelector(dot.dataset.target);
        if (target) target.scrollIntoView({ behavior: 'smooth' });
      });
    });

    const getNearestLoaded = (targetIdx) => {
      if (images[targetIdx]?.complete && images[targetIdx]?.naturalWidth) return images[targetIdx];
      for (let offset = 1; offset < totalFrames; offset += 1) {
        const down = targetIdx - offset;
        if (down >= 0 && images[down]?.complete && images[down]?.naturalWidth) return images[down];
        const up = targetIdx + offset;
        if (up < totalFrames && images[up]?.complete && images[up]?.naturalWidth) return images[up];
      }
      return null;
    };

    const renderCinema = () => {
      currentFrame += (targetFrame - currentFrame) * 0.085;
      const idx = Math.min(totalFrames - 1, Math.max(0, Math.floor(currentFrame)));
      const nextIdx = Math.min(totalFrames - 1, idx + 1);
      const blend = currentFrame - idx;

      const panX = -pointer.x * 16;
      const panY = -pointer.y * 10;
      const zoomA = 1.04 + blend * 0.035;
      const zoomB = 1.02 + (1 - blend) * 0.025;

      ctx.globalAlpha = 1;
      ctx.fillStyle = '#041214';
      ctx.fillRect(0, 0, width, height);

      const frameA = getNearestLoaded(idx);
      const frameB = getNearestLoaded(nextIdx);
      drawCover(frameA, 1, zoomA, panX, panY);
      if (frameB && frameB !== frameA && blend > 0.005) {
        drawCover(frameB, blend, zoomB, panX, panY);
      }

      requestAnimationFrame(renderCinema);
    };
    requestAnimationFrame(renderCinema);
  };
  initCinematicSequence();

  // 4. GPU WebGL Underwater Caustics & Volumetric Light Shader
  const initWebGLCaustics = () => {
    const canvas = document.getElementById('gpuCaustics');
    if (!canvas || prefersReducedMotion) return;

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return;

    const vsSource = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision mediump float;
      uniform vec2 u_res;
      uniform float u_time;
      uniform vec2 u_mouse;

      float causticPattern(vec2 uv, float t) {
        vec2 p = mod(uv * 6.2831853, 6.2831853) - 250.0;
        vec2 i = p;
        float c = 1.0;
        float inten = 0.005;
        for (int n = 0; n < 4; n++) {
          float time = t * (1.0 - (3.5 / float(n + 1)));
          i = p + vec2(cos(time - i.x) + sin(time + i.y), sin(time - i.y) + cos(time + i.x));
          c += 1.0 / length(vec2(p.x / (sin(i.x + time) / inten), p.y / (cos(i.y + time) / inten)));
        }
        c /= 4.0;
        c = 1.17 - pow(c, 1.4);
        return pow(abs(c), 7.5);
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_res.xy;
        vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
        vec2 p = uv * aspect + u_mouse * 0.06;

        float c1 = causticPattern(p * 0.65, u_time * 0.35);
        float c2 = causticPattern(p * 0.45 + vec2(0.35, -0.2), u_time * 0.25);
        float caustic = clamp((c1 + c2) * 0.55, 0.0, 1.0);

        // Volumetric depth fade from top surface
        float depthFade = smoothstep(0.0, 0.95, uv.y);
        float ray = smoothstep(0.25, 0.9, sin(uv.x * 5.0 + u_time * 0.2 + u_mouse.x) * 0.5 + 0.5) * depthFade * 0.22;

        vec3 emeraldTeal = vec3(0.06, 0.34, 0.31);
        vec3 mutedGold = vec3(0.84, 0.70, 0.42);
        vec3 col = emeraldTeal * (caustic * 0.9 + ray) + mutedGold * (caustic * 0.42 * depthFade);

        gl_FragColor = vec4(col, clamp((caustic * 0.65 + ray) * 0.75, 0.0, 0.75));
      }
    `;

    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };

    const vs = compile(gl.VERTEX_SHADER, vsSource);
    const fs = compile(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(prog, 'u_res');
    const timeLoc = gl.getUniformLocation(prog, 'u_time');
    const mouseLoc = gl.getUniformLocation(prog, 'u_mouse');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr * 0.75);
      canvas.height = Math.floor(window.innerHeight * dpr * 0.75);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    window.addEventListener('resize', resize, { passive: true });
    resize();

    const start = performance.now();
    const render = (now) => {
      const t = (now - start) * 0.001;
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, t);
      gl.uniform2f(mouseLoc, pointer.x, -pointer.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);
  };
  initWebGLCaustics();

  // 4. 3D Perspective Underwater Particle & Plankton Canvas
  const init3DParticles = () => {
    const canvas = document.getElementById('depthParticles');
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const fov = 420;
    const particleCount = 72;
    const particles = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    window.addEventListener('resize', resize, { passive: true });
    resize();

    for (let i = 0; i < particleCount; i += 1) {
      particles.push({
        x: (Math.random() - 0.5) * 1600,
        y: (Math.random() - 0.5) * 1100,
        z: Math.random() * 900 + 60,
        vy: -(Math.random() * 0.35 + 0.12),
        vx: (Math.random() - 0.5) * 0.18,
        size: Math.random() * 2.4 + 0.9,
        gold: Math.random() > 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const tick = (now) => {
      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      ctx.clearRect(0, 0, width, height);
      const camX = pointer.x * 85;
      const camY = pointer.y * 55;
      const t = now * 0.001;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.y += p.vy;
        p.x += p.vx + Math.sin(t * 0.6 + p.phase) * 0.15;
        p.z -= 0.28;

        if (p.z < 40) p.z = 950;
        if (p.y < -600) p.y = 600;

        const scale = fov / (fov + p.z);
        const sx = width * 0.5 + (p.x - camX) * scale;
        const sy = height * 0.5 + (p.y - camY) * scale;

        if (sx < -20 || sx > width + 20 || sy < -20 || sy > height + 20) continue;

        const alpha = Math.min(0.82, Math.max(0.08, (1 - p.z / 960) * 0.85));
        const r = p.size * scale * 1.45;

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = p.gold
          ? `rgba(224, 199, 142, ${alpha})`
          : `rgba(130, 212, 192, ${alpha * 0.78})`;
        ctx.fill();
      }

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  init3DParticles();

  // 5. Interactive Living Aquarium (3D-Layered Fish, Swaying Aquatic Plants, Ripples & Bubbles)
  const initLivingAquarium = () => {
    const canvas = document.getElementById('aquariumLife');
    if (!canvas || prefersReducedMotion) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const pointerPos = { x: -9999, y: -9999, active: false };
    const ripples = [];
    const bubbles = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildPlants();
    };

    // Aquatic Plants along bottom & edges
    let plants = [];
    const buildPlants = () => {
      plants = [];
      const plantCount = Math.max(18, Math.floor(width / 55));
      for (let i = 0; i < plantCount; i += 1) {
        const edgeBias = i % 3 === 0 ? Math.random() * 0.25 : i % 3 === 1 ? 0.75 + Math.random() * 0.25 : Math.random();
        const x = edgeBias * width;
        const typeRand = Math.random();
        const type = typeRand < 0.45 ? 'vallisneria' : typeRand < 0.78 ? 'sword' : 'rotala';
        plants.push({
          x,
          height: type === 'vallisneria' ? 140 + Math.random() * 190 : type === 'sword' ? 95 + Math.random() * 110 : 120 + Math.random() * 140,
          width: type === 'sword' ? 16 + Math.random() * 10 : 6 + Math.random() * 5,
          type,
          phase: Math.random() * Math.PI * 2,
          speed: 0.7 + Math.random() * 0.6,
          bend: 0,
          bendVel: 0,
          hue: 156 + Math.random() * 20,
          goldTip: Math.random() > 0.55,
        });
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    resize();

    const spawnBubbles = (x, y, count = 4) => {
      for (let i = 0; i < count; i += 1) {
        bubbles.push({
          x: x + (Math.random() - 0.5) * 18,
          y: y + (Math.random() - 0.5) * 14,
          r: Math.random() * 3.2 + 1.2,
          vy: -(0.9 + Math.random() * 1.4),
          vx: (Math.random() - 0.5) * 0.6,
          alpha: 0.75,
        });
      }
    };

    const triggerWaterTouch = (x, y, strong = false) => {
      pointerPos.x = x;
      pointerPos.y = y;
      pointerPos.active = true;

      if (strong) {
        ripples.push({ x, y, r: 4, maxR: 130, alpha: 0.65 });
        spawnBubbles(x, y, 7);
      }

      // Push nearby plants
      plants.forEach((p) => {
        const dx = p.x - x;
        const dist = Math.hypot(dx, height - y);
        if (dist < 190) {
          const force = (1 - dist / 190) * (strong ? 26 : 9);
          p.bendVel += (dx >= 0 ? 1 : -1) * force;
        }
      });

      // Startle nearby fish smoothly
      fishes.forEach((f) => {
        const dx = f.x - x;
        const dy = (f.screenY ?? f.y) - y;
        const dist = Math.hypot(dx, dy);
        const radius = strong ? 240 : 145;
        if (dist < radius && dist > 1) {
          const push = (1 - dist / radius) * (strong ? 6.5 : 3.2);
          f.vx += (dx / dist) * push;
          f.vy += (dy / dist) * push;
          f.excitement = Math.min(1.5, f.excitement + (strong ? 1.2 : 0.65));
          if (Math.random() > 0.45) spawnBubbles(f.x, f.y, 3);
        }
      });
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        triggerWaterTouch(e.clientX, e.clientY, false);
      },
      { passive: true }
    );

    window.addEventListener(
      'pointerdown',
      (e) => {
        triggerWaterTouch(e.clientX, e.clientY, true);
      },
      { passive: true }
    );

    // Exotic Freshwater Fish Cast (36 realistic swimmers across 3D depth planes)
    const createFish = (species, depth, schoolIndex = 0) => {
      const dir = Math.random() > 0.5 ? 1 : -1;
      const baseSpeed =
        species === 'tetra' ? 1.45 : species === 'arowana' ? 0.92 : species === 'pleco' ? 0.58 : 0.72;
      const yMin = species === 'pleco' ? 0.78 : 0.1;
      const ySpan = species === 'pleco' ? 0.16 : 0.76;
      return {
        species,
        depth, // 0.45 (far) to 1.25 (near)
        x: Math.random() * width,
        y: height * (yMin + Math.random() * ySpan),
        vx: dir * (baseSpeed + Math.random() * 0.35),
        vy: (Math.random() - 0.5) * 0.22,
        baseSpeed,
        phase: Math.random() * Math.PI * 2,
        excitement: 0,
        targetY: height * (yMin + Math.random() * ySpan),
        schoolIndex,
      };
    };

    const fishes = [
      createFish('arowana', 1.15),
      createFish('arowana', 0.68),
      createFish('discus', 1.05),
      createFish('discus', 0.9),
      createFish('discus', 0.76),
      createFish('discus', 0.62),
      createFish('discus', 0.52),
      createFish('angelfish', 1.1),
      createFish('angelfish', 0.92),
      createFish('angelfish', 0.8),
      createFish('angelfish', 0.66),
      createFish('angelfish', 0.5),
      createFish('pleco', 1.08),
      createFish('pleco', 0.88),
      createFish('pleco', 0.72),
      createFish('pleco', 0.56),
      ...Array.from({ length: 20 }, (_, idx) => createFish('tetra', 0.48 + (idx % 6) * 0.12, idx)),
    ];

    const drawPlant = (p, t) => {
      const sway = Math.sin(t * p.speed + p.phase) * 16 + p.bend;
      const baseX = p.x;
      const baseY = height + 6;
      const tipX = baseX + sway;
      const tipY = baseY - p.height;
      const cpX = baseX + sway * 0.45;
      const cpY = baseY - p.height * 0.55;

      const grad = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
      grad.addColorStop(0, `hsla(${p.hue}, 58%, 10%, 0.92)`);
      grad.addColorStop(0.65, `hsla(${p.hue}, 52%, 22%, 0.78)`);
      grad.addColorStop(1, p.goldTip ? 'rgba(200, 169, 106, 0.55)' : `hsla(${p.hue}, 48%, 30%, 0.55)`);

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(baseX - p.width * 0.5, baseY);
      ctx.quadraticCurveTo(cpX - p.width * 0.45, cpY, tipX, tipY);
      ctx.quadraticCurveTo(cpX + p.width * 0.45, cpY, baseX + p.width * 0.5, baseY);
      ctx.closePath();
      ctx.fill();

      if (p.type === 'rotala') {
        ctx.strokeStyle = 'rgba(130, 212, 192, 0.25)';
        ctx.lineWidth = 1;
        for (let s = 0.25; s <= 0.85; s += 0.2) {
          const lx = (1 - s) * (1 - s) * baseX + 2 * (1 - s) * s * cpX + s * s * tipX;
          const ly = (1 - s) * (1 - s) * baseY + 2 * (1 - s) * s * cpY + s * s * tipY;
          ctx.beginPath();
          ctx.ellipse(lx - 6, ly, 6, 2.5, -0.4, 0, Math.PI * 2);
          ctx.ellipse(lx + 6, ly, 6, 2.5, 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const drawFish = (f, t) => {
      const angle = Math.atan2(f.vy, f.vx);
      const flip = Math.cos(angle) < 0 ? -1 : 1;
      const wag = Math.sin(f.phase) * (0.16 + f.excitement * 0.24);
      const scale = f.depth;
      const scrollParallax = (window.scrollY * 0.12) * (f.depth - 0.6);
      const drawY = ((f.y - scrollParallax) % (height + 120) + (height + 120)) % (height + 120) - 60;
      f.screenY = drawY;

      ctx.save();
      ctx.translate(f.x, drawY);
      ctx.scale(scale * flip, scale);
      ctx.rotate(flip === 1 ? angle * 0.35 : -angle * 0.35 + (angle > 0 ? Math.PI * 0.05 : -Math.PI * 0.05));
      // Distant fish blend softly into deep teal water
      ctx.globalAlpha = Math.min(0.95, 0.26 + f.depth * 0.6);

      if (f.species === 'arowana') {
        // 24K Golden Crossback Arowana — realistic sinuous spine & metallic scale sheen
        const bodyGrad = ctx.createLinearGradient(-58, -14, 54, 14);
        bodyGrad.addColorStop(0, '#785a22');
        bodyGrad.addColorStop(0.35, '#c8a96a');
        bodyGrad.addColorStop(0.65, '#f1dca7');
        bodyGrad.addColorStop(1, '#9c7d3c');

        // Translucent Dorsal & Anal Fins with fin rays
        ctx.fillStyle = 'rgba(200, 169, 106, 0.38)';
        ctx.beginPath();
        ctx.moveTo(-12, -10);
        ctx.quadraticCurveTo(-36, -20 + wag * 14, -52, -9 + wag * 18);
        ctx.lineTo(-48, -4 + wag * 12);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-6, 10);
        ctx.quadraticCurveTo(-34, 21 + wag * 14, -52, 9 + wag * 18);
        ctx.lineTo(-48, 4 + wag * 12);
        ctx.closePath();
        ctx.fill();

        // Rounded Fan Caudal Fin
        ctx.fillStyle = 'rgba(216, 185, 118, 0.56)';
        ctx.beginPath();
        ctx.moveTo(-48, wag * 12);
        ctx.quadraticCurveTo(-68, -15 + wag * 34, -77, -14 + wag * 40);
        ctx.quadraticCurveTo(-82, wag * 38, -77, 14 + wag * 40);
        ctx.quadraticCurveTo(-68, 15 + wag * 34, -48, wag * 12);
        ctx.fill();

        // Muscular Body
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.moveTo(56, -2);
        ctx.quadraticCurveTo(32, -15, -4, -12 + wag * 4);
        ctx.quadraticCurveTo(-32, -9 + wag * 10, -50, -4 + wag * 14);
        ctx.lineTo(-50, 5 + wag * 14);
        ctx.quadraticCurveTo(-30, 10 + wag * 10, 0, 13 + wag * 4);
        ctx.quadraticCurveTo(36, 12, 56, 1);
        ctx.closePath();
        ctx.fill();

        // Scale crosshatch shimmer
        ctx.strokeStyle = 'rgba(255, 240, 198, 0.28)';
        ctx.lineWidth = 0.8;
        for (let sx = -36; sx <= 28; sx += 9) {
          ctx.beginPath();
          ctx.arc(sx, -2 + wag * (sx < 0 ? 4 : 0), 5.5, -0.7, 0.7);
          ctx.stroke();
        }

        // Pectoral Fin
        ctx.fillStyle = 'rgba(224, 199, 142, 0.45)';
        ctx.beginPath();
        ctx.moveTo(22, 6);
        ctx.quadraticCurveTo(6, 20 + wag * 10, -6, 15 + wag * 8);
        ctx.closePath();
        ctx.fill();

        // Barbels
        ctx.strokeStyle = 'rgba(241, 220, 167, 0.85)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(54, -2);
        ctx.quadraticCurveTo(64, -6, 68, -11);
        ctx.moveTo(54, 1);
        ctx.quadraticCurveTo(64, 5, 68, 9);
        ctx.stroke();

        // Glossy Eye
        ctx.fillStyle = '#e0c78e';
        ctx.beginPath();
        ctx.arc(43, -3, 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#030d0f';
        ctx.beginPath();
        ctx.arc(43.5, -3, 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.species === 'discus') {
        // Rio Negro Red Turquoise & Heckel Discus
        const discGrad = ctx.createRadialGradient(6, -4, 3, 0, 0, 27);
        discGrad.addColorStop(0, '#d89b52');
        discGrad.addColorStop(0.5, '#1e7b6b');
        discGrad.addColorStop(1, '#0b3834');

        // Translucent Dorsal & Anal Rim Fins
        ctx.fillStyle = 'rgba(42, 168, 152, 0.36)';
        ctx.beginPath();
        ctx.ellipse(-2, 0, 26, 25, 0, 0, Math.PI * 2);
        ctx.fill();

        // Caudal Fin
        ctx.fillStyle = 'rgba(200, 169, 106, 0.42)';
        ctx.beginPath();
        ctx.moveTo(-21, 0);
        ctx.lineTo(-35, -11 + wag * 26);
        ctx.quadraticCurveTo(-37, wag * 26, -35, 11 + wag * 26);
        ctx.closePath();
        ctx.fill();

        // Discus Body
        ctx.fillStyle = discGrad;
        ctx.beginPath();
        ctx.ellipse(0, 0, 23, 21, 0, 0, Math.PI * 2);
        ctx.fill();

        // Heckel Center Bar
        ctx.strokeStyle = 'rgba(6, 24, 24, 0.45)';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(0, -19);
        ctx.lineTo(0, 19);
        ctx.stroke();

        // Iridescent Turquoise Wave Striations
        ctx.strokeStyle = 'rgba(92, 224, 206, 0.48)';
        ctx.lineWidth = 1.25;
        for (let sy = -12; sy <= 12; sy += 6) {
          ctx.beginPath();
          ctx.moveTo(-14, sy);
          ctx.bezierCurveTo(-4, sy - 3, 6, sy + 3, 14, sy);
          ctx.stroke();
        }

        // Ruby Iris Eye
        ctx.fillStyle = '#c84b3b';
        ctx.beginPath();
        ctx.arc(13, -4, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#030d0f';
        ctx.beginPath();
        ctx.arc(13.4, -4, 1.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.species === 'angelfish') {
        // Orinoco Wild Altum Angelfish
        const angelGrad = ctx.createLinearGradient(-16, -44, 18, 44);
        angelGrad.addColorStop(0, '#c8a96a');
        angelGrad.addColorStop(0.45, '#9abcb4');
        angelGrad.addColorStop(1, '#123e3a');

        // Tall Sweeping Dorsal & Anal Fins
        ctx.fillStyle = angelGrad;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.quadraticCurveTo(6, -12, -16, -48 + wag * 14);
        ctx.quadraticCurveTo(-11, -14, -26, -5 + wag * 16);
        ctx.lineTo(-34, wag * 20);
        ctx.lineTo(-26, 5 + wag * 16);
        ctx.quadraticCurveTo(-11, 14, -18, 50 + wag * 14);
        ctx.quadraticCurveTo(6, 12, 22, 0);
        ctx.fill();

        // Signature Vertical Wild Bands
        ctx.strokeStyle = 'rgba(8, 28, 28, 0.55)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(6, -11);
        ctx.lineTo(4, 11);
        ctx.moveTo(-5, -24);
        ctx.lineTo(-6, 24);
        ctx.stroke();

        // Trailing Pelvic Filaments
        ctx.strokeStyle = 'rgba(224, 199, 142, 0.65)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(6, 10);
        ctx.quadraticCurveTo(-6, 36, -24, 52 + wag * 12);
        ctx.stroke();

        // Eye
        ctx.fillStyle = '#e0c78e';
        ctx.beginPath();
        ctx.arc(13, -2, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#030d0f';
        ctx.beginPath();
        ctx.arc(13.4, -2, 1.3, 0, Math.PI * 2);
        ctx.fill();
      } else if (f.species === 'pleco') {
        // L046 Imperial Zebra Pleco (grazing near plants)
        ctx.fillStyle = '#10191a';
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Porcelain-White Zebra Stripes
        ctx.strokeStyle = 'rgba(242, 237, 226, 0.9)';
        ctx.lineWidth = 2.4;
        for (let zx = -12; zx <= 12; zx += 6) {
          ctx.beginPath();
          ctx.moveTo(zx, -7);
          ctx.lineTo(zx - 2, 7);
          ctx.stroke();
        }

        // Tail & Dorsal Sail
        ctx.fillStyle = 'rgba(242, 237, 226, 0.72)';
        ctx.beginPath();
        ctx.moveTo(-20, 0);
        ctx.lineTo(-31, -7 + wag * 18);
        ctx.lineTo(-31, 7 + wag * 18);
        ctx.closePath();
        ctx.fill();
      } else {
        // Cardinal / Gold-Line Tetra
        ctx.fillStyle = 'rgba(200, 169, 106, 0.62)';
        ctx.beginPath();
        ctx.moveTo(-9, 0);
        ctx.lineTo(-16, -4.5 + wag * 15);
        ctx.lineTo(-13, 0);
        ctx.lineTo(-16, 4.5 + wag * 15);
        ctx.closePath();
        ctx.fill();

        // Upper iridescent teal body
        ctx.fillStyle = 'rgba(72, 214, 194, 0.88)';
        ctx.beginPath();
        ctx.ellipse(0, -1, 10.5, 3.2, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        // Lower ruby-gold belly
        ctx.fillStyle = 'rgba(206, 86, 72, 0.82)';
        ctx.beginPath();
        ctx.ellipse(0, 0.5, 10.5, 3.2, 0, 0, Math.PI);
        ctx.fill();

        // Luminous gold lateral line
        ctx.strokeStyle = 'rgba(240, 214, 148, 0.95)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-7, -0.5);
        ctx.lineTo(7, -0.5);
        ctx.stroke();
      }

      ctx.restore();
    };

    const animate = (now) => {
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Update & draw swaying aquatic plants
      for (let i = 0; i < plants.length; i += 1) {
        const p = plants[i];
        p.bendVel += -p.bend * 0.06;
        p.bendVel *= 0.88;
        p.bend += p.bendVel;
        drawPlant(p, t);
      }

      // Update & draw exotic fish
      for (let i = 0; i < fishes.length; i += 1) {
        const f = fishes[i];
        f.excitement = Math.max(0, f.excitement - 0.014);
        f.phase += 0.12 + f.excitement * 0.25;

        // Gentle wandering toward target depth
        if (Math.random() < 0.006) {
          f.targetY = height * (0.14 + Math.random() * 0.72);
        }
        f.vy += (f.targetY - f.y) * 0.00025;

        // Dampen burst speed back to cruising speed
        const speed = Math.hypot(f.vx, f.vy);
        const maxCruise = f.baseSpeed * (1 + f.excitement * 2.2);
        if (speed > maxCruise) {
          f.vx *= 0.975;
          f.vy *= 0.975;
        } else if (speed < f.baseSpeed * 0.7) {
          f.vx += (f.vx >= 0 ? 1 : -1) * 0.02;
        }

        f.x += f.vx;
        f.y += f.vy;

        // Wrap horizontally & keep within vertical water column
        if (f.x > width + 90) f.x = -90;
        if (f.x < -90) f.x = width + 90;
        if (f.y < 70) f.vy += 0.04;
        if (f.y > height - 90) f.vy -= 0.04;

        drawFish(f, t);
      }

      // Update & draw bubbles
      for (let i = bubbles.length - 1; i >= 0; i -= 1) {
        const b = bubbles[i];
        b.y += b.vy;
        b.x += b.vx + Math.sin(t * 4 + i) * 0.25;
        b.alpha -= 0.008;
        if (b.alpha <= 0 || b.y < -10) {
          bubbles.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(224, 199, 142, ${b.alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Update & draw touch ripples
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.r += 3.2;
        rp.alpha *= 0.95;
        if (rp.alpha < 0.02 || rp.r > rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(200, 169, 106, ${rp.alpha})`;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  };
  initLivingAquarium();

  // 6. CSS 3D Hero Stage Parallax
  const heroStage = document.getElementById('heroStage');
  if (heroStage && !prefersReducedMotion) {
    const updateHero3D = () => {
      if (window.scrollY < window.innerHeight * 1.1) {
        const rx = -pointer.y * 3.2;
        const ry = pointer.x * 4.2;
        heroStage.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
      requestAnimationFrame(updateHero3D);
    };
    requestAnimationFrame(updateHero3D);
  }

  // 6. CSS 3D Interactive Specimen Cards & Aquascape Frame Tilt + Specular Glare
  if (!prefersReducedMotion) {
    const tiltTargets = [...specimenCards, ...document.querySelectorAll('.frame-luxury')];
    tiltTargets.forEach((card) => {
      if (card.classList.contains('specimen-card') && !card.querySelector('.card-glare')) {
        const glare = document.createElement('div');
        glare.className = 'card-glare';
        glare.setAttribute('aria-hidden', 'true');
        card.appendChild(glare);
      }

      card.addEventListener('pointermove', (e) => {
        if (window.innerWidth < 768) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 11;
        const rotateX = (0.5 - y) * 9;

        card.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(10px)`;
        card.style.setProperty('--glare-x', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--glare-y', `${(y * 100).toFixed(1)}%`);
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      });
    });
  }

  // 7. Scroll Reveal Observer
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add('visible'));
  }

  // 8. Specimen Category Filtering
  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      specimenCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden-card', !match);
      });
    });
  });

  // 9. Pre-fill Enquiry Select from Specimen Cards or Commission CTA
  const prefillInterest = (specimenName) => {
    if (!interestSelect || !specimenName) return;
    const options = Array.from(interestSelect.options);
    const found = options.find((opt) => opt.value === specimenName);
    if (found) {
      interestSelect.value = specimenName;
    }
    const nameInput = document.getElementById('fullName');
    if (nameInput) {
      setTimeout(() => nameInput.focus({ preventScroll: true }), 550);
    }
  };

  enquireSpecimenBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      prefillInterest(btn.dataset.specimen);
    });
  });

  // 10. Specimen Quick-View Modal
  const openModal = (btn) => {
    if (!modal) return;
    modalImg.src = btn.dataset.img || '';
    modalImg.alt = btn.dataset.name || 'Specimen photograph';
    modalOrigin.textContent = btn.dataset.origin || '';
    modalTitle.textContent = btn.dataset.name || '';
    modalLatin.textContent = btn.dataset.latin || '';
    modalSize.textContent = btn.dataset.size || '';
    modalWater.textContent = btn.dataset.water || '';
    modalTank.textContent = btn.dataset.tank || '';
    modalNotes.textContent = btn.dataset.notes || '';
    modalEnquireBtn.dataset.specimen = btn.dataset.name || '';

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.quick-view-btn').forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }
  if (modalEnquireBtn) {
    modalEnquireBtn.addEventListener('click', () => {
      const specimen = modalEnquireBtn.dataset.specimen;
      closeModal();
      prefillInterest(specimen);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      setDrawerState(false);
    }
  });

  // 11. Enquiry Form Handling (Client-side validation + mailto link sync)
  const updateMailtoLink = () => {
    if (!mailtoFallback || !enquiryForm) return;
    const name = document.getElementById('fullName')?.value.trim() || '';
    const phone = document.getElementById('phone')?.value.trim() || '';
    const interest = interestSelect?.value || 'General Studio Viewing';
    const notes = document.getElementById('message')?.value.trim() || '';

    const subject = encodeURIComponent(`Velora Aquatics Enquiry — ${interest}`);
    const body = encodeURIComponent(
      `Name: ${name}\nPhone: ${phone}\nInterest: ${interest}\n\nNotes:\n${notes}`
    );
    mailtoFallback.href = `mailto:concierge@veloraaquatics.in?subject=${subject}&body=${body}`;
  };

  if (enquiryForm) {
    enquiryForm.addEventListener('input', updateMailtoLink);
    enquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      updateMailtoLink();

      const fullName = document.getElementById('fullName').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const email = document.getElementById('email').value.trim();
      const interest = interestSelect.value;

      if (!fullName || !phone || !email || !email.includes('@')) {
        formFeedback.textContent = 'Please enter your name, phone number, and a valid email address.';
        formFeedback.className = 'form-feedback error';
        return;
      }

      formFeedback.textContent = `Thank you, ${fullName}. Your enquiry for "${interest}" has been prepared — our Chennai concierge will reach out shortly, or click "Or open in Email App" to send immediately.`;
      formFeedback.className = 'form-feedback success';
      enquiryForm.reset();
    });
  }
});
