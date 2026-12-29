import { useEffect, useState, type FormEvent } from "react"
import { RiArrowRightLine, RiLoader4Line } from "@remixicon/react"
import { useNavigate, useSearchParams } from "react-router"
import { toast } from "sonner"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { PillButton } from "@/components/pill-button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { useRoom } from "@/hooks/use-room"
import { ApiError } from "@/lib/api/api-error"
import { roomApi } from "@/lib/api/room-api"
import { audioPlayer } from "@/lib/audio-player"
import { errorKey } from "@/lib/error-key"
import { isLanguage } from "@/lib/languages"
import { roomSeat } from "@/lib/room-seat"
import { paths } from "@/routes/paths"

const problems: Partial<Record<number, TextKey>> = {
  404: "partyBadCode",
  409: "partyFull",
  422: "partyBadName",
}

/** A phone's side of the party: enter the code, wait, then talk. */
export default function JoinPage() {
  const { t, setLanguage } = useLanguage()
  const navigate = useNavigate()
  const [search] = useSearchParams()
  const [code, setCode] = useState(() => (search.get("code") ?? "").replace(/\D/g, "").slice(0, 6))
  const [name, setName] = useState("")
  const [busy, setBusy] = useState(false)
  const [joined, setJoined] = useState("")
  const room = useRoom(joined)
  const level = room && room !== "gone" && room.stage === "playing" ? room.level : null

  useEffect(() => {
    if (level) void navigate(paths.partyCall(level), { replace: true })
  }, [level, navigate])

  const join = async (event: FormEvent) => {
    event.preventDefault()
    audioPlayer.unlock()
    setBusy(true)
    try {
      const { level: chosen, language } = await roomApi.see(code)
      const { player } = await roomApi.join(code, name.trim())
      if (!isLanguage(language)) throw new Error("Unknown language")
      roomSeat.keep({ code, player, level: chosen, language })
      setLanguage(language)
      setJoined(code)
    } catch (error) {
      const known = error instanceof ApiError ? problems[error.status] : undefined
      toast.error(t(known ?? errorKey(error)))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-5 pt-6 pb-16">
      <h1 className="heading text-center text-4xl">{t("partyJoin")}</h1>
      {joined ? (
        <section
          role="status"
          className="flex animate-pop flex-col items-center gap-5 rounded-xl bg-primary p-8 text-center text-primary-foreground"
        >
          <CharacterAvatar
            character={(room !== "gone" && room?.level) || "landlord"}
            mood="warm"
            alive
            className="size-36"
          />
          <p className="text-xl leading-relaxed">
            {t(room === "gone" ? "partyEnded" : "partyWaiting")}
          </p>
        </section>
      ) : (
        <form
          onSubmit={(event) => void join(event)}
          className="flex flex-col gap-5 rounded-xl border bg-card p-5"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="room-code">{t("partyYourCode")}</Label>
            <Input
              id="room-code"
              inputMode="numeric"
              autoComplete="off"
              value={code}
              className="h-16 text-center text-3xl tracking-widest tabular-nums md:text-3xl"
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="room-name">{t("partyYourName")}</Label>
            <Input
              id="room-name"
              value={name}
              maxLength={20}
              autoComplete="nickname"
              className="h-12 text-lg"
              onChange={(event) => setName(event.target.value)}
            />
          </div>
          <PillButton
            type="submit"
            className="min-h-14 text-lg"
            disabled={busy || code.length !== 6 || !name.trim()}
          >
            {busy && <RiLoader4Line className="animate-spin" />} {t("partyEnter")}{" "}
            <RiArrowRightLine />
          </PillButton>
        </form>
      )}
    </main>
  )
}
