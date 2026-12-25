import { lazy } from "react"
import { createBrowserRouter, Navigate } from "react-router"

import SiteLayout from "@/layouts/site-layout"
import { paths } from "@/routes/paths"

const LandingPage = lazy(() => import("@/pages/landing/landing-page"))
const LevelsPage = lazy(() => import("@/pages/levels/levels-page"))
const AuthPage = lazy(() => import("@/pages/auth/auth-page"))
const PlayLayout = lazy(() => import("@/pages/play/play-layout"))
const BriefingPage = lazy(() => import("@/pages/play/briefing-page"))
const CallPage = lazy(() => import("@/pages/play/call-page"))
const ResultPage = lazy(() => import("@/pages/play/result-page"))

export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    children: [
      { path: paths.home, element: <LandingPage /> },
      { path: paths.levels, element: <LevelsPage /> },
      { path: paths.login, element: <AuthPage mode="login" /> },
      { path: paths.signup, element: <AuthPage mode="signup" /> },
    ],
  },
  {
    // One game stays alive across its briefing, call and result
    element: <PlayLayout />,
    children: [
      {
        element: <SiteLayout />,
        children: [
          { path: paths.landlord, element: <BriefingPage /> },
          { path: paths.landlordResult, element: <ResultPage /> },
        ],
      },
      { path: paths.landlordCall, element: <CallPage /> },
    ],
  },
  { path: "*", element: <Navigate to={paths.home} replace /> },
])
