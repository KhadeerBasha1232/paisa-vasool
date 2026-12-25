import { useState } from "react"
import { RiKeyboardLine, RiMicLine, RiPhoneFill, RiRefreshLine } from "@remixicon/react"
import { Navigate } from "react-router"

import { LandlordAvatar } from "@/components/landlord-avatar"
import { PillButton } from "@/components/pill-button"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { Conversation } from "@/pages/play/components/conversation"
import { FactList } from "@/pages/play/components/fact-list"
import { OfferDisplay } from "@/pages/play/components/offer-display"
import { PatienceBar } from "@/pages/play/components/patience-bar"
import { TalkButton } from "@/pages/play/components/talk-button"
import { TextTurnForm } from "@/pages/play/components/text-turn-form"
import { VoiceOrb } from "@/pages/play/components/voice-orb"
import { useBriefing } from "@/pages/play/hooks/use-briefing"
import { useGame, type Phase } from "@/pages/play/hooks/use-game"
import { paths } from "@/routes/paths"

const phaseText: Record<Phase, TextKey> = {
  idle: "connecting",
  connecting: "connecting",
  speaking: "speaking",
  your_turn: "yourTurn",
  recording: "listening",
  thinking: "thinking",
  ended: "thinking",
}

export default function CallPage() {
  const { t } = useLanguage()
  const game = useGame()
  const briefing = useBriefing("landlord")
  const [typing, setTyping] = useState(!game.micReady)
  const { phase, state } = game

  if (game.result) return <Navigate to={paths.landlordResult} replace />
  if (!state || phase === "idle") return <Navigate to={paths.landlord} replace />

  const isFinalOffer = state.status === "final_offer"
  const canTalk =
    state.status === "active" && ["your_turn", "speaking", "recording"].includes(phase)
  const canFinish = phase === "your_turn" || phase === "speaking"

  return (
    <main className="mx-auto grid h-svh w-full max-w-6xl grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-4 overflow-hidden px-5 py-4 lg:grid-cols-2 lg:grid-rows-1 lg:gap-10 lg:p-8">
      <section className="relative isolate flex min-w-0 flex-col items-center gap-3 lg:justify-center lg:gap-8 lg:overflow-hidden lg:rounded-xl lg:border lg:bg-card lg:p-8">
        <header className="flex w-full items-center justify-between gap-3 lg:absolute lg:inset-x-0 lg:top-0 lg:p-6">
          <PatienceBar label={t("patience")} value={state.patience} max={state.max_patience} />
          <PillButton
            tone="danger"
            className="h-10 px-4 text-sm"
            disabled={!canFinish}
            onClick={() => game.finish("hang_up")}
          >
            <RiPhoneFill className="size-4 rotate-135" /> {t("hangUp")}
          </PillButton>
        </header>

        <VoiceOrb
          mood={state.mood}
          listening={phase === "recording"}
          className="mt-4 size-32 lg:mt-0 lg:size-72 [@media(max-height:680px)]:size-20"
        >
          <LandlordAvatar mood={state.mood} className="size-full" />
        </VoiceOrb>

        <p className="mt-2 text-sm font-medium lg:mt-4 lg:text-base" role="status">
          {briefing && `${briefing.character.name} · `}
          {t(phaseText[phase])}
        </p>

        <OfferDisplay
          label={t("offer")}
          offer={state.offer}
          goodMoves={game.goodMoves}
          goodMoveLabel={t("goodMove")}
        />
      </section>

      <section className="flex min-h-0 min-w-0 flex-col gap-4">
        <Conversation
          messages={game.messages}
          characterName={briefing?.character.name ?? ""}
          playerName={t("you")}
          className="min-h-0 flex-1"
        />

        {briefing && (
          <details className="shrink-0 rounded-lg border bg-card px-4 py-3">
            <summary className="cursor-pointer font-medium">{t("facts")}</summary>
            <FactList facts={briefing.facts} className="mt-3 max-h-52 overflow-y-auto text-sm" />
          </details>
        )}

        <footer className="flex w-full shrink-0 flex-col items-center gap-3">
          {game.canRetry && (
            <PillButton tone="light" onClick={game.retry}>
              <RiRefreshLine /> {t("tryAgain")}
            </PillButton>
          )}

          {isFinalOffer ? (
            <div className="grid w-full grid-cols-2 gap-3">
              <PillButton tone="light" disabled={!canFinish} onClick={() => game.finish("hang_up")}>
                {t("leave")}
              </PillButton>
              <PillButton disabled={!canFinish} onClick={() => game.finish("accept")}>
                {t("accept")}
              </PillButton>
            </div>
          ) : (
            <>
              {typing ? (
                <TextTurnForm
                  placeholder={t("typeHere")}
                  sendLabel={t("send")}
                  disabled={phase !== "your_turn"}
                  onSend={game.sendText}
                />
              ) : (
                <TalkButton
                  label={phase === "recording" ? t("release") : t("hold")}
                  recording={phase === "recording"}
                  disabled={!canTalk}
                  onStart={game.startTalking}
                  onStop={game.stopTalking}
                />
              )}
              {game.micReady && (
                <button
                  type="button"
                  className="flex items-center gap-1.5 py-1 text-sm text-muted-foreground"
                  onClick={() => setTyping(!typing)}
                >
                  {typing ? (
                    <RiMicLine className="size-4" />
                  ) : (
                    <RiKeyboardLine className="size-4" />
                  )}
                  {typing ? t("speakInstead") : t("typeInstead")}
                </button>
              )}
            </>
          )}
        </footer>
      </section>
    </main>
  )
}
