import {
  RiBriefcase4Line,
  RiMicFill,
  RiPhoneLine,
  RiSafe2Line,
  RiShieldCheckLine,
  type RemixiconComponentType,
} from "@remixicon/react"
import { NavLink } from "react-router"

import { AskPaisa } from "@/components/ask-paisa"
import { useLanguage, type TextKey } from "@/hooks/use-language"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

interface Place {
  to: string
  text: TextKey
  icon: RemixiconComponentType
}

const before: Place[] = [
  { to: paths.levels, text: "navPractise", icon: RiPhoneLine },
  { to: paths.cases, text: "navCase", icon: RiBriefcase4Line },
]
const after: Place[] = [
  { to: paths.protect, text: "navProtect", icon: RiShieldCheckLine },
  { to: paths.progress, text: "navProgress", icon: RiSafe2Line },
]

function Slot({ to, text, icon: Icon }: Place) {
  const { t } = useLanguage()
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-muted-foreground transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          isActive && "text-primary"
        )
      }
    >
      {({ isActive }) => (
        <>
          <Icon className={cn("size-6", isActive && "text-saffron")} />
          <span
            className={cn(
              "max-w-full truncate text-[0.7rem] leading-tight font-medium",
              // Indian scripts are wider, and one long word still has to fit a narrow phone
              /[^ -~]{4}/.test(t(text)) && t(text).length > 6 && "text-[0.6rem] tracking-tight"
            )}
          >
            {t(text)}
          </span>
        </>
      )}
    </NavLink>
  )
}

/** The four main places on phones, with Ask Paisa in the middle. */
export function BottomBar() {
  const { t } = useLanguage()
  return (
    <nav
      aria-label={t("menu")}
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <div className="mx-auto flex h-16 max-w-md items-center px-1.5">
        {before.map((place) => (
          <Slot key={place.to} {...place} />
        ))}
        <AskPaisa
          trigger={
            <button
              type="button"
              aria-label={t("askTitle")}
              className="mx-1 grid size-14 shrink-0 -translate-y-3 place-items-center rounded-full bg-linear-to-br from-saffron to-[#ff9d57] text-white ring-4 ring-background transition outline-none focus-visible:ring-ring active:scale-90"
            >
              <RiMicFill className="size-7" />
            </button>
          }
        />
        {after.map((place) => (
          <Slot key={place.to} {...place} />
        ))}
      </div>
    </nav>
  )
}
