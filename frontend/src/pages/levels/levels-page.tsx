import { RiArrowRightLine } from "@remixicon/react"
import { Link } from "react-router"

import { LandlordAvatar } from "@/components/landlord-avatar"
import { LanguagePicker } from "@/components/language-picker"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { formatRupees } from "@/lib/format-rupees"
import { pillClass } from "@/lib/pill-class"
import { paths } from "@/routes/paths"

export default function LevelsPage() {
  const { t } = useLanguage()
  const { account } = useAuth()
  const best = account?.best_percent.landlord
  const comingSoon = [
    { title: t("autoTitle"), text: t("autoText") },
    { title: t("hrTitle"), text: t("hrText") },
  ]

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 pt-6 pb-16 lg:px-8 lg:pt-12">
      <header className="flex flex-col items-center gap-6 text-center">
        <h1 className="heading text-4xl sm:text-5xl">{t("chooseLevel")}</h1>
        {account && (
          <dl className="flex gap-10">
            <div>
              <dt className="text-sm">{t("totalSaved")}</dt>
              <dd className="heading text-3xl tabular-nums">{formatRupees(account.total_saved)}</dd>
            </div>
            <div>
              <dt className="text-sm">{t("gamesPlayed")}</dt>
              <dd className="heading text-3xl tabular-nums">{account.games_played}</dd>
            </div>
          </dl>
        )}
        <LanguagePicker />
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[2fr_1fr]">
        <Link
          to={paths.landlord}
          className="group flex flex-col items-center gap-6 rounded-xl border bg-card p-6 text-center shadow-sm transition-shadow outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50 sm:flex-row sm:p-10 sm:text-start"
        >
          <LandlordAvatar mood="annoyed" className="size-36 shrink-0 lg:size-52" />
          <span className="flex min-w-0 flex-1 flex-col items-center gap-3 sm:items-start">
            <span className="heading text-3xl lg:text-4xl">{t("landlordTitle")}</span>
            <span className="text-lg leading-relaxed text-muted-foreground">
              {t("landlordText")}
            </span>
            <span className="flex flex-wrap items-center justify-center gap-4">
              <span className={pillClass("dark")}>
                {t("play")}
                <RiArrowRightLine className="transition-transform group-hover:translate-x-1" />
              </span>
              {best !== undefined && (
                <span className="font-medium">
                  {t("best")}: {best}%
                </span>
              )}
            </span>
          </span>
        </Link>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-1">
          {comingSoon.map(({ title, text }) => (
            <article
              key={title}
              className="rounded-xl border border-dashed border-input bg-card/50 p-6 text-muted-foreground"
            >
              <h2 className="heading text-2xl">{title}</h2>
              <p className="mt-1 leading-relaxed">{text}</p>
              <p className="mt-3 text-sm font-medium">{t("soon")}</p>
            </article>
          ))}
        </div>
      </div>
    </main>
  )
}
