(() => {
  const toastEl = document.getElementById('toast');
  const shareBtn = document.getElementById('share-btn');
  const motionToggle = document.getElementById('motion-toggle');
  const avatarImg = document.getElementById('avatar-img');
  const avatarFallback = document.getElementById('avatar-fallback');
  const canvas = document.getElementById('blackhole-canvas');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  // Avatar fallback to initials
  if (avatarImg && avatarFallback) {
    avatarImg.addEventListener('error', () => {
      avatarImg.hidden = true;
      avatarFallback.hidden = false;
    });
  }

  // Copy page link
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const url = window.location.href;
      try {
        if (navigator.share && /Mobi|Android|iPhone/i.test(navigator.userAgent)) {
          await navigator.share({ title: document.title, url });
          return;
        }
        await navigator.clipboard.writeText(url);
        showToast('Link copied to clipboard');
      } catch {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        showToast('Link copied to clipboard');
      }
    });
  }

  // Keyboard shortcuts 1-4
  const shortcutLinks = Array.from(document.querySelectorAll('[data-shortcut]'));
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    const match = shortcutLinks.find((el) => el.dataset.shortcut === event.key);
    if (match) {
      event.preventDefault();
      window.open(match.href, '_blank', 'noopener,noreferrer');
    }
  });

  // ============================================================
  // Pure-coded Purple Black-Hole Renderer (HTML5 Canvas)
  // Event horizon core + luminous purple accretion arcs +
  // orbital starlight particles, pauseable & reduced-motion aware.
  // ============================================================
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isPaused = reducedMotionQuery.matches;
  let rafId = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let phase = 0;

  // Deterministic orbital particle field
  const PARTICLE_COUNT = 110;
  const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    const seed = (i * 9301 + 49297) % 233280;
    const rand1 = seed / 233280;
    const rand2 = ((seed * 17 + 131) % 233280) / 233280;
    const rand3 = ((seed * 31 + 797) % 233280) / 233280;
    return {
      angle: rand1 * Math.PI * 2,
      orbitFactor: 1.06 + rand2 * 0.95,
      speed: (0.0012 + (1 - rand2) * 0.0028) * (i % 7 === 0 ? 1.25 : 1),
      size: 0.7 + rand3 * 1.4,
      alpha: 0.25 + rand3 * 0.65,
      tilt: (rand2 - 0.5) * 0.16,
    };
  });

  function updateMotionButton() {
    if (!motionToggle) return;
    motionToggle.setAttribute('aria-pressed', String(isPaused));
    motionToggle.textContent = isPaused ? 'Play black hole' : 'Pause black hole';
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderFrame(false);
  }

  function renderFrame(advance) {
    if (advance) phase += 0.008;

    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const horizonRadius = Math.min(width * 0.34, 178);
    const cy = Math.max(horizonRadius * 0.95, Math.min(height * 0.29, 250));

    // 1. Deep gravitational nebula aura
    const aura = ctx.createRadialGradient(cx, cy, horizonRadius * 0.7, cx, cy, horizonRadius * 3.1);
    aura.addColorStop(0, 'rgba(113, 47, 255, 0.34)');
    aura.addColorStop(0.32, 'rgba(148, 101, 255, 0.16)');
    aura.addColorStop(0.62, 'rgba(79, 70, 229, 0.05)');
    aura.addColorStop(1, 'rgba(3, 0, 20, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, width, height);

    // 2. Swirling luminous purple accretion arcs (upper + tilted disk)
    ctx.save();
    ctx.translate(cx, cy);
    for (let ring = 0; ring < 3; ring++) {
      const rx = horizonRadius * (1.58 + ring * 0.26);
      const ry = horizonRadius * (0.42 + ring * 0.08);
      ctx.save();
      ctx.rotate(-0.14 + ring * 0.05 + Math.sin(phase * 0.6 + ring) * 0.02);

      const diskGrad = ctx.createLinearGradient(-rx, 0, rx, 0);
      diskGrad.addColorStop(0, 'rgba(113, 47, 255, 0)');
      diskGrad.addColorStop(0.22, `rgba(148, 101, 255, ${0.28 - ring * 0.06})`);
      diskGrad.addColorStop(0.5, `rgba(244, 240, 255, ${0.42 - ring * 0.1})`);
      diskGrad.addColorStop(0.78, `rgba(113, 47, 255, ${0.28 - ring * 0.06})`);
      diskGrad.addColorStop(1, 'rgba(113, 47, 255, 0)');

      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.strokeStyle = diskGrad;
      ctx.lineWidth = 3.2 - ring * 0.8;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 3. Orbital starlight particles pulled around the accretion plane
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (advance) p.angle += p.speed;

      const rx = horizonRadius * p.orbitFactor * 1.45;
      const ry = horizonRadius * p.orbitFactor * 0.48;
      const x = cx + Math.cos(p.angle) * rx;
      const y = cy + Math.sin(p.angle) * ry + Math.sin(p.angle * 2) * horizonRadius * p.tilt;

      // Skip particles occluded behind the black-hole event horizon core
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy < horizonRadius * horizonRadius * 0.94 && Math.sin(p.angle) < 0) {
        continue;
      }

      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(207, 184, 255, ${p.alpha})`;
      ctx.fill();
    }

    // 4. Pitch-black event horizon core
    ctx.beginPath();
    ctx.arc(cx, cy, horizonRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#030014';
    ctx.fill();

    // 5. Incandescent photon ring around the event horizon edge
    const photonGrad = ctx.createRadialGradient(
      cx,
      cy - horizonRadius * 0.18,
      horizonRadius * 0.86,
      cx,
      cy,
      horizonRadius * 1.18
    );
    photonGrad.addColorStop(0, 'rgba(3, 0, 20, 0)');
    photonGrad.addColorStop(0.56, 'rgba(244, 240, 255, 0.72)');
    photonGrad.addColorStop(0.66, 'rgba(148, 101, 255, 0.52)');
    photonGrad.addColorStop(0.84, 'rgba(113, 47, 255, 0.14)');
    photonGrad.addColorStop(1, 'rgba(3, 0, 20, 0)');

    ctx.beginPath();
    ctx.arc(cx, cy, horizonRadius * 1.18, 0, Math.PI * 2);
    ctx.fillStyle = photonGrad;
    ctx.fill();
  }

  function loop() {
    if (isPaused) {
      rafId = null;
      return;
    }
    renderFrame(true);
    rafId = window.requestAnimationFrame(loop);
  }

  function start() {
    if (!rafId && !isPaused) {
      rafId = window.requestAnimationFrame(loop);
    }
  }

  function stop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      isPaused = !isPaused;
      updateMotionButton();
      if (isPaused) {
        stop();
      } else {
        start();
      }
    });
  }

  reducedMotionQuery.addEventListener('change', (e) => {
    isPaused = e.matches;
    updateMotionButton();
    if (isPaused) {
      stop();
    } else {
      start();
    }
  });

  window.addEventListener('resize', resize, { passive: true });
  updateMotionButton();
  resize();
  start();
})();
