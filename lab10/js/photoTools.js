
export const searchPhotos = (photos, query) => {
  const q = query.trim().toLowerCase();
  if (!q) return [...photos];
  return photos.filter(
    (p) => p.title.toLowerCase().includes(q) || p.place.toLowerCase().includes(q)
  );
};

export const filterByPlace = (photos, place) =>
  !place || place === 'all' ? [...photos] : photos.filter((p) => p.place === place);

export const filterByTag = (photos, tag) =>
  !tag ? [...photos] : photos.filter((p) => p.tags?.includes(tag));

export const sortByLikes = (photos) =>
  photos.toSorted((a, b) => b.likes - a.likes);

export const sortByDate = (photos) =>
  photos.toSorted((a, b) => new Date(b.date) - new Date(a.date));

export const totalLikes = (photos) =>
  photos.reduce((sum, p) => sum + (p.likes || 0), 0);

export const topPhotos = (photos, n = 3) =>
  sortByLikes(photos).slice(0, n);

export const groupByPlace = (photos) =>
  Object.groupBy(photos, (p) => p.place);
