const themeToggleBtn = document.getElementById('theme-toggle');
const themeText = document.getElementById('theme-text');
const htmlElement = document.documentElement;

themeToggleBtn.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-theme');
    if (currentTheme === 'light') {
        htmlElement.setAttribute('data-theme', 'dark');
        themeText.textContent = 'Light горим';
    } else {
        htmlElement.setAttribute('data-theme', 'light');
        themeText.textContent = 'Dark горим';
    }
});

document.querySelectorAll('.flip-card__btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        btn.closest('.flip-card').classList.toggle('flip-card--flipped');
    });
});
