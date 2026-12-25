import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { LanguageCode } from "@/lib/languages"
import type { Room } from "@/types/room"

export const roomApi = {
  open: (level: string, language: LanguageCode) =>
    api.post<{ code: string; host: string }>(endpoints.rooms, { body: { level, language } }),
  see: (code: string, signal?: AbortSignal) => api.get<Room>(endpoints.room(code), { signal }),
  join: (code: string, name: string) =>
    api.post<{ player: string }>(endpoints.roomJoin(code), { body: { name } }),
  start: (code: string, host: string) =>
    api.post<Room>(endpoints.roomStart(code), { body: { host } }),
}
