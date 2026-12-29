import { Suspense, useRef } from "react"
import { Outlet, ScrollRestoration, useLocation } from "react-router"

import { BottomBar } from "@/components/bottom-bar"
import { SiteHeader } from "@/components/site-header"
import { useJudgeLink } from "@/hooks/use-judge-link"
import { usePageTitle } from "@/hooks/use-page-title"
import { useLanguage } from "@/hooks/use-language"
import { cn } from "@/lib/utils"

/** Header and sunrise shared by every screen except the call itself. */
export default function SiteLayout() {
  const { pathname } = useLocation()
  const { t } = useLanguage()
  const content = useRef<HTMLDivElement>(null)
  useJudgeLink()
  usePageTitle(content)
  // A briefing has its own button at the bottom of the screen
  const hasBar = !pathname.startsWith("/play/")
  return (
    <div
      className={cn(
        "relative isolate flex min-h-svh flex-col overflow-x-clip",
        hasBar && "max-md:pb-20"
      )}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] sunrise lg:h-[44rem]" />
      <button
        type="button"
        onClick={() => {
          content.current?.focus({ preventScroll: true })
          content.current?.scrollIntoView()
        }}
        className="sr-only rounded-lg bg-primary px-4 py-3 text-primary-foreground outline-none focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 focus:max-w-[calc(100%-1.5rem)] focus:px-4 focus:py-3"
      >
        {t("skipToContent")}
      </button>
      <SiteHeader />
      {/* A new key on each page replays the entrance */}
      <div
        key={pathname}
        ref={content}
        tabIndex={-1}
        className="flex flex-1 animate-page scroll-mt-24 flex-col outline-none"
      >
        <Suspense>
          <Outlet />
        </Suspense>
      </div>
      {hasBar && <BottomBar />}
      <ScrollRestoration />
    </div>
  )
}
