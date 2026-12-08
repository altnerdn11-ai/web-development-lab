import { FeaturedAlbum } from './album.js';
import { searchPhotos, filterByPlace, sortByLikes, totalLikes, groupByPlace } from './photoTools.js';
import { getTopLiked, countByPlace, sumAllLikes } from './bugs.js';

const initialData = [
  { id: 1, title: 'Хөвсгөл нуурын өглөө', place: 'Хөвсгөл', date: '2026-06-15', likes: 12, img: 'img/photo1.jpg', tags: ['нуур', 'өглөө'] },
  { id: 2, title: 'Алтай таван богд', place: 'Баян-Өлгий', date: '2026-07-20', likes: 25, img: 'img/photo2.jpg', tags: ['уул', 'од'] },
  { id: 3, title: 'Улаанбаатарын үдэш', place: 'Улаанбаатар', date: '2026-08-05', likes: 18, img: 'img/photo3.jpg', tags: ['хот'] },
  { id: 4, title: 'Цагаан суварга', place: 'Дундговь', date: '2026-08-19', likes: 9, img: 'img/photo4.jpg', tags: ['говь'] },
  { id: 5, title: 'Богд хан уулын ой', place: 'Улаанбаатар', date: '2026-09-10', likes: 14, img: 'img/photo5.jpg', tags: ['ой'] },
  { id: 6, title: 'Тэрэлжийн хавцал', place: 'Улаанбаатар', date: '2026-10-02', likes: 21, img: 'img/photo6.jpg', tags: ['өвөл'] }
];

const album = new FeaturedAlbum(initialData);

function makeCard(photo, isFeatured = false) {
  return `
    <article class="photo-card ${isFeatured ? 'featured-card' : ''}">
      <img src="${photo.img || 'img/photo1.jpg'}" alt="${photo.title}">
      <div class="card-body">
        <span class="badge">${photo.place} ${isFeatured ? '⭐ Онцлох' : ''}</span>
        <h3>${photo.title}</h3>
        <p class="meta">📅 ${photo.date}</p>
        <button class="like-btn" data-id="${photo.id}">❤️ Like (${photo.likes})</button>
      </div>
    </article>
  `;
}

function renderCards(list, containerId = 'gallery-grid', isFeatured = false) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.innerHTML = list.length
    ? list.map((p) => makeCard(p, isFeatured)).join('')
    : '<p>Тохирох зураг олдсонгүй.</p>';
}

const searchInput = document.getElementById('search-input');
const placeSelect = document.getElementById('place-select');
const sortCheckbox = document.getElementById('sort-likes');

function currentList() {
  let list = album.photos;
  list = searchPhotos(list, searchInput.value);
  list = filterByPlace(list, placeSelect.value);
  if (sortCheckbox.checked) {
    list = sortByLikes(list);
  }
  return list;
}

function updateUI() {
  renderCards(currentList(), 'gallery-grid', false);
  renderCards(album.featured, 'featured-grid', true);
  document.getElementById('stats').textContent =
    `Нийт зураг: ${album.size} | Нийт Like: ${totalLikes(album.photos)}`;
}

searchInput.addEventListener('input', updateUI);
placeSelect.addEventListener('change', updateUI);
sortCheckbox.addEventListener('change', updateUI);

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.like-btn');
  if (!btn) return;
  const id = Number(btn.dataset.id);
  album.like(id);
  updateUI();
});

const addForm = document.getElementById('add-photo-form');
addForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('new-title').value.trim();
  const place = document.getElementById('new-place').value.trim();
  const date = document.getElementById('new-date').value;
  const errorBox = document.getElementById('add-error');

  if (title.length < 2 || title.length > 50 || /\d/.test(title)) {
    errorBox.textContent = 'Зургийн нэр 2–50 тэмдэгт байх ба тоо агуулахгүй.';
    return;
  }
  if (place.length < 2 || /\d/.test(place)) {
    errorBox.textContent = 'Газрын нэр 2-оос дээш үсэгтэй байна.';
    return;
  }
  if (!date) {
    errorBox.textContent = 'Огноо сонгоно уу.';
    return;
  }

  errorBox.textContent = '';
  album.add({ title, place, date, img: 'img/photo1.jpg' });
  addForm.reset();
  updateUI();
});

console.group('=== Лаб 10: 5 Шинэ Тестийн Үр Дүн ===');
const emptyAlbum = new FeaturedAlbum([]);
console.assert(emptyAlbum.size === 0 && totalLikes(emptyAlbum.photos) === 0, 'Тест 1: Хоосон массив');
console.log('1. Хоосон массив тест: АМЖИЛТТАЙ');

const testAlbum = new FeaturedAlbum([{ id: 1, title: 'Тест', place: 'УБ', likes: 0 }]);
testAlbum.like(1);
testAlbum.like(1);
console.assert(testAlbum.find(1).likes === 2, 'Тест 2: Давхардсан like');
console.log('2. Давхардсан like тест: АМЖИЛТТАЙ (likes = 2)');

console.assert(searchPhotos(album.photos, '   ').length === album.size, 'Тест 3: Зөвхөн зай бүхий хайлт');
console.log('3. Зөвхөн зай бүхий хайлт тест: АМЖИЛТТАЙ');

const externalCopy = album.photos;
externalCopy[0].likes = 9999;
console.assert(album.find(1).likes !== 9999, 'Тест 4: Гүн хуулбарын хамгаалалт');
console.log('4. Private #photos гүн хуулбар хамгаалалт: АМЖИЛТТАЙ');

console.assert(sumAllLikes(testAlbum.photos) === 2 && countByPlace(testAlbum.photos, 'УБ') === 1, 'Тест 5: Зассан bugs.js');
console.log('5. Зассан bugs.js тест: АМЖИЛТТАЙ', groupByPlace(album.photos));
console.groupEnd();

updateUI();
