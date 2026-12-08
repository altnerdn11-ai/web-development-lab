import { wrapIndex } from './tabs.js';

export function stepIndex(currentIndex, step, total) {
  return wrapIndex(currentIndex + step, total);
}

export function captionText(photo, index, total) {
  if (!photo) return '';
  return `${photo.title} — ${photo.place} (${index + 1} / ${total})`;
}

export function initLightbox(dialogEl) {
  const imgEl = dialogEl.querySelector('#lb-img');
  const captionEl = dialogEl.querySelector('#lb-caption');
  const prevBtn = dialogEl.querySelector('#lb-prev');
  const nextBtn = dialogEl.querySelector('#lb-next');
  const closeBtn = dialogEl.querySelector('#lb-close');

  let currentList = [];
  let currentIndex = 0;
  let lastFocusedTrigger = null;

  function renderSlide() {
    const photo = currentList[currentIndex];
    if (!photo) return;
    imgEl.src = photo.img;
    imgEl.alt = photo.title;
    captionEl.textContent = captionText(photo, currentIndex, currentList.length);
  }

  function open(list, index, triggerEl) {
    currentList = list;
    currentIndex = index;
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderSlide();
    dialogEl.showModal();
    closeBtn.focus();
  }

  function close() {
    dialogEl.close();
  }

  dialogEl.addEventListener('close', () => {
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  });

  prevBtn.addEventListener('click', () => {
    currentIndex = stepIndex(currentIndex, -1, currentList.length);
    renderSlide();
  });

  nextBtn.addEventListener('click', () => {
    currentIndex = stepIndex(currentIndex, 1, currentList.length);
    renderSlide();
  });

  closeBtn.addEventListener('click', close);

  dialogEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      currentIndex = stepIndex(currentIndex, -1, currentList.length);
      renderSlide();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      currentIndex = stepIndex(currentIndex, 1, currentList.length);
      renderSlide();
    }
  });

  return { open, close };
}
