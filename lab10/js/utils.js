export const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

export const average = (...nums) =>
  nums.length === 0 ? 0 : nums.reduce((acc, val) => acc + val, 0) / nums.length;

export const greet = (name = 'Зочин') => `Сайн байна уу, ${name}!`;

export const makeCounter = (start = 0) => {
  let count = start;
  return () => ++count;
};

export const applyN = (fn, n, x) => {
  let result = x;
  for (let i = 0; i < n; i++) result = fn(result);
  return result;
};

export const compose = (f, g) => (x) => f(g(x));
