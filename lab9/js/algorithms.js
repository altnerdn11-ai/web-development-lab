// 1. 1-ээс n хүртэлх тооны нийлбэр
function sumTo(n) {
  let sum = 0;
  for (let i = 1; i <= n; i++) {
    sum += i;
  }
  return sum;
}

// 2. Факториал (n!)
function factorial(n) {
  if (n < 0) return null;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
  }
  return result;
}

// 3. Анхны тоо мөн эсэх
function isPrime(n) {
  if (n <= 1) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

// 4. FizzBuzz массив буцаах
function fizzBuzz(n) {
  const result = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) result[result.length] = "FizzBuzz";
    else if (i % 3 === 0) result[result.length] = "Fizz";
    else if (i % 5 === 0) result[result.length] = "Buzz";
    else result[result.length] = i;
  }
  return result;
}

// 5. Эгшиг үсэг тоолох (Латин ба Кирилл)
function countVowels(str) {
  const vowels = "aeiouAEIOUаэиоуөүяеёюАЭИОУӨҮЯЕЁЮ";
  let count = 0;
  for (let i = 0; i < str.length; i++) {
    for (let j = 0; j < vowels.length; j++) {
      if (str[i] === vowels[j]) {
        count++;
        break;
      }
    }
  }
  return count;
}

// 6. Палиндром мөн эсэх (хоёр талаас ижил уншигдах)
function isPalindrome(str) {
  let cleaned = "";
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch !== " ") {
      // Том үсгийг жижиг рүү шилжүүлэх (ASCII)
      const code = ch.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        cleaned += String.fromCharCode(code + 32);
      } else {
        cleaned += ch;
      }
    }
  }
  let left = 0;
  let right = cleaned.length - 1;
  while (left < right) {
    if (cleaned[left] !== cleaned[right]) return false;
    left++;
    right--;
  }
  return true;
}

// 7. Массивын хамгийн их утгыг олох
function maxOf(arr) {
  if (arr.length === 0) return undefined;
  let max = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] > max) {
      max = arr[i];
    }
  }
  return max;
}

// 8. Тооны цифрүүдийн нийлбэр
function digitSum(n) {
  let num = n < 0 ? -n : n;
  let sum = 0;
  while (num > 0) {
    sum += num % 10;
    num = (num - (num % 10)) / 10;
  }
  return sum;
}

// Консол дээр шалгах
console.log("=== 3. Алгоритм функцүүдийн шалгалт ===");
console.log("sumTo(5):", sumTo(5));
console.log("factorial(5):", factorial(5));
console.log("isPrime(17):", isPrime(17));
console.log("fizzBuzz(15):", fizzBuzz(15));
console.log("countVowels('Монгол'):", countVowels("Монгол"));
console.log("isPalindrome('level'):", isPalindrome("level"));
console.log("maxOf([4, 19, 2, 8]):", maxOf([4, 19, 2, 8]));
console.log("digitSum(1234):", digitSum(1234));
