(() => {
  const avatarImg = document.getElementById('avatar-img');
  const avatarFallback = document.getElementById('avatar-fallback');

  // Graceful avatar fallback to initials
  if (avatarImg && avatarFallback) {
    avatarImg.addEventListener('error', () => {
      avatarImg.hidden = true;
      avatarFallback.hidden = false;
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
})();
