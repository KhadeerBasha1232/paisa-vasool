export const paths = {
  home: "/",
  levels: "/levels",
  leaderboard: "/leaderboard",
  progress: "/jar",
  tools: "/tools",
  howItWorks: "/how-it-works",
  login: "/login",
  signup: "/signup",
  briefing: (level: string) => `/play/${level}`,
  call: (level: string) => `/play/${level}/call`,
  result: (level: string) => `/play/${level}/result`,
} as const
