import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { CallLimits } from "@/types/limits"
import type {
  Briefing,
  FinishResponse,
  LevelCard,
  Hint,
  LiveReply,
  LiveReplyPart,
  OwnSituation,
  PreparedReply,
  StartedGame,
  TurnResponse,
} from "@/types/game"

export interface PlayerTurn {
  /** Stays the same when a turn is sent again, so it can't count twice */
  id: string
  audio?: Blob
  text?: string
}

export interface NewGame {
  level: string
  language: string
  hard?: boolean
  own?: OwnSituation
  /** How the last call with this character went */
  /** Only in a party room */
  room?: string
  room_player?: string
  met?: "won" | "lost" | null
}

export const gameApi = {
  levels: (language: string, signal?: AbortSignal) =>
    api.get<LevelCard[]>(endpoints.levels(language), { signal }),
  limits: (level: string, signal?: AbortSignal) =>
    api.get<CallLimits>(endpoints.limits(level), { signal }),
  briefing: (level: string, language: string, signal?: AbortSignal) =>
    api.get<Briefing>(endpoints.briefing(level, language), { signal }),

  /** The home page's sample line. Its sound is recorded once per language. */
  sample: (language: string) => api.get<PreparedReply>(endpoints.sample(language)),

  start: (body: NewGame) => api.post<StartedGame>(endpoints.games, { body }),

  playTurn: (gameId: string, turn: PlayerTurn) => {
    const form = new FormData()
    form.append("turn_id", turn.id)
    if (turn.text) form.append("text", turn.text)
    if (turn.audio) form.append("audio", turn.audio, "turn")
    return api.post<TurnResponse>(endpoints.turns(gameId), { body: form })
  },

  /** Can be asked for while the turn is still being sent, which saves a round trip */
  reply: (gameId: string, turnId: string, signal?: AbortSignal) =>
    api.get<LiveReply>(endpoints.reply(gameId, turnId), { signal }),
  /** The same reply, with the voice arriving while it is made */
  replyStream: (gameId: string, turnId: string, signal?: AbortSignal) =>
    api.lines<LiveReplyPart>(endpoints.replyStream(gameId, turnId), { signal }),

  hint: (gameId: string) => api.post<Hint>(endpoints.hint(gameId)),

  finish: (gameId: string, action: "accept" | "hang_up") =>
    api.post<FinishResponse>(endpoints.finish(gameId), { body: { action } }),

  /** Adds a guest's finished game to the account that is now logged in */
  claim: (gameId: string) => api.post<void>(endpoints.claim(gameId)),
}
