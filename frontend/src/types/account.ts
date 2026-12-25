export type BadgeId =
  | "first_deal"
  | "quick_talker"
  | "top_deal"
  | "tough_cookie"
  | "boss_beater"
  | "scam_proof"
  | "many_tongues"
  | "regular"
  | "champion"

export interface Account {
  username: string
  total_saved: number
  games_played: number
  /** Best percentage for each level played */
  best_percent: Record<string, number>
  points: number
  /** Days played in a row */
  streak: number
  badges: BadgeId[]
}
