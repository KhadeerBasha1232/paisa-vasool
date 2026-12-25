import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { CallLimits } from "@/types/limits"
import type {
  Briefing,
  FinishResponse,
  LevelCard,
  LiveReply,
  StartedGame,
  TurnResponse,
} from "@/types/game"

export interface PlayerTurn {
  /** Stays the same when a turn is sent again, so it can't count twice */
  id: string
  audio?: Blob
  text?: string
}

export const gameApi = {
  levels: (language: string, signal?: AbortSignal) =>
    api.get<LevelCard[]>(endpoints.levels(language), { signal }),
  limits: (level: string, signal?: AbortSignal) =>
    api.get<CallLimits>(endpoints.limits(level), { signal }),
  briefing: (level: string, language: string, signal?: AbortSignal) =>
    api.get<Briefing>(endpoints.briefing(level, language), { signal }),

  start: (level: string, language: string) =>
    api.post<StartedGame>(endpoints.games, { body: { level, language } }),

  playTurn: (gameId: string, turn: PlayerTurn) => {
    const form = new FormData()
    form.append("turn_id", turn.id)
    if (turn.text) form.append("text", turn.text)
    if (turn.audio) form.append("audio", turn.audio, "turn")
    return api.post<TurnResponse>(endpoints.turns(gameId), { body: form })
  },

  reply: (gameId: string) => api.get<LiveReply>(endpoints.reply(gameId)),

  finish: (gameId: string, action: "accept" | "hang_up") =>
    api.post<FinishResponse>(endpoints.finish(gameId), { body: { action } }),

  /** Adds a guest's finished game to the account that is now logged in */
  claim: (gameId: string) => api.post<void>(endpoints.claim(gameId)),
}
