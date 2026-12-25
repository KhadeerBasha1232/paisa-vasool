import { api } from "@/lib/api/api-client"
import { endpoints } from "@/lib/api/endpoints"
import type { LanguageCode } from "@/lib/languages"
import type { CaseDraft, CasePlan, PlanRequest } from "@/types/case"

export const caseApi = {
  /** Fills in the case from what the player said or typed */
  understand: (story: string | Blob, language: LanguageCode) => {
    const body = new FormData()
    body.append("language", language)
    if (typeof story === "string") body.append("text", story)
    else body.append("audio", story, "story")
    return api.post<CaseDraft>(endpoints.caseUnderstand, { body })
  },

  plan: (body: PlanRequest) => api.post<CasePlan>(endpoints.casePlan, { body }),
}
