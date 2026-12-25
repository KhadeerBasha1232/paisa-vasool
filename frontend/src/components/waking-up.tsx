import { useEffect, useState } from "react"

import { useLanguage } from "@/hooks/use-language"

const DELAY_MS = 4000

/** Explains a long wait. It stays hidden for normal, short ones. */
export function WakingUp() {
  const { t } = useLanguage()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!visible) return null
  return (
    <p className="animate-rise-in text-center text-muted-foreground" role="status">
      {t("wakingUp")}
    </p>
  )
}
