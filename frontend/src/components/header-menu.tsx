import type { ReactNode } from "react"
import { RiFontSize, RiLogoutBoxRLine, type RemixiconComponentType } from "@remixicon/react"
import { NavLink } from "react-router"

import { PillLink } from "@/components/pill-link"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { setLargeText, useLargeText } from "@/lib/text-size"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

export interface HeaderLink {
  to: string
  text: string
  icon: RemixiconComponentType
  /** Already in the bar on big screens, so the menu leaves it out there */
  main?: boolean
}

export interface HeaderMenuProps {
  id: string
  open: boolean
  links: HeaderLink[]
  onLogOut: () => void
}

function AccountRow({ children }: { children: ReactNode }) {
  return (
    <div className="mt-2 flex items-center gap-2 border-t border-primary/10 pt-3">{children}</div>
  )
}

/**
 * Everything that isn't in the bar itself: the other pages, text size and the account.
 * It unfolds inside the bar on phones and tablets, and hangs below its button on big screens.
 */
export function HeaderMenu({ id, open, links, onLogOut }: HeaderMenuProps) {
  const { t } = useLanguage()
  const { account, loading } = useAuth()
  const large = useLargeText()

  return (
    <div
      id={id}
      className={cn(
        "order-last grid w-full transition-all duration-300 ease-out lg:absolute lg:end-0 lg:top-full lg:mt-2 lg:w-72 lg:rounded-xl lg:border lg:bg-white lg:px-2 lg:shadow-sm lg:transition-opacity lg:duration-150",
        open
          ? "visible grid-rows-[1fr] opacity-100 lg:py-2"
          : "invisible grid-rows-[0fr] opacity-0 lg:grid-rows-[1fr] lg:py-2"
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <nav className="flex flex-col gap-1 pt-3 lg:pt-0">
          {links.map(({ to, text, icon: Icon, main }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex h-12 items-center gap-3 rounded-lg px-3 text-base font-medium transition-colors outline-none hover:bg-primary/5 focus-visible:bg-primary/10 active:bg-primary/10 lg:h-11",
                  isActive && "bg-primary/5",
                  main && "lg:hidden"
                )
              }
            >
              <Icon className="size-5 shrink-0 text-saffron" />
              {text}
            </NavLink>
          ))}
          <button
            type="button"
            aria-pressed={large}
            onClick={() => setLargeText(!large)}
            className="flex h-12 items-center gap-3 rounded-lg px-3 text-base font-medium transition-colors outline-none hover:bg-primary/5 focus-visible:bg-primary/10 lg:h-11"
          >
            <RiFontSize className="size-5 shrink-0 text-saffron" />
            <span className="flex-1 text-start">{t("largeText")}</span>
            <span
              className={cn(
                "flex h-6 w-10 rounded-full p-0.5 transition-colors",
                large ? "bg-gain" : "bg-primary/20"
              )}
            >
              <span
                className={cn(
                  "size-5 rounded-full bg-white transition-transform",
                  large && "translate-x-4"
                )}
              />
            </span>
          </button>
        </nav>

        {account ? (
          <AccountRow>
            <div className="min-w-0 flex-1 px-3">
              <p className="truncate text-base font-medium">{account.username}</p>
              <p className="text-muted-foreground tabular-nums">
                {t("points", { count: account.points })}
              </p>
            </div>
            <button
              type="button"
              onClick={onLogOut}
              className="flex h-11 shrink-0 items-center gap-2 rounded-full px-4 font-medium transition outline-none hover:bg-primary/5 focus-visible:bg-primary/10 active:scale-95"
            >
              <RiLogoutBoxRLine className="size-4" /> {t("logout")}
            </button>
          </AccountRow>
        ) : (
          !loading && (
            <AccountRow>
              <PillLink to={paths.login} tone="light" className="min-h-11 flex-1 px-3">
                {t("login")}
              </PillLink>
              <PillLink to={paths.signup} className="min-h-11 flex-1 px-3">
                {t("signup")}
              </PillLink>
            </AccountRow>
          )
        )}
      </div>
    </div>
  )
}
