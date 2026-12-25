import { Suspense } from "react"
import { Outlet, ScrollRestoration, useLocation } from "react-router"

import { SiteHeader } from "@/components/site-header"
import { useJudgeLink } from "@/hooks/use-judge-link"

/** Header and sunrise shared by every screen except the call itself. */
export default function SiteLayout() {
  const { pathname } = useLocation()
  useJudgeLink()
  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-x-clip">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] sunrise lg:h-[44rem]" />
      <SiteHeader />
      {/* A new key on each page replays the entrance */}
      <div key={pathname} className="flex flex-1 animate-page flex-col">
        <Suspense>
          <Outlet />
        </Suspense>
      </div>
      <ScrollRestoration />
    </div>
  )
}
