
export const updatePhoto = (photo, updates) => ({ ...photo, ...updates });

export const omitField = (obj, key) => {
  const { [key]: _, ...rest } = obj;
  return rest;
};

export const pickFields = (obj, keys) =>
  keys.reduce((acc, k) => (k in obj ? { ...acc, [k]: obj[k] } : acc), {});

export const addTag = (photo, tag) => ({
  ...photo,
  tags: photo.tags.includes(tag) ? [...photo.tags] : [...photo.tags, tag]
});

export const removeTag = (photo, tag) => ({
  ...photo,
  tags: photo.tags.filter((t) => t !== tag)
});

export const incrementLike = (photo) => ({
  ...photo,
  likes: (photo.likes || 0) + 1
});

export const mergePhotoMeta = (base, extra) => ({
  ...base,
  ...extra,
  tags: [...new Set([...(base.tags || []), ...(extra.tags || [])])]
});

export const formatSummary = ({ title, place, likes = 0 }) =>
  `${title} (${place}) — ❤️ ${likes}`;
