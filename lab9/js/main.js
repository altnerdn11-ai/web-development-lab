// Dark Mode солих
const themeToggleBtn = document.getElementById("theme-toggle");
const themeText = document.getElementById("theme-text");

themeToggleBtn.addEventListener("click", () => {
  const html = document.documentElement;
  const isLight = html.getAttribute("data-theme") === "light";
  html.setAttribute("data-theme", isLight ? "dark" : "light");
  themeText.textContent = isLight ? "Light горим" : "Dark горим";
});

// Form Validation холбох
const form = document.getElementById("feedback-form");
const nameInput = document.getElementById("user-name");
const emailInput = document.getElementById("user-email");
const passwordInput = document.getElementById("user-password");
const messageInput = document.getElementById("user-message");
const successBanner = document.getElementById("form-success");

function showFieldResult(input, errorId, result) {
  const errorEl = document.getElementById(errorId);
  if (!result.valid) {
    input.classList.add("input-error");
    input.classList.remove("input-valid");
    errorEl.textContent = result.message;
    return false;
  } else {
    input.classList.remove("input-error");
    input.classList.add("input-valid");
    errorEl.textContent = "";
    return true;
  }
}

// Бичих явцад шууд шалгах (Live validation)
nameInput.addEventListener("input", () => showFieldResult(nameInput, "name-error", validateName(nameInput.value)));
emailInput.addEventListener("input", () => showFieldResult(emailInput, "email-error", validateEmail(emailInput.value)));
passwordInput.addEventListener("input", () => showFieldResult(passwordInput, "password-error", validatePassword(passwordInput.value)));
messageInput.addEventListener("input", () => showFieldResult(messageInput, "message-error", validateMessage(messageInput.value)));

// Илгээх товч дарахад шалгах
form.addEventListener("submit", (e) => {
  e.preventDefault();
  successBanner.style.display = "none";

  const isNameOk = showFieldResult(nameInput, "name-error", validateName(nameInput.value));
  const isEmailOk = showFieldResult(emailInput, "email-error", validateEmail(emailInput.value));
  const isPassOk = showFieldResult(passwordInput, "password-error", validatePassword(passwordInput.value));
  const isMsgOk = showFieldResult(messageInput, "message-error", validateMessage(messageInput.value));

  if (isNameOk && isEmailOk && isPassOk && isMsgOk) {
    successBanner.style.display = "block";
    form.reset();
    [nameInput, emailInput, passwordInput, messageInput].forEach((el) => el.classList.remove("input-valid"));
  }
});
