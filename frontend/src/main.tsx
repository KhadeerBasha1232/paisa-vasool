import { StrictMode, Suspense } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router"
import { Toaster } from "sonner"

import "./index.css"
import "@/lib/text-size"
import { AuthProvider } from "@/components/auth-provider"
import { LanguageProvider } from "@/components/language-provider"
import { startOffline } from "@/lib/offline"
import { router } from "@/routes/router"

// After an update, an open tab may ask for files that are gone. Loading the page again gets the new ones.
const RELOADED_KEY = "paisa-vasool-reloaded"
window.addEventListener("vite:preloadError", (event) => {
  const last = Number(sessionStorage.getItem(RELOADED_KEY))
  if (Date.now() - last < 60_000) return
  sessionStorage.setItem(RELOADED_KEY, String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

startOffline()

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <AuthProvider>
        <Suspense>
          <RouterProvider router={router} />
        </Suspense>
        <Toaster richColors closeButton position="top-center" />
      </AuthProvider>
    </LanguageProvider>
  </StrictMode>
)
