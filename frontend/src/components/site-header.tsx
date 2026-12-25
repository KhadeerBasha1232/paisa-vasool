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
    <header className="pointer-events-none sticky top-3 z-40 mx-auto mt-3 h-[5.5rem] w-full max-w-6xl px-3 md:h-[3.125rem] lg:px-8">
      <div
        className={cn(
          "pointer-events-auto flex flex-wrap items-center gap-x-2 rounded-xl border border-white/60 py-2 ps-3 pe-2 text-sm shadow-xs inset-shadow-2xs inset-shadow-white/80 backdrop-blur-xl backdrop-saturate-150 transition-colors duration-300 sm:ps-4",
          scrolled ? "bg-white/75" : "bg-white/30"
        )}
      >
        <Link
          to={paths.home}
          className="heading text-xl leading-none whitespace-nowrap transition-transform active:scale-95"
        >
          Paisa Vasool
        </Link>

        {/* Its own row on phones. It folds away while reading down and returns on the way up */}
        <nav
          className={cn(
            "order-last flex h-8 w-full items-end gap-5 overflow-hidden font-medium transition-all duration-300 md:visible md:order-none md:ms-6 md:h-auto md:w-auto md:items-center md:opacity-100",
            down && "invisible h-0 opacity-0"
          )}
        >
          {links.map(({ to, text }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "relative py-1 whitespace-nowrap after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:rounded-full after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100",
                  isActive && "after:scale-x-100"
                )
              }
            >
              {text}
            </NavLink>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <LanguageSelect />
          {account ? (
            <>
              <Link
                to={paths.leaderboard}
                className="flex h-9 items-center gap-1.5 rounded-full px-2.5 font-medium transition hover:bg-white/60 active:scale-95 md:h-8"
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
                className="grid size-9 shrink-0 place-items-center rounded-full transition outline-none hover:bg-white/60 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-90 md:size-8"
              >
                <RiLogoutBoxRLine className="size-4" />
              </button>
            </>
          ) : (
            !loading && (
              <>
                <Link
                  to={paths.login}
                  className="hidden h-8 items-center rounded-full px-3 font-medium whitespace-nowrap transition hover:bg-white/60 sm:flex"
                >
                  {t("login")}
                </Link>
                <PillLink to={paths.signup} className="h-9 px-4 text-sm md:h-8 md:px-3.5">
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
