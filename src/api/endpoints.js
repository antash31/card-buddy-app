// #genai: One place to see every backend route the app depends on.
export const endpoints = {
  health: '/health',
  healthReady: '/health/ready',

  auth: {
    signUp: '/auth/sign-up',
    signIn: '/auth/sign-in',
    signOut: '/auth/sign-out',
    refresh: '/auth/refresh',
    me: '/auth/me',
    forgotPassword: '/auth/forgot-password',
    updatePassword: '/auth/password',
  },

  profile: {
    root: '/profile',
    onboarding: '/profile/onboarding',
    onboardingIdentity: '/profile/onboarding/identity',
    onboardingFinancial: '/profile/onboarding/financial',
    onboardingGoal: '/profile/onboarding/goal',
  },

  cards: {
    search: '/cards',
  },

  userCards: {
    root: '/user-cards',
    remove: (userCardId) => `/user-cards/${userCardId}/remove`,
    transactions: (userCardId) => `/user-cards/${userCardId}/transactions`,
  },

  wallet: {
    status: '/wallet/status',
    audit: '/wallet/audit',
    categorisation: '/wallet/categorisation',
    facts: '/wallet/facts',
  },

  creditHealth: {
    overview: '/credit-health',
    card: (userCardId) => `/credit-health/cards/${userCardId}`,
  },

  pointsBank: {
    overview: '/points-bank',
    balance: (userCardId) => `/points-bank/cards/${userCardId}/balance`,
  },

  // best-use-of-points feature
  bestPoints: {
    overview: '/best-points',
  },

  // consultation feature
  consultations: {
    root: '/consultations',
    cancel: (consultationId) => `/consultations/${consultationId}/cancel`,
  },

  // loyalty-tracker feature
  loyalty: {
    overview: '/loyalty',
    membership: (programId) => `/loyalty/memberships/${programId}`,
  },

  cardLab: {
    overview: '/card-lab',
    details: (userCardId) => `/card-lab/cards/${userCardId}/details`,
  },

  recommendations: {
    root: '/recommendations',
    form: '/recommendations/form',
    preview: '/recommendations/preview',
  },
};
