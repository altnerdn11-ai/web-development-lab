import { checkMany } from './checker.js';

let currentController = null;

// 4-р даалгавар: Төлөв өөрчлөх (setBusy)
export function setBusy(isBusy, doc = document) {
  const submitBtn = doc.getElementById('check-btn');
  const cancelBtn = doc.getElementById('cancel-btn');
  const statusEl = doc.getElementById('status-text');
  if (submitBtn) submitBtn.disabled = isBusy;
  if (cancelBtn) cancelBtn.disabled = !isBusy;
  if (statusEl) statusEl.textContent = isBusy ? 'Шалгаж байна...' : 'Бэлэн';
}

// 4-р даалгавар: Үр дүнг XSS аюулгүйгээр (textContent) харуулах
export function showResult(results, doc = document) {
  const listEl = doc.getElementById('results-list');
  if (!listEl) return;
  listEl.innerHTML = '';

  results.forEach((item) => {
    const li = doc.createElement('li');
    li.className = `result-item status-${item.status} ${item.won ? 'is-won' : ''}`;

    const codeSpan = doc.createElement('strong');
    codeSpan.textContent = `[${item.ticket}] `;

    const msgSpan = doc.createElement('span');
    msgSpan.textContent = `${item.status.toUpperCase()} — ${item.message}`;

    li.appendChild(codeSpan);
    li.appendChild(msgSpan);
    listEl.appendChild(li);
  });
}

// 4-р даалгавар: Илгээх үйлдэл (onSubmit)
export async function onSubmit(event, doc = document) {
  if (event) event.preventDefault();
  const inputEl = doc.getElementById('tickets-input');
  const limitEl = doc.getElementById('limit-select');
  const timeEl = doc.getElementById('elapsed-time');

  const rawText = inputEl ? inputEl.value : '';
  const tickets = rawText.split(/[\s,]+/).filter(Boolean);
  if (tickets.length === 0) return [];

  const limit = Number(limitEl?.value || 3);
  currentController = new AbortController();
  setBusy(true, doc);

  const start = performance.now();
  const results = await checkMany(tickets, {
    limit,
    signal: currentController.signal,
    delayMs: 300
  });
  const elapsed = Math.round(performance.now() - start);

  setBusy(false, doc);
  showResult(results, doc);
  if (timeEl) {
    timeEl.textContent = `Нийт ${tickets.length} дугаарыг (limit=${limit}) шалгахад: ${elapsed} ms`;
  }
  currentController = null;
  return results;
}

// Хөтөч дээр ажиллах үеийн холболтууд
if (typeof document !== 'undefined') {
  const form = document.getElementById('lottery-form');
  const cancelBtn = document.getElementById('cancel-btn');
  const benchBtn = document.getElementById('benchmark-btn');

  form?.addEventListener('submit', (e) => onSubmit(e, document));

  cancelBtn?.addEventListener('click', () => {
    if (currentController) {
      currentController.abort();
    }
  });

  // 5-р даалгавар: 5 дугаарыг limit=1, limit=3, limit=5-аар харьцуулан хэмжих
  benchBtn?.addEventListener('click', async () => {
    const sample5 = ['777777', '123456', '111111', '888888', '222222'];
    const benchOut = document.getElementById('benchmark-output');
    benchOut.textContent = 'Хэмжиж байна (5 дугаар x 300ms)...';

    const times = {};
    for (const lim of [1, 3, 5]) {
      const t0 = performance.now();
      await checkMany(sample5, { limit: lim, delayMs: 300 });
      times[lim] = Math.round(performance.now() - t0);
    }

    benchOut.textContent =
      `Дараалан (limit=1): ${times[1]}ms (Онол: ~1500ms) | ` +
      `3-аар (limit=3): ${times[3]}ms (Онол: ~600ms) | ` +
      `Бүгдийг зэрэг (limit=5): ${times[5]}ms (Онол: ~300ms)`;
  });
}
