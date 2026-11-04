// #genai: Every auth network call the app makes.
//
// The app never talks to Supabase Auth directly — the Express API proxies it, so credential
// handling, rate limiting and error shaping all live in one auditable place.
import { apiClient } from '@/api/client';
import { endpoints } from '@/api/endpoints';

export function signUp({ email, password, fullName }) {
  return apiClient.post(endpoints.auth.signUp, { email, password, fullName }, { skipAuth: true });
}

export function signIn({ email, password }) {
  return apiClient.post(endpoints.auth.signIn, { email, password }, { skipAuth: true });
}

export function signOut() {
  return apiClient.post(endpoints.auth.signOut);
}

export function fetchCurrentUser() {
  return apiClient.get(endpoints.auth.me);
}

export function forgotPassword(email) {
  return apiClient.post(endpoints.auth.forgotPassword, { email }, { skipAuth: true });
}

export function updatePassword(password) {
  return apiClient.post(endpoints.auth.updatePassword, { password });
}
