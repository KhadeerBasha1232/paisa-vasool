export const endpoints = {
  health: "/health",
  me: "/auth/me",
  signUp: "/auth/signup",
  logIn: "/auth/login",
  logOut: "/auth/logout",
  briefing: (level: string, language: string) =>
    `/levels/${encodeURIComponent(level)}?language=${encodeURIComponent(language)}`,
  limits: "/limits",
  games: "/games",
  turns: (gameId: string) => `/games/${gameId}/turns`,
  reply: (gameId: string) => `/games/${gameId}/reply`,
  finish: (gameId: string) => `/games/${gameId}/finish`,
} as const
