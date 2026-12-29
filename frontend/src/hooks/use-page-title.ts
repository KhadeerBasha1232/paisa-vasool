import { useEffect, type RefObject } from "react"
import { useLocation } from "react-router"

import { paths } from "@/routes/paths"

const APP = "Paisa Vasool"

/** These headings can hold the player's own words, so they stay out of the browser history. */
const isPrivate = (pathname: string) =>
  pathname.startsWith(`${paths.cases}/`) || pathname.startsWith(paths.briefing("own"))

/** Names the browser tab after the page's heading, in the language on screen. */
export function usePageTitle(content: RefObject<HTMLElement | null>) {
  const { pathname } = useLocation()
  useEffect(() => {
    const element = content.current
    if (!element || pathname === paths.home || isPrivate(pathname)) {
      document.title = APP
      return
    }
    const update = () => {
      const heading = element.querySelector("h1")?.textContent?.replace(/\s+/g, " ").trim()
      const title = heading ? `${heading} · ${APP}` : APP
      if (document.title !== title) document.title = title
    }
    update()
    // Pages load after the layout, and the language can change under the heading
    const observer = new MutationObserver(update)
    observer.observe(element, { childList: true, subtree: true, characterData: true })
    return () => {
      observer.disconnect()
      document.title = APP
    }
  }, [content, pathname])
}
