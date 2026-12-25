import { useEffect, useState } from "react"
import { RiPhoneFill } from "@remixicon/react"
import { useNavigate } from "react-router"

import { UnknownAvatar } from "@/components/characters/unknown-avatar"
import { useLanguage } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"
import { audioPlayer } from "@/lib/audio-player"
import { paths } from "@/routes/paths"

const SEEN_KEY = "paisa-vasool-unknown-call"
const DELAY_MS = 7000

/** Once per visit, an unknown number rings after a game. It leads to the scam level. */
export function IncomingCall() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const levels = useLevels()
  const [ringing, setRinging] = useState(false)
  const scam = Array.isArray(levels) && levels.find((level) => level.kind === "scam")

  useEffect(() => {
    if (sessionStorage.getItem(SEEN_KEY)) return
    const timer = setTimeout(() => {
      sessionStorage.setItem(SEEN_KEY, "yes")
      setRinging(true)
      audioPlayer.ring()
      navigator.vibrate?.([300, 200, 300])
    }, DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!ringing || !scam) return null
  const round =
    "grid size-11 shrink-0 place-items-center rounded-full transition hover:brightness-110 active:scale-90"
  return (
    <aside
      role="alertdialog"
      aria-label={t("incomingCall")}
      className="fixed inset-x-4 top-4 z-40 mx-auto flex max-w-md animate-pop items-center gap-3 rounded-xl bg-[#171927] p-3 text-white shadow-sm"
    >
      <UnknownAvatar className="size-12 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">{scam.name}</p>
        <p className="truncate text-sm opacity-75">
          {t("incomingCall")} · {t("practiceCall")}
        </p>
      </div>
      <button
        type="button"
        aria-label={t("decline")}
        onClick={() => setRinging(false)}
        className={`${round} bg-destructive`}
      >
        <RiPhoneFill className="size-5 rotate-135" />
      </button>
      <button
        type="button"
        aria-label={t("pickUp")}
        onClick={() => void navigate(paths.briefing(scam.id))}
        className={`${round} animate-ring bg-gain`}
      >
        <RiPhoneFill className="size-5" />
      </button>
    </aside>
  )
}
