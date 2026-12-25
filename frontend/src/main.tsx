import { StrictMode, Suspense } from "react"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router"
import { Toaster } from "sonner"

import "./index.css"
import { AuthProvider } from "@/components/auth-provider"
import { LanguageProvider } from "@/components/language-provider"
import { router } from "@/routes/router"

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
