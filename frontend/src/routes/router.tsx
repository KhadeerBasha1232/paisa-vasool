import { lazy } from "react"
import { createBrowserRouter } from "react-router"

import { paths } from "@/routes/paths"

const HomePage = lazy(() => import("@/pages/home/home-page"))

export const router = createBrowserRouter([
  { path: paths.home, element: <HomePage /> },
])
