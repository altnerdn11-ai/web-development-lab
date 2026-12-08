// 1. Хувьсагч, төрөл, хөрвүүлэлтийн туршилт
const strVal = "123";
const numVal = 45;
const boolVal = true;
const emptyVal = null;
let undefVal;

console.log("=== 1. Өгөгдлийн төрлүүд (typeof) ===");
console.table([
  { Утга: strVal, Төрөл: typeof strVal, Тоо_руу: Number(strVal) },
  { Утга: numVal, Төрөл: typeof numVal, Текст_рүү: String(numVal) },
  { Утга: boolVal, Төрөл: typeof boolVal, Тоо_руу: Number(boolVal) },
  { Утга: emptyVal, Төрөл: typeof emptyVal, Boolean_руу: Boolean(emptyVal) },
  { Утга: undefVal, Төрөл: typeof undefVal, Boolean_руу: Boolean(undefVal) }
]);

// 2. Бутархай тооны нарийвчлалын туршилт (0.1 + 0.2)
const sumFloat = 0.1 + 0.2;
console.log("=== 2. 0.1 + 0.2 Туршилт ===");
console.log("0.1 + 0.2 =", sumFloat); // 0.30000000000000004
console.log("0.1 + 0.2 === 0.3:", sumFloat === 0.3); // false
console.log("Зассан утга:", Number(sumFloat.toFixed(2)) === 0.3); // true
