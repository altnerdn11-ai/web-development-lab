// 1. Нэр шалгах: Хоёр захын зайг хасна. Хоосон биш, 2–50 тэмдэгт, тоо агуулахгүй.
function validateName(value) {
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return { valid: false, message: "Нэр хоосон байж болохгүй." };
  }
  if (trimmed.length < 2 || trimmed.length > 50) {
    return { valid: false, message: "Нэр 2–50 тэмдэгтийн урттай байх ёстой." };
  }
  if (/\d/.test(trimmed)) {
    return { valid: false, message: "Нэр дотор тоо орж болохгүй." };
  }
  return { valid: true, message: "" };
}

// 2. Имэйл шалгах: Хоосон биш; «нэр@домэйн.өргөтгөл» хэлбэр; зай агуулахгүй.
function validateEmail(value) {
  if (value.length === 0) {
    return { valid: false, message: "Имэйл хаяг оруулна уу." };
  }
  if (/\s/.test(value)) {
    return { valid: false, message: "Имэйл хаяг хоосон зай агуулах ёсгүй." };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return { valid: false, message: "Имэйл «нэр@домэйн.өргөтгөл» хэлбэртэй байна." };
  }
  return { valid: true, message: "" };
}

// 3. Нууц үг шалгах: Дор хаяж 8 тэмдэгт; хоосон зайгүй; үсэг (кирилл эсвэл латин) ба тоо агуулна.
function validatePassword(value) {
  if (value.length < 8) {
    return { valid: false, message: "Нууц үг дор хаяж 8 тэмдэгт байна." };
  }
  if (/\s/.test(value)) {
    return { valid: false, message: "Нууц үг хоосон зай агуулах ёсгүй." };
  }
  const hasLetter = /[a-zA-Zа-яА-ЯөӨүҮёЁ]/.test(value);
  const hasNumber = /\d/.test(value);
  if (!hasLetter || !hasNumber) {
    return { valid: false, message: "Үсэг (кирилл эсвэл латин) ба тоо заавал агуулна." };
  }
  return { valid: true, message: "" };
}

// 4. Мессеж шалгах: Хоёр захын зайг хасна. 10–500 тэмдэгт.
function validateMessage(value) {
  const trimmed = value.trim();
  if (trimmed.length < 10 || trimmed.length > 500) {
    return { valid: false, message: "Санал хүсэлт 10–500 тэмдэгтийн урттай байна." };
  }
  return { valid: true, message: "" };
}
