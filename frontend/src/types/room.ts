export interface RoomPlayer {
  name: string
  gained: number
  percent: number
  turns: number
  /** Their last turn won something */
  good_move: boolean
  done: boolean
}

export interface Room {
  code: string
  level: string
  language: string
  stage: "lobby" | "playing" | "over"
  seconds_left: number
  /** The leader first */
  players: RoomPlayer[]
}
