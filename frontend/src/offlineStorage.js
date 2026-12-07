// IndexedDB storage manager for offline video playback
const DB_NAME = 'NontonSantuyy_OfflineDB';
const DB_VERSION = 2;
const STORE_NAME = 'offline_videos';

function openDB() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('Browser ini tidak mendukung IndexedDB untuk penyimpanan offline.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      // Versi pertama menyimpan berdasarkan movieId saja dan dapat terbaca akun lain.
      // Hapus store lama agar tidak ada data lintas akun yang terbawa ke versi baru.
      if (db.objectStoreNames.contains(STORE_NAME)) db.deleteObjectStore(STORE_NAME);
      const store = db.createObjectStore(STORE_NAME, { keyPath: 'storageKey' });
      store.createIndex('userId', 'userId', { unique: false });
      store.createIndex('downloadedAt', 'downloadedAt', { unique: false });
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveOfflineVideo(movie, blob, userId) {
  if (!userId) throw new Error('Akun harus masuk untuk menyimpan video offline.');
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    const record = {
      storageKey: `${userId}:${movie.id}`,
      userId: String(userId),
      movieId: String(movie.id),
      title: movie.title,
      genre: movie.genre || 'Film',
      year: movie.year || 2025,
      duration: movie.duration || '—',
      image: movie.image || '',
      description: movie.description || '',
      rating: movie.rating || '8.0',
      blob: blob,
      mimeType: blob.type || 'video/mp4',
      sizeBytes: blob.size,
      sizeFormatted: formatBytes(blob.size),
      downloadedAt: new Date().toISOString(),
    };

    const req = store.put(record);
    req.onsuccess = () => resolve(record);
    req.onerror = () => reject(req.error);
  });
}

export async function getOfflineVideos(userId) {
  if (!userId) return [];
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.index('userId').getAll(String(userId));
      req.onsuccess = () => resolve((req.result || []).sort((a, b) => new Date(b.downloadedAt) - new Date(a.downloadedAt)));
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Gagal membaca video offline:', err);
    return [];
  }
}

export async function getOfflineVideo(userId, movieId) {
  if (!userId) return null;
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(`${userId}:${movieId}`);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('Gagal mencari video offline:', err);
    return null;
  }
}

export async function deleteOfflineVideo(userId, movieId) {
  if (!userId) return false;
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.delete(`${userId}:${movieId}`);
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
