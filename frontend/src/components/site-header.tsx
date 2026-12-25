import { useEffect, useRef, useState } from "react"
import {
  RiBriefcase4Line,
  RiCloseLine,
  RiLogoutBoxRLine,
  RiLightbulbLine,
  RiMenuLine,
  RiMicFill,
  RiPhoneLine,
  RiSafe2Line,
  RiShieldCheckLine,
  RiTrophyLine,
} from "@remixicon/react"
import { Link, NavLink, useLocation } from "react-router"
import { toast } from "sonner"

import { AskPaisa } from "@/components/ask-paisa"
import { LanguageSelect } from "@/components/language-select"
import { MobileMenu } from "@/components/mobile-menu"
import { PillLink } from "@/components/pill-link"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { useScrolled } from "@/hooks/use-scrolled"
import { errorKey } from "@/lib/error-key"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

/** A glass bar that floats above the page and stays in reach while scrolling. */
export function SiteHeader() {
  const { t } = useLanguage()
  const { account, loading, logOut } = useAuth()
  const scrolled = useScrolled()
  const { key: visit } = useLocation()
  // Remembers the visit it was opened on, so going anywhere closes the menu
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const open = openedOn === visit
  const bar = useRef<HTMLDivElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const links = [
    { to: paths.levels, text: t("navPractise"), icon: RiPhoneLine },
    { to: paths.cases, text: t("navCase"), icon: RiBriefcase4Line },
    { to: paths.protect, text: t("navProtect"), icon: RiShieldCheckLine },
    { to: paths.progress, text: t("navProgress"), icon: RiSafe2Line },
    { to: paths.leaderboard, text: t("navBoard"), icon: RiTrophyLine },
    { to: paths.howItWorks, text: t("navHow"), icon: RiLightbulbLine },
  ]

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!bar.current?.contains(event.target as Node)) setOpenedOn(null)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpenedOn(null)
      menuButton.current?.focus()
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  const handleLogOut = () => {
    setOpenedOn(null)
    void logOut().catch((error) => toast.error(t(errorKey(error))))
  }

  return (
    // The outer height stays the same, so the open menu covers the page instead of pushing it down
    <header className="pointer-events-none sticky top-3 z-40 mx-auto mt-3 h-[3.375rem] w-full max-w-6xl px-3 lg:px-8 xl:h-[3.125rem]">
      <div
        ref={bar}
        className={cn(
          "pointer-events-auto flex flex-wrap items-center gap-x-2 rounded-xl border border-white/60 py-2 ps-3 pe-2 text-sm shadow-xs inset-shadow-2xs inset-shadow-white/80 backdrop-blur-xl backdrop-saturate-150 transition-colors duration-300 sm:ps-4",
          scrolled ? "bg-white/75" : "bg-white/30",
          open && "max-xl:bg-white/95"
        )}
      >
        <Link
          to={paths.home}
          className="heading text-xl leading-none whitespace-nowrap transition-transform active:scale-95"
        >
          Paisa Vasool
        </Link>

        <nav className="ms-5 hidden items-center gap-4 font-medium xl:flex">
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
          <AskPaisa
            trigger={
              <button
                type="button"
                className="hidden h-8 items-center gap-1.5 rounded-full bg-saffron/90 px-3 font-medium whitespace-nowrap text-primary transition outline-none hover:brightness-105 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-95 md:flex"
              >
                <RiMicFill className="size-4" /> {t("askTitle")}
              </button>
            }
          />
          <LanguageSelect />
          <div className="hidden items-center gap-2 xl:flex">
            {account ? (
              <>
                <Link
                  to={paths.leaderboard}
                  className="flex h-8 items-center gap-1.5 rounded-full px-2.5 font-medium transition hover:bg-white/60 active:scale-95"
                  title={t("points", { count: account.points })}
                >
                  <span className="max-w-32 truncate">{account.username}</span>
                  <RiTrophyLine className="size-4" />
                  <span className="tabular-nums">{account.points}</span>
                </Link>
                <button
                  type="button"
                  aria-label={t("logout")}
                  title={t("logout")}
                  onClick={handleLogOut}
                  className="grid size-8 shrink-0 place-items-center rounded-full transition outline-none hover:bg-white/60 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-90"
                >
                  <RiLogoutBoxRLine className="size-4" />
                </button>
              </>
            ) : (
              !loading && (
                <>
                  <Link
                    to={paths.login}
                    className="flex h-8 items-center rounded-full px-3 font-medium whitespace-nowrap transition hover:bg-white/60"
                  >
                    {t("login")}
                  </Link>
                  <PillLink to={paths.signup} className="h-8 px-3.5 text-sm">
                    {t("signup")}
                  </PillLink>
                </>
              )
            )}
          </div>
          <button
            ref={menuButton}
            type="button"
            aria-label={t("menu")}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpenedOn(open ? null : visit)}
            className="grid size-9 shrink-0 place-items-center rounded-full transition outline-none hover:bg-white/60 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-90 xl:hidden"
          >
            {open ? <RiCloseLine className="size-6" /> : <RiMenuLine className="size-6" />}
          </button>
        </div>

        <MobileMenu id="mobile-menu" open={open} links={links} onLogOut={handleLogOut} />
      </div>
    </header>
  )
}
