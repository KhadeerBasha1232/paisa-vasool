import { lazy } from "react"
import { createBrowserRouter, Navigate } from "react-router"

import { PageError } from "@/components/page-error"
import SiteLayout from "@/layouts/site-layout"
import { paths } from "@/routes/paths"

const LandingPage = lazy(() => import("@/pages/landing/landing-page"))
const LevelsPage = lazy(() => import("@/pages/levels/levels-page"))
const LeaderboardPage = lazy(() => import("@/pages/leaderboard/leaderboard-page"))
const ProgressPage = lazy(() => import("@/pages/progress/progress-page"))
const ToolsPage = lazy(() => import("@/pages/tools/tools-page"))
const CaseListPage = lazy(() => import("@/pages/case/case-list-page"))
const CasePage = lazy(() => import("@/pages/case/case-page"))
const CueCardPage = lazy(() => import("@/pages/case/cue-card-page"))
const StoryPage = lazy(() => import("@/pages/story/story-page"))
const FamilyPage = lazy(() => import("@/pages/family/family-page"))
const DrillPage = lazy(() => import("@/pages/drill/drill-page"))
const HowItWorksPage = lazy(() => import("@/pages/how-it-works/how-it-works-page"))
const AuthPage = lazy(() => import("@/pages/auth/auth-page"))
const PlayLayout = lazy(() => import("@/pages/play/play-layout"))
const BriefingPage = lazy(() => import("@/pages/play/briefing-page"))
const CallPage = lazy(() => import("@/pages/play/call-page"))
const ResultPage = lazy(() => import("@/pages/play/result-page"))

export const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    errorElement: <PageError />,
    children: [
      { path: paths.home, element: <LandingPage /> },
      { path: paths.levels, element: <LevelsPage /> },
      { path: paths.leaderboard, element: <LeaderboardPage /> },
      { path: paths.progress, element: <ProgressPage /> },
      { path: paths.tools, element: <ToolsPage /> },
      { path: paths.cases, element: <CaseListPage /> },
      { path: paths.case(":id"), element: <CasePage /> },
      { path: paths.story, element: <StoryPage /> },
      { path: paths.family, element: <FamilyPage /> },
      { path: paths.howItWorks, element: <HowItWorksPage /> },
      { path: paths.login, element: <AuthPage mode="login" /> },
      { path: paths.signup, element: <AuthPage mode="signup" /> },
    ],
  },
  {
    // One game stays alive across its briefing, call and result
    element: <PlayLayout />,
    errorElement: <PageError />,
    children: [
      {
        element: <SiteLayout />,
        children: [
          { path: paths.briefing(":level"), element: <BriefingPage /> },
          { path: paths.result(":level"), element: <ResultPage /> },
        ],
      },
      { path: paths.call(":level"), element: <CallPage /> },
    ],
  },
  { path: paths.cueCard(":id"), element: <CueCardPage />, errorElement: <PageError /> },
  { path: paths.drill, element: <DrillPage />, errorElement: <PageError /> },
  { path: "*", element: <Navigate to={paths.home} replace /> },
])
