// #genai: Best use of points through the Express API (read-only).
import { apiClient } from '@/api/client';
import { endpoints } from '@/api/endpoints';

export function fetchBestPoints() {
  return apiClient.get(endpoints.bestPoints.overview);
}
