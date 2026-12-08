// Хожлын дугаарууд: 777777 (Супер хонжвор), 123456, 888888
const WINNING_TICKETS = new Map([
  ['777777', 'Супер хонжвор: 10,000,000₮'],
  ['123456', 'Дунд хонжвор: 500,000₮'],
  ['888888', 'Азын дугаар: 100,000₮']
]);

// Жишиг сервер: 6 оронтой дугаар шалгана, 300ms сааталтай, '999999' дээр серверийн алдаа өгнө
export function verifyTicketApi(ticket, { signal, delayMs = 300 } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      return reject(new DOMException('Хүсэлт цуцлагдлаа', 'AbortError'));
    }

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Хүсэлт цуцлагдлаа', 'AbortError'));
    };

    signal?.addEventListener('abort', onAbort, { once: true });

    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);

      if (!/^\d{6}$/.test(ticket)) {
        return reject(new Error('INVALID_FORMAT'));
      }
      if (ticket === '999999') {
        return reject(new Error('SERVER_500'));
      }

      const prize = WINNING_TICKETS.get(ticket) || null;
      resolve({
        ticket,
        won: Boolean(prize),
        prize: prize || 'Хонжвор таарсангүй'
      });
    }, delayMs);
  });
}
