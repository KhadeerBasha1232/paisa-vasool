export const paths = {
  home: "/",
  levels: "/levels",
  leaderboard: "/leaderboard",
  progress: "/jar",
  tools: "/tools",
  cases: "/case",
  case: (id: string, step?: string) => `/case/${id}${step ? `?step=${step}` : ""}`,
  cueCard: (id: string) => `/case/${id}/cue`,
  /** The rehearsal, with the player's own case */
  rehearse: (id: string) => `/play/own?case=${id}`,
  howItWorks: "/how-it-works",
  login: "/login",
  signup: "/signup",
  briefing: (level: string) => `/play/${level}`,
  call: (level: string) => `/play/${level}/call`,
  result: (level: string) => `/play/${level}/result`,
} as const
