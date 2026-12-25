import { useState } from "react"
import { RiArrowRightLine, RiLoader4Line } from "@remixicon/react"
import { useNavigate } from "react-router"
import { toast } from "sonner"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { Ornament } from "@/components/ornament"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { useLevels } from "@/hooks/use-levels"
import { roomApi } from "@/lib/api/room-api"
import { roomSeat } from "@/lib/room-seat"
import { toolErrorKey } from "@/lib/tool-error"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

/** Choose who everyone will face, and open a room for the big screen. */
export default function PartyPage() {
  const { t, language } = useLanguage()
  const navigate = useNavigate()
  const levels = useLevels()
  const [level, setLevel] = useState("landlord")
  const [busy, setBusy] = useState(false)
  const choices = Array.isArray(levels)
    ? levels.filter(({ kind, is_duo: isDuo }) => kind === "negotiation" && !isDuo)
    : []

  const open = async () => {
    setBusy(true)
    try {
      const { code, host } = await roomApi.open(level, language)
      roomSeat.keepHost(code, host)
      void navigate(paths.partyRoom(code))
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col items-center gap-7 px-5 pt-4 pb-16 lg:pt-10">
      <header className="flex animate-rise-in flex-col items-center gap-3 text-center">
        <Ornament className="text-white" />
        <h1 className="heading text-4xl sm:text-5xl">{t("partyTitle")}</h1>
        <p className="max-w-xl text-lg leading-relaxed text-balance">{t("partyText")}</p>
        <PillLink to={paths.partyJoin()} tone="light" className="mt-1">
          {t("partyJoin")} <RiArrowRightLine />
        </PillLink>
      </header>
      <section className="flex w-full flex-col gap-4 rounded-xl border bg-card p-5 sm:p-7">
        <h2 className="heading text-2xl">{t("partyWho")}</h2>
        <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
          {choices.map(({ id, name }) => (
            <li key={id}>
              <button
                type="button"
                aria-pressed={level === id}
                onClick={() => setLevel(id)}
                className={cn(
                  "flex h-full w-full flex-col items-center gap-1.5 rounded-lg border p-2.5 text-center text-sm leading-tight transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  level === id ? "border-saffron bg-[#fff8f0] font-semibold" : "hover:bg-secondary"
                )}
              >
                <CharacterAvatar
                  character={id}
                  mood={level === id ? "happy" : "warm"}
                  className="size-16 sm:size-20"
                />
                <span className="max-w-full break-words">{name}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="text-sm leading-relaxed text-muted-foreground">{t("partyRule")}</p>
        <PillButton className="h-14 text-lg" disabled={busy} onClick={() => void open()}>
          {busy && <RiLoader4Line className="animate-spin" />} {t("partyOpen")}{" "}
          <RiArrowRightLine />
        </PillButton>
        <p className="text-sm text-muted-foreground">{t("partyPrivacy")}</p>
      </section>
    </main>
  )
}
