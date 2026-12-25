import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { LanguageCode } from "@/lib/languages"
import type { SecondTry } from "@/types/game"
import type { Bill, ScamCheck, Translation } from "@/types/tools"

export interface VoiceRequest {
  recording: Blob
  level: string
  move: string
  language: LanguageCode
}

function form(values: Record<string, string | Blob>) {
  const data = new FormData()
  for (const [name, value] of Object.entries(values)) {
    if (typeof value === "string") data.append(name, value)
    else data.append(name, value, name)
  }
  return data
}

export const toolsApi = {
  /** One line said again after a call. The score doesn't change. */
  sayAgain: ({ recording, ...line }: VoiceRequest) =>
    api.post<SecondTry>(endpoints.sayAgain, { body: form({ audio: recording, ...line }) }),

  checkMessage: (message: { text: string } | { picture: Blob }) =>
    api.post<ScamCheck>(endpoints.scamCheck, { body: form({ ...message }) }),

  writeMessage: (audio: Blob, language: LanguageCode) =>
    api.post<{ text: string }>(endpoints.message, { body: form({ audio, language }) }),

  translate: (text: string, source: LanguageCode, target: LanguageCode) =>
    api.post<Translation>(endpoints.translate, { body: { text, source, target } }),

  readBill: (picture: Blob) => api.post<Bill>(endpoints.bill, { body: form({ picture }) }),

  /** The line to read aloud before a voice can be used */
  permissionLine: (language: LanguageCode, signal?: AbortSignal) =>
    api.get<{ text: string }>(endpoints.permissionLine(language), { signal }),

  /** One of our lines, as base64 MP3 in the voice from the recording */
  hearYourself: ({ recording, ...line }: VoiceRequest) =>
    api.post<{ audio: string }>(endpoints.voice, { body: form({ audio: recording, ...line }) }),
}
