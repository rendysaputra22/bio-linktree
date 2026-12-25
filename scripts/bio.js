(() => {
  const stageEl = document.getElementById('cosmos-stage');
  const toastEl = document.getElementById('toast');
  const shareBtn = document.getElementById('share-btn');
  const shareLabel = document.getElementById('share-label');
  const copyIcon = document.getElementById('copy-icon');
  const checkIcon = document.getElementById('check-icon');
  const motionToggle = document.getElementById('motion-toggle');
  const motionLabel = document.getElementById('motion-label');
  const pauseIcon = document.getElementById('pause-icon');
  const playIcon = document.getElementById('play-icon');
  const avatarImg = document.getElementById('avatar-img');
  const avatarFallback = document.getElementById('avatar-fallback');
  let toastTimer = null;
  let copiedTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  function showCopiedFeedback() {
    if (shareBtn) shareBtn.classList.add('is-copied');
    if (copyIcon) copyIcon.hidden = true;
    if (checkIcon) checkIcon.hidden = false;
    if (shareLabel) shareLabel.textContent = 'Copied';

    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(() => {
      if (shareBtn) shareBtn.classList.remove('is-copied');
      if (copyIcon) copyIcon.hidden = false;
      if (checkIcon) checkIcon.hidden = true;
      if (shareLabel) shareLabel.textContent = 'Copy Link';
    }, 1800);
  }

  // Graceful avatar fallback to initials
  if (avatarImg && avatarFallback) {
    avatarImg.addEventListener('error', () => {
      avatarImg.hidden = true;
      avatarFallback.hidden = false;
    });
  }

  // Copy page link with inline button feedback + toast
  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const url = window.location.href;
      try {
        await navigator.clipboard.writeText(url);
        showCopiedFeedback();
        showToast('Link copied to clipboard');
      } catch {
        const input = document.createElement('input');
        input.value = url;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        showCopiedFeedback();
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

  // Pause / Play pure-CSS blackhole animation with dynamic icon & label
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let isPaused = reducedMotionQuery.matches;

  function syncMotionState() {
    if (stageEl) {
      stageEl.classList.toggle('motion-paused', isPaused);
    }
    if (motionToggle) {
      motionToggle.setAttribute('aria-pressed', String(isPaused));
    }
    if (pauseIcon) pauseIcon.hidden = isPaused;
    if (playIcon) playIcon.hidden = !isPaused;
    if (motionLabel) {
      motionLabel.textContent = isPaused ? 'Play Black Hole' : 'Pause Black Hole';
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
