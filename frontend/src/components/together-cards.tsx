import { RiArrowRightLine, RiGroupLine, RiMagicLine } from "@remixicon/react"
import { Link } from "react-router"

import { useLanguage } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

/** The two ways to play with other people. */
export function TogetherCards() {
  const { t } = useLanguage()
  const cards = [
    { to: paths.party, icon: RiGroupLine, title: t("partyTitle"), text: t("partyText") },
    { to: paths.make, icon: RiMagicLine, title: t("makeTitle"), text: t("makeText") },
  ]
  return (
    <section className="flex flex-col gap-4">
      <h2 className="heading text-3xl">{t("togetherCards")}</h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5">
        {cards.map(({ to, icon: Icon, title, text }) => (
          <li key={to}>
            <Link
              to={to}
              className="group flex h-full flex-col gap-2 rounded-xl border bg-card p-5 transition-colors outline-none hover:border-primary/25 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="flex items-center gap-3">
                <Icon className="size-7 shrink-0 text-saffron" />
                <span className="min-w-0 flex-1 text-xl font-semibold">{title}</span>
                <RiArrowRightLine className="size-5 shrink-0 transition-transform group-hover:translate-x-1" />
              </span>
              <span className="leading-relaxed text-muted-foreground">{text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
