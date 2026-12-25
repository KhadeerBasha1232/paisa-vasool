import { Outlet } from "react-router"

import { GameProvider } from "@/pages/play/components/game-provider"

/** Keeps one game alive across the briefing, call and result screens. */
export default function PlayLayout() {
  return (
    <GameProvider level="landlord">
      <Outlet />
    </GameProvider>
  )
}
