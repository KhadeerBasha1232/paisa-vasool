import type { TextKey } from "@/hooks/use-language"
import { ApiError } from "@/lib/api/api-error"

/** The message to show when a tool fails. `unusable` is for input that couldn't be used. */
export function toolErrorKey(error: unknown, unusable: TextKey = "toolFailed"): TextKey {
  if (!(error instanceof ApiError)) return "toolFailed"
  if (error.status === 403) return "toolGuestLimit"
  if (error.status === 429) return "toolLimit"
  if ([413, 415, 422].includes(error.status)) return unusable
  return "toolFailed"
}
