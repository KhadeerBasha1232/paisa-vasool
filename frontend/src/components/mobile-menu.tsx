import type { ReactNode } from "react"
import { RiFontSize, RiLogoutBoxRLine, type RemixiconComponentType } from "@remixicon/react"
import { NavLink } from "react-router"

import { PillLink } from "@/components/pill-link"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { setLargeText, useLargeText } from "@/lib/text-size"
import { cn } from "@/lib/utils"
import { paths } from "@/routes/paths"

export interface MobileMenuProps {
  id: string
  open: boolean
  links: { to: string; text: string; icon: RemixiconComponentType }[]
  onLogOut: () => void
}

function AccountRow({ children }: { children: ReactNode }) {
  return (
    <div className="mt-2 flex items-center gap-2 border-t border-primary/10 pt-3">{children}</div>
  )
}

/** The part of the header that unfolds on phones and tablets: page links, then the account. */
export function MobileMenu({ id, open, links, onLogOut }: MobileMenuProps) {
  const { t } = useLanguage()
  const { account, loading } = useAuth()
  const large = useLargeText()

  return (
    <div
      id={id}
      className={cn(
        "order-last grid w-full transition-all duration-300 ease-out xl:hidden",
        open ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"
      )}
    >
      <div className="min-h-0 overflow-hidden">
        <nav className="flex flex-col gap-1 pt-3">
          {links.map(({ to, text, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex h-12 items-center gap-3 rounded-lg px-3 text-base font-medium transition-colors outline-none hover:bg-primary/5 focus-visible:bg-primary/10 active:bg-primary/10",
                  isActive && "bg-primary/5"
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
            className="flex h-12 items-center gap-3 rounded-lg px-3 text-base font-medium transition-colors outline-none hover:bg-primary/5 focus-visible:bg-primary/10"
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
              <PillLink to={paths.login} tone="light" className="h-11 flex-1 px-3">
                {t("login")}
              </PillLink>
              <PillLink to={paths.signup} className="h-11 flex-1 px-3">
                {t("signup")}
              </PillLink>
            </AccountRow>
          )
        )}
      </div>
    </div>
  )
}
