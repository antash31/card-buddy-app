// #genai: Card Lab through the Express API.
import { apiClient } from '@/api/client';
import { endpoints } from '@/api/endpoints';

export function fetchCardLab() {
  return apiClient.get(endpoints.cardLab.overview);
}

/** How one card earns, its limits, what earns nothing, how points are spent, and its other charges. */
export function fetchCardDetails(userCardId) {
  return apiClient.get(endpoints.cardLab.details(userCardId));
}

/** The card's most recent tracked transactions (the API returns at most 10). */
export function fetchCardTransactions(userCardId) {
  return apiClient.get(endpoints.userCards.transactions(userCardId), { params: { limit: 10 } });
}
