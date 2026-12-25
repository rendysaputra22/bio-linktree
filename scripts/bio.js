(() => {
  const stageEl = document.getElementById('cosmos-stage');
  const toastEl = document.getElementById('toast');
  const shareBtn = document.getElementById('share-btn');
  const motionToggle = document.getElementById('motion-toggle');
  const avatarImg = document.getElementById('avatar-img');
  const avatarFallback = document.getElementById('avatar-fallback');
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

  // Graceful avatar fallback to initials
  if (avatarImg && avatarFallback) {
    avatarImg.addEventListener('error', () => {
      avatarImg.hidden = true;
      avatarFallback.hidden = false;
    });
  }

  // Copy page link (Web Share API on mobile, clipboard fallback on desktop)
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

  // Keyboard shortcuts 1-4 for quick navigation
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

  // Pause / resume pure-CSS blackhole animation (R-39 & reduced-motion aware)
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isPaused = reducedMotionQuery.matches;

  function syncMotionState() {
    if (stageEl) {
      stageEl.classList.toggle('motion-paused', isPaused);
    }
    if (motionToggle) {
      motionToggle.setAttribute('aria-pressed', String(isPaused));
      motionToggle.textContent = isPaused ? 'Play black hole' : 'Pause black hole';
    }
  }

  if (motionToggle) {
    motionToggle.addEventListener('click', () => {
      isPaused = !isPaused;
      syncMotionState();
    });
  }

  reducedMotionQuery.addEventListener('change', (e) => {
    isPaused = e.matches;
    syncMotionState();
  });

  syncMotionState();
})();
