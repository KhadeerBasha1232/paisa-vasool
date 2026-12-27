import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { LanguageCode } from "@/lib/languages"
import type { CaseDraft, CasePlan, PlanRequest, ResearchBrief } from "@/types/case"
import type { Evidence } from "@/types/tools"

export const caseApi = {
  /** Fills in the case from what the player said or typed */
  understand: (story: string | Blob, language: LanguageCode) => {
    const body = new FormData()
    body.append("language", language)
    if (typeof story === "string") body.append("text", story)
    else body.append("audio", story, "story")
    return api.post<CaseDraft>(endpoints.caseUnderstand, { body })
  },

  /** What was offered, agreed, promised or paid. The player decides what is right. */
  readEvidence: (
    proof: { text: string } | { audio: Blob } | { picture: Blob },
    language: LanguageCode
  ) => {
    const body = new FormData()
    body.append("language", language)
    for (const [name, value] of Object.entries(proof) as [string, string | Blob][]) {
      if (typeof value === "string") body.append(name, value)
      else body.append(name, value, name)
    }
    return api.post<Evidence>(endpoints.caseEvidence, { body })
  },

  plan: (body: PlanRequest) => api.post<CasePlan>(endpoints.casePlan, { body }),

  /** Null while the pages are still being read. Ask again in a few seconds */
  research: (problem: string, language: LanguageCode) =>
    api.post<{ brief: ResearchBrief | null }>(endpoints.caseResearch, {
      body: { problem, language },
    }),
}
