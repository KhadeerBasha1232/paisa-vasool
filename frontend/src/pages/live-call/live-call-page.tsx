import { useEffect, useState } from "react"
import { RiPhoneFill, RiTimerLine, RiTranslate2 } from "@remixicon/react"
import { Link } from "react-router"

import { PillButton } from "@/components/pill-button"
import { ToolCard } from "@/components/tool-card"
import { ToolPage } from "@/components/tool-page"
import { useLanguage } from "@/hooks/use-language"
import { liveCallApi } from "@/lib/api/live-call-api"
import { LiveResult } from "@/pages/live-call/components/live-result"
import { LiveScreen } from "@/pages/live-call/components/live-screen"
import { useLiveCall } from "@/pages/live-call/hooks/use-live-call"
import { paths } from "@/routes/paths"
import type { LiveCallInfo } from "@/types/live-call"

const DEFAULT_SECONDS = 120

/** A practice scam call where the player just talks. It never counts for the leaderboard. */
export default function LiveCallPage() {
  const { t, language } = useLanguage()
  const [info, setInfo] = useState<LiveCallInfo | null>(null)
  const call = useLiveCall(info?.max_seconds ?? DEFAULT_SECONDS)
  const { stage, result, error } = call

  useEffect(() => {
    const page = new AbortController()
    liveCallApi
      .about(page.signal)
      .then(setInfo)
      // Starting the call shows what is wrong
      .catch(() => {})
    return () => page.abort()
  }, [])

  if (stage === "done" && result) {
    return (
      <ToolPage>
        <LiveResult result={result} onAgain={() => void call.start()} />
      </ToolPage>
    )
  }
  if (stage !== "ready") {
    return (
      <main className="px-4 pt-2 pb-8">
        <LiveScreen
          stage={stage}
          speaking={call.speaking}
          lines={call.lines}
          onHangUp={stage === "calling" ? call.cancel : call.hangUp}
        />
      </main>
    )
  }

  const off = info?.available === false
  return (
    <ToolPage>
      <ToolCard
        character="scam"
        mood="warm"
        title={t("liveTitle")}
        text={t("liveText")}
        privacy={t("livePrivacy")}
      >
        <p className="rounded-sm bg-[#ffd166] px-3 py-1 text-sm font-semibold">
          {t("practiceCall")}
        </p>
        <p className="flex gap-2.5 leading-relaxed">
          <RiTimerLine className="mt-0.5 size-5 shrink-0 text-saffron" /> {t("liveLength")}
        </p>
        {info && !info.languages.includes(language) && (
          <p className="flex gap-2.5 leading-relaxed">
            <RiTranslate2 className="mt-0.5 size-5 shrink-0 text-saffron" />
            <span className="min-w-0">
              {t("liveEnglish")}{" "}
              <Link to={paths.levels} className="font-medium underline underline-offset-4">
                {t("navPractise")}
              </Link>
            </span>
          </p>
        )}
        {(off || error) && (
          <p role="alert" className="rounded-lg bg-[#fff3e0] p-3.5 leading-relaxed text-[#7a4300]">
            {t(off || !error ? "liveOff" : error)}
          </p>
        )}
        <PillButton disabled={off} onClick={() => void call.start()}>
          <RiPhoneFill /> {t("liveStart")}
        </PillButton>
      </ToolCard>
    </ToolPage>
  )
}
