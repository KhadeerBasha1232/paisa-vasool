export interface Challenge {
  /** The level everyone plays today */
  level: string
  seconds_left: number
}

export interface TodayRow {
  username: string
  percent: number
  turns: number
  gained: number
}

export interface AllTimeRow {
  username: string
  points: number
}

export interface Leaderboard {
  challenge: Challenge
  today: TodayRow[]
  all_time: AllTimeRow[]
  /** The logged-in player's place in the all-time table */
  my_rank: number | null
}
