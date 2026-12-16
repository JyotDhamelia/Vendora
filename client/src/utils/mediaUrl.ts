import { API_URL } from '../api/axiosClient';

export function getMediaUrl(
  path?: string | null,
  fallback = 'https://via.placeholder.com/400x300?text=No+Image'
): string {
  if (!path) {
    return fallback;
  }
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_URL}${normalized}`;
}
