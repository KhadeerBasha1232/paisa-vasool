import { useEffect, useState } from "react"

import { getErrorMessage } from "@/lib/api/api-error"
import { healthApi } from "@/lib/api/health-api"

/** A one-line message about the server and API key. */
export function useHealth() {
  const [message, setMessage] = useState("Checking the server...")

  useEffect(() => {
    const controller = new AbortController()
    healthApi
      .get(controller.signal)
      .then((health) =>
        setMessage(
          health.sarvam_key_set
            ? "Server is running and the Sarvam key is set."
            : "Server is running. Add SARVAM_API_KEY to backend/.env and restart it."
        )
      )
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setMessage(getErrorMessage(error))
      })
    return () => controller.abort()
  }, [])

  return message
}
