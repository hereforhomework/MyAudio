// Shared by the site and the Node scripts.
export const fold = (s) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();

export const slugify = (s) =>
  fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'audio';

export const parseTags = (s) =>
  [...new Set(s.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean))];

// "[F4M]+some_title" becomes title "[F4M] Some title" and tag "f4m".
export function formatName(raw) {
  const clean = (s) => s.replace(/[+_\s]+/g, ' ').trim();
  const tags = [...raw.matchAll(/\[([^\]]*)\]/g)].map((m) => clean(m[1]).toLowerCase()).filter(Boolean);
  // Capitalize the first letter after any leading [prefix].
  const title = clean(raw).replace(/^((?:\[[^\]]*\]\s*)*)(.)/u, (_, prefix, first) =>
    (prefix && `${prefix.trim()} `) + first.toUpperCase());
  return { title: title || 'Untitled', tags: [...new Set(tags)] };
}

// Tries again when the connection drops. Other errors, such as a wrong password, stop at once.
// The three messages are what Node, Chrome and Safari say.
export async function retry(action, onRetry, max = 8) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await action();
    } catch (err) {
      if (attempt > max || !/fetch failed|failed to fetch|load failed/i.test(err.message)) throw err;
      onRetry?.(attempt, max);
      await new Promise((resolve) => setTimeout(resolve, Math.min(attempt * 1500, 8000)));
    }
  }
}
