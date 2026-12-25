import { useLanguage } from "@/hooks/use-language"
import { skills, useSkillMap } from "@/lib/skills"

const STEPS = 5

/** Four skills with five steps each. */
export function SkillMap() {
  const { t } = useLanguage()
  const { map, started } = useSkillMap()
  return (
    <section className="flex flex-col gap-4 rounded-xl border bg-card p-5">
      <header>
        <h2 className="heading text-2xl">{t("skillMap")}</h2>
        <p className="mt-1 text-muted-foreground">
          {t(started ? "skillMapText" : "skillMapEmpty")}
        </p>
      </header>
      <dl className="grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2">
        {map.map(({ skill, value }) => (
          <div key={skill}>
            <dt className="flex justify-between gap-3">
              <span className="min-w-0 font-medium">{t(skills[skill].name)}</span>
              <span className="text-muted-foreground tabular-nums">{value}%</span>
            </dt>
            <dd className="mt-1.5 grid grid-cols-5 gap-1" aria-hidden="true">
              {Array.from({ length: STEPS }, (_, step) => (
                <span key={step} className="h-2.5 overflow-hidden rounded-full bg-secondary">
                  <span
                    className="block h-full rounded-full bg-saffron transition-[width] duration-700"
                    style={{ width: `${Math.min(100, Math.max(0, value * STEPS - step * 100))}%` }}
                  />
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
