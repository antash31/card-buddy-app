// #genai: Loyalty tracker through the Express API. Every call returns the whole recomputed overview.
import { apiClient } from '@/api/client';
import { endpoints } from '@/api/endpoints';

export function fetchLoyalty() {
  return apiClient.get(endpoints.loyalty.overview);
}

/** `progress` is a number or null (not entered). */
export function saveMembership({ programId, tierId, progress }) {
  return apiClient.put(endpoints.loyalty.membership(programId), { tierId, progress });
}

export function removeMembership(programId) {
  return apiClient.delete(endpoints.loyalty.membership(programId));
}
