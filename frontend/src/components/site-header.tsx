import { useEffect, useRef, useState } from "react"
import {
  RiBriefcase4Line,
  RiCloseLine,
  RiDatabase2Line,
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
import { HeaderMenu, type HeaderLink } from "@/components/header-menu"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { useScrolled } from "@/hooks/use-scrolled"
import { errorKey } from "@/lib/error-key"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

/** A glass bar that floats above the page and stays in reach while scrolling. */
export function SiteHeader() {
  const { t } = useLanguage()
  const { logOut } = useAuth()
  const scrolled = useScrolled()
  const { key: visit } = useLocation()
  // Remembers the visit it was opened on, so going anywhere closes the menu
  const [openedOn, setOpenedOn] = useState<string | null>(null)
  const open = openedOn === visit
  const bar = useRef<HTMLDivElement>(null)
  const menuButton = useRef<HTMLButtonElement>(null)
  const links: HeaderLink[] = [
    { to: paths.levels, text: t("navPractise"), icon: RiPhoneLine, main: true },
    { to: paths.cases, text: t("navCase"), icon: RiBriefcase4Line, main: true },
    { to: paths.protect, text: t("navProtect"), icon: RiShieldCheckLine, main: true },
    { to: paths.progress, text: t("navProgress"), icon: RiSafe2Line, main: true },
    { to: paths.leaderboard, text: t("navBoard"), icon: RiTrophyLine },
    { to: paths.howItWorks, text: t("navHow"), icon: RiLightbulbLine },
    { to: paths.myData, text: t("dataTitle"), icon: RiDatabase2Line },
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
    <header className="pointer-events-none sticky top-3 z-40 mx-auto mt-3 h-[3.375rem] w-full max-w-6xl px-3 lg:px-8">
      <div
        ref={bar}
        className={cn(
          "pointer-events-auto relative flex flex-wrap items-center gap-x-2 rounded-xl border border-white/60 py-2 ps-3 pe-2 text-sm shadow-xs inset-shadow-2xs inset-shadow-white/80 backdrop-blur-xl backdrop-saturate-150 transition-colors duration-300 sm:ps-4",
          scrolled ? "bg-white/75" : "bg-white/30",
          open && "max-lg:bg-white/95"
        )}
      >
        <Link
          to={paths.home}
          className="heading text-xl leading-none whitespace-nowrap transition-transform active:scale-95"
        >
          Paisa Vasool
        </Link>

        {/* Centred on the bar itself, however wide the two sides are */}
        <nav className="absolute start-1/2 hidden -translate-x-1/2 items-center gap-7 font-medium lg:flex">
          {links
            .filter(({ main }) => main)
            .map(({ to, text }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    "relative rounded-sm py-1 whitespace-nowrap outline-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-300 hover:after:scale-x-100 focus-visible:ring-3 focus-visible:ring-ring/50",
                    isActive && "after:scale-x-100"
                  )
                }
              >
                {text}
              </NavLink>
            ))}
        </nav>

        <div className="ms-auto flex items-center gap-1">
          <LanguageSelect />
          <AskPaisa
            trigger={
              <button
                type="button"
                aria-label={t("askTitle")}
                title={t("askTitle")}
                className="hidden size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition outline-none hover:brightness-125 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-90 md:grid"
              >
                <RiMicFill className="size-4.5" />
              </button>
            }
          />
          <button
            ref={menuButton}
            type="button"
            aria-label={t("menu")}
            aria-expanded={open}
            aria-controls="header-menu"
            onClick={() => setOpenedOn(open ? null : visit)}
            className="grid size-9 shrink-0 place-items-center rounded-full transition outline-none hover:bg-white/60 focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-90"
          >
            {open ? <RiCloseLine className="size-6" /> : <RiMenuLine className="size-6" />}
          </button>
        </div>

        <HeaderMenu id="header-menu" open={open} links={links} onLogOut={handleLogOut} />
      </div>
    </header>
  )
}
