import { RiLogoutBoxRLine, RiTrophyLine } from "@remixicon/react"
import { Link, NavLink } from "react-router"
import { toast } from "sonner"

import { LanguageSelect } from "@/components/language-select"
import { PillLink } from "@/components/pill-link"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { useScrollDirection } from "@/hooks/use-scroll-direction"
import { getErrorMessage } from "@/lib/api/api-error"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

/** A glass bar that floats above the page and stays in reach while scrolling. */
export function SiteHeader() {
  const { t } = useLanguage()
  const { account, loading, logOut } = useAuth()
  const { scrolled, down } = useScrollDirection()
  const links = [
    { to: paths.levels, text: t("navLevels") },
    { to: paths.leaderboard, text: t("navBoard") },
  ]

  return (
    // The outer height stays the same, so the page doesn't jump when the bar shrinks on phones
    <header className="pointer-events-none sticky top-3 z-40 mx-auto mt-3 h-[6.75rem] w-full max-w-6xl px-2 md:h-16">
      <div
        className={cn(
          "pointer-events-auto flex flex-wrap items-center gap-x-3 rounded-xl border border-white/70 px-3 py-2.5 shadow-sm inset-shadow-2xs inset-shadow-white/80 backdrop-blur-xl backdrop-saturate-150 transition-colors duration-300 lg:px-6",
          scrolled ? "bg-white/70" : "bg-white/35"
        )}
      >
        <Link
          to={paths.home}
          className="heading text-xl whitespace-nowrap transition-transform active:scale-95 sm:text-2xl"
        >
          Paisa Vasool
        </Link>

        {/* Its own row on phones. It folds away while reading down and returns on the way up */}
        <nav
          className={cn(
            "order-last flex h-10 w-full items-end gap-6 overflow-hidden font-medium transition-all duration-300 md:visible md:order-none md:ms-8 md:h-auto md:w-auto md:items-center md:opacity-100",
            down && "invisible h-0 opacity-0"
          )}
        >
          {links.map(({ to, text }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "relative py-1.5 whitespace-nowrap after:absolute after:inset-x-0 after:bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100",
                  isActive && "after:scale-x-100"
                )
              }
            >
              {text}
            </NavLink>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-2 sm:gap-3">
          <LanguageSelect />
          {account ? (
            <>
              <Link
                to={paths.leaderboard}
                className="flex h-10 items-center gap-2 rounded-full bg-white/70 px-3 text-sm font-medium ring-1 ring-primary/10 transition ring-inset hover:bg-white active:scale-95 sm:px-4"
                title={t("points", { count: account.points })}
              >
                <span className="hidden max-w-32 truncate sm:inline">{account.username}</span>
                <RiTrophyLine className="size-4" />
                <span className="tabular-nums">{account.points}</span>
              </Link>
              <button
                type="button"
                aria-label={t("logout")}
                title={t("logout")}
                onClick={() => void logOut().catch((error) => toast.error(getErrorMessage(error)))}
                className="grid size-10 shrink-0 place-items-center rounded-full transition outline-none hover:bg-white/60 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-90"
              >
                <RiLogoutBoxRLine className="size-5" />
              </button>
            </>
          ) : (
            !loading && (
              <>
                <Link
                  to={paths.login}
                  className="hidden font-medium whitespace-nowrap underline-offset-4 hover:underline sm:inline"
                >
                  {t("login")}
                </Link>
                <PillLink to={paths.signup} className="h-10 px-3.5 text-sm sm:px-4">
                  {t("signup")}
                </PillLink>
              </>
            )
          )}
        </div>
      </div>
    </header>
  )
}
