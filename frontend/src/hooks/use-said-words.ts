import { useLocation } from "react-router"

/** What the player said to Ask Paisa before it opened this page. */
export function useSaidWords() {
  const state: unknown = useLocation().state
  if (state && typeof state === "object" && "words" in state) {
    return typeof state.words === "string" ? state.words : ""
  }
  return ""
}
