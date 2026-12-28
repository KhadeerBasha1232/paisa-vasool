import { useLanguage } from "@/hooks/use-language"
import { isBeta, languages, pageLanguage } from "@/lib/languages"
import { cn } from "@/lib/utils"

export function LanguagePicker() {
  const { language, setLanguage, t } = useLanguage()
  return (
    // On phones, one row that reaches the screen edges and scrolls sideways when it doesn't fit
    <ul
      className="-mx-5 flex max-w-[calc(100%+2.5rem)] [scrollbar-width:none] gap-1.5 overflow-x-auto mask-x-from-[calc(100%-1.25rem)] px-5 py-1 sm:gap-2 lg:mx-0 lg:max-w-full lg:flex-wrap lg:justify-center lg:mask-none [&::-webkit-scrollbar]:hidden"
      aria-label={t("chooseLanguage")}
    >
      {languages.map((item) => (
        <li key={item.code} className="shrink-0">
          <button
            type="button"
            lang={pageLanguage(item.code)}
            title={item.english}
            aria-pressed={language === item.code}
            onClick={() => setLanguage(item.code)}
            className={cn(
              "rounded-full border bg-card px-3.5 py-2 font-names whitespace-nowrap transition outline-none hover:-translate-y-0.5 hover:border-primary/40 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95 sm:px-4 lg:px-3",
              language === item.code && "border-primary bg-primary text-primary-foreground"
            )}
          >
            {item.name}
            {isBeta(item) && (
              <span lang="en" className="ms-1.5 text-[0.65rem] font-medium opacity-70">
                Beta
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  )
}
