import { useEffect, useState } from "react"
import { RiKeyboardLine, RiMicLine, RiRefreshLine, RiVoiceprintLine } from "@remixicon/react"
import { Navigate } from "react-router"

import { preloadPortraits } from "@/components/characters/looks"
import { PillButton } from "@/components/pill-button"
import { UnderTheHood } from "@/components/under-the-hood"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { useHandsFree } from "@/lib/hands-free"
import { cn } from "@/lib/utils"
import { CallStage } from "@/pages/play/components/call-stage"
import { CallTimer } from "@/pages/play/components/call-timer"
import { CoachPanel } from "@/pages/play/components/coach-panel"
import { Conversation } from "@/pages/play/components/conversation"
import { FactChips } from "@/pages/play/components/fact-chips"
import { HangUpButton } from "@/pages/play/components/hang-up-button"
import { HintButton } from "@/pages/play/components/hint-button"
import { OfferDisplay } from "@/pages/play/components/offer-display"
import { PatienceBar } from "@/pages/play/components/patience-bar"
import { TalkButton } from "@/pages/play/components/talk-button"
import { TextTurnForm } from "@/pages/play/components/text-turn-form"
import { VoiceOrb } from "@/pages/play/components/voice-orb"
import { useGame, type Phase } from "@/pages/play/hooks/use-game"
import { paths } from "@/routes/paths"
import type { Fact } from "@/types/game"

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
  const [typing, setTyping] = useState(!game.micReady)
  const [handsFree, setHandsFree] = useHandsFree()
  /** Nobody spoke, so the microphone waits for a tap before it opens again */
  const [resting, setResting] = useState(false)
  const { briefing, level, phase, state, startTalking } = game
  const isScam = briefing?.kind === "scam"
  const partner = briefing?.partner

  useEffect(() => {
    preloadPortraits(level)
    if (partner) preloadPortraits("partner")
  }, [level, partner])

  // A lost turn or an open hint needs the player's eyes first, so listening waits for a tap
  const listensNext =
    handsFree &&
    !typing &&
    !resting &&
    !game.canRetry &&
    !game.hint &&
    !game.askingHint &&
    phase === "your_turn" &&
    state?.status === "active"
  useEffect(() => {
    if (!listensNext) return
    // The end of the character's voice is still in the room
    const timer = setTimeout(() => startTalking(() => setResting(true)), 300)
    return () => clearTimeout(timer)
  }, [listensNext, startTalking])

  if (game.result) return <Navigate to={paths.result(level)} replace />
  if (!state || phase === "idle") return <Navigate to={paths.briefing(level)} replace />

  const facts: Fact[] =
    game.moneyCase?.facts.map((text) => ({ icon: "chat", text })) ?? briefing?.facts ?? []
  const isFinalOffer = state.status === "final_offer"
  const canTalk =
    state.status === "active" && ["your_turn", "speaking", "recording"].includes(phase)
  const lastLine = game.messages.findLast(
    (message) => message.from !== "player" && message.from !== "twist"
  )
  const speaker = lastLine?.from === "partner" ? "partner" : "main"
  const speakerName = speaker === "partner" ? partner?.name : briefing?.character.name
  const isOpenMic = handsFree && phase === "recording"
  const canFinish = phase === "your_turn" || phase === "speaking" || isOpenMic
  const tapToTalk = () => {
    setResting(false)
    if (phase === "recording") game.stopTalking()
    else startTalking(() => setResting(true))
  }
  /** With an open microphone, what was half said is dropped first */
  const instead = (action: () => void) => () => {
    if (isOpenMic) game.cancelTalking()
    action()
  }

  return (
    <main className="mx-auto grid h-svh w-full max-w-6xl animate-page grid-cols-1 grid-rows-[auto_minmax(0,1fr)] gap-4 overflow-hidden px-5 py-4 lg:grid-cols-2 lg:grid-rows-1 lg:gap-10 lg:p-8">
      <section className="relative isolate flex min-w-0 flex-col items-center gap-3 lg:justify-center lg:gap-8 lg:overflow-hidden lg:rounded-xl lg:border lg:bg-linear-to-b lg:from-[#fff4e8] lg:to-card lg:p-8">
        <header className="flex w-full items-center justify-between gap-3 lg:absolute lg:inset-x-0 lg:top-0 lg:p-6">
          {isScam ? (
            <p className="rounded-sm bg-[#ffd166] px-3 py-1 text-sm font-semibold">
              {t("practiceCall")}
            </p>
          ) : (
            <PatienceBar
              label={t("patience")}
              value={state.patience}
              max={state.max_patience}
              note={t("turnsLeft", { count: Math.max(0, state.max_turns - state.turn) })}
            />
          )}
          <HangUpButton
            disabled={!canFinish}
            confirm={!isScam}
            onHangUp={instead(() => game.finish("hang_up"))}
          />
        </header>

        <VoiceOrb
          mood={state.mood}
          listening={phase === "recording"}
          className="mt-4 size-32 lg:mt-0 lg:size-72 [@media(max-height:680px)]:size-20"
        >
          <CallStage
            level={level}
            state={state}
            possible={briefing?.possible ?? 0}
            speaker={speaker}
            isDuo={Boolean(partner)}
          />
        </VoiceOrb>

        <p className="mt-2 text-center text-sm font-medium lg:mt-4 lg:text-base" role="status">
          {speakerName && `${speakerName} · `}
          {t(phaseText[phase])} · <CallTimer />
        </p>

        {!isScam && (
          <OfferDisplay
            label={t("offer")}
            offer={state.offer}
            goodMoves={game.goodMoves}
            goodMoveLabel={t("goodMove")}
            opening={state.opening}
            openingLabel={t("startedAt", { amount: formatRupees(state.opening) })}
          />
        )}
      </section>

      <section className="flex min-h-0 min-w-0 flex-col gap-4">
        <Conversation
          messages={game.messages}
          characterName={briefing?.character.name ?? ""}
          partnerName={partner?.name}
          playerName={t("you")}
          thinking={phase === "thinking" && !game.result}
          className="min-h-0 flex-1"
        />

        <UnderTheHood steps={game.steps} className="shrink-0" />

        {facts.length > 0 && (
          <FactChips
            label={t("facts")}
            facts={facts}
            // A small screen has no room for both, and the hint is what they asked for
            className={game.hint ? "max-lg:hidden" : undefined}
          />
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
              {game.hint && (
                <CoachPanel key={game.hint.text} hint={game.hint} onClose={game.hideHint} />
              )}
              {typing ? (
                <TextTurnForm
                  placeholder={t("typeHere")}
                  sendLabel={t("send")}
                  disabled={phase !== "your_turn"}
                  onSend={game.sendText}
                />
              ) : (
                <TalkButton
                  label={
                    handsFree
                      ? t(phase === "recording" ? "micSends" : "tapTalk")
                      : t(phase === "recording" ? "release" : "hold")
                  }
                  recording={phase === "recording"}
                  disabled={!canTalk}
                  onStart={handsFree ? tapToTalk : () => startTalking()}
                  onStop={handsFree ? undefined : game.stopTalking}
                />
              )}
              <div className="flex flex-wrap items-center justify-center gap-x-6">
                {!isScam && !game.hint && state.hints_left > 0 && (
                  <HintButton disabled={!canFinish || game.askingHint} onAsk={instead(game.askHint)} />
                )}
                {game.micReady && !typing && (
                  <button
                    type="button"
                    aria-pressed={handsFree}
                    className={cn(
                      "flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition active:scale-95",
                      handsFree
                        ? "border-primary bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                    onClick={instead(() => {
                      setResting(false)
                      setHandsFree(!handsFree)
                    })}
                  >
                    <RiVoiceprintLine className="size-4" /> {t("handsFree")}
                  </button>
                )}
                {game.micReady && (
                  <button
                    type="button"
                    className="flex items-center gap-1.5 py-1 text-sm text-muted-foreground transition hover:text-foreground active:scale-95"
                    onClick={instead(() => setTyping(!typing))}
                  >
                    {typing ? (
                      <RiMicLine className="size-4" />
                    ) : (
                      <RiKeyboardLine className="size-4" />
                    )}
                    {typing ? t("speakInstead") : t("typeInstead")}
                  </button>
                )}
              </div>
            </>
          )}
        </footer>
      </section>
    </main>
  )
}
