import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { LiveCallInfo, LiveCallResult, LiveEnding, LiveLine } from "@/types/live-call"

export const liveCallApi = {
  about: (signal?: AbortSignal) => api.get<LiveCallInfo>(endpoints.liveCalls, { signal }),
  start: () => api.post<{ id: string }>(endpoints.liveCalls),
  finish: (id: string, endedBy: LiveEnding, lines: LiveLine[]) =>
    api.post<LiveCallResult>(endpoints.liveCallFinish(id), {
      body: { ended_by: endedBy, lines },
    }),
}
