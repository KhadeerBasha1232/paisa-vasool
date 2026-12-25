export const paths = {
  home: "/",
  levels: "/levels",
  leaderboard: "/leaderboard",
  login: "/login",
  signup: "/signup",
  briefing: (level: string) => `/play/${level}`,
  call: (level: string) => `/play/${level}/call`,
  result: (level: string) => `/play/${level}/result`,
} as const
