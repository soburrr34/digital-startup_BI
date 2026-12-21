import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Search, Play, Plus, Check, Menu, X, Clapperboard, ChevronRight,
  Film, Flame, Sparkles, Clock3, Info, Star, Send, Download,
  Trash2, HardDrive, Wifi, WifiOff, LogOut, CheckCircle, ChevronDown, Globe, Eye, EyeOff,
  LockKeyhole, UserPlus, LayoutDashboard, Users, Image,
  Edit3, AlertCircle, QrCode, CreditCard, CheckCircle2, XCircle, UploadCloud, ShieldCheck, Upload
} from 'lucide-react';
import './styles.css';
import {
  saveOfflineVideo,
  getOfflineVideos,
  getOfflineVideo,
  deleteOfflineVideo,
  formatBytes
} from './offlineStorage.js';

// SVG Logo Google resmi
function GoogleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
      <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.15z"/>
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
    </svg>
  );
}

const fallbackMovies = [
  { id: 1, title: 'The Last Horizon', genre: 'Sci-Fi', year: 2025, rating: '8.8', duration: '2j 08m', category: 'Trending', image: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=900&q=85', videoUrl: '/videos/sample.mp4', video_url: '/videos/sample.mp4', trailerUrl: 'https://www.youtube.com/watch?v=b9EkMc79ZSU', trailer_url: 'https://www.youtube.com/watch?v=b9EkMc79ZSU', description: 'Di ambang kehancuran bumi, sekelompok penjelajah menemukan sinyal misterius yang mungkin menjadi harapan terakhir umat manusia.' },
  { id: 2, title: 'Midnight Run', genre: 'Action', year: 2024, rating: '8.2', duration: '1j 54m', category: 'Trending', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85', videoUrl: '/videos/sample.mp4', video_url: '/videos/sample.mp4', trailerUrl: 'https://www.youtube.com/watch?v=shW9i6k8cB0', trailer_url: 'https://www.youtube.com/watch?v=shW9i6k8cB0', description: 'Satu malam, satu kota, dan sebuah rahasia yang mengubah segalanya.' },
  { id: 3, title: 'Silent Echoes', genre: 'Thriller', year: 2025, rating: '8.5', duration: '1j 48m', category: 'Popular', image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=700&q=85', videoUrl: '/videos/sample.mp4', video_url: '/videos/sample.mp4', trailerUrl: 'https://www.youtube.com/watch?v=WAYm94k1c7s', trailer_url: 'https://www.youtube.com/watch?v=WAYm94k1c7s', description: 'Seorang jurnalis menyelidiki suara-suara aneh yang terdengar dari sebuah desa terpencil.' },
  { id: 4, title: 'Neon District', genre: 'Crime', year: 2023, rating: '7.9', duration: '2j 01m', category: 'Popular', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85', videoUrl: '/videos/sample.mp4', video_url: '/videos/sample.mp4', trailerUrl: 'https://www.youtube.com/watch?v=8g18jFHCLXk', trailer_url: 'https://www.youtube.com/watch?v=8g18jFHCLXk', description: 'Di kota yang tak pernah tidur, seorang detektif mengejar jaringan kriminal yang tak terlihat.' },
  { id: 5, title: 'Wild Bloom', genre: 'Drama', year: 2024, rating: '8.1', duration: '1j 42m', category: 'New', image: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=700&q=85', videoUrl: '/videos/sample.mp4', video_url: '/videos/sample.mp4', trailerUrl: 'https://www.youtube.com/watch?v=d9MyW72ELq0', trailer_url: 'https://www.youtube.com/watch?v=d9MyW72ELq0', description: 'Kepulangan ke kampung halaman membuka kembali kenangan dan kesempatan kedua.' },
  { id: 6, title: 'Deep Blue', genre: 'Adventure', year: 2025, rating: '8.6', duration: '1j 59m', category: 'New', image: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=700&q=85', videoUrl: '/videos/sample.mp4', video_url: '/videos/sample.mp4', trailerUrl: 'https://www.youtube.com/watch?v=d9MyW72ELq0', trailer_url: 'https://www.youtube.com/watch?v=d9MyW72ELq0', description: 'Ekspedisi laut dalam menemukan sesuatu yang seharusnya tidak pernah dibangunkan.' },
  { id: 7, title: 'After the Storm', genre: 'Drama', year: 2022, rating: '7.8', duration: '1j 51m', category: 'Popular', image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=85', videoUrl: '/videos/sample.mp4', video_url: '/videos/sample.mp4', trailerUrl: 'https://www.youtube.com/watch?v=b9EkMc79ZSU', trailer_url: 'https://www.youtube.com/watch?v=b9EkMc79ZSU', description: 'Kisah tentang keluarga, kehilangan, dan keberanian untuk memulai lagi.' },
  { id: 8, title: 'Red Signal', genre: 'Action', year: 2025, rating: '8.3', duration: '2j 04m', category: 'Trending', image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85', videoUrl: '/videos/sample.mp4', video_url: '/videos/sample.mp4', trailerUrl: 'https://www.youtube.com/watch?v=shW9i6k8cB0', trailer_url: 'https://www.youtube.com/watch?v=shW9i6k8cB0', description: 'Seorang mantan agen harus berpacu dengan waktu untuk mencegah ancaman besar.' },
  { id: 9, title: 'Spider-Man: Brand New Day', genre: 'Action', year: 2026, rating: '8.9', duration: '2j 24m', category: 'Trending', image: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=700&q=85', image_url: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=700&q=85', videoUrl: '/videos/sample.mp4', video_url: '/videos/sample.mp4', trailerUrl: 'https://www.youtube.com/watch?v=WAYm94k1c7s', trailer_url: 'https://www.youtube.com/watch?v=WAYm94k1c7s', description: 'Bertarung melawan kejahatan secara penuh sebagai Spider-Man di dunia yang tak lagi mengingatnya, Peter Parker harus menyaksikan teman-teman lamanya melanjutkan hidup tanpanya.', status: 'published' },
];

const genres = ['Semua', 'Action', 'Adventure', 'Crime', 'Drama', 'Sci-Fi', 'Thriller', 'Romance', 'Comedy', 'Horror'];
const movieGenres = genres.filter((g) => g !== 'Semua');
const reviewsStorageKey = 'dulsfilm-reviews';
const submissionsStorageKey = 'nonton_santuyy_submissions';

function readSavedSubmissions() {
  try {
    const saved = window.localStorage.getItem(submissionsStorageKey);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

function writeSavedSubmissions(subs) {
  try {
    window.localStorage.setItem(submissionsStorageKey, JSON.stringify(subs));
  } catch (error) {}
}

const customMoviesStorageKey = 'nonton_santuyy_custom_movies';

function readSavedCustomMovies() {
  try {
    const saved = window.localStorage.getItem(customMoviesStorageKey);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function writeSavedCustomMovies(movies) {
  try {
    window.localStorage.setItem(customMoviesStorageKey, JSON.stringify(movies));
  } catch {}
}

function getApiBaseUrl() {
  return (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
}

const LEGACY_SPIDERMAN_POSTER_URL = 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=700&q=85';

function sanitizeImageUrl(url, title = '', allowBlob = false) {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed || (!allowBlob && trimmed.toLowerCase().startsWith('blob:'))) return '';
  if (
    trimmed === LEGACY_SPIDERMAN_POSTER_URL
    && title
    && !String(title).toLowerCase().includes('spider-man')
  ) {
    return '';
  }
  return trimmed;
}

function toBackendImageUrl(url) {
  const clean = sanitizeImageUrl(url);
  if (!clean || !clean.startsWith('/images/')) return clean;
  const relPath = clean.replace(/^\/images\//, '');
  return `${getApiBaseUrl()}/images/${relPath}`;
}

function getPosterCandidates(url, fallbackUrl = '', allowBlob = false) {
  const clean = sanitizeImageUrl(url, '', allowBlob);
  const candidates = [];
  if (clean) {
    if (clean.startsWith('/images/posters/')) {
      candidates.push(toBackendImageUrl(clean));
      candidates.push(clean);
    } else if (clean.startsWith('/images/')) {
      candidates.push(clean);
      candidates.push(toBackendImageUrl(clean));
    } else {
      candidates.push(clean);
    }
  }
  if (fallbackUrl) {
    candidates.push(fallbackUrl);
  }
  return [...new Set(candidates.filter(Boolean))];
}

function resolvePosterUrl(url) {
  return getPosterCandidates(url)[0] || '';
}

function PosterImage({ src, alt, className = '', style = {}, fallbackSrc = '', renderFallback = null, allowBlob = false }) {
  const candidates = useMemo(() => getPosterCandidates(src, fallbackSrc, allowBlob), [src, fallbackSrc, allowBlob]);
  const [attemptIndex, setAttemptIndex] = useState(0);

  useEffect(() => {
    setAttemptIndex(0);
  }, [src, fallbackSrc]);

  const activeSrc = candidates[attemptIndex] || '';

  if (!activeSrc) {
    return renderFallback ? renderFallback() : null;
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      className={className}
      style={style}
      onError={() => setAttemptIndex((prev) => prev + 1)}
    />
  );
}

function sanitizeVideoUrl(url, allowBlob = false) {
  if (!url || typeof url !== 'string') return '/videos/sample.mp4';
  const trimmed = url.trim();
  if (!trimmed) return '/videos/sample.mp4';
  if (!allowBlob && trimmed.toLowerCase().startsWith('blob:')) return '/videos/sample.mp4';
  if (trimmed.includes('commondatastorage.googleapis.com/gtv-videos-bucket/sample/')) return '/videos/sample.mp4';
  return trimmed;
}

function toBackendStreamUrl(url) {
  const clean = sanitizeVideoUrl(url, true);
  if (!clean.startsWith('/videos/')) return clean;
  const relPath = clean.replace(/^\/videos\//, '');
  return `${getApiBaseUrl()}/videos/${relPath}`;
}

function normalizeGenreLabel(rawGenre) {
  const trimmed = String(rawGenre || '').trim();
  if (!trimmed) return 'Drama';
  const matched = movieGenres.find((g) => g.toLowerCase() === trimmed.toLowerCase());
  return matched || trimmed;
}

function normalizeMovie(m) {
  if (!m) return null;
  const rawTitle = m.title || 'Judul Film';
  const image = sanitizeImageUrl(m.image || m.image_url || m.poster || '', rawTitle);
  const video = sanitizeVideoUrl(m.videoUrl || m.video_url);
  const trailer = m.trailerUrl || m.trailer_url || '';

  return {
    ...m,
    id: m.id || `ns-movie-${Date.now()}`,
    title: rawTitle,
    genre: normalizeGenreLabel(m.genre || 'Action'),
    year: Number(m.year || new Date().getFullYear()),
    rating: String(m.rating ?? '8.5'),
    duration: m.duration || '2j 10m',
    category: m.category || 'New',
    image: image,
    image_url: image,
    videoUrl: video,
    video_url: video,
    trailerUrl: trailer,
    trailer_url: trailer,
    description: m.description || 'Belum ada sinopsis.',
    status: m.status || 'published',
  };
}

function getInitialCatalog() {
  const custom = readSavedCustomMovies();
  const subs = readSavedSubmissions();
  // Hanya masukkan film user yang sudah disetujui admin (status === 'published')
  const approvedUserMovies = [...custom, ...subs]
    .filter((s) => s && s.status === 'published')
    .map(normalizeMovie);

  const map = new Map();
  fallbackMovies.forEach((m) => map.set(String(m.id), normalizeMovie(m)));
  approvedUserMovies.forEach((m) => {
    if (m && m.title) {
      map.set(String(m.id), m);
    }
  });

  return Array.from(map.values());
}


const userStorageKey = 'nonton_santuyy_user';
const authTokenKey = 'nonton_santuyy_token';
const registeredAccountsStorageKey = 'nonton_santuyy_registered_accounts';

function readRegisteredAccounts() {
  try {
    const saved = window.localStorage.getItem(registeredAccountsStorageKey);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.filter((acc) => acc && acc.email && acc.role !== 'admin') : [];
  } catch {
    return [];
  }
}

function saveRegisteredAccount(account) {
  if (!account || !account.email || account.role === 'admin') return;
  try {
    const email = String(account.email).trim().toLowerCase();
    const existing = readRegisteredAccounts().filter((acc) => String(acc.email).trim().toLowerCase() !== email);
    const entry = {
      id: account.id,
      name: account.name || email.split('@')[0],
      email: account.email,
      picture: account.picture || '',
      role: account.role || 'user',
      isGoogle: Boolean(account.isGoogle),
    };
    window.localStorage.setItem(registeredAccountsStorageKey, JSON.stringify([entry, ...existing]));
  } catch {}
}

function watchlistStorageKey(userId) {
  return `nonton_santuyy_watchlist_${userId}`;
}

function readWatchlist(userId) {
  if (!userId) return [];
  try {
    const saved = window.localStorage.getItem(watchlistStorageKey(userId));
    return saved ? JSON.parse(saved) : [];
  } catch { return []; }
}

const posterWallImages = [
  'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1509281373149-e957c6296406?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=400&q=80',
];

// Helper bersama untuk upload media (video & foto poster) ke backend dengan progress
function uploadMediaFile(endpoint, fieldName, file, onProgress = null, networkErrorMessage = 'Tidak dapat terhubung ke server backend.') {
  const apiBase = getApiBaseUrl();
  const formData = new FormData();
  formData.append(fieldName, file);

  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${apiBase}${endpoint}`, true);
    xhr.setRequestHeader('Accept', 'application/json');

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const data = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300 && data.url) {
          resolve({ url: data.url, data, isTemporary: false, error: '' });
          return;
        }
        const errMsg = data.message || Object.values(data.errors || {}).flat()[0] || `Upload gagal (HTTP ${xhr.status}).`;
        resolve({ url: '', data: null, isTemporary: true, error: errMsg });
      } catch {
        resolve({ url: '', data: null, isTemporary: true, error: `Upload gagal (HTTP ${xhr.status}).` });
      }
    };

    xhr.onerror = () => {
      resolve({ url: '', data: null, isTemporary: true, error: networkErrorMessage });
    };

    xhr.send(formData);
  });
}

function uploadVideoFile(file, onProgress = null) {
  return uploadMediaFile(
    '/upload/video',
    'video',
    file,
    onProgress,
    'Tidak dapat terhubung ke server backend untuk mengunggah video.'
  ).then((res) => ({
    url: res.url,
    streamUrl: res.url ? (res.data?.stream_url || toBackendStreamUrl(res.url)) : '',
    isTemporary: res.isTemporary,
    error: res.error,
  }));
}

function uploadPosterFile(file, onProgress = null) {
  if (!file) {
    return Promise.resolve({ url: '', previewUrl: '', error: 'File foto poster tidak ditemukan.' });
  }
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  const allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'];
  if (!allowedExts.includes(ext)) {
    return Promise.resolve({
      url: '',
      previewUrl: '',
      error: 'Format foto tidak didukung. Gunakan JPG, PNG, WebP, GIF, atau AVIF.',
    });
  }
  if (file.size > 15 * 1024 * 1024) {
    return Promise.resolve({
      url: '',
      previewUrl: '',
      error: 'Ukuran foto poster maksimal 15 MB.',
    });
  }

  return uploadMediaFile(
    '/upload/poster',
    'poster',
    file,
    onProgress,
    'Tidak dapat terhubung ke server backend untuk mengunggah foto poster.'
  ).then((res) => ({
    url: res.url,
    previewUrl: res.url ? (res.data?.image_url || toBackendImageUrl(res.url)) : '',
    error: res.error,
  }));
}

async function authenticateGoogleWithBackend({ name, email, picture = '', credential = '' }) {
  const apiBase = getApiBaseUrl();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim() || cleanEmail.split('@')[0] || 'Pengguna Google';
  try {
    const response = await fetch(`${apiBase}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name: cleanName,
        email: cleanEmail,
        picture: picture || '',
        credential: credential || '',
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.token) {
      return {
        ok: false,
        status: response.status,
        error: payload.message || Object.values(payload.errors || {}).flat()[0] || `Gagal menghubungkan akun Google ke server (HTTP ${response.status}).`,
      };
    }
    return {
      ok: true,
      token: payload.token,
      user: {
        ...payload.user,
        picture: payload.user?.picture || picture || '',
        isGoogle: true,
      },
    };
  } catch {
    return {
      ok: false,
      networkError: true,
      error: 'Server backend Laravel tidak terjangkau.',
    };
  }
}

async function saveMoviePosterToServer(endpoint, imageUrl, token, title = '') {
  const apiBase = getApiBaseUrl();
  const cleanImage = sanitizeImageUrl(imageUrl, title);
  const response = await fetch(`${apiBase}${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ image_url: cleanImage }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.movie) {
    const errMsg = payload.message || Object.values(payload.errors || {}).flat()[0] || `Gagal memperbarui poster (HTTP ${response.status}).`;
    throw new Error(errMsg);
  }
  return normalizeMovie(payload.movie);
}

function syncUpdatedMovieInCache(updated) {
  if (!updated) return;
  const nextSubs = readSavedSubmissions().map((s) => String(s.id) === String(updated.id) ? updated : s);
  writeSavedSubmissions(nextSubs);
  const nextCustom = readSavedCustomMovies().map((m) => String(m.id) === String(updated.id) ? updated : m);
  writeSavedCustomMovies(nextCustom);
}

function PosterUploadField({
  label = '🖼️ Foto Poster Film (JPG / PNG / WebP):',
  imageUrl = '',
  previewUrl = '',
  selectedFile = null,
  isUploading = false,
  progress = 0,
  onSelectFile,
  onClear = null,
  inputRef = null,
  onApplyPoster = null,
  isApplyingPoster = false,
  applyPosterLabel = 'Perbarui Poster',
  posterStatus = '',
  posterError = '',
}) {
  const displaySrc = previewUrl || resolvePosterUrl(imageUrl);

  return (
    <div style={{ gridColumn: '1 / -1' }} className="video-file-upload-box">
      <label style={{ display: 'block', color: '#dfb76c', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
        {label}
      </label>
      <div className="poster-upload-row">
        <div className="poster-upload-preview">
          {displaySrc ? (
            <PosterImage src={displaySrc} alt="Preview poster" allowBlob={Boolean(previewUrl)} />
          ) : (
            <Image size={24} />
          )}
        </div>
        <div className="poster-upload-controls">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,image/*"
            onChange={onSelectFile}
            style={{ fontSize: 12, color: '#9bb0c2' }}
          />
          {isUploading && (
            <p style={{ color: '#fbbf24', fontSize: 11.5, margin: 0 }}>
              Mengunggah foto poster ke server ({progress}%)...
            </p>
          )}
          {selectedFile && !isUploading && (
            <div className="video-file-selected" style={{ marginTop: 2 }}>
              <span>✓ Foto Poster: {selectedFile.name} ({formatBytes(selectedFile.size)})</span>
            </div>
          )}
          {!selectedFile && imageUrl && !isUploading && (
            <span style={{ color: '#86efac', fontSize: 11.5 }}>
              ✓ Foto poster saat ini sudah tersimpan di server. Pilih file baru untuk menggantinya.
            </span>
          )}
          {!imageUrl && !selectedFile && !isUploading && (
            <span style={{ color: '#8da3b8', fontSize: 11 }}>
              Pilih foto poster dari galeri / komputer Anda (format JPG, PNG, WebP, maks. 15 MB).
            </span>
          )}
          {(onApplyPoster || ((imageUrl || selectedFile) && onClear)) && !isUploading && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 2 }}>
              {onApplyPoster && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ minHeight: 32, padding: '5px 14px', fontSize: 12 }}
                  onClick={onApplyPoster}
                  disabled={isUploading || isApplyingPoster}
                >
                  <Image size={14} /> {isApplyingPoster ? 'Memperbarui Poster...' : applyPosterLabel}
                </button>
              )}
              {(imageUrl || selectedFile) && onClear && (
                <button type="button" className="poster-clear-btn" onClick={onClear}>
                  Hapus Foto Poster
                </button>
              )}
            </div>
          )}
          {posterStatus && (
            <p style={{ color: '#86efac', fontSize: 11.5, margin: '4px 0 0', fontWeight: 600 }}>{posterStatus}</p>
          )}
          {posterError && (
            <p style={{ color: '#fca5a5', fontSize: 11.5, margin: '4px 0 0', fontWeight: 600 }}>{posterError}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function QuickPosterModal({
  movie,
  previewUrl,
  selectedFile,
  isUploading,
  progress,
  isSaving,
  status,
  error,
  onSelectFile,
  onClear,
  onSubmit,
  onClose,
}) {
  if (!movie) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="payment-modal-dialog" role="dialog" aria-modal="true" style={{ width: 'min(520px, 94vw)' }}>
        <button className="modal-close" onClick={onClose} aria-label="Tutup"><X size={18} /></button>
        <div className="payment-modal-header">
          <span className="section-overline">PERBARUI POSTER FILM</span>
          <h3><Image size={20} color="#dfb76c" /> Perbarui Poster: {movie.title}</h3>
          <p>Pilih foto poster baru lalu tekan tombol <strong>Perbarui Poster</strong> untuk langsung menyimpannya ke katalog.</p>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} style={{ display: 'grid', gap: 14 }}>
          <PosterUploadField
            label="🖼️ Pilih Foto Poster Baru (JPG / PNG / WebP):"
            imageUrl={movie.image_url || movie.image || ''}
            previewUrl={previewUrl}
            selectedFile={selectedFile}
            isUploading={isUploading}
            progress={progress}
            onSelectFile={onSelectFile}
            onClear={onClear}
            posterStatus={status}
            posterError={error}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <button type="button" className="btn-secondary" onClick={onClose}>Tutup</button>
            <button type="submit" className="btn-primary" disabled={isUploading || isSaving}>
              <Image size={15} />{' '}
              {isUploading
                ? `Mengunggah (${progress}%)...`
                : isSaving
                ? 'Memperbarui Poster...'
                : 'Perbarui Poster'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function readSavedReviews() {
  try {
    const saved = window.localStorage.getItem(reviewsStorageKey);
    return saved ? JSON.parse(saved) : {};
  } catch (error) {
    console.error('Gagal membaca rating dan komentar tersimpan:', error);
    return {};
  }
}

function readSavedUser() {
  try {
    const saved = window.localStorage.getItem(userStorageKey);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error('Gagal membaca user tersimpan:', error);
    return null;
  }
}

function getYoutubeId(url) {
  if (!url || typeof url !== 'string') return null;
  try {
    const trimmed = url.trim();
    const withProto = trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withProto);
    if (parsed.hostname === 'youtu.be') return parsed.pathname.slice(1).split('?')[0];
    if (parsed.hostname.endsWith('youtube.com')) {
      if (parsed.pathname === '/watch') return parsed.searchParams.get('v');
      const match = parsed.pathname.match(/^\/(?:embed|shorts|v)\/([^/?]+)/);
      if (match) return match[1];
    }
  } catch {}
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/))([\w-]{11})/);
  return match ? match[1] : null;
}

function EmailAuthModal({ isOpen, onClose, onLoginSuccess, initialEmail = '' }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setEmail(initialEmail);
      setError('');
      if (initialEmail) setMode('login');
    }
  }, [isOpen, initialEmail]);
  if (!isOpen) return null;

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (mode === 'register' && password !== confirmation) return setError('Konfirmasi password tidak sama.');
    setBusy(true);
    const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
    try {
      const response = await fetch(`${apiBase}/auth/${mode}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(mode === 'login' ? { email, password } : { name, email, password, password_confirmation: confirmation }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || Object.values(payload.errors || {}).flat()[0] || 'Autentikasi gagal.');
      onLoginSuccess(payload);
    } catch (err) {
      const isNetworkError = err && err.name === 'TypeError';
      if (isNetworkError && mode === 'login' && email.trim().toLowerCase() === 'admin@nontonsantuy.id' && password === 'admin12345') {
        onLoginSuccess({
          user: { id: 1, name: 'Administrator', email: 'admin@nontonsantuy.id', role: 'admin' },
          token: 'demo-admin-token'
        });
        return;
      }
      setError(err.message || 'Tidak dapat terhubung ke server.');
    } finally { setBusy(false); }
  };

  return <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="email-auth-modal" role="dialog" aria-modal="true" aria-label="Login Nonton Santuyy">
      <button className="modal-close" onClick={onClose} aria-label="Tutup"><X size={18} /></button>
      <div className="email-auth-icon"><LockKeyhole size={24} /></div>
      <h3>{mode === 'login' ? 'Masuk ke Nonton Santuyy' : 'Buat akun baru'}</h3>
      <p className="email-auth-subtitle">Gunakan email dan password. Sistem otomatis mengarahkan sesuai hak akses akun.</p>
      <form onSubmit={submit} className="email-auth-form">
        {mode === 'register' && <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nama lengkap" required />}
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min. 6 karakter)" minLength={6} required />
        {mode === 'register' && <input type="password" value={confirmation} onChange={(e) => setConfirmation(e.target.value)} placeholder="Ulangi password" minLength={6} required />}
        {error && <div className="auth-error">{error}</div>}
        <button className="btn-primary auth-submit" disabled={busy}>{busy ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar'}</button>
      </form>
      <button className="auth-switch" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
        {mode === 'login' ? 'Belum punya akun? Daftar sekarang' : 'Sudah punya akun? Masuk'}
      </button>
    </div>
  </div>;
}

function AdminDashboard({ user, movies, onMoviesChange, onLogout }) {
  const getAdminToken = () => {
    const currentToken = window.localStorage.getItem(authTokenKey);
    if (!currentToken || currentToken === 'demo-admin-token') {
      throw new Error('Sesi Admin belum terhubung ke server. Pastikan server Laravel aktif, lalu keluar dan masuk ulang sebagai Admin.');
    }
    return currentToken;
  };
  const [message, setMessage] = useState('');
  const [downloads, setDownloads] = useState([]);
  const [submissions, setSubmissions] = useState(readSavedSubmissions);
  const [subFilter, setSubFilter] = useState('Semua');
  const [registeredUsers, setRegisteredUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('Semua');
  const [usersLoading, setUsersLoading] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const apiBase = getApiBaseUrl();
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${window.localStorage.getItem(authTokenKey)}` };

  const loadDownloads = () => {
    fetch(`${apiBase}/admin/downloads`, { headers })
      .then((response) => response.ok ? response.json() : [])
      .then((data) => setDownloads(Array.isArray(data) ? data : []))
      .catch(() => setDownloads([]));
  };

  const loadUsers = () => {
    setUsersLoading(true);
    setUsersError('');
    fetch(`${apiBase}/admin/users`, { headers })
      .then(async (response) => {
        const data = await response.json().catch(() => ([]));
        if (!response.ok) {
          throw new Error(data.message || `Gagal memuat daftar user (HTTP ${response.status}).`);
        }
        return Array.isArray(data) ? data : [];
      })
      .then((list) => setRegisteredUsers(list))
      .catch((err) => {
        setRegisteredUsers([]);
        setUsersError(err.message || 'Gagal memuat daftar user dari server.');
      })
      .finally(() => setUsersLoading(false));
  };

  const updateUserRole = async (targetUser, nextRole) => {
    if (!targetUser || targetUser.role === nextRole) return;
    setUpdatingUserId(targetUser.id);
    setUsersError('');
    setMessage('');
    try {
      const currentToken = getAdminToken();
      const response = await fetch(`${apiBase}/admin/users/${targetUser.id}/role`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify({ role: nextRole }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.user) {
        throw new Error(data.message || `Gagal mengubah role akun (HTTP ${response.status}).`);
      }
      setRegisteredUsers((prev) => prev.map((item) => item.id === targetUser.id ? data.user : item));
      setMessage(`✓ Role akun "${data.user.name}" (${data.user.email}) diubah menjadi ${data.user.role}.`);
    } catch (err) {
      setUsersError(err.message || 'Gagal mengubah role akun.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const deleteUserAccount = async (targetUser) => {
    if (!targetUser || targetUser.id === user.id) return;
    if (!window.confirm(`Hapus akun "${targetUser.name}" (${targetUser.email})? Tindakan ini tidak dapat dibatalkan.`)) return;
    setUpdatingUserId(targetUser.id);
    setUsersError('');
    setMessage('');
    try {
      const currentToken = getAdminToken();
      const response = await fetch(`${apiBase}/admin/users/${targetUser.id}`, {
        method: 'DELETE',
        headers: { Accept: 'application/json', Authorization: `Bearer ${currentToken}` },
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || `Gagal menghapus akun user (HTTP ${response.status}).`);
      }
      setRegisteredUsers((prev) => prev.filter((item) => item.id !== targetUser.id));
      setMessage(`✓ Akun "${targetUser.name}" (${targetUser.email}) berhasil dihapus.`);
    } catch (err) {
      setUsersError(err.message || 'Gagal menghapus akun user.');
    } finally {
      setUpdatingUserId(null);
    }
  };

  const loadSubmissions = () => {
    fetch(`${apiBase}/admin/submissions`, { headers })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (Array.isArray(data)) {
          const normalized = data.map(normalizeMovie).filter(Boolean);
          setSubmissions(normalized);
          writeSavedSubmissions(normalized);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadDownloads();
    loadSubmissions();
    loadUsers();
  }, []);

  const deleteMovie = async (movie) => {
    if (!window.confirm(`Hapus film ${movie.title}?`)) return;
    const response = await fetch(`${apiBase}/admin/movies/${movie.id}`, { method: 'DELETE', headers });
    if (response.ok) { onMoviesChange((current) => current.filter((item) => item.id !== movie.id)); setMessage('Film dihapus.'); }
  };

  const [previewSubmission, setPreviewSubmission] = useState(null);

  const approveSubmission = async (sub) => {
    try {
      const response = await fetch(`${apiBase}/admin/submissions/${sub.id}/approve`, { method: 'POST', headers });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || `Gagal menyetujui film (HTTP ${response.status}). Silakan login ulang sebagai Admin.`);
      }
      const updated = normalizeMovie({ ...(data.movie || sub), status: 'published', rejection_reason: null });
      setSubmissions((prev) => {
        const next = prev.map((s) => String(s.id) === String(sub.id) ? updated : s);
        writeSavedSubmissions(next);
        return next;
      });

      const custom = readSavedCustomMovies();
      writeSavedCustomMovies([updated, ...custom.filter((m) => String(m.id) !== String(updated.id))]);

      onMoviesChange((current) => [updated, ...current.filter((m) => String(m.id) !== String(sub.id))]);
      setMessage(`✓ Film "${sub.title}" berhasil disetujui & otomatis tayang di katalog publik!`);
    } catch (err) {
      setMessage(err.message || 'Gagal menyetujui film di server.');
    }
  };

  const rejectSubmission = async (sub) => {
    const reason = window.prompt(`Alasan penolakan film "${sub.title}":`, 'Kualitas video atau poster belum memenuhi standar kurasi.');
    if (!reason) return;

    try {
      const response = await fetch(`${apiBase}/admin/submissions/${sub.id}/reject`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ reason }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || `Gagal menolak film (HTTP ${response.status}). Silakan login ulang sebagai Admin.`);
      }

      const updated = normalizeMovie({ ...(data.movie || sub), status: 'rejected', rejection_reason: reason });
      setSubmissions((prev) => {
        const next = prev.map((s) => String(s.id) === String(sub.id) ? updated : s);
        writeSavedSubmissions(next);
        return next;
      });

      onMoviesChange((current) => current.filter((m) => String(m.id) !== String(sub.id)));
      setMessage(`Film "${sub.title}" ditolak dengan catatan: ${reason}`);
    } catch (err) {
      setMessage(err.message || 'Gagal menolak film di server.');
    }
  };

  const filteredSubmissions = submissions.filter((s) => {
    if (subFilter === 'Menunggu Review') return s.status === 'pending_approval';
    if (subFilter === 'Disetujui') return s.status === 'published';
    if (subFilter === 'Ditolak') return s.status === 'rejected';
    return true;
  });

  const filteredUsers = registeredUsers.filter((account) => {
    const matchRole = userRoleFilter === 'Semua' || String(account.role || 'user').toLowerCase() === userRoleFilter.toLowerCase();
    const q = userSearch.trim().toLowerCase();
    const matchQuery = !q || `${account.name || ''} ${account.email || ''}`.toLowerCase().includes(q);
    return matchRole && matchQuery;
  });

  return <div className="admin-page">
    <header className="admin-topbar">
      <div className="admin-brand"><img src="/images/ns-logo.png" alt="NS" /> <span>ADMIN CONSOLE</span></div>
      <div className="admin-user">{user.name} · {user.email}<button onClick={onLogout}><LogOut size={15} /> Keluar</button></div>
    </header>
    <main className="admin-content">
      <div className="admin-heading">
        <div>
          <p className="section-overline">NONTON SANTUYY</p>
          <h1><LayoutDashboard size={28} /> Dashboard Admin</h1>
          <p>Akses khusus administrator: persetujuan pengajuan kreator, moderasi katalog publik, kelola akun user, dan pantau unduhan.</p>
        </div>
      </div>

      <div className="admin-stats">
        <div><Film size={20} /><strong>{movies.length}</strong><span>Total Film Tayang</span></div>
        <div><ShieldCheck size={20} /><strong>{submissions.filter(s => s.status === 'pending_approval').length}</strong><span>Perlu Persetujuan</span></div>
        <div><Users size={20} /><strong>{registeredUsers.length}</strong><span>Total User Terdaftar</span></div>
        <div><Download size={20} /><strong>{downloads.length}</strong><span>Total Download Tercatat</span></div>
      </div>

      {message && <p className="admin-message" style={{ marginBottom: 16 }}>{message}</p>}

      {/* Panel 1: Persetujuan Pengajuan Film Kreator */}
      <section className="admin-panel" style={{ border: '1px solid #c59d62' }}>
        <div className="admin-panel-heading">
          <div>
            <h2><ShieldCheck size={20} color="#dfb76c" /> Persetujuan Film Kreator (Review &amp; Approval)</h2>
            <p className="admin-helper">Tinjau film yang diajukan oleh kreator (Gratis masa launching). Periksa kelayakan sebelum disetujui tayang di katalog publik.</p>
          </div>
          <button className="btn-secondary" onClick={loadSubmissions}>Segarkan Pengajuan</button>
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
          {['Semua', 'Menunggu Review', 'Disetujui', 'Ditolak'].map((tab) => (
            <button
              key={tab}
              className={`genre-chip ${subFilter === tab ? 'selected' : ''}`}
              style={{ fontSize: 11.5, padding: '4px 12px' }}
              onClick={() => setSubFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="admin-movie-list">
          {filteredSubmissions.length ? (
            filteredSubmissions.map((sub) => (
              <div className="admin-submission-row" key={sub.id}>
                <div className="admin-submission-info">
                  <PosterImage src={sub.image || sub.image_url} fallbackSrc="/images/ns-logo.png" alt={sub.title} className="admin-sub-poster" />
                  <div>
                    <strong style={{ fontSize: 15, color: '#fff' }}>{sub.title} ({sub.year})</strong>
                    <div style={{ color: '#8da3b8', fontSize: 11.5, marginTop: 3 }}>
                      Kreator: <strong style={{ color: '#dfb76c' }}>{sub.creator_name || 'Kreator NS'}</strong> • Genre: {sub.genre} • Durasi: {sub.duration || '—'}
                    </div>
                    <div style={{ marginTop: 6, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="badge-published" style={{ fontSize: 10.5, padding: '2px 7px' }}>
                        <Sparkles size={11} /> Gratis (Masa Launching)
                      </span>
                      {sub.status === 'published' && <span className="badge-published" style={{ fontSize: 10.5, padding: '2px 7px' }}>✓ Disetujui &amp; Tayang Publik</span>}
                      {(sub.status === 'pending_approval' || sub.status === 'pending_payment') && <span className="badge-review" style={{ fontSize: 10.5, padding: '2px 7px' }}>⏳ Menunggu Persetujuan Admin</span>}
                      {sub.status === 'rejected' && <span className="badge-rejected" style={{ fontSize: 10.5, padding: '2px 7px' }}>✕ Ditolak</span>}
                    </div>
                    <div style={{ color: '#8da3b8', fontSize: 11, marginTop: 4, wordBreak: 'break-all' }}>
                      Video: <code style={{ color: '#dfb76c' }}>{sub.video_url || sub.videoUrl || '/videos/sample.mp4'}</code>
                    </div>
                    {sub.rejection_reason && (
                      <div className="creator-rejection-msg" style={{ marginTop: 6 }}>
                        Alasan Penolakan: {sub.rejection_reason}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <button
                    className="btn-secondary"
                    style={{ minHeight: 32, fontSize: 12, padding: '5px 10px' }}
                    onClick={() => setPreviewSubmission(sub)}
                    title="Pratinjau video yang diunggah kreator"
                  >
                    <Play size={13} fill="currentColor" /> Preview
                  </button>
                  {sub.status !== 'published' && (
                    <button
                      className="admin-btn-approve"
                      onClick={() => approveSubmission(sub)}
                      title="Setujui dan publikasikan film ke katalog utama"
                    >
                      <CheckCircle2 size={14} /> Setujui (Approve)
                    </button>
                  )}
                  {sub.status !== 'rejected' && (
                    <button
                      className="admin-btn-reject"
                      onClick={() => rejectSubmission(sub)}
                      title="Tolak film dengan memberikan catatan alasan"
                    >
                      <XCircle size={14} /> Tolak (Reject)
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <p className="admin-empty">Belum ada pengajuan film kreator pada filter ini.</p>
          )}
        </div>

        {previewSubmission && (
          <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setPreviewSubmission(null); }}>
            <div className="movie-modal" role="dialog" aria-modal="true" aria-label={`Preview ${previewSubmission.title}`}>
              <button className="modal-close" onClick={() => setPreviewSubmission(null)} aria-label="Tutup"><X /></button>
              <div className="modal-art">
                <MovieVideo
                  url={previewSubmission.video_url || previewSubmission.videoUrl || '/videos/sample.mp4'}
                  title={previewSubmission.title}
                  poster={resolvePosterUrl(previewSubmission.image || previewSubmission.image_url)}
                  trailerUrl={previewSubmission.trailer_url || previewSubmission.trailerUrl}
                />
              </div>
              <div className="modal-info">
                <p className="section-overline">PRATINJAU PENGAJUAN KREATOR</p>
                <h2>{previewSubmission.title}</h2>
                <p>Kreator: {previewSubmission.creator_name || 'Kreator NS'} · File: {previewSubmission.video_url || previewSubmission.videoUrl || '/videos/sample.mp4'}</p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Panel 2: Daftar Katalog Publik (hanya lihat & hapus moderasi) */}
      <section className="admin-panel">
        <h2>Daftar Katalog Publik</h2>
        <div className="admin-movie-list">
          {movies.map((movie) => (
            <div className="admin-movie-row" key={movie.id}>
              <div className="admin-movie-row-main">
                <PosterImage src={movie.image || movie.image_url} fallbackSrc="/images/ns-logo.png" alt={movie.title} className="admin-catalog-thumb" />
                <div>
                  <strong>{movie.title}</strong>
                  <span>{movie.year} · {movie.genre} · Rating {movie.rating} · Video: {movie.videoUrl || movie.video_url || '/videos/sample.mp4'}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                <button className="admin-delete" onClick={() => deleteMovie(movie)}><Trash2 size={15} /> Hapus</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Panel 4: Kelola Akun User Terdaftar */}
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2><Users size={20} color="#dfb76c" /> Kelola Akun User Terdaftar ({registeredUsers.length})</h2>
            <p className="admin-helper">Lihat seluruh akun yang telah mendaftar (Email &amp; Google), ubah role akun, atau hapus akun yang tidak diinginkan.</p>
          </div>
          <button className="btn-secondary" onClick={loadUsers} disabled={usersLoading}>
            {usersLoading ? 'Memuat...' : 'Muat ulang'}
          </button>
        </div>

        <div className="admin-user-toolbar">
          <input
            type="search"
            className="admin-user-search"
            placeholder="Cari nama atau email user..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            aria-label="Cari akun user"
          />
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['Semua', 'user', 'creator', 'admin'].map((roleTab) => (
              <button
                key={roleTab}
                type="button"
                className={`genre-chip ${userRoleFilter === roleTab ? 'selected' : ''}`}
                style={{ fontSize: 11.5, padding: '4px 12px', textTransform: 'capitalize' }}
                onClick={() => setUserRoleFilter(roleTab)}
              >
                {roleTab}
              </button>
            ))}
          </div>
        </div>

        {usersError && <div className="auth-error" style={{ marginBottom: 12 }}>{usersError}</div>}

        <div className="admin-movie-list">
          {usersLoading && registeredUsers.length === 0 ? (
            <p className="admin-empty">Memuat daftar akun user...</p>
          ) : filteredUsers.length ? (
            filteredUsers.map((account) => {
              const isSelf = String(account.id) === String(user.id);
              const isBusy = updatingUserId === account.id;
              return (
                <div className="admin-movie-row admin-user-row" key={account.id}>
                  <div className="admin-movie-row-main">
                    <div className="user-avatar-fallback admin-user-avatar" aria-hidden="true">
                      {(account.name || account.email || 'U').charAt(0).toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <strong className="admin-user-name">
                        {account.name}
                        <span className={`admin-role-badge role-${account.role || 'user'}`}>
                          {account.role || 'user'}
                        </span>
                        {isSelf && <span className="admin-self-tag">Akun Anda</span>}
                      </strong>
                      <span>
                        {account.email} · Daftar:{' '}
                        {account.created_at ? new Date(account.created_at).toLocaleString('id-ID') : '—'}
                      </span>
                      <span>
                        {account.movies_count || 0} film diunggah · {account.downloads_count || 0} unduhan
                      </span>
                    </div>
                  </div>
                  <div className="admin-user-actions">
                    <select
                      className="admin-role-select"
                      value={account.role || 'user'}
                      onChange={(e) => updateUserRole(account, e.target.value)}
                      disabled={isSelf || isBusy}
                      aria-label={`Ubah role untuk ${account.name}`}
                      title={isSelf ? 'Role admin sendiri tidak dapat diturunkan' : 'Ubah role akun'}
                    >
                      <option value="user">user</option>
                      <option value="creator">creator</option>
                      <option value="admin">admin</option>
                    </select>
                    <button
                      type="button"
                      className="admin-delete"
                      onClick={() => deleteUserAccount(account)}
                      disabled={isSelf || isBusy}
                      title={isSelf ? 'Tidak dapat menghapus akun sendiri' : 'Hapus akun user'}
                    >
                      <Trash2 size={14} /> Hapus
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="admin-empty">Belum ada akun user yang cocok dengan filter.</p>
          )}
        </div>
      </section>

      {/* Panel 5: Aktivitas Unduhan */}
      <section className="admin-panel">
        <div className="admin-panel-heading">
          <div>
            <h2>Siapa yang Mengunduh Video</h2>
            <p className="admin-helper">Hanya identitas user dan film yang diunduh yang ditampilkan.</p>
          </div>
          <button className="btn-secondary" onClick={loadDownloads}>Muat ulang</button>
        </div>
        <div className="admin-movie-list">
          {downloads.length ? (
            downloads.map((download) => (
              <div className="admin-movie-row" key={download.id}>
                <div>
                  <strong>{download.user?.name || 'User tidak tersedia'}</strong>
                  <span>{download.user?.email || '—'} · {download.movie_title}</span>
                </div>
                <span>{download.downloaded_at ? new Date(download.downloaded_at).toLocaleString('id-ID') : '—'}</span>
              </div>
            ))
          ) : (
            <p className="admin-empty">Belum ada aktivitas download.</p>
          )}
        </div>
      </section>
    </main>
  </div>;
}

// === KOMPONEN STUDIO KREATOR ===
function CreatorStudio({ user, onUserUpdate, onMoviesChange, onBack, onLogout, onOpenAuth, onOpenEmailAuth, onSyncGoogleSession }) {
  const [creatorMovies, setCreatorMovies] = useState(() => {
    const all = readSavedSubmissions();
    return user ? all.filter((m) => String(m.user_id) === String(user.id) || m.creator_email === user.email) : [];
  });
  const [uploadForm, setUploadForm] = useState({
    title: '',
    genre: 'Drama',
    year: new Date().getFullYear(),
    duration: '1j 45m',
    category: 'New',
    image_url: '',
    video_url: '',
    trailer_url: '',
    description: '',
  });
  const [creatorPosterFile, setCreatorPosterFile] = useState(null);
  const [creatorPosterPreview, setCreatorPosterPreview] = useState('');
  const [isUploadingCreatorPoster, setIsUploadingCreatorPoster] = useState(false);
  const [creatorPosterProgress, setCreatorPosterProgress] = useState(0);
  const creatorPosterInputRef = useRef(null);
  const [creatorVideoFile, setCreatorVideoFile] = useState(null);
  const [isUploadingCreatorVideo, setIsUploadingCreatorVideo] = useState(false);
  const [creatorUploadProgress, setCreatorUploadProgress] = useState(0);
  const [editPosterFile, setEditPosterFile] = useState(null);
  const [editPosterPreview, setEditPosterPreview] = useState('');
  const [isUploadingEditPoster, setIsUploadingEditPoster] = useState(false);
  const [editPosterProgress, setEditPosterProgress] = useState(0);
  const [isSavingEditPoster, setIsSavingEditPoster] = useState(false);
  const [editModalStatus, setEditModalStatus] = useState('');
  const [editModalError, setEditModalError] = useState('');
  const [quickPosterMovie, setQuickPosterMovie] = useState(null);
  const [quickPosterFile, setQuickPosterFile] = useState(null);
  const [quickPosterPreview, setQuickPosterPreview] = useState('');
  const [isUploadingQuickPoster, setIsUploadingQuickPoster] = useState(false);
  const [quickPosterProgress, setQuickPosterProgress] = useState(0);
  const [isSavingQuickPoster, setIsSavingQuickPoster] = useState(false);
  const [quickPosterStatus, setQuickPosterStatus] = useState('');
  const [quickPosterError, setQuickPosterError] = useState('');
  const [editVideoFile, setEditVideoFile] = useState(null);
  const [isUploadingEditVideo, setIsUploadingEditVideo] = useState(false);
  const [editUploadProgress, setEditUploadProgress] = useState(0);
  const [isSyncingSession, setIsSyncingSession] = useState(false);

  const handleCreatorPosterFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (creatorPosterPreview) URL.revokeObjectURL(creatorPosterPreview);
    const localPreview = URL.createObjectURL(file);
    setCreatorPosterFile(file);
    setCreatorPosterPreview(localPreview);
    setIsUploadingCreatorPoster(true);
    setCreatorPosterProgress(0);
    setMessage('');
    setErrorMessage('');
    const result = await uploadPosterFile(file, setCreatorPosterProgress);
    setIsUploadingCreatorPoster(false);
    if (result.url) {
      setUploadForm((prev) => ({ ...prev, image_url: result.url, image: result.url }));
      setMessage(`✓ Foto poster "${file.name}" berhasil diunggah ke server.`);
    } else {
      setCreatorPosterFile(null);
      setCreatorPosterPreview('');
      URL.revokeObjectURL(localPreview);
      setErrorMessage(result.error || 'Gagal mengunggah foto poster ke server. Pastikan server Laravel aktif.');
    }
  };

  const clearCreatorPoster = () => {
    if (creatorPosterPreview) URL.revokeObjectURL(creatorPosterPreview);
    setCreatorPosterFile(null);
    setCreatorPosterPreview('');
    setUploadForm((prev) => ({ ...prev, image_url: '', image: '' }));
    if (creatorPosterInputRef.current) creatorPosterInputRef.current.value = '';
  };

  const handleEditPosterFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !editingMovie) return;
    if (editPosterPreview) URL.revokeObjectURL(editPosterPreview);
    const localPreview = URL.createObjectURL(file);
    setEditPosterFile(file);
    setEditPosterPreview(localPreview);
    setIsUploadingEditPoster(true);
    setEditPosterProgress(0);
    setEditModalStatus('');
    setEditModalError('');
    setMessage('');
    setErrorMessage('');
    const result = await uploadPosterFile(file, setEditPosterProgress);
    setIsUploadingEditPoster(false);
    if (result.url) {
      setEditingMovie((prev) => ({ ...prev, image_url: result.url, image: result.url }));
      setEditModalStatus('Foto terunggah! Klik "Perbarui Poster" untuk langsung menyimpannya.');
      setMessage(`✓ Foto poster baru "${file.name}" berhasil diunggah. Klik "Perbarui Poster" untuk menerapkan.`);
    } else {
      setEditPosterFile(null);
      setEditPosterPreview('');
      URL.revokeObjectURL(localPreview);
      setEditModalError(result.error || 'Gagal mengunggah foto poster baru ke server.');
    }
  };

  const resolveCreatorServerToken = async () => {
    let currentToken = typeof window !== 'undefined' ? window.localStorage.getItem(authTokenKey) : null;
    if ((!currentToken || currentToken === 'demo-admin-token') && user?.isGoogle && onSyncGoogleSession) {
      currentToken = await onSyncGoogleSession();
    }
    if (!currentToken || currentToken === 'demo-admin-token') {
      throw new Error(
        user?.isGoogle
          ? 'Sesi Google belum terhubung ke server Laravel. Pastikan backend aktif lalu klik "Hubungkan Ulang Sesi".'
          : 'Sesi akun belum terhubung ke server. Silakan masuk ulang menggunakan Email & Password.'
      );
    }
    return currentToken;
  };

  const applyCreatorUpdatedMovie = (updated) => {
    const enriched = normalizeMovie({ ...updated, creator_email: user.email });
    syncUpdatedMovieInCache(enriched);
    onMoviesChange((prev) => prev.map((m) => String(m.id) === String(enriched.id) ? enriched : m));
    setCreatorMovies((prev) => prev.map((m) => String(m.id) === String(enriched.id) ? enriched : m));
    return enriched;
  };

  const handleApplyEditPoster = async () => {
    if (!editingMovie || isUploadingEditPoster || isSavingEditPoster) return;
    setEditModalStatus('');
    setEditModalError('');
    setIsSavingEditPoster(true);
    try {
      const currentToken = await resolveCreatorServerToken();
      if (typeof editingMovie.id !== 'number') {
        throw new Error('Film ini belum tersimpan di server. Silakan unggah ulang setelah sesi terhubung.');
      }
      const updated = await saveMoviePosterToServer(
        `/creator/movies/${editingMovie.id}/poster`,
        editingMovie.image_url || editingMovie.image || '',
        currentToken,
        editingMovie.title
      );
      const enriched = applyCreatorUpdatedMovie(updated);
      setEditingMovie((prev) => (prev ? { ...prev, image_url: enriched.image_url, image: enriched.image } : prev));
      setEditModalStatus(`✓ Poster film "${enriched.title}" berhasil diperbarui!`);
      setMessage(`✓ Poster film "${enriched.title}" berhasil diperbarui!`);
    } catch (err) {
      setEditModalError(err.message || 'Gagal memperbarui poster film.');
    } finally {
      setIsSavingEditPoster(false);
    }
  };

  const openCreatorQuickPosterModal = (movie) => {
    if (quickPosterPreview) URL.revokeObjectURL(quickPosterPreview);
    setQuickPosterFile(null);
    setQuickPosterPreview('');
    setQuickPosterStatus('');
    setQuickPosterError('');
    setQuickPosterMovie({ ...movie });
  };

  const handleCreatorQuickPosterFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !quickPosterMovie) return;
    if (quickPosterPreview) URL.revokeObjectURL(quickPosterPreview);
    const localPreview = URL.createObjectURL(file);
    setQuickPosterFile(file);
    setQuickPosterPreview(localPreview);
    setIsUploadingQuickPoster(true);
    setQuickPosterProgress(0);
    setQuickPosterStatus('');
    setQuickPosterError('');
    const result = await uploadPosterFile(file, setQuickPosterProgress);
    setIsUploadingQuickPoster(false);
    if (result.url) {
      setQuickPosterMovie((prev) => ({ ...prev, image_url: result.url, image: result.url }));
      setQuickPosterStatus('Foto terunggah! Klik tombol "Perbarui Poster" di bawah untuk menyimpan.');
    } else {
      setQuickPosterFile(null);
      setQuickPosterPreview('');
      URL.revokeObjectURL(localPreview);
      setQuickPosterError(result.error || 'Gagal mengunggah foto poster ke server.');
    }
  };

  const handleSaveCreatorQuickPoster = async () => {
    if (!quickPosterMovie || isUploadingQuickPoster || isSavingQuickPoster) return;
    setQuickPosterStatus('');
    setQuickPosterError('');
    setIsSavingQuickPoster(true);
    try {
      const currentToken = await resolveCreatorServerToken();
      if (typeof quickPosterMovie.id !== 'number') {
        throw new Error('Film ini belum tersimpan di server. Silakan hubungkan sesi lalu coba lagi.');
      }
      const updated = await saveMoviePosterToServer(
        `/creator/movies/${quickPosterMovie.id}/poster`,
        quickPosterMovie.image_url || quickPosterMovie.image || '',
        currentToken,
        quickPosterMovie.title
      );
      const enriched = applyCreatorUpdatedMovie(updated);
      setQuickPosterMovie((prev) => (prev ? { ...prev, image_url: enriched.image_url, image: enriched.image } : prev));
      setQuickPosterStatus(`✓ Poster film "${enriched.title}" berhasil diperbarui!`);
      setMessage(`✓ Poster film "${enriched.title}" berhasil diperbarui!`);
    } catch (err) {
      setQuickPosterError(err.message || 'Gagal memperbarui poster film.');
    } finally {
      setIsSavingQuickPoster(false);
    }
  };

  const handleCreatorVideoFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCreatorVideoFile(file);
    setIsUploadingCreatorVideo(true);
    setCreatorUploadProgress(0);
    setMessage('');
    setErrorMessage('');
    const result = await uploadVideoFile(file, setCreatorUploadProgress);
    setIsUploadingCreatorVideo(false);
    if (result.url) {
      setUploadForm((prev) => ({ ...prev, video_url: result.url }));
      setMessage(`✓ Video "${file.name}" berhasil diunggah ke server.`);
    } else {
      setErrorMessage(result.error || 'Gagal mengunggah video ke server. Pastikan server Laravel aktif.');
    }
  };

  const handleEditVideoFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !editingMovie) return;
    setEditVideoFile(file);
    setIsUploadingEditVideo(true);
    setEditUploadProgress(0);
    setMessage('');
    setErrorMessage('');
    const result = await uploadVideoFile(file, setEditUploadProgress);
    setIsUploadingEditVideo(false);
    if (result.url) {
      setEditingMovie((prev) => ({ ...prev, video_url: result.url, videoUrl: result.url }));
      setMessage(`✓ Video baru "${file.name}" berhasil diunggah. Klik "Simpan Perubahan" untuk menerapkan.`);
    } else {
      setErrorMessage(result.error || 'Gagal mengunggah video baru ke server.');
    }
  };
  const [editingMovie, setEditingMovie] = useState(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileBio, setProfileBio] = useState(user?.bio || 'Kreator film independen di Nonton Santuyy.');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const apiBase = getApiBaseUrl();
  const token = typeof window !== 'undefined' ? window.localStorage.getItem(authTokenKey) : null;
  const hasServerToken = Boolean(token && token !== 'demo-admin-token');
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json', ...(hasServerToken ? { Authorization: `Bearer ${token}` } : {}) };

  const refreshCreatorMovies = () => {
    if (!hasServerToken) return;
    fetch(`${apiBase}/creator/movies`, { headers })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (Array.isArray(data)) {
          const normalized = data.map(normalizeMovie).filter(Boolean);
          setCreatorMovies(normalized);
          const currentSubs = readSavedSubmissions();
          const localUnsynced = currentSubs.filter((s) => typeof s.id === 'string' && !normalized.some((d) => String(d.id) === String(s.id)));
          writeSavedSubmissions([...normalized, ...localUnsynced]);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshCreatorMovies();
  }, [hasServerToken, user?.id]);

  const handleReconnectSession = async () => {
    if (!onSyncGoogleSession) return;
    setIsSyncingSession(true);
    setErrorMessage('');
    setMessage('');
    const syncedToken = await onSyncGoogleSession();
    setIsSyncingSession(false);
    if (syncedToken) {
      setMessage('✓ Akun Google berhasil terhubung ke server! Anda sekarang dapat mengunggah film dan foto poster.');
    } else {
      setErrorMessage('Server backend Laravel belum merespons. Pastikan backend berjalan di http://127.0.0.1:8000 lalu coba lagi.');
    }
  };

  if (!user) {
    return (
      <div className="creator-page">
        <header className="creator-topbar">
          <div className="creator-brand"><img src="/images/ns-logo.png" alt="NS" /> <span>STUDIO KREATOR</span></div>
          <button className="btn-secondary" onClick={onBack}>Kembali ke Katalog</button>
        </header>
        <main className="creator-content" style={{ textAlign: 'center', paddingTop: 80 }}>
          <div style={{ maxWidth: 460, margin: '0 auto', background: '#0d1b28', padding: '36px 28px', borderRadius: 14, border: '1px solid #234363' }}>
            <Clapperboard size={48} color="#dfb76c" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ color: '#fff', fontSize: 22, margin: '0 0 10px' }}>Masuk untuk Akses Studio Kreator</h2>
            <p style={{ color: '#8da3b8', fontSize: 13, lineHeight: 1.6, margin: '0 0 24px' }}>
              Unggah karya sinema Anda, kelola nama dan sinopsis film, dan ajukan penayangan resmi di Nonton Santuyy.
            </p>
            <button className="btn-primary" style={{ width: '100%', padding: '12px' }} onClick={onOpenEmailAuth || onOpenAuth}>
              Masuk atau Daftar Akun
            </button>
          </div>
        </main>
      </div>
    );
  }

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!uploadForm.title.trim() || isUploadingCreatorVideo || isUploadingCreatorPoster) return;
    setMessage('');
    setErrorMessage('');

    let currentToken = typeof window !== 'undefined' ? window.localStorage.getItem(authTokenKey) : null;
    if ((!currentToken || currentToken === 'demo-admin-token') && user?.isGoogle && onSyncGoogleSession) {
      currentToken = await onSyncGoogleSession();
    }
    if (!currentToken || currentToken === 'demo-admin-token') {
      setErrorMessage(
        user?.isGoogle
          ? 'Sesi akun Google belum dapat terhubung ke server Laravel. Pastikan backend Laravel berjalan lalu klik "Hubungkan Ulang Sesi", atau masuk menggunakan Email & Password.'
          : 'Anda harus masuk menggunakan akun terhubung ke server agar film tersimpan ke database dan masuk ke Persetujuan Admin.'
      );
      if (!user?.isGoogle && onOpenEmailAuth) onOpenEmailAuth();
      return;
    }

    setBusy(true);
    const vidUrl = sanitizeVideoUrl(uploadForm.video_url || uploadForm.videoUrl || '');
    const trailUrl = uploadForm.trailer_url || uploadForm.trailerUrl || '';
    const imgUrl = sanitizeImageUrl(uploadForm.image_url || uploadForm.image || '', uploadForm.title);

    try {
      const res = await fetch(`${apiBase}/creator/movies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify({
          ...uploadForm,
          image_url: imgUrl,
          video_url: vidUrl,
          trailer_url: trailUrl,
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload.movie) {
        const errText = payload.message || Object.values(payload.errors || {}).flat()[0] || `Gagal menyimpan pengajuan film (HTTP ${res.status}).`;
        throw new Error(errText);
      }

      const newMovie = normalizeMovie({
        ...payload.movie,
        creator_email: user.email,
      });

      const nextList = [newMovie, ...creatorMovies.filter((m) => String(m.id) !== String(newMovie.id))];
      setCreatorMovies(nextList);

      const allSubs = readSavedSubmissions();
      writeSavedSubmissions([newMovie, ...allSubs.filter((m) => String(m.id) !== String(newMovie.id))]);

      setUploadForm({
        title: '',
        genre: 'Drama',
        year: new Date().getFullYear(),
        duration: '1j 45m',
        category: 'New',
        image_url: '',
        video_url: '',
        trailer_url: '',
        description: '',
      });
      clearCreatorPoster();
      setCreatorVideoFile(null);

      setMessage(`🎉 Film "${newMovie.title}" berhasil diunggah secara gratis dan langsung masuk ke antrean Persetujuan Admin!`);
    } catch (err) {
      setErrorMessage(err.message || 'Gagal mengirim film ke server. Pastikan backend Laravel berjalan.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingMovie || isUploadingEditVideo || isUploadingEditPoster || isSavingEditPoster) return;
    setMessage('');
    setErrorMessage('');
    setEditModalStatus('');
    setEditModalError('');

    let currentToken = null;
    try {
      currentToken = await resolveCreatorServerToken();
    } catch (err) {
      setEditModalError(err.message);
      setErrorMessage(err.message);
      if (!user?.isGoogle && onOpenEmailAuth) onOpenEmailAuth();
      return;
    }

    if (typeof editingMovie.id !== 'number') {
      const msg = 'Sesi akun tidak valid. Silakan hubungkan ulang sesi atau masuk ulang dengan Email & Password agar perubahan tersimpan ke Admin.';
      setEditModalError(msg);
      setErrorMessage(msg);
      if (!user?.isGoogle && onOpenEmailAuth) onOpenEmailAuth();
      return;
    }

    setBusy(true);
    const vidUrl = sanitizeVideoUrl(editingMovie.video_url || editingMovie.videoUrl || '');
    const trailUrl = editingMovie.trailer_url || editingMovie.trailerUrl || '';
    const imgUrl = sanitizeImageUrl(editingMovie.image_url || editingMovie.image || '', editingMovie.title);

    try {
      const res = await fetch(`${apiBase}/creator/movies/${editingMovie.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${currentToken}` },
        body: JSON.stringify({
          title: editingMovie.title.trim(),
          genre: editingMovie.genre,
          year: Number(editingMovie.year),
          duration: editingMovie.duration || '—',
          image_url: imgUrl,
          video_url: vidUrl,
          trailer_url: trailUrl,
          description: editingMovie.description || '',
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload.movie) {
        const errText = payload.message || Object.values(payload.errors || {}).flat()[0] || `Gagal memperbarui film (HTTP ${res.status}).`;
        throw new Error(errText);
      }

      const updated = applyCreatorUpdatedMovie(payload.movie);

      setEditingMovie(null);
      setEditVideoFile(null);
      if (editPosterPreview) URL.revokeObjectURL(editPosterPreview);
      setEditPosterFile(null);
      setEditPosterPreview('');
      setMessage(
        updated.status === 'pending_approval'
          ? `✓ Perubahan film "${updated.title}" tersimpan & otomatis dikirim ulang ke Dashboard Admin untuk persetujuan!`
          : `✓ Perubahan film "${updated.title}" berhasil disimpan!`
      );
    } catch (err) {
      setEditModalError(err.message || 'Gagal menyimpan perubahan film ke server.');
      setErrorMessage(err.message || 'Gagal menyimpan perubahan film ke server.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (movie) => {
    if (!window.confirm(`Hapus film "${movie.title}" dari studio?`)) return;
    setErrorMessage('');
    const currentToken = typeof window !== 'undefined' ? window.localStorage.getItem(authTokenKey) : null;
    if (currentToken && typeof movie.id === 'number') {
      try {
        const res = await fetch(`${apiBase}/creator/movies/${movie.id}`, {
          method: 'DELETE',
          headers: { Accept: 'application/json', Authorization: `Bearer ${currentToken}` },
        });
        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          setErrorMessage(payload.message || 'Gagal menghapus film di server.');
          return;
        }
      } catch {
        setErrorMessage('Tidak dapat terhubung ke server untuk menghapus film.');
        return;
      }
    }
    setCreatorMovies((prev) => prev.filter((m) => String(m.id) !== String(movie.id)));
    writeSavedSubmissions(readSavedSubmissions().filter((m) => String(m.id) !== String(movie.id)));
    onMoviesChange((prev) => prev.filter((m) => String(m.id) !== String(movie.id)));
    setMessage(`Film "${movie.title}" dihapus.`);
  };

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    const updatedUser = {
      ...user,
      name: profileName.trim() || user.name,
      bio: profileBio.trim(),
      role: user.role === 'admin' ? 'admin' : 'creator',
    };
    onUserUpdate(updatedUser);
    setIsEditingProfile(false);
    setMessage('✓ Profil kreator berhasil diperbarui!');
  };

  const publishedCount = creatorMovies.filter((m) => m.status === 'published').length;
  const reviewCount = creatorMovies.filter((m) => m.status === 'pending_approval' || m.status === 'pending_payment').length;
  const rejectedCount = creatorMovies.filter((m) => m.status === 'rejected').length;

  return (
    <div className="creator-page">
      <header className="creator-topbar">
        <div className="creator-brand">
          <img src="/images/ns-logo.png" alt="NS Logo" />
          <span>STUDIO KREATOR</span>
        </div>
        <div className="creator-user">
          <span>{user.name}</span>
          <button onClick={onBack} className="btn-secondary" style={{ color: '#fff', borderColor: '#2e4c6b' }}>
            Ke Katalog Film
          </button>
          <button onClick={onLogout}><LogOut size={13} /> Keluar</button>
        </div>
      </header>

      <main className="creator-content">
        <div className="creator-heading">
          <div>
            <p className="section-overline">NONTON SANTUYY CREATIVE HUB</p>
            <h1><Clapperboard size={28} color="#dfb76c" /> Studio &amp; Profil Kreator</h1>
            <p>Upload karya film Anda secara gratis, kelola detail film, dan pantau persetujuan admin.</p>
          </div>
          <button className="btn-secondary" onClick={onBack}>Kembali ke Beranda</button>
        </div>

        {/* Profil Kreator Card */}
        <div className="creator-profile-card">
          <div className="creator-profile-left">
            {user.picture ? (
              <img src={user.picture} alt={user.name} className="creator-profile-avatar" />
            ) : (
              <div className="creator-profile-avatar-fallback">
                {user.name ? user.name.charAt(0).toUpperCase() : 'K'}
              </div>
            )}
            <div className="creator-profile-info">
              <h3>
                {user.name}
                <span className="creator-verified-badge"><ShieldCheck size={13} /> Kreator Resmi</span>
              </h3>
              <p className="creator-profile-email">{user.email}</p>
              <p className="creator-profile-bio">{profileBio || 'Kreator film independen di Nonton Santuyy.'}</p>
            </div>
          </div>
          <button className="btn-secondary" onClick={() => setIsEditingProfile(true)}>
            <Edit3 size={14} /> Edit Profil Kreator
          </button>
        </div>

        {/* Metrik Kreator */}
        <div className="creator-stats">
          <div className="creator-stat-box">
            <Film size={18} color="#dfb76c" />
            <strong>{creatorMovies.length}</strong>
            <span>Total Film Diajukan</span>
          </div>
          <div className="creator-stat-box">
            <CheckCircle2 size={18} color="#22c55e" />
            <strong style={{ color: '#4ade80' }}>{publishedCount}</strong>
            <span>Tayang di Publik</span>
          </div>
          <div className="creator-stat-box">
            <Clock3 size={18} color="#60a5fa" />
            <strong style={{ color: '#60a5fa' }}>{reviewCount}</strong>
            <span>Menunggu Review Admin</span>
          </div>
          <div className="creator-stat-box">
            <XCircle size={18} color="#f87171" />
            <strong style={{ color: '#f87171' }}>{rejectedCount}</strong>
            <span>Perlu Perbaikan</span>
          </div>
        </div>

        {!hasServerToken && (
          <div style={{ background: 'rgba(239, 68, 68, 0.14)', border: '1px solid rgba(239, 68, 68, 0.45)', borderRadius: 8, padding: '14px 16px', color: '#fecaca', fontSize: 13, marginBottom: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <strong>Sesi belum terhubung ke server:</strong>{' '}
              {user?.isGoogle
                ? 'Akun Google Anda sedang mencoba menyinkronkan token dengan server backend. Pastikan server Laravel aktif, lalu klik Hubungkan Ulang.'
                : 'Akun Anda saat ini masuk tanpa token server. Masuk dengan Email & Password atau Google agar film yang diunggah masuk ke Persetujuan Admin.'}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {user?.isGoogle && onSyncGoogleSession && (
                <button type="button" className="btn-primary" style={{ padding: '8px 14px', fontSize: 12 }} onClick={handleReconnectSession} disabled={isSyncingSession}>
                  {isSyncingSession ? 'Menghubungkan...' : 'Hubungkan Ulang Sesi'}
                </button>
              )}
              {onOpenEmailAuth && (
                <button type="button" className="btn-secondary" style={{ padding: '8px 14px', fontSize: 12 }} onClick={onOpenEmailAuth}>
                  Masuk dengan Email &amp; Password
                </button>
              )}
            </div>
          </div>
        )}

        {errorMessage && (
          <div style={{ background: 'rgba(239, 68, 68, 0.16)', border: '1px solid rgba(239, 68, 68, 0.5)', borderRadius: 8, padding: '12px 16px', color: '#fca5a5', fontSize: 13, marginBottom: 20 }}>
            {errorMessage}
          </div>
        )}

        {message && (
          <div style={{ background: 'rgba(34, 197, 94, 0.15)', border: '1px solid rgba(34, 197, 94, 0.4)', borderRadius: 8, padding: '12px 16px', color: '#86efac', fontSize: 13, marginBottom: 20 }}>
            {message}
          </div>
        )}

        {/* Form Upload Film Baru */}
        <section className="admin-panel" style={{ marginBottom: 26 }}>
          <h2><UploadCloud size={20} color="#dfb76c" /> Unggah Film Baru</h2>

          <div className="creator-info-box">
            <Info size={18} />
            <div>
              <strong>Promo Launching — Upload Gratis:</strong> Selama masa peluncuran webfilm (target 50 pengguna pertama), upload dan pengajuan film <strong>GRATIS tanpa biaya pembayaran</strong>. 
              Setelah formulir diisi dan diunggah, film langsung masuk ke antrean verifikasi Admin sebelum diterbitkan secara resmi di katalog publik.
            </div>
          </div>

          <form className="admin-movie-form" onSubmit={handleUpload}>
            <input
              placeholder="Nama / Judul Film (Wajib)"
              value={uploadForm.title}
              onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
              required
            />
            <select
              value={uploadForm.genre}
              onChange={(e) => setUploadForm({ ...uploadForm, genre: e.target.value })}
              required
              aria-label="Pilih Genre"
            >
              <option value="" disabled>Pilih Genre</option>
              {movieGenres.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Tahun Rilis"
              value={uploadForm.year}
              onChange={(e) => setUploadForm({ ...uploadForm, year: e.target.value })}
              required
            />
            <input
              placeholder="Durasi (contoh: 1j 45m)"
              value={uploadForm.duration}
              onChange={(e) => setUploadForm({ ...uploadForm, duration: e.target.value })}
            />
            <PosterUploadField
              imageUrl={uploadForm.image_url || uploadForm.image || ''}
              previewUrl={creatorPosterPreview}
              selectedFile={creatorPosterFile}
              isUploading={isUploadingCreatorPoster}
              progress={creatorPosterProgress}
              onSelectFile={handleCreatorPosterFile}
              onClear={clearCreatorPoster}
              inputRef={creatorPosterInputRef}
            />

            {/* Input URL Trailer */}
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', color: '#ff8f96', fontSize: 12, fontWeight: 600, marginBottom: 4 }}>
                🍿 Trailer Film (Link YouTube didukung):
              </label>
              <input
                placeholder="URL Trailer YouTube (contoh: https://www.youtube.com/watch?v=...)"
                value={uploadForm.trailer_url}
                onChange={(e) => setUploadForm({ ...uploadForm, trailer_url: e.target.value })}
                style={{ width: '100%' }}
              />
              <span style={{ color: '#8da3b8', fontSize: 11 }}>Trailer YouTube resmi akan diputar sebagai cuplikan pengantar penonton.</span>
            </div>

            {/* Upload File Video Film Asli */}
            <div style={{ gridColumn: '1 / -1' }} className="video-file-upload-box">
              <label style={{ display: 'block', color: '#dfb76c', fontSize: 12.5, fontWeight: 700, marginBottom: 4 }}>
                🎬 File Video Film Asli (Full Movie):
              </label>
              <input
                type="file"
                accept="video/mp4,video/webm,video/mkv,video/*"
                onChange={handleCreatorVideoFile}
                style={{ fontSize: 12, color: '#9bb0c2' }}
              />
              {isUploadingCreatorVideo && <p style={{ color: '#fbbf24', fontSize: 11.5, margin: '6px 0 0' }}>Mengunggah video film asli ke server ({creatorUploadProgress}%)...</p>}
              {creatorVideoFile && (
                <div className="video-file-selected">
                  <span>✓ File Film Asli: {creatorVideoFile.name} ({(creatorVideoFile.size / (1024 * 1024)).toFixed(1)} MB)</span>
                </div>
              )}
              <input
                placeholder="Otomatis terisi jika upload file di atas, atau ketik link video (.mp4 / .webm)"
                value={uploadForm.video_url}
                onChange={(e) => setUploadForm({ ...uploadForm, video_url: e.target.value })}
                style={{ width: '100%', marginTop: 8 }}
              />
              <span style={{ color: '#8da3b8', fontSize: 11 }}>Pengguna dapat memutar video film asli ini secara penuh atau mengunduhnya offline.</span>
            </div>

            <textarea
              placeholder="Sinopsis cerita film..."
              value={uploadForm.description}
              onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
              style={{ gridColumn: '1 / -1' }}
            />
            <button className="btn-pay-now" type="submit" disabled={busy || isUploadingCreatorVideo || isUploadingCreatorPoster} style={{ gridColumn: '1 / -1', justifySelf: 'start', padding: '12px 22px' }}>
              <UploadCloud size={16} />{' '}
              {isUploadingCreatorPoster
                ? `Mengunggah Poster (${creatorPosterProgress}%)...`
                : isUploadingCreatorVideo
                ? `Mengunggah Video (${creatorUploadProgress}%)...`
                : 'Upload & Ajukan ke Admin (Gratis)'}
            </button>
          </form>
        </section>

        {/* Daftar Film Karya Kreator */}
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2><Film size={20} color="#dfb76c" /> Daftar Film Karya Saya ({creatorMovies.length})</h2>
              <p className="admin-helper">Pantau status persetujuan admin dan edit nama/detail film Anda kapan saja.</p>
            </div>
            <button className="btn-secondary" onClick={refreshCreatorMovies}>Segarkan</button>
          </div>

          <div className="admin-movie-list">
            {creatorMovies.length ? (
              creatorMovies.map((movie) => (
                <div className="creator-movie-card" key={movie.id}>
                  <div className="creator-movie-left">
                    <PosterImage src={movie.image || movie.image_url} fallbackSrc="/images/ns-logo.png" alt={movie.title} className="creator-movie-thumb" />
                    <div className="creator-movie-meta">
                      <h4 style={{ color: '#fff', fontSize: 16 }}>{movie.title} ({movie.year})</h4>
                      <p>{movie.genre} • Durasi: {movie.duration || '—'}</p>
                      <div className="creator-badges-row">
                        <span className="badge-published"><Sparkles size={12} /> Gratis (Masa Launching)</span>
                        {movie.status === 'published' && <span className="badge-published">✓ Disetujui &amp; Tayang di Publik</span>}
                        {(movie.status === 'pending_approval' || movie.status === 'pending_payment') && <span className="badge-review"><Clock3 size={12} /> Menunggu Persetujuan Admin</span>}
                        {movie.status === 'rejected' && <span className="badge-rejected"><XCircle size={12} /> Ditolak Admin</span>}
                      </div>

                      {movie.rejection_reason && (
                        <div className="creator-rejection-msg">
                          <strong>Catatan Penolakan Admin:</strong> {movie.rejection_reason}
                          <br /><span style={{ fontSize: 11, color: '#fecaca' }}>Silakan perbaiki data film melalui tombol "Edit Film" di samping.</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="creator-movie-actions">
                    <button className="btn-edit-movie" onClick={() => openCreatorQuickPosterModal(movie)} title="Ganti foto poster film ini">
                      <Image size={14} /> Perbarui Poster
                    </button>
                    <button className="btn-edit-movie" onClick={() => {
                      if (editPosterPreview) URL.revokeObjectURL(editPosterPreview);
                      setEditPosterFile(null);
                      setEditPosterPreview('');
                      setEditModalStatus('');
                      setEditModalError('');
                      setEditingMovie(movie);
                    }} title="Edit nama, sinopsis, foto poster, atau link film">
                      <Edit3 size={14} /> Edit Film
                    </button>
                    <button className="admin-delete" onClick={() => handleDelete(movie)} title="Hapus film">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="admin-empty">Anda belum memiliki film yang diunggah. Gunakan formulir di atas untuk mengunggah film perdana Anda.</p>
            )}
          </div>
        </section>
      </main>

      {/* Modal Edit Film */}
      {editingMovie && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditingMovie(null); }}>
          <div className="payment-modal-dialog" role="dialog" aria-modal="true" style={{ width: 'min(640px, 94vw)' }}>
            <button className="modal-close" onClick={() => setEditingMovie(null)} aria-label="Tutup"><X size={18} /></button>
            <div className="payment-modal-header">
              <span className="section-overline">STUDIO KREATOR</span>
              <h3><Edit3 size={20} color="#dfb76c" /> Edit Nama &amp; Detail Film</h3>
              <p>Perbarui judul film, sinopsis, poster, atau link video film Anda.</p>
            </div>

            <form onSubmit={handleSaveEdit} className="admin-movie-form" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', color: '#8da3b8', fontSize: 11, marginBottom: 4 }}>Nama / Judul Film (Bisa Diganti):</label>
                <input
                  value={editingMovie.title}
                  onChange={(e) => setEditingMovie({ ...editingMovie, title: e.target.value })}
                  placeholder="Judul Film"
                  required
                  style={{ width: '100%' }}
                />
              </div>

              <PosterUploadField
                label="🖼️ Ganti Foto Poster Film (JPG / PNG / WebP):"
                imageUrl={editingMovie.image_url || editingMovie.image || ''}
                previewUrl={editPosterPreview}
                selectedFile={editPosterFile}
                isUploading={isUploadingEditPoster}
                progress={editPosterProgress}
                onSelectFile={handleEditPosterFile}
                onClear={() => {
                  if (editPosterPreview) URL.revokeObjectURL(editPosterPreview);
                  setEditPosterFile(null);
                  setEditPosterPreview('');
                  setEditModalStatus('');
                  setEditModalError('');
                  setEditingMovie((prev) => ({ ...prev, image_url: '', image: '' }));
                }}
                onApplyPoster={handleApplyEditPoster}
                isApplyingPoster={isSavingEditPoster}
                posterStatus={editModalStatus}
                posterError={editModalError}
              />

              <div>
                <label style={{ display: 'block', color: '#8da3b8', fontSize: 11, marginBottom: 4 }}>Genre:</label>
                <select
                  value={editingMovie.genre || ''}
                  onChange={(e) => setEditingMovie({ ...editingMovie, genre: e.target.value })}
                  required
                  style={{ width: '100%' }}
                  aria-label="Pilih Genre"
                >
                  <option value="" disabled>Pilih Genre</option>
                  {editingMovie.genre && !movieGenres.includes(editingMovie.genre) && (
                    <option value={editingMovie.genre}>{editingMovie.genre}</option>
                  )}
                  {movieGenres.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', color: '#8da3b8', fontSize: 11, marginBottom: 4 }}>Tahun Rilis:</label>
                <input
                  type="number"
                  value={editingMovie.year}
                  onChange={(e) => setEditingMovie({ ...editingMovie, year: Number(e.target.value) })}
                  placeholder="Tahun"
                  required
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: '#8da3b8', fontSize: 11, marginBottom: 4 }}>Durasi (contoh: 1j 45m):</label>
                <input
                  value={editingMovie.duration || ''}
                  onChange={(e) => setEditingMovie({ ...editingMovie, duration: e.target.value })}
                  placeholder="Durasi"
                  style={{ width: '100%' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', color: '#ff8f96', fontSize: 11, marginBottom: 4 }}>URL Trailer Film (YouTube):</label>
                <input
                  value={editingMovie.trailer_url || editingMovie.trailerUrl || ''}
                  onChange={(e) => setEditingMovie({ ...editingMovie, trailer_url: e.target.value, trailerUrl: e.target.value })}
                  placeholder="URL Trailer YouTube"
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }} className="video-file-upload-box">
                <label style={{ display: 'block', color: '#dfb76c', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  Ganti File Video Film Asli:
                </label>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,video/*"
                  onChange={handleEditVideoFile}
                  style={{ fontSize: 12, color: '#9bb0c2' }}
                />
                {isUploadingEditVideo && <p style={{ color: '#fbbf24', fontSize: 11.5, margin: '6px 0 0' }}>Mengunggah video baru ke server ({editUploadProgress}%)...</p>}
                {editVideoFile && (
                  <div className="video-file-selected">
                    <span>✓ File Baru: {editVideoFile.name} ({(editVideoFile.size / (1024 * 1024)).toFixed(1)} MB)</span>
                  </div>
                )}
                <input
                  value={editingMovie.video_url || editingMovie.videoUrl || ''}
                  onChange={(e) => setEditingMovie({ ...editingMovie, video_url: e.target.value, videoUrl: e.target.value })}
                  placeholder="Atau link URL Video Film Asli"
                  style={{ width: '100%', marginTop: 6 }}
                />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ display: 'block', color: '#8da3b8', fontSize: 11, marginBottom: 4 }}>Sinopsis Film:</label>
                <textarea
                  value={editingMovie.description || ''}
                  onChange={(e) => setEditingMovie({ ...editingMovie, description: e.target.value })}
                  placeholder="Deskripsi cerita film..."
                  rows={4}
                  style={{ width: '100%' }}
                />
              </div>

              {editModalError && (
                <div style={{ gridColumn: '1 / -1' }} className="auth-error">
                  {editModalError}
                </div>
              )}

              <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 12 }}>
                <button type="button" className="btn-secondary" onClick={() => setEditingMovie(null)}>Batal</button>
                <button type="submit" className="btn-primary" disabled={busy || isUploadingEditVideo || isUploadingEditPoster || isSavingEditPoster}>
                  {isUploadingEditPoster
                    ? `Mengunggah Poster (${editPosterProgress}%)...`
                    : isUploadingEditVideo
                    ? `Mengunggah (${editUploadProgress}%)...`
                    : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <QuickPosterModal
        movie={quickPosterMovie}
        previewUrl={quickPosterPreview}
        selectedFile={quickPosterFile}
        isUploading={isUploadingQuickPoster}
        progress={quickPosterProgress}
        isSaving={isSavingQuickPoster}
        status={quickPosterStatus}
        error={quickPosterError}
        onSelectFile={handleCreatorQuickPosterFile}
        onClear={() => {
          if (quickPosterPreview) URL.revokeObjectURL(quickPosterPreview);
          setQuickPosterFile(null);
          setQuickPosterPreview('');
          setQuickPosterStatus('');
          setQuickPosterError('');
          setQuickPosterMovie((prev) => (prev ? { ...prev, image_url: '', image: '' } : prev));
        }}
        onSubmit={handleSaveCreatorQuickPoster}
        onClose={() => {
          if (quickPosterPreview) URL.revokeObjectURL(quickPosterPreview);
          setQuickPosterFile(null);
          setQuickPosterPreview('');
          setQuickPosterMovie(null);
        }}
      />

      {/* Modal Edit Profil Kreator */}
      {isEditingProfile && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setIsEditingProfile(false); }}>
          <div className="payment-modal-dialog" role="dialog" aria-modal="true" style={{ width: 'min(480px, 92vw)' }}>
            <button className="modal-close" onClick={() => setIsEditingProfile(false)} aria-label="Tutup"><X size={18} /></button>
            <div className="payment-modal-header">
              <span className="section-overline">PROFIL KREATOR</span>
              <h3><Edit3 size={20} color="#dfb76c" /> Edit Profil Kreator</h3>
              <p>Perbarui nama studio dan bio Anda yang akan tampil pada publikasi film.</p>
            </div>
            <form onSubmit={handleUpdateProfile}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', color: '#8da3b8', fontSize: 12, marginBottom: 4 }}>Nama Kreator / Studio:</label>
                <input
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  required
                  style={{ width: '100%', padding: '10px 12px', background: '#112334', border: '1px solid #284767', borderRadius: 6, color: '#fff' }}
                />
              </div>
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', color: '#8da3b8', fontSize: 12, marginBottom: 4 }}>Bio / Deskripsi Profil:</label>
                <textarea
                  value={profileBio}
                  onChange={(e) => setProfileBio(e.target.value)}
                  rows={3}
                  placeholder="Ceritakan tentang karya sinema Anda..."
                  style={{ width: '100%', padding: '10px 12px', background: '#112334', border: '1px solid #284767', borderRadius: 6, color: '#fff' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn-secondary" onClick={() => setIsEditingProfile(false)}>Batal</button>
                <button type="submit" className="btn-primary">Simpan Profil</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function MovieVideo({
  url,
  blobUrl,
  title,
  background = false,
  poster = '',
  trailerUrl = '',
  isTrailerMode = false,
  onSwitchToTrailer = null,
  onBlobError = null,
}) {
  const effectiveTarget = isTrailerMode ? (trailerUrl || url) : (url || trailerUrl);
  const youtubeId = blobUrl ? null : getYoutubeId(effectiveTarget);
  const driveMatch = !blobUrl && !youtubeId && effectiveTarget && typeof effectiveTarget === 'string'
    ? effectiveTarget.match(/drive\.google\.com\/(?:file\/d\/|open\?id=)([a-zA-Z0-9_-]+)/)
    : null;

  const primarySrc = sanitizeVideoUrl(effectiveTarget);
  const [videoSrc, setVideoSrc] = useState(primarySrc);
  const [triedBackendStream, setTriedBackendStream] = useState(false);
  const [triedSampleFallback, setTriedSampleFallback] = useState(false);
  const [hasFatalError, setHasFatalError] = useState(false);
  const [needsManualPlay, setNeedsManualPlay] = useState(false);
  const videoRef = useRef(null);

  useEffect(() => {
    setVideoSrc(primarySrc);
    setTriedBackendStream(false);
    setTriedSampleFallback(false);
    setHasFatalError(false);
    setNeedsManualPlay(false);
  }, [primarySrc, blobUrl, isTrailerMode]);

  useEffect(() => {
    if (youtubeId || driveMatch || hasFatalError) return;
    const el = videoRef.current;
    if (!el) return;
    const playPromise = el.play?.();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise
        .then(() => setNeedsManualPlay(false))
        .catch(() => {
          if (background) {
            el.muted = true;
            el.play?.().catch(() => {});
          } else {
            setNeedsManualPlay(true);
          }
        });
    }
  }, [videoSrc, blobUrl, youtubeId, driveMatch, hasFatalError, background]);

  if (blobUrl) {
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        {!background && (
          <span className="offline-player-badge">
            <CheckCircle size={13} /> MODE OFFLINE (MEMORI LOKAL)
          </span>
        )}
        <video
          ref={videoRef}
          key={blobUrl}
          className={background ? 'hero-video' : 'modal-video'}
          src={blobUrl}
          autoPlay
          controls={!background}
          playsInline
          aria-label={title}
          onPlay={() => setNeedsManualPlay(false)}
          onError={() => {
            if (onBlobError) onBlobError();
          }}
        />
        {!background && needsManualPlay && (
          <button
            type="button"
            className="video-manual-play-overlay"
            onClick={() => {
              const el = videoRef.current;
              if (!el) return;
              el.play?.().then(() => setNeedsManualPlay(false)).catch(() => {});
            }}
          >
            <Play size={22} fill="currentColor" /> Putar Video
          </button>
        )}
      </div>
    );
  }

  if (youtubeId) {
    const params = new URLSearchParams({
      autoplay: '1',
      controls: background ? '0' : '1',
      mute: background ? '1' : '0',
      loop: '1',
      playlist: youtubeId,
      playsinline: '1',
    });
    return (
      <iframe
        key={`yt-${youtubeId}-${background ? 'bg' : 'modal'}`}
        className={background ? 'hero-video' : 'modal-video'}
        src={`https://www.youtube.com/embed/${youtubeId}?${params}`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    );
  }

  if (driveMatch) {
    return (
      <iframe
        key={`gd-${driveMatch[1]}`}
        className={background ? 'hero-video' : 'modal-video'}
        src={`https://drive.google.com/file/d/${driveMatch[1]}/preview`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    );
  }

  const handleVideoError = () => {
    if (!triedBackendStream && videoSrc.startsWith('/videos/')) {
      setTriedBackendStream(true);
      setVideoSrc(toBackendStreamUrl(videoSrc));
      return;
    }
    if (!triedSampleFallback && primarySrc !== '/videos/sample.mp4') {
      setTriedSampleFallback(true);
      setTriedBackendStream(false);
      setVideoSrc('/videos/sample.mp4');
      return;
    }
    setHasFatalError(true);
  };

  if (hasFatalError) {
    return (
      <div className="player-empty-state">
        <AlertCircle size={32} color="#f87171" />
        <h4>Video Tidak Dapat Diputar</h4>
        <p>File atau link video belum tersedia atau tidak didukung oleh browser. Pastikan server backend aktif atau pilih sumber video lain.</p>
        <div className="player-empty-state-actions" style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setHasFatalError(false);
              setTriedBackendStream(false);
              setTriedSampleFallback(false);
              setVideoSrc('/videos/sample.mp4');
            }}
          >
            <Play size={15} fill="currentColor" /> Putar Video Default
          </button>
          {trailerUrl && onSwitchToTrailer && !isTrailerMode && (
            <button type="button" className="btn-secondary" onClick={onSwitchToTrailer}>
              Putar Trailer
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <video
        ref={videoRef}
        key={videoSrc}
        className={background ? 'hero-video' : 'modal-video'}
        src={videoSrc}
        poster={poster}
        autoPlay
        muted={background}
        loop={background}
        controls={!background}
        playsInline
        preload="metadata"
        aria-label={title}
        onPlay={() => setNeedsManualPlay(false)}
        onError={handleVideoError}
      />
      {!background && needsManualPlay && (
        <button
          type="button"
          className="video-manual-play-overlay"
          onClick={() => {
            const el = videoRef.current;
            if (!el) return;
            el.play?.().then(() => setNeedsManualPlay(false)).catch(() => {});
          }}
        >
          <Play size={22} fill="currentColor" /> Putar Video
        </button>
      )}
    </div>
  );
}

// Dialog Modal Pilihan Akun Google
function GoogleAuthModal({ isOpen, onClose, onLoginSuccess, onSelectEmailAccount }) {
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [googleClientId, setGoogleClientId] = useState(
    () => window.localStorage.getItem('google_client_id') || import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
  );
  const [showConfig, setShowConfig] = useState(false);
  const [savedAccounts, setSavedAccounts] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSavedAccounts(readRegisteredAccounts());
      setError('');
      setBusy(false);
    }
  }, [isOpen]);

  const completeGoogleLogin = async ({ id = '', name, email, picture = '', role = 'user', credential = '' }) => {
    setBusy(true);
    setError('');
    const result = await authenticateGoogleWithBackend({ name, email, picture, credential });
    setBusy(false);

    if (result.ok) {
      onLoginSuccess({ user: result.user, token: result.token });
      onClose();
      return;
    }

    if (result.networkError) {
      onLoginSuccess({
        id: id || `google-${Date.now()}`,
        name: name || 'Pengguna Google',
        email: email || 'user@gmail.com',
        picture: picture || '',
        role: role || 'user',
        isGoogle: true,
      });
      onClose();
      return;
    }

    setError(result.error || 'Login Google gagal.');
  };

  useEffect(() => {
    if (!isOpen) return;

    if (window.google?.accounts?.id && googleClientId) {
      try {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          callback: (response) => {
            try {
              const base64Url = response.credential.split('.')[1];
              const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
              const jsonPayload = decodeURIComponent(
                atob(base64)
                  .split('')
                  .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                  .join('')
              );
              const data = JSON.parse(jsonPayload);
              completeGoogleLogin({
                id: data.sub || Date.now().toString(),
                name: data.name || 'Pengguna Google',
                email: data.email || 'user@gmail.com',
                picture: data.picture || '',
                credential: response.credential,
              });
            } catch (err) {
              console.error('Gagal decode Google JWT:', err);
              setError('Gagal memproses login Google.');
            }
          },
        });

        const btnContainer = document.getElementById('gsi-official-button');
        if (btnContainer) {
          window.google.accounts.id.renderButton(btnContainer, {
            theme: 'filled_black',
            size: 'large',
            shape: 'rectangular',
            text: 'signin_with',
            locale: 'id',
          });
        }
      } catch (err) {
        console.warn('Google Identity initialization failed or skipped:', err);
      }
    }
  }, [isOpen, googleClientId]);

  if (!isOpen) return null;

  const handleSelectSavedAccount = (acc) => {
    if (!acc.isGoogle && onSelectEmailAccount) {
      onClose();
      onSelectEmailAccount(acc.email);
      return;
    }
    completeGoogleLogin({
      id: acc.id || `google-${Date.now()}`,
      name: acc.name,
      email: acc.email,
      picture: acc.picture || '',
      role: acc.role || 'user',
    });
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customName.trim() || busy) return;
    const email = customEmail.trim() || `${customName.toLowerCase().replace(/\s+/g, '')}@gmail.com`;
    completeGoogleLogin({
      id: `google-${Date.now()}`,
      name: customName.trim(),
      email: email,
      picture: '',
    });
  };

  const handleSaveClientId = (e) => {
    e.preventDefault();
    window.localStorage.setItem('google_client_id', googleClientId.trim());
    setShowConfig(false);
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="google-auth-modal" role="dialog" aria-modal="true" aria-label="Login dengan Google">
        <button className="modal-close" onClick={onClose} aria-label="Tutup"><X size={18} /></button>

        <div className="google-auth-header">
          <GoogleIcon size={36} />
          <h3>Login dengan Google</h3>
          <p>Pilih akun Google Anda untuk mengakses Studio Kreator, mengunduh, dan memberi ulasan film di Nonton Santuyy.</p>
        </div>

        {error && <div className="auth-error" style={{ marginBottom: 12 }}>{error}</div>}

        {/* Wadah tombol Google resmi jika client id terkonfigurasi */}
        <div id="gsi-official-button" style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}></div>

        {savedAccounts.length > 0 && (
          <div className="google-account-list">
            {savedAccounts.map((acc) => (
              <button key={acc.email} className="google-account-item" onClick={() => handleSelectSavedAccount(acc)} disabled={busy}>
                {acc.picture ? (
                  <img src={acc.picture} alt={acc.name} />
                ) : (
                  <div className="google-account-avatar" aria-hidden="true">
                    {(acc.name || acc.email || 'U').charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="google-account-info">
                  <strong>{acc.name}</strong>
                  <span>{acc.email}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        <form className="google-custom-login" onSubmit={handleCustomSubmit}>
          <p>Atau gunakan akun Google kustom Anda:</p>
          <div className="google-input-row">
            <input
              type="text"
              placeholder="Nama lengkap Anda (cth: Dul Film)"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Alamat email Google (opsional)"
              value={customEmail}
              onChange={(e) => setCustomEmail(e.target.value)}
            />
            <button type="submit" className="google-login-btn" style={{ justifyContent: 'center', marginTop: 4 }} disabled={busy}>
              <GoogleIcon size={16} /> {busy ? 'Menghubungkan ke server...' : 'Masuk dengan Akun Ini'}
            </button>
          </div>
        </form>

        <div style={{ marginTop: 14, textAlign: 'center' }}>
          <button
            type="button"
            className="text-link"
            style={{ fontSize: 11, margin: '0 auto' }}
            onClick={() => setShowConfig((v) => !v)}
          >
            ⚙️ {showConfig ? 'Sembunyikan Pengaturan Google OAuth' : 'Pengaturan Google Client ID Asli'}
          </button>
        </div>

        {showConfig && (
          <form onSubmit={handleSaveClientId} style={{ marginTop: 10, background: '#111', padding: 10, borderRadius: 6 }}>
            <label style={{ fontSize: 11, color: '#888', display: 'block', marginBottom: 4 }}>
              Google Cloud OAuth Client ID:
            </label>
            <input
              type="text"
              style={{ width: '100%', padding: '6px 8px', fontSize: 11, background: '#1e1e22', border: '1px solid #333', color: '#fff', borderRadius: 4 }}
              value={googleClientId}
              onChange={(e) => setGoogleClientId(e.target.value)}
              placeholder="xxxx-xxxx.apps.googleusercontent.com"
            />
            <button type="submit" className="btn-secondary" style={{ marginTop: 6, minHeight: 28, fontSize: 11, width: '100%' }}>
              Simpan Client ID
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function App() {
  const [movies, setMovies] = useState(getInitialCatalog);
  const [apiStatus, setApiStatus] = useState('loading');
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState('Semua');
  const [activeTab, setActiveTab] = useState('Beranda');
  const [selected, setSelected] = useState(null);
  const [selectedBlobUrl, setSelectedBlobUrl] = useState(null);
  const [activePlayerTab, setActivePlayerTab] = useState('movie'); // 'movie' (film asli) atau 'trailer'
  const [watchlist, setWatchlist] = useState(() => readWatchlist(readSavedUser()?.id));
  const [reviews, setReviews] = useState(readSavedReviews);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [notice, setNotice] = useState('');
  const [heroEmail, setHeroEmail] = useState('');
  const [heroPassword, setHeroPassword] = useState('');
  const [heroName, setHeroName] = useState('');
  const [heroPasswordConfirmation, setHeroPasswordConfirmation] = useState('');
  const [showHeroPassword, setShowHeroPassword] = useState(false);
  const [showHeroPasswordConfirmation, setShowHeroPasswordConfirmation] = useState(false);
  const [mainAuthMode, setMainAuthMode] = useState('login');
  const [heroAuthError, setHeroAuthError] = useState('');
  const [heroAuthBusy, setHeroAuthBusy] = useState(false);

  // Fitur Login Google
  const [user, setUser] = useState(readSavedUser);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isEmailAuthOpen, setIsEmailAuthOpen] = useState(false);
  const [authEmail, setAuthEmail] = useState('');
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  // Fitur Offline & Unduhan
  const [offlineVideos, setOfflineVideos] = useState([]);
  const [downloadProgress, setDownloadProgress] = useState({}); // { [movieId]: { percent, status } }
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [isScrolled, setIsScrolled] = useState(false);

  // Halaman aktif: 'landing' (Halaman Login / Depan) atau 'browse' (Halaman Nonton / Film)
  const [currentView, setCurrentView] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedUser = readSavedUser();
      if (savedUser?.role === 'admin') return 'admin';
      const hash = window.location.hash.toLowerCase();
      if (hash === '#browse' || hash === '#film' || hash === '#catalog') return 'browse';
      if (hash === '#admin') return 'admin';
      if (hash === '#creator' || hash === '#studio') return 'creator';
      if (hash === '#login' || hash === '#landing') return 'landing';
      return savedUser ? 'browse' : 'landing';
    }
    return 'landing';
  });

  const navigateTo = (view) => {
    const nextView = user?.role === 'admin' ? 'admin' : view;
    setCurrentView(nextView);
    if (typeof window !== 'undefined') {
      window.location.hash = nextView === 'browse' ? '#browse' : nextView === 'admin' ? '#admin' : nextView === 'creator' ? '#creator' : '#login';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      setCurrentView('admin');
      if (typeof window !== 'undefined' && window.location.hash.toLowerCase() !== '#admin') {
        window.location.hash = '#admin';
      }
    }
  }, [user?.role]);

  useEffect(() => {
    const handleHash = () => {
      if (user?.role === 'admin') {
        setCurrentView('admin');
        if (window.location.hash.toLowerCase() !== '#admin') {
          window.location.hash = '#admin';
        }
        return;
      }
      const hash = window.location.hash.toLowerCase();
      if (hash === '#browse' || hash === '#film' || hash === '#catalog') {
        setCurrentView('browse');
      } else if (hash === '#admin') {
        setCurrentView('admin');
      } else if (hash === '#creator' || hash === '#studio') {
        setCurrentView('creator');
      } else if (hash === '#login' || hash === '#landing') {
        setCurrentView('landing');
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [user?.role]);

  // Simpan user ke localStorage jika berubah
  const handleLoginSuccess = (userData) => {
    const loggedInUser = userData.user || userData;
    setUser(loggedInUser);
    setWatchlist(loggedInUser.role === 'admin' ? [] : readWatchlist(loggedInUser.id));
    // State personal akun sebelumnya tidak boleh tampil saat berpindah akun.
    setOfflineVideos([]);
    setActiveTab('Beranda');
    try {
      window.localStorage.setItem(userStorageKey, JSON.stringify(loggedInUser));
      if (userData.token) {
        window.localStorage.setItem(authTokenKey, userData.token);
      } else {
        window.localStorage.removeItem(authTokenKey);
      }
      if (loggedInUser.role !== 'admin') {
        saveRegisteredAccount(loggedInUser);
      }
    } catch (e) {
      console.warn('Gagal simpan user ke local storage:', e);
    }
    setIsAuthModalOpen(false);
    navigateTo(loggedInUser.role === 'admin' ? 'admin' : 'browse');
    setNotice(`Selamat datang, ${loggedInUser.name}!`);
    window.setTimeout(() => setNotice(''), 3000);
  };

  // Sinkronkan sesi akun Google yang sudah login lokal agar otomatis memperoleh token server Sanctum
  const syncGoogleSession = async (targetUser = user) => {
    if (!targetUser || !targetUser.isGoogle || targetUser.role === 'admin') return null;
    try {
      const existingToken = window.localStorage.getItem(authTokenKey);
      if (existingToken && existingToken !== 'demo-admin-token') {
        return existingToken;
      }
    } catch {}

    const result = await authenticateGoogleWithBackend({
      name: targetUser.name,
      email: targetUser.email,
      picture: targetUser.picture || '',
    });
    if (!result.ok || !result.token) return null;

    if (targetUser.id && String(targetUser.id) !== String(result.user.id)) {
      const oldWatchlist = readWatchlist(targetUser.id);
      const newWatchlist = readWatchlist(result.user.id);
      if (oldWatchlist.length > 0 && newWatchlist.length === 0) {
        try {
          window.localStorage.setItem(watchlistStorageKey(result.user.id), JSON.stringify(oldWatchlist));
          setWatchlist(oldWatchlist);
        } catch {}
      }
    }

    try {
      window.localStorage.setItem(authTokenKey, result.token);
      window.localStorage.setItem(userStorageKey, JSON.stringify(result.user));
      saveRegisteredAccount(result.user);
    } catch {}
    setUser(result.user);
    return result.token;
  };

  useEffect(() => {
    if (!user || !user.isGoogle || user.role === 'admin') return;
    const currentToken = typeof window !== 'undefined' ? window.localStorage.getItem(authTokenKey) : null;
    if (!currentToken || currentToken === 'demo-admin-token') {
      syncGoogleSession(user);
    }
  }, [user?.email, user?.isGoogle]);

  const handleMainLogin = async (event) => {
    event.preventDefault();
    setHeroAuthError('');
    setHeroAuthBusy(true);
    const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
    try {
      if (mainAuthMode === 'register' && heroPassword !== heroPasswordConfirmation) {
        throw new Error('Konfirmasi password tidak sama.');
      }
      const response = await fetch(`${apiBase}/auth/${mainAuthMode === 'register' ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(mainAuthMode === 'register'
          ? { name: heroName, email: heroEmail, password: heroPassword, password_confirmation: heroPasswordConfirmation }
          : { email: heroEmail, password: heroPassword }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || Object.values(payload.errors || {}).flat()[0] || 'Email atau password salah.');
      handleLoginSuccess(payload);
      setHeroPassword('');
    } catch (error) {
      const isNetworkError = error && error.name === 'TypeError';
      if (isNetworkError && mainAuthMode === 'login' && heroEmail.trim().toLowerCase() === 'admin@nontonsantuy.id' && heroPassword === 'admin12345') {
        handleLoginSuccess({
          user: { id: 1, name: 'Administrator', email: 'admin@nontonsantuy.id', role: 'admin' },
          token: 'demo-admin-token'
        });
        setHeroPassword('');
        return;
      }
      setHeroAuthError(error.message || 'Login gagal. Pastikan server aktif.');
    } finally {
      setHeroAuthBusy(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setWatchlist([]);
    setOfflineVideos([]);
    try {
      window.localStorage.removeItem(userStorageKey);
      window.localStorage.removeItem(authTokenKey);
    } catch (e) {
      console.warn('Gagal hapus user:', e);
    }
    setIsProfileMenuOpen(false);
    navigateTo('landing');
    setNotice('Kamu telah keluar dari akun.');
    window.setTimeout(() => setNotice(''), 2500);
  };

  // Muat daftar film yang telah diunduh offline pada startup
  useEffect(() => {
    if (!user?.id || user.role === 'admin') {
      setOfflineVideos([]);
      return undefined;
    }
    let cancelled = false;
    getOfflineVideos(user.id).then((list) => {
      if (cancelled) return;
      setOfflineVideos(list);

      // Sinkronkan download lama yang tersimpan sebelum endpoint tracking aktif.
      const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
      const token = window.localStorage.getItem(authTokenKey);
      Promise.all(list.map((record) => fetch(`${apiBase}/downloads`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          movie_id: record.movieId,
          movie_title: record.title,
          ...(token ? {} : { user_name: user.name, user_email: user.email }),
        }),
      }).catch(() => null))).catch(() => null);
    });

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      cancelled = true;
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('scroll', handleScroll);
    };
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id || user.role === 'admin') return;
    try { window.localStorage.setItem(watchlistStorageKey(user.id), JSON.stringify(watchlist)); } catch { /* storage penuh/nonaktif */ }
  }, [watchlist, user?.id]);

  // Simpan ulasan ke localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(reviewsStorageKey, JSON.stringify(reviews));
    } catch (error) {
      console.error('Gagal menyimpan rating dan komentar:', error);
    }
  }, [reviews]);

  // Fetch movies dari API backend Laravel (jika tersedia)
  useEffect(() => {
    const apiBase = getApiBaseUrl();
    const controller = new AbortController();

    fetch(`${apiBase}/movies`, { signal: controller.signal, headers: { Accept: 'application/json' } })
      .then((response) => {
        if (!response.ok) throw new Error(`API error ${response.status}`);
        return response.json();
      })
      .then((payload) => {
        const rows = Array.isArray(payload) ? payload : (payload.data || []);
        const apiMovies = rows.map((movie) => normalizeMovie({
          id: movie.id,
          user_id: movie.user_id,
          creator_name: movie.creator_name,
          title: movie.title,
          genre: movie.genre || 'Drama',
          year: Number(movie.year || new Date().getFullYear()),
          rating: String(movie.rating ?? '0.0'),
          duration: movie.duration || '—',
          category: movie.category || 'Popular',
          status: movie.status || 'published',
          image: movie.image || movie.image_url || '',
          description: movie.description || 'Belum ada sinopsis.',
          video_url: movie.video_url || movie.videoUrl,
          videoUrl: movie.video_url || movie.videoUrl,
          trailer_url: movie.trailer_url || movie.trailerUrl || '',
          trailerUrl: movie.trailer_url || movie.trailerUrl || '',
        })).filter(Boolean);

        // Sinkronkan cache localStorage agar data dari MySQL selalu menang dan link mati dibersihkan.
        const savedSubs = readSavedSubmissions();
        const apiById = new Map(apiMovies.map((m) => [String(m.id), m]));
        const cleanedSubs = savedSubs
          .filter((s) => s && (typeof s.id === 'string' || apiById.has(String(s.id))))
          .map((s) => apiById.get(String(s.id)) || normalizeMovie(s))
          .filter(Boolean);
        writeSavedSubmissions(cleanedSubs);

        const cleanedCustom = readSavedCustomMovies()
          .filter((m) => m && (typeof m.id === 'string' || apiById.has(String(m.id))))
          .map((m) => apiById.get(String(m.id)) || normalizeMovie(m))
          .filter(Boolean);
        writeSavedCustomMovies(cleanedCustom);

        const localOnlyPublished = cleanedSubs.filter(
          (s) => s.status === 'published' && typeof s.id === 'string' && !apiById.has(String(s.id))
        );

        if (apiMovies.length || localOnlyPublished.length) {
          setMovies([...apiMovies, ...localOnlyPublished]);
        } else {
          setMovies(fallbackMovies);
        }
        setApiStatus('connected');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setApiStatus('fallback');
          const savedSubs = readSavedSubmissions()
            .filter((s) => s && s.status === 'published')
            .map(normalizeMovie)
            .filter(Boolean);
          setMovies([...savedSubs, ...fallbackMovies.filter((f) => !savedSubs.some((s) => String(s.id) === String(f.id)))]);
        }
      });

    return () => controller.abort();
  }, []);

  // Filter film berdasarkan genre & pencarian (tidak peka huruf besar/kecil)
  const filtered = useMemo(() => {
    const selectedGenre = String(genre || 'Semua').trim().toLowerCase();
    return movies.filter(
      (m) =>
        (selectedGenre === 'semua' || String(m.genre || '').trim().toLowerCase() === selectedGenre) &&
        `${m.title} ${m.genre} ${m.year}`.toLowerCase().includes(query.toLowerCase())
    );
  }, [movies, genre, query]);

  const toggleWatchlist = (movie) => {
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setWatchlist((prev) =>
      prev.includes(movie.id) ? prev.filter((id) => id !== movie.id) : [...prev, movie.id]
    );
    setNotice(watchlist.includes(movie.id) ? 'Dihapus dari daftar saya' : 'Ditambahkan ke daftar saya');
    window.setTimeout(() => setNotice(''), 2200);
  };

  const featuredMovie = movies.find((movie) => movie.category === 'Trending') || movies[0];

  // Fungsi Download Video Offline
  const handleDownloadMovie = async (movie) => {
    if (!user) {
      setIsAuthModalOpen(true);
      setNotice('Masuk terlebih dahulu agar unduhan tercatat atas akunmu.');
      window.setTimeout(() => setNotice(''), 3000);
      return;
    }
    const movieId = String(movie.id);

    // Cek apakah sudah terunduh
    const isDownloaded = offlineVideos.some((item) => String(item.movieId) === movieId);
    if (isDownloaded) {
      setNotice(`Film "${movie.title}" sudah tersimpan di unduhan offline.`);
      window.setTimeout(() => setNotice(''), 2500);
      return;
    }

    const videoSrc = sanitizeVideoUrl(movie.videoUrl || movie.video_url);

    try {
      setDownloadProgress((prev) => ({
        ...prev,
        [movieId]: { percent: 15, status: 'Menghubungkan ke server video...' },
      }));

      // Fetch video stream/blob, dengan fallback ke stream backend jika URL relatif bukan file video
      let response = await fetch(videoSrc);
      const contentType = (response.headers.get('content-type') || '').toLowerCase();
      if ((!response.ok || contentType.includes('text/html')) && videoSrc.startsWith('/videos/')) {
        response = await fetch(toBackendStreamUrl(videoSrc));
      }
      const finalContentType = (response.headers.get('content-type') || '').toLowerCase();
      if (!response.ok || finalContentType.includes('text/html')) {
        throw new Error(`HTTP ${response.status}`);
      }

      setDownloadProgress((prev) => ({
        ...prev,
        [movieId]: { percent: 50, status: 'Mengunduh file video...' },
      }));

      const blob = await response.blob();
      if (!blob.size || String(blob.type || '').toLowerCase().startsWith('text/')) {
        throw new Error('File video tidak valid.');
      }

      setDownloadProgress((prev) => ({
        ...prev,
        [movieId]: { percent: 85, status: 'Menyimpan ke memori offline...' },
      }));

      // Simpan ke IndexedDB
      const savedRecord = await saveOfflineVideo(movie, blob, user.id);

      // Catat identitas pengunduh di backend; file video tidak pernah dikirim ke admin.
      const token = window.localStorage.getItem(authTokenKey);
      if (token) {
        const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
        await fetch(`${apiBase}/downloads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ movie_id: movie.id, movie_title: movie.title }),
        });
      } else {
        const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
        await fetch(`${apiBase}/downloads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            movie_id: movie.id,
            movie_title: movie.title,
            user_name: user.name,
            user_email: user.email,
          }),
        });
      }

      // Juga trigger browser file download agar tersimpan di folder Unduhan komputer/HP
      try {
        const fileUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = fileUrl;
        const cleanTitle = movie.title.replace(/[^a-zA-Z0-9_\-]/g, '_');
        link.download = `${cleanTitle}.mp4`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } catch (dlErr) {
        console.warn('Browser direct download skipped:', dlErr);
      }

      setDownloadProgress((prev) => ({
        ...prev,
        [movieId]: { percent: 100, status: 'Selesai!' },
      }));

      // Perbarui state offline videos
      setOfflineVideos((prev) => [savedRecord, ...prev.filter((i) => i.movieId !== movieId)]);

      setNotice(`✓ "${movie.title}" berhasil diunduh! Sekarang bisa ditonton secara offline.`);
      window.setTimeout(() => {
        setDownloadProgress((prev) => {
          const next = { ...prev };
          delete next[movieId];
          return next;
        });
        setNotice('');
      }, 3500);
    } catch (err) {
      console.error('Gagal mengunduh video:', err);
      setDownloadProgress((prev) => ({
        ...prev,
        [movieId]: { percent: 0, status: 'Gagal mengunduh. Coba lagi nanti.' },
      }));
      setNotice(`Gagal mengunduh video "${movie.title}".`);
      window.setTimeout(() => {
        setDownloadProgress((prev) => {
          const next = { ...prev };
          delete next[movieId];
          return next;
        });
        setNotice('');
      }, 3500);
    }
  };

  const handleDeleteDownloaded = async (movieId, title) => {
    try {
      await deleteOfflineVideo(user?.id, movieId);
      setOfflineVideos((prev) => prev.filter((i) => String(i.movieId) !== String(movieId)));
      if (selected && String(selected.id) === String(movieId)) {
        setSelectedBlobUrl(null);
      }
      setNotice(`Unduhan film "${title}" berhasil dihapus.`);
      window.setTimeout(() => setNotice(''), 2500);
    } catch (err) {
      console.error('Gagal menghapus unduhan:', err);
    }
  };

  // Revoke object URL sebelumnya saat modal ditutup atau berganti blob
  useEffect(() => {
    return () => {
      if (selectedBlobUrl) {
        URL.revokeObjectURL(selectedBlobUrl);
      }
    };
  }, [selectedBlobUrl]);

  // Buka detail film (jika tersimpan offline, load blobUrl-nya)
  const openMovie = async (movie) => {
    if (!movie) return;
    setReviewRating(0);
    setReviewComment('');
    setSelectedBlobUrl(null);
    const normalizedMovie = normalizeMovie(movie);
    setSelected(normalizedMovie);

    // Cek apakah ada trailer resmi (YouTube / URL)
    const hasTrailer = !!(normalizedMovie.trailerUrl || normalizedMovie.trailer_url);
    const hasCustomVideo = !!(normalizedMovie.videoUrl || normalizedMovie.video_url) &&
      normalizedMovie.videoUrl !== '/videos/sample.mp4' &&
      normalizedMovie.video_url !== '/videos/sample.mp4';

    // Jika user mencantumkan trailer tanpa video khusus, putar trailer dulu; sebaliknya putar film asli.
    if (hasTrailer && !hasCustomVideo) {
      setActivePlayerTab('trailer');
    } else {
      setActivePlayerTab('movie');
    }

    // Cek apakah ada blob offline yang valid di IndexedDB
    const offlineRec = await getOfflineVideo(user?.id, normalizedMovie.id);
    const mime = String(offlineRec?.mimeType || offlineRec?.blob?.type || '').toLowerCase();
    if (offlineRec?.blob && offlineRec.blob.size > 0 && !mime.startsWith('text/')) {
      setSelectedBlobUrl(URL.createObjectURL(offlineRec.blob));
    } else if (offlineRec && user?.id) {
      deleteOfflineVideo(user.id, normalizedMovie.id).catch(() => {});
    }
  };

  // Kirim ulasan (hanya jika sudah login Google)
  const submitReview = (event) => {
    event.preventDefault();
    if (!selected) return;

    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }

    if (reviewRating < 1 || reviewRating > 5) return;

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      rating: reviewRating,
      comment: reviewComment.trim(),
      author: user.name || 'Pengguna Google',
      email: user.email || '',
      avatar: user.picture || '',
      isGoogleUser: true,
      createdAt: new Date().toISOString(),
    };

    const movieIdKey = String(selected.id);
    setReviews((current) => ({
      ...current,
      [movieIdKey]: [entry, ...(current[movieIdKey] || [])],
    }));

    // Coba kirim ke API Laravel jika tersambung
    const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '');
    fetch(`${apiBase}/movies/${selected.id}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        author: entry.author,
        email: entry.email,
        avatar: entry.avatar,
        rating: entry.rating,
        comment: entry.comment,
      }),
    }).catch(() => {
      // Disimpan lokal di browser dengan aman
    });

    setReviewRating(0);
    setReviewComment('');
    setNotice('Terima kasih! Rating dan ulasan Google kamu berhasil dipublikasikan.');
    window.setTimeout(() => setNotice(''), 3000);
  };

  const deleteReview = (movieId, reviewId) => {
    const key = String(movieId);
    setReviews((current) => ({
      ...current,
      [key]: (current[key] || []).filter((r) => r.id !== reviewId),
    }));
    setNotice('Ulasan telah dihapus.');
    window.setTimeout(() => setNotice(''), 2000);
  };

  const selectedReviews = selected ? reviews[String(selected.id)] || [] : [];
  const reviewAverage = selectedReviews.length
    ? (selectedReviews.reduce((sum, review) => sum + review.rating, 0) / selectedReviews.length).toFixed(1)
    : null;

  const scrollToCatalog = () => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });

  // Total ukuran memori offline
  const totalOfflineBytes = offlineVideos.reduce((acc, curr) => acc + (curr.sizeBytes || 0), 0);

  if (user?.role === 'admin') {
    return <AdminDashboard user={user} movies={movies} onMoviesChange={setMovies} onLogout={handleLogout} />;
  }

  if (currentView === 'creator') {
    return (
      <CreatorStudio
        user={user}
        onUserUpdate={(updatedUser) => {
          setUser(updatedUser);
          try { window.localStorage.setItem(userStorageKey, JSON.stringify(updatedUser)); } catch (e) {}
        }}
        onMoviesChange={setMovies}
        onBack={() => navigateTo('browse')}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenEmailAuth={() => { setAuthEmail(''); setIsEmailAuthOpen(true); }}
        onSyncGoogleSession={() => syncGoogleSession(user)}
      />
    );
  }

  return (
    <div className="app-shell">
      {/* Banner Deteksi Offline */}
      {!isOnline && (
        <div className="offline-banner">
          <WifiOff size={16} />
          <span>Anda sedang dalam Mode Offline. Video yang telah diunduh tetap dapat ditonton di tab Unduhan.</span>
          <button onClick={() => { setActiveTab('Unduhan'); scrollToCatalog(); }}>
            Buka Unduhan ({offlineVideos.length})
          </button>
        </div>
      )}

      {/* Tampilan Terpisah 1: Halaman Landing / Login Standalone */}
      {currentView === 'landing' ? (
        <div className="landing-page-view">
          {/* Topbar Landing */}
          <header className="topbar topbar-landing">
            <a
              className="netflix-brand-title"
              href="#login"
              aria-label="Nonton Santuyy"
              onClick={(e) => { e.preventDefault(); navigateTo('landing'); }}
            >
              NONTONSANTUY
            </a>

            <div className="top-actions">
              {user?.role === 'admin' && (
                <button className="admin-entry-btn" onClick={() => navigateTo('admin')}>
                  <LayoutDashboard size={14} /> Dashboard Admin
                </button>
              )}
              <button
                className="creator-studio-btn"
                onClick={() => {
                  if (!user) {
                    setIsAuthModalOpen(true);
                  } else {
                    navigateTo('creator');
                  }
                }}
              >
                <Clapperboard size={13} /> Studio Kreator
              </button>
              <div className="netflix-lang-picker" title="Pilih Bahasa">
                <Globe size={15} />
                <span>Indonesia</span>
                <ChevronDown size={13} />
              </div>

              <button
                className="netflix-top-masuk-btn"
                onClick={() => { setMainAuthMode('login'); document.getElementById('main-login-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
                aria-label="Masuk ke Akun"
              >
                Masuk
              </button>
              <button
                className="admin-login-btn"
                onClick={() => { setMainAuthMode('register'); setHeroName(''); setHeroEmail(''); setHeroPassword(''); setHeroPasswordConfirmation(''); document.getElementById('main-login-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }}
                aria-label="Daftar Akun"
              >
                Daftar Akun
              </button>
            </div>
          </header>

          {/* Hero Section Landing ala Netflix dengan Logo NS di Tengah */}
          <main className={`netflix-hero-section landing-hero-standalone main-auth-${mainAuthMode}`}>
            {/* Tilted Collage Poster Wall Background */}
            <div className="netflix-poster-wall" aria-hidden="true">
              {posterWallImages.map((src, idx) => (
                <div
                  key={idx}
                  className="netflix-poster-item"
                  style={{ backgroundImage: `url("${src}")` }}
                />
              ))}
            </div>

            {/* Vignette Overlay Latar Biru NS */}
            <div className="netflix-hero-overlay" />

            {/* Center Card: Logo NS Simpel & Elegan */}
            <div className="netflix-center-card">
              <div className="ns-hero-logo-wrap">
                <img src="/images/ns-logo.png" alt="NS Logo" className="ns-hero-logo" />
                <div className="ns-logo-aura" />
              </div>

              <p className="netflix-subhead-2">
                Masukkan email dan password untuk masuk sebagai user atau admin.
              </p>

              <div className="netflix-cta-container">
                <form
                  className={`netflix-form ${mainAuthMode === 'register' ? 'register-mode' : ''}`}
                  id="main-login-form"
                  onSubmit={handleMainLogin}
                >
                  {mainAuthMode === 'register' && <input type="text" placeholder="Nama lengkap" value={heroName} onChange={(e) => setHeroName(e.target.value)} required />}
                  <input
                    type="email"
                    placeholder="Alamat email"
                    value={heroEmail}
                    onChange={(e) => setHeroEmail(e.target.value)}
                    aria-label="Alamat email"
                    required
                  />
                  <div className="password-input-wrap">
                    <input
                      type={showHeroPassword ? 'text' : 'password'}
                      placeholder="Password"
                      value={heroPassword}
                      onChange={(e) => setHeroPassword(e.target.value)}
                      aria-label="Password"
                      minLength={6}
                      required
                    />
                    <button type="button" className="password-visibility-btn" onClick={() => setShowHeroPassword((value) => !value)} aria-label={showHeroPassword ? 'Sembunyikan password' : 'Tampilkan password'}>
                      {showHeroPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {mainAuthMode === 'register' && <div className="password-input-wrap"><input type={showHeroPasswordConfirmation ? 'text' : 'password'} placeholder="Ulangi password" value={heroPasswordConfirmation} onChange={(e) => setHeroPasswordConfirmation(e.target.value)} minLength={6} required /><button type="button" className="password-visibility-btn" onClick={() => setShowHeroPasswordConfirmation((value) => !value)} aria-label={showHeroPasswordConfirmation ? 'Sembunyikan konfirmasi password' : 'Tampilkan konfirmasi password'}>{showHeroPasswordConfirmation ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>}
                  <button type="submit" className="netflix-submit-btn">
                    <span>{heroAuthBusy ? 'Memproses...' : mainAuthMode === 'register' ? 'Daftar' : 'Masuk'}</span>
                    <ChevronRight size={26} />
                  </button>
                </form>

                {heroAuthError && <p className="main-login-error">{heroAuthError}</p>}

                <div className="netflix-center-extra">
                  <button
                    type="button"
                    className="netflix-google-quick"
                    onClick={() => setIsAuthModalOpen(true)}
                  >
                    <GoogleIcon size={16} />
                    <span>Login dengan Akun Google</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Garis Busur Lengkung Bawah ala Netflix */}
            <div className="netflix-arc-curve" />
          </main>

          {/* Footer Khusus Halaman Depan / Landing */}
          <footer className="landing-footer">
            <div className="landing-footer-inner">
              <p className="landing-footer-help">Ada pertanyaan? Hubungi kami melalui layanan komunitas Nonton Santuyy.</p>
              <div className="landing-footer-grid">
                <a href="#" onClick={(e) => { e.preventDefault(); setNotice('Pusat Bantuan: Hubungi support@nontonsantuy.id'); window.setTimeout(() => setNotice(''), 3000); }}>Pusat Bantuan</a>
                <a href="#" onClick={(e) => { e.preventDefault(); setIsAuthModalOpen(true); }}>Masuk dengan Google</a>
                <a href="#" onClick={(e) => { e.preventDefault(); setNotice('Nonton Santuyy adalah layanan hiburan gratis tanpa biaya berlangganan.'); window.setTimeout(() => setNotice(''), 3000); }}>Ketentuan Penggunaan</a>
                <a href="#" onClick={(e) => { e.preventDefault(); setNotice('Privasi Anda aman bersama Nonton Santuyy.'); window.setTimeout(() => setNotice(''), 3000); }}>Kebijakan Privasi</a>
              </div>
              <p className="landing-footer-copy">© 2026 Nonton Santuyy. Hak Cipta Dilindungi. 100% Gratis Tanpa Biaya Berlangganan.</p>
            </div>
          </footer>
        </div>
      ) : (
        /* Tampilan Terpisah 2: Halaman Nonton / Film (Streaming App) */
        <div className="movie-page-view">
          {/* Topbar Navigasi Halaman Film */}
          <header className="topbar topbar-browse">
            <button
              className="brand"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
              onClick={() => { setActiveTab('Beranda'); setGenre('Semua'); setQuery(''); }}
              aria-label="Nonton Santuyy beranda"
            >
              <span className="brand-mark-ns" style={{ width: 34, height: 34 }}>
                <img src="/images/ns-logo.png" alt="NS Logo" className="ns-logo-icon" />
              </span>
              <span className="netflix-brand-title" style={{ fontSize: 26 }}>NONTONSANTUY</span>
            </button>

            <nav className={`nav-links ${mobileMenu ? 'nav-open' : ''}`}>
              {(user?.role === 'admin' ? ['Beranda', 'Film', 'Genre'] : ['Beranda', 'Film', 'Genre', 'Daftar Saya', 'Unduhan']).map((item) => (
                <button
                  key={item}
                  className={activeTab === item ? 'nav-item active' : 'nav-item'}
                  onClick={() => {
                    setActiveTab(item);
                    setMobileMenu(false);
                    if (item === 'Daftar Saya' || item === 'Unduhan') setQuery('');
                    if (item === 'Genre') {
                      document.getElementById('genre-picker')?.scrollIntoView({ behavior: 'smooth' });
                    } else {
                      scrollToCatalog();
                    }
                  }}
                >
                  {item}
                  {item === 'Unduhan' && offlineVideos.length > 0 && (
                    <span className="nav-badge">{offlineVideos.length}</span>
                  )}
                  {item === 'Daftar Saya' && watchlist.length > 0 && (
                    <span className="nav-badge nav-badge-red">{watchlist.length}</span>
                  )}
                </button>
              ))}
            </nav>

            <div className="top-actions">
              <button
                className="creator-studio-btn"
                onClick={() => {
                  if (!user) {
                    setIsAuthModalOpen(true);
                  } else {
                    navigateTo('creator');
                  }
                }}
                title="Studio Kreator: Unggah &amp; Kelola Film Anda"
              >
                <Sparkles size={14} />
                <span>Studio Kreator</span>
              </button>

              <label className="search-box">
                <Search size={17} />
                <input
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setActiveTab('Film'); }}
                  placeholder="Cari film..."
                  aria-label="Cari film"
                />
                <kbd>⌕</kbd>
              </label>

              {user ? (
                <div className="profile-btn-wrap">
                  <button
                    className="user-profile-btn"
                    onClick={() => setIsProfileMenuOpen((v) => !v)}
                    aria-label="Menu Profil Google"
                  >
                    {user.picture ? (
                      <img src={user.picture} alt={user.name} className="user-avatar-img" />
                    ) : (
                      <div className="user-avatar-fallback">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="user-name-short">{user.name.split(' ')[0]}</span>
                    <ChevronDown size={14} />
                  </button>

                  {isProfileMenuOpen && (
                    <div className="profile-dropdown">
                      <div className="profile-dropdown-user">
                        {user.picture ? (
                          <img src={user.picture} alt={user.name} className="user-avatar-img" style={{ width: 38, height: 38 }} />
                        ) : (
                          <div className="user-avatar-fallback" style={{ width: 38, height: 38, fontSize: 15 }}>
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <h4>{user.name}</h4>
                          <p>{user.email}</p>
                          <span className="google-badge"><GoogleIcon size={12} /> Akun Google Terverifikasi</span>
                        </div>
                      </div>

                      <div className="profile-menu-links">
                        {user.role === 'admin' && <button className="profile-menu-item" onClick={() => { navigateTo('admin'); setIsProfileMenuOpen(false); }}><LayoutDashboard size={15} color="#dfb76c" /> Dashboard Admin</button>}
                        <button
                          className="profile-menu-item"
                          onClick={() => { navigateTo('creator'); setIsProfileMenuOpen(false); }}
                        >
                          <Clapperboard size={15} color="#dfb76c" /> Studio &amp; Profil Kreator
                        </button>
                        <button
                          className="profile-menu-item"
                          onClick={() => { setActiveTab('Unduhan'); setIsProfileMenuOpen(false); scrollToCatalog(); }}
                        >
                          <Download size={15} color="#22c55e" /> Film Offline ({offlineVideos.length})
                        </button>
                        <button
                          className="profile-menu-item"
                          onClick={() => { setActiveTab('Daftar Saya'); setIsProfileMenuOpen(false); scrollToCatalog(); }}
                        >
                          <Plus size={15} color="#c59d62" /> Daftar Saya ({watchlist.length})
                        </button>
                        <button
                          className="profile-menu-item"
                          onClick={() => { navigateTo('landing'); setIsProfileMenuOpen(false); }}
                        >
                          <Globe size={15} color="#dfb76c" /> Halaman Depan / Login
                        </button>
                      </div>

                      <button className="profile-logout-btn" onClick={handleLogout}>
                        <LogOut size={14} /> Keluar Akun Google
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    className="netflix-top-masuk-btn"
                    style={{ padding: '6px 14px', fontSize: 12.5 }}
                    onClick={() => { setAuthEmail(''); setIsEmailAuthOpen(true); }}
                    aria-label="Masuk"
                  >
                    Masuk
                  </button>
                  <button
                    className="nav-return-login-btn"
                    onClick={() => navigateTo('landing')}
                    title="Kembali ke Halaman Login"
                  >
                    Halaman Login
                  </button>
                </div>
              )}

              <button
                className="mobile-menu"
                onClick={() => setMobileMenu((v) => !v)}
                aria-label="Buka menu navigasi"
              >
                {mobileMenu ? <X /> : <Menu />}
              </button>
            </div>
          </header>

          <main id="top">
            {/* Spotlight Hero Film Pilihan Populer */}
            {activeTab !== 'Unduhan' && !query && (
              <section className="hero">
                <div className="hero-image" aria-hidden="true">
                  <PosterImage
                    src={featuredMovie.image || featuredMovie.image_url}
                    fallbackSrc="https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=2200&q=90"
                    alt=""
                    className="hero-image-img"
                  />
                </div>
                <div className="hero-shade" aria-hidden="true" />

                <div className="hero-content">
                  <div className="eyebrow">
                    <span className="live-dot" />
                    <span>FILM PILIHAN HARI INI</span>
                    <span className="eyebrow-line" />
                  </div>

                  <h1>{featuredMovie.title}</h1>

                  <div className="hero-meta">
                    <span className="rating">★ {featuredMovie.rating}</span>
                    <span className="maturity">13+</span>
                    <span className="quality">ULTRA HD 4K</span>
                    <span>{featuredMovie.year}</span>
                    <span>{featuredMovie.duration}</span>
                    <span className="genre-chip" style={{ padding: '2px 8px', fontSize: 10 }}>{featuredMovie.genre}</span>
                  </div>

                  <p className="hero-description">{featuredMovie.description}</p>

                  <div className="hero-buttons">
                    <button className="btn-primary" onClick={() => openMovie(featuredMovie)}>
                      <Play size={18} fill="currentColor" /> Putar Film
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => toggleWatchlist(featuredMovie)}
                    >
                      {watchlist.includes(featuredMovie.id) ? (
                        <><Check size={16} /> Dalam Daftar</>
                      ) : (
                        <><Plus size={16} /> Daftar Saya</>
                      )}
                    </button>
                    <button
                      className={`download-action-btn ${offlineVideos.some((i) => String(i.movieId) === String(featuredMovie.id)) ? 'downloaded' : ''}`}
                      onClick={() => handleDownloadMovie(featuredMovie)}
                    >
                      <Download size={16} /> {offlineVideos.some((i) => String(i.movieId) === String(featuredMovie.id)) ? 'Tersimpan Offline' : 'Unduh Offline'}
                    </button>
                  </div>
                </div>
              </section>
            )}

        {/* Tab Khusus: Unduhan Offline */}
        {activeTab === 'Unduhan' && user?.role !== 'admin' && (
          <section className="downloads-section" id="catalog">
            <div className="section-heading">
              <div>
                <div className="section-overline"><Download size={14} color="#22c55e" /> PERPUSTAKAAN OFFLINE</div>
                <h2>Film Unduhan Saya<span className="heading-period">.</span></h2>
                <p className="section-subtitle">Tonton video favoritmu kapan saja tanpa perlu kuota atau koneksi internet.</p>
              </div>
            </div>

            <div className="storage-overview-card">
              <div className="storage-overview-left">
                <div className="storage-icon-circle"><HardDrive size={22} /></div>
                <div>
                  <h4>Status Penyimpanan Offline</h4>
                  <p>
                    {offlineVideos.length} film tersimpan di browser · Total ukuran:{' '}
                    <strong>{formatBytes(totalOfflineBytes)}</strong>
                  </p>
                </div>
              </div>
              <div className="storage-overview-right">
                <span className="google-badge" style={{ color: '#22c55e', borderColor: '#22c55e' }}>
                  <WifiOff size={13} /> Siap Tonton Tanpa Kuota
                </span>
              </div>
            </div>

            {offlineVideos.length > 0 ? (
              <div className="movie-grid">
                {offlineVideos.map((rec, i) => {
                  const movieObj = movies.find((m) => String(m.id) === String(rec.movieId)) || {
                    id: rec.movieId,
                    title: rec.title,
                    genre: rec.genre,
                    year: rec.year,
                    rating: rec.rating,
                    duration: rec.duration,
                    image: rec.image,
                    description: rec.description,
                  };
                  return (
                    <article key={rec.movieId} className="movie-card" style={{ '--card-index': i }}>
                      <button className="poster-button" onClick={() => openMovie(movieObj)} aria-label={`Tonton ${rec.title}`}>
                        <div className="poster">
                          <PosterImage
                            src={rec.image || rec.image_url}
                            alt={rec.title}
                            className="poster-media-img"
                            renderFallback={() => (
                              <div className="poster-fallback-placeholder">
                                <Film size={32} />
                              </div>
                            )}
                          />
                          <span className="poster-offline-tag"><Check size={11} strokeWidth={3} /> OFFLINE</span>
                          <span className="poster-play"><Play size={20} fill="currentColor" /></span>
                          <span className="poster-title">{rec.title}</span>
                        </div>
                      </button>

                      <div className="movie-card-info">
                        <div>
                          <h3>{rec.title}</h3>
                          <p>{rec.year} <span>•</span> {rec.genre} <span>•</span> {rec.sizeFormatted}</p>
                        </div>
                        <button
                          className="card-download-btn downloaded"
                          onClick={() => handleDeleteDownloaded(rec.movieId, rec.title)}
                          title="Hapus file unduhan offline"
                          aria-label="Hapus unduhan"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="card-bottom">
                        <span className="card-rating">★ {rec.rating}</span>
                        <span><Clock3 size={12} /> {rec.duration}</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                <Download size={36} color="#8d8d94" />
                <h3>Belum ada film yang diunduh</h3>
                <p>Jelajahi katalog dan tekan tombol "Download Offline" pada film untuk menonton tanpa internet.</p>
                <button className="btn-secondary" onClick={() => { setActiveTab('Film'); scrollToCatalog(); }}>
                  Jelajahi Katalog Film
                </button>
              </div>
            )}
          </section>
        )}

        {/* Katalog Section (Beranda, Film, Genre, Daftar Saya) */}
        {activeTab !== 'Unduhan' && (
          <section className="catalog-section" id="catalog">
            <div className="section-heading">
              <div>
                <div className="section-overline"><Flame size={14} /> KOLEKSI PILIHAN</div>
                <h2>
                  {query
                    ? 'Hasil Pencarian'
                    : activeTab === 'Daftar Saya'
                    ? 'Daftar Saya'
                    : 'Temukan Film'}
                  <span className="heading-period">.</span>
                </h2>
                <p className="section-subtitle">Cerita hebat dimulai dari pilihan yang tepat.</p>
                <p className="api-status">
                  {apiStatus === 'connected'
                    ? 'Data dari backend API Laravel'
                    : apiStatus === 'loading'
                    ? 'Menghubungkan ke server…'
                    : 'Mode demo lokal · fitur download & ulasan tetap aktif'}
                </p>
              </div>
              <button className="text-link" onClick={() => { setGenre('Semua'); setQuery(''); setActiveTab('Film'); }}>
                Lihat semua <ChevronRight size={16} />
              </button>
            </div>

            <div className="genre-row" id="genre-picker">
              {genres.map((g) => (
                <button
                  key={g}
                  className={`genre-chip ${genre === g ? 'selected' : ''}`}
                  onClick={() => setGenre(g)}
                >
                  {g}
                </button>
              ))}
            </div>

            <div className="movie-grid">
              {(activeTab === 'Daftar Saya' && user?.role !== 'admin' ? filtered.filter((m) => watchlist.includes(m.id)) : filtered).map(
                (movie, i) => {
                  const isDownloaded = offlineVideos.some((item) => String(item.movieId) === String(movie.id));
                  const progress = downloadProgress[String(movie.id)];

                  return (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                      index={i}
                      isSaved={watchlist.includes(movie.id)}
                      isDownloaded={isDownloaded}
                      downloadProgress={progress}
                      onOpen={openMovie}
                      onSave={toggleWatchlist}
                      onDownload={handleDownloadMovie}
                    />
                  );
                }
              )}
            </div>

            {((activeTab === 'Daftar Saya' && user?.role !== 'admin' && !filtered.some((m) => watchlist.includes(m.id))) ||
              (activeTab !== 'Daftar Saya' && filtered.length === 0)) && (
              <div className="empty-state">
                <Film size={32} />
                <h3>Belum ada film ditemukan</h3>
                <p>Coba kata kunci atau genre yang berbeda.</p>
                <button className="btn-secondary" onClick={() => { setQuery(''); setGenre('Semua'); setActiveTab('Film'); }}>
                  Reset filter
                </button>
              </div>
            )}

            <div className="load-more-wrap">
              <button className="load-more" onClick={() => { setQuery(''); setGenre('Semua'); setActiveTab('Film'); }}>
                JELAJAHI SEMUA FILM <ChevronRight size={15} />
              </button>
            </div>
          </section>
        )}

        {/* Membership Banner */}
        <section className="membership-banner">
          <div className="banner-icon"><Sparkles size={23} /></div>
          <div>
            <p className="section-overline">NONTON SANTUYY UNTUK SEMUA</p>
            <h2>Download film favoritmu,<br /><span>tonton di mana saja secara offline.</span></h2>
            <p className="banner-copy">Masuk dengan akun Google untuk memberi ulasan bintang dan simpan film ke perangkatmu.</p>
          </div>
          {!user ? (
            <button className="google-login-btn" onClick={() => { setAuthEmail(''); setIsEmailAuthOpen(true); }}>
              <LockKeyhole size={18} /> Masuk dengan Email
            </button>
          ) : (
            <button className="btn-primary" onClick={() => { setActiveTab('Unduhan'); scrollToCatalog(); }}>
              Buka Film Unduhan ({offlineVideos.length}) <ChevronRight size={17} />
            </button>
          )}
          <div className="banner-glow" />
        </section>
      </main>

      {/* Footer Halaman Film */}
      <footer className="footer">
        <a className="brand footer-brand" href="#top">
          <span className="brand-mark-ns">
            <img src="/images/ns-logo.png" alt="NS Logo" className="ns-logo-icon" />
          </span>
          <span>NONTON <span className="brand-gold">SANTUYY</span></span>
        </a>
        <p>Platform hiburan sinematik dengan fitur download offline dan login Google.</p>
        <div className="footer-bottom">
          <span>© 2026 Nonton Santuyy. Didukung fitur streaming offline &amp; Google OAuth.</span>
          <span className="footer-links">
            <a href="#catalog" onClick={() => setActiveTab('Film')}>Katalog</a>
            <a href="#genre-picker" onClick={() => setActiveTab('Genre')}>Genre</a>
            <a href="#login" onClick={(e) => { e.preventDefault(); navigateTo('landing'); }}>Halaman Login</a>
            <a href="#top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Kembali ke atas ↑</a>
          </span>
        </div>
      </footer>
    </div>
  )}

      {/* Modal Detail Film & Video Player */}
      {selected && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}
        >
          <section className="movie-modal" role="dialog" aria-modal="true" aria-label={`Detail ${selected.title}`}>
            <button className="modal-close" onClick={() => setSelected(null)} aria-label="Tutup"><X /></button>

            {/* Area Video Player */}
            <div className="modal-art">
              <span className={`player-mode-badge ${activePlayerTab === 'trailer' ? 'trailer-badge' : ''}`}>
                {activePlayerTab === 'trailer' ? '🍿 MEMUTAR: TRAILER RESMI' : '🎬 MEMUTAR: FILM ASLI (FULL MOVIE)'}
              </span>
              <MovieVideo
                url={activePlayerTab === 'trailer' ? (selected.trailerUrl || selected.trailer_url || selected.videoUrl || selected.video_url) : (selected.videoUrl || selected.video_url || selected.trailerUrl || selected.trailer_url)}
                blobUrl={activePlayerTab === 'movie' ? selectedBlobUrl : null}
                title={selected.title}
                poster={resolvePosterUrl(selected.image || selected.image_url)}
                trailerUrl={selected.trailerUrl || selected.trailer_url}
                isTrailerMode={activePlayerTab === 'trailer'}
                onSwitchToTrailer={() => setActivePlayerTab('trailer')}
                onBlobError={() => setSelectedBlobUrl(null)}
              />
            </div>

            <div className="modal-info">
              {/* Pilihan Tonton Trailer vs Tonton Film Asli */}
              <div className="watch-mode-tabs">
                {(selected.trailerUrl || selected.trailer_url) && (
                  <button
                    type="button"
                    className={`watch-mode-btn ${activePlayerTab === 'trailer' ? 'active-trailer' : ''}`}
                    onClick={() => setActivePlayerTab('trailer')}
                  >
                    <Play size={14} fill="currentColor" /> 🍿 Tonton Trailer Resmi (YouTube)
                  </button>
                )}
                <button
                  type="button"
                  className={`watch-mode-btn ${activePlayerTab === 'movie' ? 'active' : ''}`}
                  onClick={() => setActivePlayerTab('movie')}
                >
                  <Film size={15} /> 🎬 Tonton Film Asli (Penuh)
                </button>
              </div>

              <p className="section-overline">NONTON SANTUYY • {(selected.genre || 'FILM').toUpperCase()}</p>
              <h2>{selected.title || 'Film Sinematik'}</h2>
              <div className="hero-meta">
                <span className="rating">★ {selected.rating}</span>
                <span>{selected.year}</span>
                <span>{selected.duration}</span>
                <span className="maturity">16+</span>
                {selectedBlobUrl && (
                  <span className="google-badge" style={{ color: '#22c55e', borderColor: '#22c55e' }}>
                    <CheckCircle size={12} /> Tersedia Offline
                  </span>
                )}
              </div>
              <p>{selected.description}</p>

              {/* Action Buttons: Download & Daftar Saya */}
              <div className="hero-buttons">
                <button
                  className={`download-action-btn ${offlineVideos.some((i) => String(i.movieId) === String(selected.id)) ? 'downloaded' : ''}`}
                  onClick={() => handleDownloadMovie(selected)}
                >
                  <Download size={16} />
                  {offlineVideos.some((i) => String(i.movieId) === String(selected.id))
                    ? 'Tersimpan Offline (Unduh Ulang)'
                    : 'Download Video (Nonton Offline)'}
                </button>

                <button className="btn-secondary" onClick={() => toggleWatchlist(selected)}>
                  {watchlist.includes(selected.id) ? <Check size={17} /> : <Plus size={17} />}
                  {watchlist.includes(selected.id) ? 'Tersimpan' : 'Daftar Saya'}
                </button>
              </div>

              {/* Progress Bar Download Jika Sedang Berjalan */}
              {downloadProgress[String(selected.id)] && (
                <div className="download-progress-wrap">
                  <div className="download-progress-text">
                    <span>{downloadProgress[String(selected.id)].status}</span>
                    <span>{downloadProgress[String(selected.id)].percent}%</span>
                  </div>
                  <div className="download-progress-bar-bg">
                    <div
                      className="download-progress-bar-fill"
                      style={{ width: `${downloadProgress[String(selected.id)].percent}%` }}
                    />
                  </div>
                </div>
              )}

              <p className="modal-note">
                <Info size={14} /> Video dapat diputar langsung secara streaming, atau diunduh untuk dinikmati kapan saja tanpa internet.
              </p>

              {/* === Section Ulasan & Rating Penonton dengan Login Google === */}
              <section className="review-section">
                <div className="review-heading">
                  <div>
                    <p className="section-overline"><Star size={13} fill="currentColor" /> ULASAN &amp; KOMENTAR PENONTON</p>
                    <h3>Rating &amp; Komentar Film</h3>
                  </div>
                  <span>
                    {reviewAverage ? `★ ${reviewAverage}/5 · ` : ''}
                    {selectedReviews.length} ulasan
                  </span>
                </div>

                {/* Form Ulasan: Jika Login vs Belum Login Google */}
                {!user ? (
                  <div className="google-login-prompt">
                    <GoogleIcon size={32} />
                    <h4>Login dengan Google untuk Memberi Rating &amp; Komentar</h4>
                    <p>
                      Hanya penonton yang masuk dengan akun Google yang dapat memberikan penilaian bintang dan membagikan ulasan pada film ini.
                    </p>
                    <button className="google-login-btn" onClick={() => setIsAuthModalOpen(true)}>
                      <GoogleIcon size={18} /> Masuk dengan Google
                    </button>
                  </div>
                ) : (
                  <form className="review-form" onSubmit={submitReview}>
                    <div className="review-user-active">
                      <div className="review-user-badge">
                        {user.picture ? (
                          <img src={user.picture} alt={user.name} className="user-avatar-img" />
                        ) : (
                          <div className="user-avatar-fallback">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <strong>{user.name}</strong>
                          <span> · {user.email}</span>
                        </div>
                      </div>
                      <span className="google-badge"><GoogleIcon size={11} /> Google</span>
                    </div>

                    <fieldset className="rating-picker">
                      <legend>Beri nilai bintang untuk film ini:</legend>
                      <div className="star-btn-group">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            className={`star-button ${reviewRating >= value ? 'star-selected' : ''}`}
                            onClick={() => setReviewRating(value)}
                            aria-label={`${value} dari 5 bintang`}
                            aria-pressed={reviewRating === value}
                          >
                            <Star size={24} fill="currentColor" />
                          </button>
                        ))}
                        {reviewRating > 0 && (
                          <span className="star-hint">
                            {['', 'Kurang', 'Cukup', 'Bagus', 'Sangat Bagus', 'Luar Biasa!'][reviewRating]}
                          </span>
                        )}
                      </div>
                    </fieldset>

                    <label className="comment-label" htmlFor="review-comment">
                      Komentar atau ulasan film:
                    </label>
                    <textarea
                      id="review-comment"
                      value={reviewComment}
                      onChange={(event) => setReviewComment(event.target.value)}
                      maxLength={500}
                      placeholder="Bagikan pendapatmu setelah menonton film ini..."
                      rows={3}
                    />

                    <button className="btn-primary review-submit" type="submit" disabled={!reviewRating}>
                      <Send size={15} /> Kirim Ulasan
                    </button>
                  </form>
                )}

                {/* Daftar Komentar & Rating Yang Sudah Ada */}
                <div className="review-list">
                  {selectedReviews.map((review) => {
                    const isOwnReview = user && review.email && review.email === user.email;

                    return (
                      <article className="review-item" key={review.id}>
                        <div className="review-item-header">
                          <div className="review-author-wrap">
                            {review.avatar ? (
                              <img src={review.avatar} alt={review.author} className="review-author-avatar" />
                            ) : (
                              <div className="review-author-fallback">
                                {review.author ? review.author.charAt(0).toUpperCase() : 'P'}
                              </div>
                            )}
                            <div>
                              <strong>{review.author}</strong>
                              {review.isGoogleUser && (
                                <span className="google-badge" style={{ marginLeft: 6, fontSize: 9, padding: '1px 5px' }}>
                                  Google
                                </span>
                              )}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span className="review-stars">
                              {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                            </span>
                            {isOwnReview && (
                              <button
                                className="review-delete-btn"
                                onClick={() => deleteReview(selected.id, review.id)}
                                title="Hapus ulasan saya"
                                aria-label="Hapus ulasan"
                              >
                                <Trash2 size={13} />
                              </button>
                            )}
                          </div>
                        </div>

                        {review.comment && <p>{review.comment}</p>}
                        <time dateTime={review.createdAt}>
                          {new Date(review.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </time>
                      </article>
                    );
                  })}

                  {selectedReviews.length === 0 && (
                    <p className="no-reviews">Belum ada ulasan untuk film ini. Jadilah yang pertama memberikan rating!</p>
                  )}
                </div>
              </section>
            </div>
          </section>
        </div>
      )}

      {/* Modal Dialog Login Akun Google */}
      <GoogleAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onSelectEmailAccount={(email) => { setAuthEmail(email); setIsEmailAuthOpen(true); }}
      />

      <EmailAuthModal
        isOpen={isEmailAuthOpen}
        initialEmail={authEmail}
        onClose={() => setIsEmailAuthOpen(false)}
        onLoginSuccess={(payload) => { setIsEmailAuthOpen(false); handleLoginSuccess(payload); }}
      />

      {/* Toast Notifikasi */}
      {notice && (
        <div className="toast">
          <Check size={16} />
          {notice}
        </div>
      )}
    </div>
  );
}

// Komponen Kartu Film dengan Tombol Simpan & Download
function MovieCard({ movie, index, isSaved, isDownloaded, downloadProgress, onOpen, onSave, onDownload }) {
  const posterUrl = sanitizeImageUrl(movie.image || movie.image_url || movie.poster || '', movie.title);

  return (
    <article className="movie-card" style={{ '--card-index': index }}>
      <button className="poster-button" onClick={() => onOpen(movie)} aria-label={`Lihat detail ${movie.title}`}>
        <div className="poster">
          <PosterImage
            src={posterUrl}
            alt={movie.title}
            className="poster-media-img"
            renderFallback={() => (
              <div className="poster-fallback-placeholder">
                <Film size={34} />
              </div>
            )}
          />
          <span className="poster-tag">
            {movie.category === 'Trending' ? 'TRENDING' : movie.category === 'New' ? 'BARU' : 'PILIHAN'}
          </span>
          {isDownloaded && (
            <span className="poster-offline-tag">
              <Check size={11} strokeWidth={3} /> OFFLINE
            </span>
          )}
          <span className="poster-play"><Play size={20} fill="currentColor" /></span>
          <span className="poster-title">{movie.title}</span>
        </div>
      </button>

      {downloadProgress && (
        <div style={{ marginTop: 6 }}>
          <div className="download-progress-bar-bg" style={{ height: 4 }}>
            <div
              className="download-progress-bar-fill"
              style={{ width: `${downloadProgress.percent}%` }}
            />
          </div>
        </div>
      )}

      <div className="movie-card-info">
        <div>
          <h3>{movie.title}</h3>
          <p>{movie.year} <span>•</span> {movie.genre}</p>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            className={`card-download-btn ${isDownloaded ? 'downloaded' : ''}`}
            onClick={() => onDownload(movie)}
            title={isDownloaded ? 'Sudah diunduh offline' : 'Download video offline'}
            aria-label={isDownloaded ? 'Sudah diunduh' : 'Download offline'}
          >
            {isDownloaded ? <Check size={15} /> : <Download size={15} />}
          </button>
          <button
            className={`save-button ${isSaved ? 'saved' : ''}`}
            onClick={() => onSave(movie)}
            aria-label={isSaved ? 'Hapus dari daftar saya' : 'Tambah ke daftar saya'}
            title={isSaved ? 'Hapus dari daftar saya' : 'Tambah ke daftar saya'}
          >
            {isSaved ? <Check size={17} /> : <Plus size={17} />}
          </button>
        </div>
      </div>

      <div className="card-bottom">
        <span className="card-rating">★ {movie.rating}</span>
        <span><Clock3 size={12} /> {movie.duration}</span>
      </div>
    </article>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
