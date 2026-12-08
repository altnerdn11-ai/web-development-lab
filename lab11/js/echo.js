
export function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function debounce(fn, delay = 250) {
  let timerId = null;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}

export function renderSearchEcho(echoEl, query, count) {
  const cleanQuery = query.trim();
  if (!cleanQuery) {
    echoEl.innerHTML = '';
    return;
  }
  const safeText = escapeHtml(cleanQuery);
  echoEl.innerHTML = `Хайлт: <strong>"${safeText}"</strong> — Нийт <strong>${count}</strong> зураг олдлоо.`;
}
