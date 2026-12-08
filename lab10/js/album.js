export class Album {
  #photos = [];

  constructor(initialPhotos = []) {
    this.#photos = structuredClone(initialPhotos);
  }

  get size() {
    return this.#photos.length;
  }

  get photos() {
    return structuredClone(this.#photos);
  }

  find(id) {
    const found = this.#photos.find((p) => p.id === id);
    return found ? structuredClone(found) : undefined;
  }

  add(photo) {
    const maxId = this.#photos.reduce((max, p) => (p.id > max ? p.id : max), 0);
    const newPhoto = {
      ...structuredClone(photo),
      id: photo.id ?? maxId + 1,
      likes: photo.likes ?? 0,
      tags: Array.isArray(photo.tags) ? [...photo.tags] : []
    };
    this.#photos.push(newPhoto);
    return structuredClone(newPhoto);
  }

  remove(id) {
    const prevLen = this.#photos.length;
    this.#photos = this.#photos.filter((p) => p.id !== id);
    return this.#photos.length < prevLen;
  }

  like(id) {
    const target = this.#photos.find((p) => p.id === id);
    if (!target) return null;
    target.likes += 1;
    return structuredClone(target);
  }

  toJSON() {
    return this.photos;
  }

  static from(json) {
    const parsed = typeof json === 'string' ? JSON.parse(json) : json;
    return new Album(parsed);
  }
}

export class FeaturedAlbum extends Album {
  constructor(initialPhotos = []) {
    super(initialPhotos);
  }

  get featured() {
    return super.photos
      .toSorted((a, b) => b.likes - a.likes)
      .slice(0, 3);
  }
}
