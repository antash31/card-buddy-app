// #genai: Wallet Audit through the Express API.
import { apiClient } from '@/api/client';
import { endpoints } from '@/api/endpoints';

export function fetchAudit() {
  return apiClient.get(endpoints.wallet.audit);
}

export function saveAudit({ monthly, payMix }) {
  return apiClient.put(endpoints.wallet.audit, { monthly, payMix });
}

export function answerFact({ conditionKey, value, cardId }) {
  return apiClient.put(endpoints.wallet.facts, { conditionKey, value, ...(cardId ? { cardId } : {}) });
}
