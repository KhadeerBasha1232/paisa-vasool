import { useEffect, useRef, useState } from "react"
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
import { useCheckTexts } from "@/hooks/use-check-texts"
import { useContentIn } from "@/hooks/use-content"
import { useLanguage } from "@/hooks/use-language"
import { usePlayLine } from "@/hooks/use-play-line"
import { toolsApi } from "@/lib/api/tools-api"
import { audioPlayer } from "@/lib/audio-player"
import { formatExact } from "@/lib/format-rupees"
import { languages, pageLanguage } from "@/lib/languages"
import { useOtherLanguage } from "@/lib/other-language"
import { toolErrorKey } from "@/lib/tool-error"
import { cn } from "@/lib/utils"
import { BargainResult } from "@/pages/protect/components/bargain-result"
import { GroupFare } from "@/pages/protect/components/checks/group-fare"
import { TwoOffers } from "@/pages/protect/components/checks/two-offers"
import { NextOffer } from "@/pages/protect/components/next-offer"
import { PriceLimit } from "@/pages/protect/components/price-limit"
import { useBargain } from "@/pages/protect/hooks/use-bargain"
import { useGroupFare } from "@/pages/protect/hooks/use-group-fare"
import { paths } from "@/routes/paths"
import type { PreparedLine, SpokenTurn } from "@/types/tools"

type Side = "me" | "them"

/** Two people, two languages and one phone. A changed amount is shown, never spoken. */
export default function TalkPage() {
  const { t, language } = useLanguage()
  const [theirs, setTheirs] = useOtherLanguage(language)
  const lines = useContentIn<Record<string, PreparedLine>>("pocket", theirs)
  const say = usePlayLine()
  const c = useCheckTexts()
  const bargain = useBargain(theirs)
  const group = useGroupFare()
  /** Goes up when the language or the group changes, so a late reply is left out */
  const talk = useRef(0)
  const [side, setSide] = useState<Side>("me")
  const [busy, setBusy] = useState(false)
  const [turns, setTurns] = useState<(SpokenTurn & { side: Side })[]>([])
  const nameOf = (code: string) => languages.find((one) => one.code === code)?.name ?? code
  useEffect(() => () => audioPlayer.stop(), [])

  const play = (audio: string) => void audioPlayer.playBase64(audio).catch(() => {})

  /** Another group or language is another talk, with nothing carried over */
  const startOver = () => {
    talk.current++
    audioPlayer.stop()
    setTurns([])
    setSide("me")
    group.clear()
    bargain.restart()
  }

  /** Says one person's words to the other. */
  async function send(said: string | Blob, by: Side) {
    if (!said) return
    const mine = talk.current
    const asksGroup = by === "them" && group.people !== null
    audioPlayer.unlock()
    setBusy(true)
    const [from, to] = by === "me" ? [language, theirs] : [theirs, language]
    try {
      const turn = await toolsApi.talk(said, from, to, asksGroup)
      if (mine !== talk.current) return
      setTurns((all) => [...all, { ...turn, side: by }])
      setSide(by === "me" ? "them" : "me")
      if (turn.audio) play(turn.audio)
      if (by === "me") bargain.skip()
      else if (asksGroup) {
        bargain.skip()
        group.hear(turn)
      } else void bargain.answer(turn.said)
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
            startOver()
          }}
        />
        <GroupFare
          group={group}
          language={theirs}
          onPeople={startOver}
          canAsk={Boolean(bargain.limit && !bargain.step && !bargain.busy && !bargain.settled)}
          onConfirm={(total) => {
            // Offers are made in whole rupees, so an amount with paise is only shown
            if (!Number.isInteger(total)) return
            const words = c("groupWords", { total: formatExact(total), count: group.people ?? 0 })
            void bargain.answer(words, total)
          }}
        />
        <PriceLimit
          limit={bargain.limit}
          onChange={bargain.setLimit}
          label={group.people ? c("groupLimit") : undefined}
        />
        {!group.people && (
          <TwoOffers
            language={theirs}
            onBargain={
              bargain.limit ? (words, price) => void bargain.answer(words, price) : undefined
            }
          />
        )}
        {lines && (
          <div className="flex w-full flex-col items-start gap-3 rounded-xl bg-secondary/60 p-4">
            <p className="font-medium">{t("talkAsk")}</p>
            <p className="text-lg leading-relaxed" lang={pageLanguage(theirs)}>
              {lines.consent.text}
            </p>
            <PillButton
              tone="light"
              className="min-h-10 text-sm"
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
            setTurns((all) => [
              ...all,
              { said, text, audio, steps, same_numbers: true, side: "me" },
            ])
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
            onRestart={startOver}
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
