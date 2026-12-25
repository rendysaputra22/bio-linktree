(() => {
  const toastEl = document.getElementById('toast');
  const shareBtn = document.getElementById('share-btn');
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

  // Graceful avatar fallback to Reflect initials chip
  if (avatarImg && avatarFallback) {
    avatarImg.addEventListener('error', () => {
      avatarImg.style.display = 'none';
      avatarFallback.style.display = 'inline';
    });
  }

  // Share / copy bio URL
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

  // Reflect-style keyboard shortcuts (1–4)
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
})();
