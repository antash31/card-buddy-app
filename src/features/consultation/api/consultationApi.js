// #genai: 1:1 consultations through the Express API. Every call returns the whole recomputed overview.
import { apiClient } from '@/api/client';
import { endpoints } from '@/api/endpoints';

export function fetchConsultations() {
  return apiClient.get(endpoints.consultations.root);
}

/** `{ topic, preferredDate, preferredSlot, note }`; `note` is a string or null. */
export function requestConsultation(input) {
  return apiClient.post(endpoints.consultations.root, input);
}

export function cancelConsultation(consultationId) {
  return apiClient.patch(endpoints.consultations.cancel(consultationId));
}
