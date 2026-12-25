import { useNavigate } from "react-router"

import { useGame, type CallOptions } from "@/pages/play/hooks/use-game"
import { paths } from "@/routes/paths"

/** Starts the call and opens the call screen once it has connected. */
export function useStartCall() {
  const { level, phase, startCall } = useGame()
  const navigate = useNavigate()
  return {
    connecting: phase === "connecting",
    start: async (options?: CallOptions) => {
      if (await startCall(options)) void navigate(paths.call(level))
    },
  }
}
