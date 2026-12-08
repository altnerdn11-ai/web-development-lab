
export const getTopLiked = (photos) => {
  return photos.toSorted((a, b) => b.likes - a.likes)[0];
};

export const countByPlace = (photos, place) => {
  return photos.filter((p) => p.place === place).length;
};

export const sumAllLikes = (photos) => {
  return photos.reduce((acc, p) => acc + p.likes, 0);
};
