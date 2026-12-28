import type { ReactNode } from "react"
import { RiArrowLeftLine } from "@remixicon/react"
import { Link, useLocation } from "react-router"

import { useLanguage } from "@/hooks/use-language"
import { paths } from "@/routes/paths"

/** The frame around one tool, with a way back to all of them. */
export function ToolPage({ children }: { children: ReactNode }) {
  const { t } = useLanguage()
  const group = (useLocation().state as { group?: string } | null)?.group
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pt-2 pb-16 lg:px-8 lg:pt-6">
      <Link
        to={group ? `${paths.protect}?group=${group}` : paths.protect}
        className="group flex w-fit items-center gap-1 py-2 font-medium transition-transform active:scale-95"
      >
        <RiArrowLeftLine className="size-5 transition-transform group-hover:-translate-x-1" />{" "}
        {t("toolsBack")}
      </Link>
      {children}
    </main>
  )
}
