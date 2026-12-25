import { useNavigate } from "react-router"

import { cases, emptyDraft } from "@/lib/cases"
import { paths } from "@/routes/paths"
import type { CaseDraft } from "@/types/case"

/** Opens My Case with whatever another tool already knows. */
export function useStartCase() {
  const navigate = useNavigate()
  return (draft: Partial<CaseDraft>) => {
    const id = cases.add({ ...emptyDraft, ...draft })
    void navigate(paths.case(id, "check"))
  }
}
