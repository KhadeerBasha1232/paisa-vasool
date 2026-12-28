import { useEffect, useState } from "react"
import {
  RiArrowRightLine,
  RiErrorWarningLine,
  RiUserVoiceLine,
  RiVolumeUpLine,
} from "@remixicon/react"
import { toast } from "sonner"

import { ChoiceRow } from "@/components/choice-row"
import { LanguageField } from "@/components/language-field"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { SpeakOrType } from "@/components/speak-or-type"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { UnderTheHood } from "@/components/under-the-hood"
import { useContentIn } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { usePlayLine } from "@/hooks/use-play-line"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { languages, pageLanguage } from "@/lib/languages"
import { useOtherLanguage } from "@/lib/other-language"
import { toolErrorKey } from "@/lib/tool-error"
import { cn } from "@/lib/utils"
import { BargainResult } from "@/pages/protect/components/bargain-result"
import { NextOffer } from "@/pages/protect/components/next-offer"
import { PriceLimit } from "@/pages/protect/components/price-limit"
import { useBargain } from "@/pages/protect/hooks/use-bargain"
import { paths } from "@/routes/paths"
import type { PreparedLine, SpokenTurn } from "@/types/tools"

type Side = "me" | "them"

/** Two people, two languages and one phone. A changed amount is shown, never spoken. */
export default function TalkPage() {
  const { t, language } = useLanguage()
  const [theirs, setTheirs] = useOtherLanguage(language)
  const lines = useContentIn<Record<string, PreparedLine>>("pocket", theirs)
  const say = usePlayLine()
  const bargain = useBargain(theirs)
  const [side, setSide] = useState<Side>("me")
  const [busy, setBusy] = useState(false)
  const [turns, setTurns] = useState<(SpokenTurn & { side: Side })[]>([])
  const nameOf = (code: string) => languages.find((one) => one.code === code)?.name ?? code
  useEffect(() => () => audioPlayer.stop(), [])

  const play = (audio: string) => void audioPlayer.playBase64(audio).catch(() => {})

  /** Says one person's words to the other. */
  async function send(said: string | Blob, by: Side) {
    if (!said) return
    audioPlayer.unlock()
    setBusy(true)
    const [from, to] = by === "me" ? [language, theirs] : [theirs, language]
    try {
      const turn = await toolsApi.talk(said, from, to)
      setTurns((all) => [...all, { ...turn, side: by }])
      setSide(by === "me" ? "them" : "me")
      if (turn.audio) play(turn.audio)
      if (by === "me") bargain.skip()
      else void bargain.answer(turn.said)
    } catch (error) {
      toast.error(t(toolErrorKey(error, "notHeard")))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ToolPage>
      <ToolCard
        character="auto"
        mood="warm"
        title={t("talkTitle")}
        text={t("talkText")}
        privacy={t("talkPrivacy")}
      >
        <LanguageField
          label={t("familyLanguage")}
          value={theirs}
          except={language}
          onChange={(next) => {
            setTheirs(next)
            setTurns([])
            bargain.restart()
          }}
        />
        <PriceLimit limit={bargain.limit} onChange={bargain.setLimit} />
        {lines && (
          <div className="flex w-full flex-col items-start gap-3 rounded-xl bg-secondary/60 p-4">
            <p className="font-medium">{t("talkAsk")}</p>
            <p className="text-lg leading-relaxed" lang={pageLanguage(theirs)}>
              {lines.consent.text}
            </p>
            <PillButton
              tone="light"
              className="h-10 text-sm"
              onClick={() => say(lines.consent.audio_url)}
            >
              <RiVolumeUpLine /> {t("coachHear")}
            </PillButton>
          </div>
        )}

        {turns.length > 0 && (
          <ol className="flex w-full flex-col gap-3" aria-live="polite">
            {turns.map((turn, index) => (
              <li
                key={index}
                className={cn(
                  "flex max-w-[92%] flex-col gap-1.5 rounded-xl border p-4",
                  turn.side === "me" ? "self-end bg-secondary" : "self-start bg-card"
                )}
              >
                <span className="text-sm break-words text-muted-foreground">{turn.said}</span>
                <span
                  className="text-xl leading-snug break-words"
                  lang={pageLanguage(turn.side === "me" ? theirs : language)}
                >
                  {turn.text}
                </span>
                {!turn.same_numbers && (
                  <span className="flex gap-2 text-sm font-medium text-destructive">
                    <RiErrorWarningLine className="mt-0.5 size-4 shrink-0" /> {t("talkChanged")}
                  </span>
                )}
                {turn.audio && (
                  <button
                    type="button"
                    onClick={() => play(turn.audio!)}
                    className="flex w-fit items-center gap-1.5 rounded-sm py-1 text-sm font-medium outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <RiVolumeUpLine className="size-4.5" /> {t("coachHear")}
                  </button>
                )}
              </li>
            ))}
          </ol>
        )}

        <NextOffer
          key={turns.length}
          step={bargain.step}
          busy={bargain.busy}
          askPrice={bargain.unclear !== null}
          onPrice={(asked) => void bargain.answer(bargain.unclear ?? "", asked)}
          onSay={(step) => {
            audioPlayer.unlock()
            const { line: said, theirs: text, audio, steps } = step
            setTurns((all) => [...all, { said, text, audio, steps, same_numbers: true, side: "me" }])
            setSide("them")
            if (audio) play(audio)
            bargain.used()
          }}
        />
        {bargain.first !== null && (
          <BargainResult
            id={bargain.id}
            first={bargain.first}
            settled={bargain.settled}
            onSettle={bargain.settle}
            onRestart={() => {
              setTurns([])
              setSide("me")
              bargain.restart()
            }}
          />
        )}

        <ChoiceRow
          label={t("talkWho")}
          options={[
            { value: "me", text: `${t("you")} · ${nameOf(language)}` },
            { value: "them", text: `${t("talkThem")} · ${nameOf(theirs)}` },
          ]}
          value={side}
          onChange={setSide}
        />
        <SpeakOrType
 handsFree
          key={`${turns.length}-${side}`}
          label={t(side === "me" ? "talkSayMe" : "talkSayThem")}
          placeholder={side === "me" ? t("talkExample") : (lines?.how_much.text ?? "")}
          submitText={t("talkSend")}
          busyText={busy ? t("thinking") : null}
          maxLength={300}
          onSend={(said) => void send(said, side)}
        />
        {turns.length > 0 && (
          <>
            <UnderTheHood steps={turns[turns.length - 1].steps} />
            <PillLink
              to={paths.deal}
              state={{ price: bargain.settled }}
              tone="light"
              className="h-auto min-h-12 py-2"
            >
              {t("dealTitle")} <RiArrowRightLine />
            </PillLink>
          </>
        )}
        <PillLink to={paths.lines} tone="light" className="h-auto min-h-12 py-2">
          <RiUserVoiceLine /> {t("linesTitle")}
        </PillLink>
      </ToolCard>
    </ToolPage>
  )
}
