export interface Account {
  username: string
  total_saved: number
  games_played: number
  /** Best percentage for each level played */
  best_percent: Record<string, number>
}
