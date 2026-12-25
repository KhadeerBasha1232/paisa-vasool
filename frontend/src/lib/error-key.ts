import type { TextKey } from "@/hooks/use-language"
import { ApiError, SERVER_UNREACHABLE_STATUS } from "@/lib/api/api-error"

/** What to tell the player when a request fails, in their own language. */
export function errorKey(error: unknown): TextKey {
  if (!(error instanceof ApiError)) return "errorGeneral"
  switch (error.status) {
    case SERVER_UNREACHABLE_STATUS:
      return "errorOffline"
    case 403:
      return "guestLimit"
    case 404:
    case 409:
      return "errorEnded"
    case 424:
      return "errorModels"
    case 429:
      return "memberLimit"
    default:
      return "errorGeneral"
  }
}
