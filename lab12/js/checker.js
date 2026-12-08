import { withTimeout, retry } from './asyncUtils.js';
import { verifyTicketApi } from './mockApi.js';

// 2-р даалгавар: Нэг дугаар шалгах (хэзээ ч алдаа шидэхгүй, 4 төрлөөр ангилна)
export async function checkOne(rawTicket, options = {}) {
  const { timeoutMs = 1000, retries = 1, signal, apiFn = verifyTicketApi, delayMs } = options;
  const ticket = String(rawTicket ?? '').trim();

  // 1. Хэлбэр шалгах (invalid)
  if (!/^\d{6}$/.test(ticket)) {
    return { ticket, status: 'invalid', won: false, message: '6 оронтой тоо байх ёстой' };
  }

  // 2. Урьдчилан цуцлагдсан эсэх (aborted)
  if (signal?.aborted) {
    return { ticket, status: 'aborted', won: false, message: 'Хэрэглэгч цуцалсан' };
  }

  try {
    const res = await retry(
      () => withTimeout(apiFn(ticket, { signal, delayMs }), timeoutMs),
      { retries, delayMs: 50, signal }
    );
    return {
      ticket,
      status: 'ok',
      won: res.won,
      message: res.prize
    };
  } catch (err) {
    if (err.name === 'AbortError' || signal?.aborted) {
      return { ticket, status: 'aborted', won: false, message: 'Хүсэлт цуцлагдлаа' };
    }
    if (err.message === 'TIMEOUT') {
      return { ticket, status: 'timeout', won: false, message: 'Хугацаа хэтэрлээ (Timeout)' };
    }
    return { ticket, status: 'error', won: false, message: `Серверийн алдаа: ${err.message}` };
  }
}

// 3-р даалгавар: Зэрэгцээ ажиллагааг limit-ээр хязгаарлах
export async function mapLimit(items, limit, asyncFn) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const maxConcurrency = Math.max(1, Math.min(limit, items.length));
  const results = new Array(items.length);
  let nextIndex = 0;

  async function worker() {
    while (nextIndex < items.length) {
      const currentIndex = nextIndex++;
      results[currentIndex] = await asyncFn(items[currentIndex], currentIndex);
    }
  }

  const workers = Array.from({ length: maxConcurrency }, () => worker());
  await Promise.all(workers);
  return results;
}

// 3-р даалгавар: Олон дугаар зэрэг шалгах
export async function checkMany(tickets, options = {}) {
  const { limit = 3, ...checkOptions } = options;
  return mapLimit(tickets, limit, (ticket) => checkOne(ticket, checkOptions));
}
