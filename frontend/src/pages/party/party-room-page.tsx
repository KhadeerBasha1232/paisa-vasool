import { useState } from "react"
import { RiFileCopyLine, RiPlayFill, RiTrophyFill } from "@remixicon/react"
import { useParams } from "react-router"
import { toast } from "sonner"

import { CharacterAvatar } from "@/components/characters/character-avatar"
import { CoinRain } from "@/components/coin-rain"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { useCopy } from "@/hooks/use-copy"
import { useLanguage } from "@/hooks/use-language"
import { useRoom } from "@/hooks/use-room"
import { roomApi } from "@/lib/api/room-api"
import { formatRupees } from "@/lib/format-rupees"
import { roomSeat } from "@/lib/room-seat"
import { toolErrorKey } from "@/lib/tool-error"
import { LiveBoard } from "@/pages/party/components/live-board"
import { paths } from "@/routes/paths"

function clock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`
}

/** The big screen: the code, then everyone's money moving live, then the winner. */
export default function PartyRoomPage() {
  const { t } = useLanguage()
  const copy = useCopy()
  const { code = "" } = useParams()
  const room = useRoom(code)
  const [starting, setStarting] = useState(false)
  const host = roomSeat.hostOf(code)

  if (room === "gone") {
    return (
      <main className="mx-auto flex max-w-md flex-col items-center gap-5 px-5 py-20 text-center">
        <p className="text-xl">{t("partyEnded")}</p>
        <PillLink to={paths.party}>{t("partyHost")}</PillLink>
      </main>
    )
  }
  if (!room) {
    return (
      <main className="mx-auto w-full max-w-3xl px-5 pt-10">
        <div className="h-96 animate-pulse rounded-xl border bg-secondary/60" />
      </main>
    )
  }

  const start = async () => {
    if (!host) return
    setStarting(true)
    try {
      await roomApi.start(code, host)
    } catch (error) {
      toast.error(t(toolErrorKey(error)))
      setStarting(false)
    }
  }
  const joinLink = `${window.location.origin}${paths.partyJoin(code)}`
  const winner = room.players[0]

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col items-center gap-7 px-5 pt-4 pb-16 lg:pt-8">
      {room.stage === "over" && winner?.gained > 0 && <CoinRain />}
      <CharacterAvatar
        character={room.level}
        mood={room.stage === "lobby" ? "warm" : room.stage === "playing" ? "annoyed" : "hurt"}
        alive
        className="size-36 ring-4 ring-white/70 sm:size-48"
      />

      {room.stage === "lobby" && (
        <>
          <section className="flex w-full flex-col items-center gap-2 rounded-xl bg-primary p-7 text-center text-primary-foreground">
            <p className="opacity-80">{t("partyCode")}</p>
            <p className="heading text-6xl tracking-widest tabular-nums sm:text-8xl">{code}</p>
            <p className="text-lg break-all">
              {t("partyJoinAt", { address: `${window.location.host}${paths.partyJoin()}` })}
            </p>
            <PillButton tone="light" className="mt-2" onClick={() => void copy(joinLink)}>
              <RiFileCopyLine /> {t("partyCopy")}
            </PillButton>
          </section>
          <p className="font-medium" role="status">
            {t("partyPlayers", { count: room.players.length })}
          </p>
          {room.players.length === 0 ? (
            <p className="text-muted-foreground">{t("partyNobody")}</p>
          ) : (
            <ul className="flex flex-wrap justify-center gap-2.5">
              {room.players.map(({ name }) => (
                <li
                  key={name}
                  className="animate-pop rounded-lg border bg-card px-4 py-2 text-xl font-semibold"
                >
                  {name}
                </li>
              ))}
            </ul>
          )}
          {host && (
            <PillButton
              className="min-h-14 px-8 text-lg"
              disabled={starting || room.players.length === 0}
              onClick={() => void start()}
            >
              <RiPlayFill /> {t("partyStart")}
            </PillButton>
          )}
        </>
      )}

      {room.stage === "playing" && (
        <>
          <p className="heading text-5xl tabular-nums" role="timer">
            {t("partyTime", { time: clock(room.seconds_left) })}
          </p>
          <LiveBoard players={room.players} />
          <p className="text-center text-sm text-muted-foreground">{t("partyRule")}</p>
        </>
      )}

      {room.stage === "over" && (
        <>
          <header className="flex animate-pop flex-col items-center gap-2 text-center">
            <RiTrophyFill className="size-14 text-[#e59a0c]" />
            <p className="text-lg">{t("partyOver")}</p>
            {winner && (
              <h1 className="heading text-4xl sm:text-5xl">
                {t("partyWinner", { name: winner.name, amount: formatRupees(winner.gained) })}
              </h1>
            )}
          </header>
          <LiveBoard players={room.players} />
          <PillLink to={paths.party} className="min-h-13 text-lg">
            {t("partyAgain")}
          </PillLink>
        </>
      )}
    </main>
  )
}
