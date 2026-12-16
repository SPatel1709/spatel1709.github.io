// Persistent dark/light appearance. Local storage is optional.
export function initTheme() {
  const root = document.documentElement;
  const button = document.getElementById('theme-toggle');
  const label = document.getElementById('theme-label');
  const meta = document.querySelector('meta[name="theme-color"]');
  let current = 'dark';
  try {
    if (localStorage.getItem('sp-theme') === 'light') current = 'light';
  } catch (_) { /* Storage may be unavailable in private mode. */ }

  function apply(theme) {
    root.dataset.theme = theme;
    const next = theme === 'dark' ? 'Light' : 'Dark';
    button.setAttribute('aria-label', 'Switch to ' + next.toLowerCase() + ' mode');
    label.textContent = next;
    meta.content = theme === 'dark' ? '#1e1e2e' : '#e5e1f1';
  }
  apply(current);
  button.addEventListener('click', () => {
    current = current === 'dark' ? 'light' : 'dark';
    apply(current);
    try { localStorage.setItem('sp-theme', current); } catch (_) { /* no-op */ }
  });
}
