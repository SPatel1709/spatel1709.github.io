// GitHub's public About field. Avoid blocking the UI or fetching twice on fast scroll.
const pending = new Map();
const ttl = 6 * 60 * 60 * 1000;
export function repositoryDescription(url) {
  const match = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)\/?(?:[?#].*)?$/i.exec(url);
  if (!match) return Promise.resolve('');
  const repo = match[1] + '/' + match[2].replace(/\.git$/i, '');
  const key = 'portfolio:about:' + repo.toLowerCase();
  if (!pending.has(key)) pending.set(key, load(repo,key));
  return pending.get(key);
}

async function load(repo,key) {
  let cached;
  try {
    const record = JSON.parse(localStorage.getItem(key));
    if (typeof record?.text === 'string') cached = record;
    if (cached?.until > Date.now()) return cached.text;
  } catch { /* Storage may be disabled. */ }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch('https://api.github.com/repos/' + repo, {
      credentials:'omit', referrerPolicy:'no-referrer', signal:controller.signal
    });
    if (!response.ok) return cached?.text || '';
    const data = await response.json();
    const text = typeof data.description === 'string' ? data.description.trim() : '';
    try {
      localStorage.setItem(key,JSON.stringify({text,until:Date.now() + ttl}));
    } catch { /* The in-memory cache still works. */ }
    return text;
  } catch {
    return cached?.text || '';
  } finally {
    clearTimeout(timer);
  }
}
