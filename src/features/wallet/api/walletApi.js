// #genai: Wallet Audit through the Express API.
import { apiClient } from '@/api/client';
import { endpoints } from '@/api/endpoints';

export function fetchAudit() {
  return apiClient.get(endpoints.wallet.audit);
}

/** `annualIncome`: whole rupees to set it, `null` to clear it, left out to keep what is saved. */
export function saveAudit({ monthly, payMix, annualIncome }) {
  return apiClient.put(endpoints.wallet.audit, { monthly, payMix, ...(annualIncome === undefined ? {} : { annualIncome }) });
}

/** Which card to use for which kind of spend. `409 AUDIT_INCOMPLETE` until the audit is saved. */
export function fetchCategorisation() {
  return apiClient.get(endpoints.wallet.categorisation);
}

export function answerFact({ conditionKey, value, cardId }) {
  return apiClient.put(endpoints.wallet.facts, { conditionKey, value, ...(cardId ? { cardId } : {}) });
}
