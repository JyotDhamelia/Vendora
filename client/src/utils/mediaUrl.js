import { API_URL } from '../api/axiosClient';

/**
 * Resolve a product/shop image path to a full URL.
 * @param {string} path - Relative or absolute image path
 * @param {string} fallback - Fallback image URL if path is missing
 * @returns {string} Resolved URL
 */
export function getMediaUrl(path, fallback = 'https://via.placeholder.com/400x300?text=No+Image') {
  if (!path) {
    return fallback;
  }
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_URL}${normalized}`;
}
