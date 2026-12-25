import {
  RiCheckLine,
  RiHomeLine,
  RiLightbulbLine,
  RiRefreshLine,
  RiShareLine,
  RiStarFill,
} from "@remixicon/react"
import { Link, Navigate, useNavigate } from "react-router"
import { toast } from "sonner"

import { LandlordAvatar } from "@/components/landlord-avatar"
import { Ornament } from "@/components/ornament"
import { PillButton } from "@/components/pill-button"
import { useAuth } from "@/hooks/use-auth"
import { useCountUp } from "@/hooks/use-count-up"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { cn } from "@/lib/utils"
import { useGame } from "@/pages/play/hooks/use-game"
import { paths } from "@/routes/paths"
import type { GameResult } from "@/types/game"

const titles: TextKey[] = ["title0", "title1", "title2", "title3"]

function Result({ result }: { result: GameResult }) {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { account } = useAuth()
  const gained = useCountUp(result.gained, 0)
  const isDeal = result.outcome === "deal"

  const summary = !isDeal
    ? t("noDeal")
    : result.gained > 0
      ? t("gotBack", { amount: formatRupees(result.gained) })
      : t("gotNothingMore", { amount: formatRupees(result.possible) })

  const share = async () => {
    const text = t("shareText", {
      amount: formatRupees(result.gained),
      percent: result.percent,
    })
    const url = window.location.origin
    try {
      if (navigator.share) {
        await navigator.share({ text, url })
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
    <main className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-start gap-10 px-5 pt-4 pb-16 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:pt-10">
      <div className="flex min-w-0 flex-col gap-8 lg:sticky lg:top-10">
        <header className="flex flex-col items-center gap-3 text-center">
          <Ornament className="text-white" />
          <LandlordAvatar mood={isDeal ? "happy" : "angry"} className="size-28" />
          <div className="flex gap-1" role="img" aria-label={`${result.stars} / 3`}>
            {[1, 2, 3].map((star) => (
              <RiStarFill
                key={star}
                className={cn("size-9", star <= result.stars ? "text-primary" : "text-primary/20")}
              />
            ))}
          </div>
          <h1 className="heading text-4xl">{t(isDeal ? titles[result.stars] : "titleNone")}</h1>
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
        </header>

        <div className="grid grid-cols-2 gap-3">
          <PillButton onClick={() => navigate(paths.landlord)}>
            <RiRefreshLine /> {t("playAgain")}
          </PillButton>
          <PillButton tone="light" onClick={() => void share()}>
            <RiShareLine /> {t("share")}
          </PillButton>
        </div>
        {account ? (
          result.gained > 0 && (
            <p className="text-center font-medium text-gain">
              {t("saved")} · {t("totalSaved")}: {formatRupees(account.total_saved)}
            </p>
          )
        ) : (
          <Link to={paths.signup} className="text-center font-medium underline underline-offset-4">
            {t("savePrompt")}
          </Link>
        )}
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        {result.used.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{t("whatWorked")}</h2>
            {result.used.map((move) => (
              <article key={move.id} className="rounded-lg border bg-card p-4">
                <div className="flex items-center gap-2">
                  <RiCheckLine className="size-5 shrink-0 text-gain" />
                  <h3 className="min-w-0 flex-1 font-medium">{move.label}</h3>
                  <span className="font-semibold text-gain">+{formatRupees(move.effect)}</span>
                </div>
                {move.quote && <p className="mt-2 text-muted-foreground">“{move.quote}”</p>}
              </article>
            ))}
          </section>
        )}

        {result.missed.length > 0 && (
          <section className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{t("whatMissed")}</h2>
            {result.missed.map((move) => (
              <article key={move.id} className="rounded-lg border bg-card p-4">
                <div className="flex items-center gap-2">
                  <RiLightbulbLine className="size-5 shrink-0 text-saffron" />
                  <h3 className="min-w-0 flex-1 font-medium">{move.better}</h3>
                  <span className="font-semibold text-muted-foreground">
                    +{formatRupees(move.effect)}
                  </span>
                </div>
              </article>
            ))}
          </section>
        )}

        <Link to={paths.levels} className="mx-auto flex items-center gap-1.5 py-2 font-medium">
          <RiHomeLine className="size-5" /> {t("navLevels")}
        </Link>
      </div>
    </main>
  )
}

export default function ResultPage() {
  const { result } = useGame()
  return result ? <Result result={result} /> : <Navigate to={paths.landlord} replace />
}
