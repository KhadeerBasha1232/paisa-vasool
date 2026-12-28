import { languages, pageLanguage } from "@/lib/languages"
import { savedPages } from "@/lib/saved-pages"

/** Loads what must open without internet, so the service worker keeps a copy. */
function keepForOffline(language: string) {
  void import("@/pages/case/case-page").catch(() => {})
  void import("@/pages/case/cue-card-page").catch(() => {})
  void import("@/pages/protect/rights-page").catch(() => {})
  void savedPages(language)
  const texts = import.meta.glob("../content/rights/*.json")
  void texts[`../content/rights/${language}.json`]?.().catch(() => {})
}

/** Turns on offline use in the built website. Development stays without it. */
export function startOffline() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        // After the first page has settled, so it doesn't compete for a slow connection
        setTimeout(
          () =>
            keepForOffline(
              languages.find((one) => pageLanguage(one.code) === document.documentElement.lang)
                ?.code ?? "en-IN"
            ),
          5000
        )
      })
      .catch(() => {})
  })
}
