import { RiArrowRightLine } from "@remixicon/react"

import { PillLink } from "@/components/pill-link"
import { useLanguage } from "@/hooks/use-language"
import { usePassport } from "@/lib/passport"
import { skills } from "@/lib/skills"
import { paths } from "@/routes/paths"

/** What the player has done without help, counted plainly. */
export function PassportCard({ link = true }: { link?: boolean }) {
  const { t } = useLanguage()
  const records = usePassport()
  return (
    <section className="flex flex-col items-start gap-4 rounded-xl border bg-card p-5">
      {link && (
        <header>
          <h2 className="heading text-2xl">{t("passTitle")}</h2>
          <p className="mt-1 text-muted-foreground">{t("passText")}</p>
        </header>
      )}
      <dl className="w-full divide-y">
        {records.map(({ skill, tried, passed, helped }) => (
          <div
            key={skill}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-2.5"
          >
            <dt className="font-medium">{t(skills[skill].name)}</dt>
            <dd className="text-end text-sm">
              <span className={passed ? "font-semibold text-gain" : "text-muted-foreground"}>
                {tried ? t("passScore", { count: passed, total: tried }) : t("passNone")}
              </span>
              {helped > 0 && (
                <span className="block text-muted-foreground">
                  {t("passHelped", { count: helped })}
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-muted-foreground">{t("passNote")}</p>
      {link && (
        <PillLink to={paths.passport}>
          {t("passTry")} <RiArrowRightLine />
        </PillLink>
      )}
    </section>
  )
}
