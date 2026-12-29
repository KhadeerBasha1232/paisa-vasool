import { useRef, type CSSProperties } from "react"
import {
  RiArrowRightLine,
  RiRefreshLine,
  RiShareLine,
  RiStarFill,
  RiTrophyLine,
} from "@remixicon/react"
import { Link, Navigate, useNavigate } from "react-router"
import { toast } from "sonner"

import { BadgeShelf } from "@/components/badge-shelf"
import { CharacterAvatar } from "@/components/characters/character-avatar"
import { portraitUrl } from "@/components/characters/looks"
import { CoinRain } from "@/components/coin-rain"
import { IncomingCall } from "@/components/incoming-call"
import { LevelGrid } from "@/components/level-grid"
import { MessageWriter } from "@/components/message-writer"
import { PillButton } from "@/components/pill-button"
import { PillLink } from "@/components/pill-link"
import { TimeMachine } from "@/components/time-machine"
import { useAuth } from "@/hooks/use-auth"
import { useCountUp } from "@/hooks/use-count-up"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { beatLink } from "@/lib/beat-link"
import { formatRupees } from "@/lib/format-rupees"
import { resultPicture } from "@/lib/result-picture"
import { HINT_COST } from "@/lib/scoring"
import { cn } from "@/lib/utils"
import { ChallengerBanner } from "@/pages/play/components/challenger-banner"
import { CoachReport } from "@/pages/play/components/coach-report"
import { ComicStrip } from "@/pages/play/components/comic-strip"
import { DuelResult } from "@/pages/play/components/duel-result"
import { RealLifeCard } from "@/pages/play/components/real-life-card"
import { ResultMoves } from "@/pages/play/components/result-moves"
import { SameCall } from "@/pages/play/components/same-call"
import { SavePrompt } from "@/pages/play/components/save-prompt"
import { ScamLesson } from "@/pages/play/components/scam-lesson"
import { StyleReport } from "@/pages/play/components/style-report"
import { Thoughts } from "@/pages/play/components/thoughts"
import { useGame } from "@/pages/play/hooks/use-game"
import { paths } from "@/routes/paths"
import type { Briefing, GameResult } from "@/types/game"

const titles: TextKey[] = ["title0", "title1", "title2", "title3"]
const scamTitles: TextKey[] = ["scamTitle0", "scamTitle1", "scamTitle2", "scamTitle3"]

function useSummary(result: GameResult) {
  const { t } = useLanguage()
  const amount = formatRupees(result.gained)
  const possible = formatRupees(result.possible)
  switch (result.outcome) {
    case "paid":
      return t("scamPaid", { amount: possible })
    case "stayed":
      return t("scamStayed")
    case "deal":
      return result.gained > 0
        ? t("gotBack", { amount })
        : t("gotNothingMore", { amount: possible })
    default:
      return result.lesson ? t("scamWin", { amount }) : t("noDeal")
  }
}

function Result({ briefing, result }: { briefing: Briefing; result: GameResult }) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { account, loading } = useAuth()
  const { challenger, duel, inStory, made, messages, moneyCase, room, setDuel, turns } = useGame()
  const isScam = briefing.kind === "scam"
  const isDeal = result.outcome === "deal"
  const gained = useCountUp(result.gained, 0)
  const summary = useSummary(result)
  const won = result.stars >= 2
  // The scammer is cross when you win, and the others are happy with any deal
  const mood = isScam ? (result.outcome === "paid" ? "happy" : "angry") : isDeal ? "happy" : "angry"

  const heading = useRef<HTMLHeadingElement>(null)
  const isOwn = briefing.kind === "own"
  const canSave = !account && !loading && !isOwn && result.percent > 0
  const title = t(isScam ? scamTitles[result.stars] : isDeal ? titles[result.stars] : "titleNone")

  const share = async () => {
    const text = isScam
      ? t("shareScam")
      : t("shareText", {
          amount: formatRupees(result.gained),
          percent: result.percent,
          name: briefing.character.name,
        })
    // A friend who opens this lands on the same level with this score to beat
    const url =
      isOwn || result.percent < 1
        ? window.location.origin
        : beatLink(briefing.id, result.percent, account?.username)
    try {
      if (navigator.share) {
        const picture =
          heading.current &&
          (await resultPicture(heading.current, {
            title,
            amount: formatRupees(result.gained),
            summary,
            stars: result.stars,
            portrait: portraitUrl(briefing.id, mood),
          }).catch(() => null))
        // Many computers can share text but not pictures
        const files = picture ? [picture] : []
        const withPicture = files.length > 0 && navigator.canShare?.({ files })
        await navigator.share(withPicture ? { text: `${text} ${url}`, files } : { text, url })
      } else {
        await navigator.clipboard.writeText(`${text} ${url}`)
        toast.success(t("copied"))
      }
    } catch (error) {
      // Closing the share sheet isn't a problem worth reporting
      if (!(error instanceof DOMException && error.name === "AbortError")) toast.error(text)
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-16 px-5 pt-4 pb-16 lg:px-8 lg:pt-8">
      {won && <CoinRain />}
      {!isScam && !duel && !inStory && !moneyCase && !room && <IncomingCall />}

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex min-w-0 flex-col gap-7 lg:sticky lg:top-8">
          <header className="group flex flex-col items-center gap-3 text-center">
            <CharacterAvatar
              character={briefing.id}
              mood={mood}
              alive
              className="size-44 animate-pop ring-4 ring-white/70"
            />
            <div className="flex gap-1" role="img" aria-label={`${result.stars} / 3`}>
              {[1, 2, 3].map((star) => (
                <RiStarFill
                  key={star}
                  style={
                    {
                      "--delay": `${star * 180}ms`,
                      animationDelay: `${star * 180}ms`,
                    } as CSSProperties
                  }
                  className={cn(
                    "size-10 animate-pop",
                    star <= result.stars ? "text-[#e59a0c]" : "text-primary/15"
                  )}
                />
              ))}
            </div>
            <h1 ref={heading} className="heading text-4xl">
              {title}
            </h1>
            <p className="heading text-6xl tabular-nums" aria-label={formatRupees(result.gained)}>
              {formatRupees(gained)}
            </p>
            <p className="text-lg">{summary}</p>
            {isDeal && (
              <p className="text-sm text-muted-foreground">
                {t("finalAmount")}: {formatRupees(result.final)} ·{" "}
                {t("ofPossible", { percent: result.percent })}
              </p>
            )}
            {(result.hard || result.hints > 0) && (
              <p className="flex gap-2 text-sm font-medium">
                {result.hard && (
                  <span className="rounded-sm bg-[#ffe3da] px-2 py-0.5 text-[#a52d0b]">
                    {t("hardMode")}
                  </span>
                )}
                {result.hints > 0 && (
                  <span className="rounded-sm bg-secondary px-2 py-0.5">
                    {t("hintsUsed", { count: result.hints, percent: result.hints * HINT_COST })}
                  </span>
                )}
              </p>
            )}
          </header>

          {challenger && <ChallengerBanner challenger={challenger} percent={result.percent} />}
          {duel && (
            <DuelResult
              duel={duel}
              onNext={() => {
                if (duel.results.length === 2) setDuel({ ...duel, results: [] })
                void navigate(paths.briefing(briefing.id))
              }}
            />
          )}
          {result.new_badges && result.new_badges.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="font-semibold">{t("newBadge")}</h2>
              <BadgeShelf earned={result.new_badges} onlyEarned />
            </section>
          )}

          {room && (
            <PillLink to={paths.partyRoom(room.code)} className="min-h-13 text-lg">
              {t("partySee")} <RiArrowRightLine />
            </PillLink>
          )}
          {inStory && (
            <PillLink to={paths.story} className="min-h-13 text-lg">
              {t("storyContinue")} <RiArrowRightLine />
            </PillLink>
          )}
          {moneyCase && (
            <PillLink to={paths.case(moneyCase.id, "do")} className="min-h-13 text-lg">
              {t("backToCase")} <RiArrowRightLine />
            </PillLink>
          )}
          <div className="flex flex-wrap gap-3 *:grow">
            {!duel && !room && (
              <PillButton
                tone={moneyCase || inStory ? "light" : "dark"}
                onClick={() =>
                  void navigate(
                    moneyCase
                      ? paths.rehearse(moneyCase.id)
                      : made
                        ? paths.madeCall
                        : paths.briefing(briefing.id)
                  )
                }
              >
                <RiRefreshLine /> {t("playAgain")}
              </PillButton>
            )}
            <PillButton tone="light" onClick={() => void share()}>
              <RiShareLine /> {t("share")}
            </PillButton>
          </div>

          {account && !isOwn && (
            <Link
              to={paths.leaderboard}
              className="group mx-auto flex items-center gap-2 font-medium underline-offset-4 hover:underline"
            >
              <RiTrophyLine className="size-5 transition-transform group-hover:-rotate-12" />
              {t("points", { count: account.points })} · {t("viewBoard")}
            </Link>
          )}
          {canSave && <SavePrompt className="hidden lg:flex" />}
        </div>

        <div className="flex min-w-0 flex-col gap-8">
          {result.lesson && <ScamLesson lesson={result.lesson} signs={result.signs ?? []} />}
          {briefing.kind === "negotiation" && !duel && !room && (
            <SameCall level={briefing.id} result={result} />
          )}
          <ResultMoves result={result} />
          {!isScam && <CoachReport level={briefing.id} result={result} />}
          {!duel && <TimeMachine level={briefing.id} turns={turns} />}
          {!isScam && briefing.kind !== "own" && <Thoughts briefing={briefing} result={result} />}
          {/* On phones, what the player learnt comes before the sign-up box */}
          {canSave && <SavePrompt className="lg:hidden" />}
          {result.style && <StyleReport style={result.style} />}
          {!isScam && <RealLifeCard level={briefing.id} result={result} />}
          {!isScam && <MessageWriter under />}
          {!isScam && <ComicStrip level={briefing.id} result={result} messages={messages} />}
        </div>
      </div>

      <section className="flex flex-col gap-6">
        <h2 className="heading text-center text-3xl">{t("moreLevels")}</h2>
        <LevelGrid except={briefing.id} limit={3} />
      </section>
    </main>
  )
}

export default function ResultPage() {
  const { briefing, inDrill, level, result } = useGame()
  if (inDrill && result) return <Navigate to={paths.drill} replace />
  if (!result) return <Navigate to={paths.briefing(level)} replace />
  return briefing && <Result briefing={briefing} result={result} />
}
