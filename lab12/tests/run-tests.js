import assert from 'node:assert/strict';
import { sleep, withTimeout, retry } from '../js/asyncUtils.js';
import { checkOne, mapLimit, checkMany } from '../js/checker.js';
import { setBusy, showResult, onSubmit } from '../js/app.js';

let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`✅ ${passed}. ${name}`);
  } catch (err) {
    console.error(`❌ АЛДАА [${name}]:`, err.message);
    process.exitCode = 1;
  }
}

// --- 1-р даалгавар: sleep, withTimeout, retry (12 тест) ---
await test('sleep нь заасан хугацаа хүлээнэ', async () => {
  const t0 = Date.now();
  await sleep(40);
  assert.ok(Date.now() - t0 >= 30);
});
await test('sleep нь aborted signal дээр шууд зогсоно', async () => {
  const ac = new AbortController();
  ac.abort();
  await assert.rejects(() => sleep(100, ac.signal), { name: 'AbortError' });
});
await test('sleep ажиллаж байхад abort хийвэл зогсоно', async () => {
  const ac = new AbortController();
  setTimeout(() => ac.abort(), 15);
  await assert.rejects(() => sleep(200, ac.signal), { name: 'AbortError' });
});
await test('withTimeout хурдан promise-ийн утгыг буцаана', async () => {
  const res = await withTimeout(Promise.resolve(42), 100);
  assert.equal(res, 42);
});
await test('withTimeout удаан promise дээр TIMEOUT алдаа шиднэ', async () => {
  await assert.rejects(() => withTimeout(sleep(100), 20), { message: 'TIMEOUT' });
});
await test('withTimeout анхны promise-ийн алдааг дамжуулна', async () => {
  await assert.rejects(() => withTimeout(Promise.reject(new Error('FAIL')), 100), { message: 'FAIL' });
});
await test('retry эхний оролдлогоор амжилттай бол дахин давтахгүй', async () => {
  let calls = 0;
  const res = await retry(async () => { calls++; return 'ok'; }, { retries: 3 });
  assert.equal(res, 'ok');
  assert.equal(calls, 1);
});
await test('retry 2 удаа унаад 3 дахь дээр амжилттай болно', async () => {
  let calls = 0;
  const res = await retry(async () => {
    calls++;
    if (calls < 3) throw new Error('TEMP');
    return 'recovered';
  }, { retries: 3, delayMs: 10 });
  assert.equal(res, 'recovered');
  assert.equal(calls, 3);
});
await test('retry бүх оролдлого дуусвал сүүлийн алдааг шиднэ', async () => {
  let calls = 0;
  await assert.rejects(
    () => retry(async () => { calls++; throw new Error('PERMANENT'); }, { retries: 2, delayMs: 10 }),
    { message: 'PERMANENT' }
  );
  assert.equal(calls, 3);
});
await test('retry нь AbortError гарвал дахин оролдохгүй шууд зогсоно', async () => {
  let calls = 0;
  await assert.rejects(
    () => retry(async () => { calls++; throw new DOMException('Stop', 'AbortError'); }, { retries: 3 }),
    { name: 'AbortError' }
  );
  assert.equal(calls, 1);
});
await test('retry эхлэхээс өмнө signal.aborted байвал зогсоно', async () => {
  const ac = new AbortController();
  ac.abort();
  await assert.rejects(() => retry(async () => 1, { signal: ac.signal }), { name: 'AbortError' });
});
await test('retry нь attempt дугаарыг fn-д дамжуулна', async () => {
  const attempts = [];
  await retry(async (a) => { attempts.push(a); if (a < 1) throw new Error('e'); return true; }, { retries: 1, delayMs: 5 });
  assert.deepEqual(attempts, [0, 1]);
});

// --- 2-р даалгавар: checkOne (12 тест) ---
await test('checkOne хожлын дугаарыг ok + won:true буцаана', async () => {
  const r = await checkOne('777777', { delayMs: 10 });
  assert.equal(r.status, 'ok');
  assert.equal(r.won, true);
});
await test('checkOne хожоогүй дугаарыг ok + won:false буцаана', async () => {
  const r = await checkOne('111111', { delayMs: 10 });
  assert.equal(r.status, 'ok');
  assert.equal(r.won, false);
});
await test('checkOne хоёр захын зайг цэвэрлэнэ', async () => {
  const r = await checkOne('  123456  ', { delayMs: 10 });
  assert.equal(r.status, 'ok');
  assert.equal(r.ticket, '123456');
});
await test('checkOne богино дугаарыг invalid ангилна', async () => {
  const r = await checkOne('123', { delayMs: 10 });
  assert.equal(r.status, 'invalid');
});
await test('checkOne үсэг орсон дугаарыг invalid ангилна', async () => {
  const r = await checkOne('12ab56', { delayMs: 10 });
  assert.equal(r.status, 'invalid');
});
await test('checkOne хоосон утгыг invalid ангилна', async () => {
  const r = await checkOne('', { delayMs: 10 });
  assert.equal(r.status, 'invalid');
});
await test('checkOne null/undefined үед алдаа шидэхгүй invalid буцаана', async () => {
  const r = await checkOne(null, { delayMs: 10 });
  assert.equal(r.status, 'invalid');
});
await test('checkOne серверийн алдааг error ангилна', async () => {
  const r = await checkOne('999999', { delayMs: 10, retries: 0 });
  assert.equal(r.status, 'error');
});
await test('checkOne хугацаа хэтэрвэл timeout ангилна', async () => {
  const r = await checkOne('111111', { delayMs: 100, timeoutMs: 15, retries: 0 });
  assert.equal(r.status, 'timeout');
});
await test('checkOne урьдчилан цуцлагдсан үед aborted ангилна', async () => {
  const ac = new AbortController();
  ac.abort();
  const r = await checkOne('111111', { signal: ac.signal, delayMs: 10 });
  assert.equal(r.status, 'aborted');
});
await test('checkOne ажиллаж байхад цуцлавал aborted ангилна', async () => {
  const ac = new AbortController();
  setTimeout(() => ac.abort(), 15);
  const r = await checkOne('111111', { signal: ac.signal, delayMs: 150 });
  assert.equal(r.status, 'aborted');
});
await test('checkOne retry хийсний дараа амжилттай болж чадна', async () => {
  let count = 0;
  const flakyApi = async (t) => {
    count++;
    if (count === 1) throw new Error('NET');
    return { ticket: t, won: true, prize: 'OK' };
  };
  const r = await checkOne('555555', { apiFn: flakyApi, retries: 1 });
  assert.equal(r.status, 'ok');
  assert.equal(count, 2);
});
// --- 3-р даалгавар: mapLimit ба checkMany (16 тест) ---
await test('mapLimit хоосон массив дээр хоосон массив буцаана', async () => {
  assert.deepEqual(await mapLimit([], 3, async (x) => x), []);
});
await test('mapLimit үр дүнгийн дарааллыг яг хэвээр хадгална', async () => {
  const res = await mapLimit([30, 10, 20], 2, async (ms) => { await sleep(ms); return ms; });
  assert.deepEqual(res, [30, 10, 20]);
});
await test('mapLimit нь limit-ээс илүү зэрэгцээ хүсэлт гаргахгүй', async () => {
  let active = 0;
  let maxActive = 0;
  await mapLimit([1, 2, 3, 4, 5, 6], 2, async (x) => {
    active++;
    maxActive = Math.max(maxActive, active);
    await sleep(20);
    active--;
    return x;
  });
  assert.equal(maxActive, 2);
});
await test('mapLimit limit=1 үед дараалан ажиллана', async () => {
  let maxActive = 0, active = 0;
  await mapLimit([1, 2, 3], 1, async (x) => {
    active++; maxActive = Math.max(maxActive, active); await sleep(10); active--; return x;
  });
  assert.equal(maxActive, 1);
});
await test('mapLimit limit > items.length үед хэвийн ажиллана', async () => {
  const res = await mapLimit([1, 2], 10, async (x) => x * 2);
  assert.deepEqual(res, [2, 4]);
});
await test('mapLimit index параметрийг дамжуулна', async () => {
  const res = await mapLimit(['a', 'b'], 2, async (v, i) => `${v}${i}`);
  assert.deepEqual(res, ['a0', 'b1']);
});
await test('mapLimit эх массивыг өөрчлөхгүй', async () => {
  const orig = [1, 2, 3];
  await mapLimit(orig, 2, async (x) => x + 1);
  assert.deepEqual(orig, [1, 2, 3]);
});
await test('checkMany олон дугаарыг зэрэг шалгана', async () => {
  const res = await checkMany(['777777', '111111', 'bad'], { limit: 2, delayMs: 10 });
  assert.equal(res.length, 3);
  assert.equal(res[0].won, true);
  assert.equal(res[1].won, false);
  assert.equal(res[2].status, 'invalid');
});
await test('checkMany хоосон массив дээр [] буцаана', async () => {
  assert.deepEqual(await checkMany([], { delayMs: 10 }), []);
});
await test('checkMany холимог алдаа болон амжилтыг зэрэг боловсруулна', async () => {
  const res = await checkMany(['999999', '123456'], { delayMs: 10, retries: 0 });
  assert.equal(res[0].status, 'error');
  assert.equal(res[1].status, 'ok');
});
await test('checkMany дунд нь abort хийхэд үлдсэнийг aborted болгоно', async () => {
  const ac = new AbortController();
  setTimeout(() => ac.abort(), 15);
  const res = await checkMany(['111111', '222222', '333333', '444444'], { limit: 2, signal: ac.signal, delayMs: 50 });
  assert.ok(res.some((r) => r.status === 'aborted'));
});
await test('checkMany limit=3 нь limit=1-ээс хурдан ажиллана', async () => {
  const list = ['111111', '222222', '333333'];
  const t1 = Date.now();
  await checkMany(list, { limit: 1, delayMs: 25 });
  const seqTime = Date.now() - t1;

  const t2 = Date.now();
  await checkMany(list, { limit: 3, delayMs: 25 });
  const parTime = Date.now() - t2;

  assert.ok(parTime < seqTime);
});
await test('checkMany бүх дугаар invalid үед хурдан дуусна', async () => {
  const res = await checkMany(['a', 'b', 'c'], { delayMs: 100 });
  assert.equal(res.every((r) => r.status === 'invalid'), true);
});
await test('checkMany давхардсан дугааруудыг тус тусад нь шалгана', async () => {
  const res = await checkMany(['777777', '777777'], { delayMs: 10 });
  assert.equal(res.length, 2);
  assert.equal(res[1].won, true);
});
await test('checkMany default limit=3 ашиглана', async () => {
  const res = await checkMany(['111111', '222222'], { delayMs: 10 });
  assert.equal(res.length, 2);
});
await test('checkMany timeout-тэй үед бусад хүсэлтийг унагахгүй', async () => {
  const customApi = async (t) => {
    if (t === '111111') await sleep(100);
    return { ticket: t, won: false, prize: 'No' };
  };
  const res = await checkMany(['111111', '222222'], { apiFn: customApi, timeoutMs: 25, retries: 0 });
  assert.equal(res[0].status, 'timeout');
  assert.equal(res[1].status, 'ok');
});

// --- 4-р даалгавар: Хуудасны DOM функцүүд (5 тест) ---
function createMockDoc() {
  const elements = {
    'check-btn': { disabled: false },
    'cancel-btn': { disabled: true },
    'status-text': { textContent: '' },
    'tickets-input': { value: '777777 <script>alert(1)</script>' },
    'limit-select': { value: '2' },
    'elapsed-time': { textContent: '' },
    'results-list': {
      children: [],
      innerHTML: '',
      appendChild(child) { this.children.push(child); }
    }
  };
  return {
    getElementById: (id) => elements[id] || null,
    createElement: () => ({
      className: '',
      textContent: '',
      children: [],
      appendChild(c) { this.children.push(c); }
    })
  };
}

await test('setBusy(true) үед Шалгах идэвхгүй, Цуцлах идэвхтэй болно', () => {
  const doc = createMockDoc();
  setBusy(true, doc);
  assert.equal(doc.getElementById('check-btn').disabled, true);
  assert.equal(doc.getElementById('cancel-btn').disabled, false);
});
await test('setBusy(false) үед Шалгах идэвхтэй, Цуцлах идэвхгүй болно', () => {
  const doc = createMockDoc();
  setBusy(false, doc);
  assert.equal(doc.getElementById('check-btn').disabled, false);
  assert.equal(doc.getElementById('cancel-btn').disabled, true);
});
await test('showResult нь XSS скриптийг HTML биш энгийн textContent болгож харуулна', () => {
  const doc = createMockDoc();
  showResult([{ ticket: '<script>xss</script>', status: 'invalid', won: false, message: 'err' }], doc);
  const li = doc.getElementById('results-list').children[0];
  assert.equal(li.children[0].textContent, '[<script>xss</script>] ');
});
await test('showResult хожсон дугаарт is-won класс нэмнэ', () => {
  const doc = createMockDoc();
  showResult([{ ticket: '777777', status: 'ok', won: true, message: 'Won' }], doc);
  const li = doc.getElementById('results-list').children[0];
  assert.ok(li.className.includes('is-won'));
});
await test('onSubmit нь олон дугаарыг уншиж үр дүнг дэлгэцэнд гаргана', async () => {
  const doc = createMockDoc();
  doc.getElementById('tickets-input').value = '777777, 111111';
  const res = await onSubmit(null, doc);
  assert.equal(res.length, 2);
  assert.equal(doc.getElementById('results-list').children.length, 2);
});

console.log(`\n🎉 Нийт ${passed} / 45 тест амжилттай давлаа!`);

