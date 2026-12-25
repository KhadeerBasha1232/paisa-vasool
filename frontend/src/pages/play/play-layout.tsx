import { Outlet, useParams } from "react-router"

import { GameProvider } from "@/pages/play/components/game-provider"

/** Keeps one game alive across the briefing, call and result screens. */
export default function PlayLayout() {
  const { level = "landlord" } = useParams()
  return (
    <GameProvider key={level} level={level}>
      <Outlet />
    </GameProvider>
  )
}
