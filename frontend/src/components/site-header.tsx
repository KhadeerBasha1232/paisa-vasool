import { RiLogoutBoxRLine, RiWallet3Line } from "@remixicon/react"
import { Link } from "react-router"
import { toast } from "sonner"

import { LanguageSelect } from "@/components/language-select"
import { PillLink } from "@/components/pill-link"
import { useAuth } from "@/hooks/use-auth"
import { useLanguage } from "@/hooks/use-language"
import { getErrorMessage } from "@/lib/api/api-error"
import { formatRupees } from "@/lib/format-rupees"
import { paths } from "@/routes/paths"

export function SiteHeader() {
  const { t } = useLanguage()
  const { account, loading, logOut } = useAuth()

  return (
    <header className="mx-auto flex w-full max-w-6xl items-center gap-3 px-5 py-4 lg:px-8">
      <Link to={paths.home} className="me-auto heading text-xl whitespace-nowrap sm:text-2xl">
        Paisa Vasool
      </Link>

      <nav className="me-3 hidden items-center gap-7 font-medium md:flex">
        <Link to={paths.levels} className="underline-offset-4 hover:underline">
          {t("navLevels")}
        </Link>
        <Link to={`${paths.home}#how`} className="underline-offset-4 hover:underline">
          {t("navHow")}
        </Link>
      </nav>

      <LanguageSelect />

      {account ? (
        <>
          <span
            className="flex h-10 items-center gap-2 rounded-full bg-white/70 px-3 text-sm font-medium ring-1 ring-primary/10 ring-inset sm:px-4"
            title={`${account.username}: ${t("totalSaved")}`}
          >
            <span className="hidden max-w-32 truncate sm:inline">{account.username}</span>
            <RiWallet3Line className="hidden size-4 sm:inline" />
            <span className="tabular-nums">{formatRupees(account.total_saved)}</span>
          </span>
          <button
            type="button"
            aria-label={t("logout")}
            title={t("logout")}
            onClick={() => void logOut().catch((error) => toast.error(getErrorMessage(error)))}
            className="grid size-10 shrink-0 place-items-center rounded-full outline-none hover:bg-white/60 focus-visible:ring-3 focus-visible:ring-ring/50"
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
            <PillLink to={paths.signup} className="h-10 px-4 text-sm">
              {t("signup")}
            </PillLink>
          </>
        )
      )}
    </header>
  )
}
