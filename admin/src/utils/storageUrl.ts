import { getViteApiUrl } from '@/config/apiBaseUrl';

/**
 * Get the base API host without the /api/v1 suffix
 */
export const getApiBaseUrl = (): string => {
  return getViteApiUrl().replace(/\/api\/v1\/?$/, '');
};

/**
 * Get the full storage URL for a file path
 * @param path - The storage path (e.g., 'uploads/2025/01/image.jpg')
 * @returns Full URL to access the file
 */
export const getStorageUrl = (path: string): string => {
  if (!path) return '';
  const baseUrl = getApiBaseUrl();
  return `${baseUrl}/storage/${path}`;
};

