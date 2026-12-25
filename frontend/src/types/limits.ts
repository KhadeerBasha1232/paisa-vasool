export interface CallLimits {
  calls_left: number
  /** How many calls a day a logged-in player gets */
  member_calls: number
  /** Opened the judge link, which has its own allowance */
  judge: boolean
}
