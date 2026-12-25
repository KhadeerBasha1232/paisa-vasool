export const endpoints = {
  health: "/health",
  me: "/auth/me",
  signUp: "/auth/signup",
  logIn: "/auth/login",
  logOut: "/auth/logout",
  briefing: (level: string, language: string) =>
    `/levels/${encodeURIComponent(level)}?language=${encodeURIComponent(language)}`,
  levels: (language: string) => `/levels?language=${encodeURIComponent(language)}`,
  challenge: "/challenge",
  leaderboard: "/leaderboard",
  limits: (level: string) => `/limits?level=${encodeURIComponent(level)}`,
  games: "/games",
  turns: (gameId: string) => `/games/${gameId}/turns`,
  reply: (gameId: string) => `/games/${gameId}/reply`,
  finish: (gameId: string) => `/games/${gameId}/finish`,
  claim: (gameId: string) => `/games/${gameId}/claim`,
} as const
