import { Outlet, ScrollRestoration } from "react-router"

import { SiteHeader } from "@/components/site-header"

/** Header and sunrise shared by every screen except the call itself. */
export default function SiteLayout() {
  return (
    <div className="relative isolate flex min-h-svh flex-col">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem] sunrise lg:h-[44rem]" />
      <SiteHeader />
      <Outlet />
      <ScrollRestoration />
    </div>
  )
}
