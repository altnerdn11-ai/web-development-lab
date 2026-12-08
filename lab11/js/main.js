import { createCounter, toggleInSet } from './state.js';
import { filterByTab, initTabs } from './tabs.js';
import { initLightbox } from './lightbox.js';
import { escapeHtml, debounce, renderSearchEcho } from './echo.js';

const photos = [
  { id: 1, title: 'Хөвсгөл нуурын өглөө', place: 'Хөвсгөл', category: 'nature', img: 'img/photo1.jpg' },
  { id: 2, title: 'Алтай таван богд', place: 'Баян-Өлгий', category: 'nature', img: 'img/photo2.jpg' },
  { id: 3, title: 'Улаанбаатарын үдэш', place: 'Улаанбаатар', category: 'city', img: 'img/photo3.jpg' },
  { id: 4, title: 'Цагаан суварга', place: 'Дундговь', category: 'nature', img: 'img/photo4.jpg' },
  { id: 5, title: 'Богд хан уулын ой', place: 'Улаанбаатар', category: 'forest', img: 'img/photo5.jpg' },
  { id: 6, title: 'Тэрэлжийн хавцал', place: 'Улаанбаатар', category: 'forest', img: 'img/photo6.jpg' }
];

let activeCategory = 'all';
let searchQuery = '';
let likedIds = new Set();
const totalLikeCounter = createCounter(0);

const galleryEl = document.getElementById('gallery-grid');
const echoEl = document.getElementById('search-echo');
const totalLikesEl = document.getElementById('total-likes');
const searchInput = document.getElementById('search-input');

const lightbox = initLightbox(document.getElementById('photo-lightbox'));

function getFilteredPhotos() {
  const byTab = filterByTab(photos, activeCategory);
  const q = searchQuery.trim().toLowerCase();
  if (!q) return byTab;
  return byTab.filter(
    (p) => p.title.toLowerCase().includes(q) || p.place.toLowerCase().includes(q)
  );
}

function renderGallery(restoreFocusPhotoId = null) {
  const visible = getFilteredPhotos();
  renderSearchEcho(echoEl, searchQuery, visible.length);
  totalLikesEl.textContent = `Нийт таалагдсан: ${totalLikeCounter.value()}`;

  galleryEl.innerHTML = visible.length
    ? visible
        .map((photo, index) => {
          const isLiked = likedIds.has(photo.id);
          return `
            <article class="card">
              <button type="button" class="card-img-btn" data-index="${index}" aria-label="${escapeHtml(photo.title)} томруулж үзэх">
                <img src="${photo.img}" alt="${escapeHtml(photo.title)}">
              </button>
              <div class="card-body">
                <h3>${escapeHtml(photo.title)}</h3>
                <p class="place">${escapeHtml(photo.place)}</p>
                <button type="button" class="like-btn" data-id="${photo.id}" aria-pressed="${isLiked}">
                  ${isLiked ? '❤️ Таалагдсан' : '🤍 Таалах'}
                </button>
              </div>
            </article>
          `;
        })
        .join('')
    : '<p class="empty">Тохирох зураг олдсонгүй.</p>';

  if (restoreFocusPhotoId !== null) {
    const btnToFocus = galleryEl.querySelector(`.like-btn[data-id="${restoreFocusPhotoId}"]`);
    if (btnToFocus) btnToFocus.focus();
  }
}

galleryEl.addEventListener('click', (e) => {
  const likeBtn = e.target.closest('.like-btn');
  if (likeBtn) {
    const id = Number(likeBtn.dataset.id);
    const wasLiked = likedIds.has(id);
    likedIds = toggleInSet(likedIds, id);
    if (wasLiked) totalLikeCounter.decrement();
    else totalLikeCounter.increment();
    renderGallery(id);
    return;
  }

  const imgBtn = e.target.closest('.card-img-btn');
  if (imgBtn) {
    const idx = Number(imgBtn.dataset.index);
    lightbox.open(getFilteredPhotos(), idx, imgBtn);
  }
});


initTabs(document.getElementById('category-tabs'), (category) => {
  activeCategory = category;
  renderGallery();
});

const handleSearch = debounce((val) => {
  searchQuery = val;
  renderGallery();
}, 250);

searchInput.addEventListener('input', (e) => handleSearch(e.target.value));

renderGallery();
