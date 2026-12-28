import { lazy } from "react"
import { createBrowserRouter, Navigate } from "react-router"

import { PageError } from "@/components/page-error"
import SiteLayout from "@/layouts/site-layout"
import { paths } from "@/routes/paths"

const LandingPage = lazy(() => import("@/pages/landing/landing-page"))
const LevelsPage = lazy(() => import("@/pages/levels/levels-page"))
const LeaderboardPage = lazy(() => import("@/pages/leaderboard/leaderboard-page"))
const ProgressPage = lazy(() => import("@/pages/progress/progress-page"))
const ProtectPage = lazy(() => import("@/pages/protect/protect-page"))
const ScamCheckPage = lazy(() => import("@/pages/protect/scam-check-page"))
const LiveCallPage = lazy(() => import("@/pages/live-call/live-call-page"))
const PausePage = lazy(() => import("@/pages/protect/pause-page"))
const ProofPage = lazy(() => import("@/pages/protect/proof-page"))
const DemoPage = lazy(() => import("@/pages/protect/demo-page"))
const BillCheckPage = lazy(() => import("@/pages/protect/bill-check-page"))
const OfferLetterPage = lazy(() => import("@/pages/protect/offer-letter-page"))
const QuotesPage = lazy(() => import("@/pages/protect/quotes-page"))
const EmiPage = lazy(() => import("@/pages/protect/emi-page"))
const EmiPracticePage = lazy(() => import("@/pages/protect/emi-practice-page"))
const CancelPracticePage = lazy(() => import("@/pages/protect/cancel-practice-page"))
const EvidencePage = lazy(() => import("@/pages/protect/evidence-page"))
const RightsPage = lazy(() => import("@/pages/protect/rights-page"))
const ExcusePage = lazy(() => import("@/pages/protect/excuse-page"))
const MessagePage = lazy(() => import("@/pages/protect/message-page"))
const PromisesPage = lazy(() => import("@/pages/protect/promises-page"))
const SavingsPage = lazy(() => import("@/pages/protect/savings-page"))
const TalkPage = lazy(() => import("@/pages/protect/talk-page"))
const LinesPage = lazy(() => import("@/pages/protect/lines-page"))
const SmallPrintPage = lazy(() => import("@/pages/protect/small-print-page"))
const PricePage = lazy(() => import("@/pages/protect/price-page"))
const WaitPage = lazy(() => import("@/pages/protect/wait-page"))
const SpentPage = lazy(() => import("@/pages/protect/spent-page"))
const RepeatsPage = lazy(() => import("@/pages/protect/repeats-page"))
const DatesPage = lazy(() => import("@/pages/protect/dates-page"))
const SplitPage = lazy(() => import("@/pages/protect/split-page"))
const DealPage = lazy(() => import("@/pages/protect/deal-page"))
const QuietPage = lazy(() => import("@/pages/quiet/quiet-page"))
const CatchPricePage = lazy(() => import("@/pages/catch-price/catch-price-page"))
const MyDataPage = lazy(() => import("@/pages/my-data/my-data-page"))
const CaseListPage = lazy(() => import("@/pages/case/case-list-page"))
const CasePage = lazy(() => import("@/pages/case/case-page"))
const NextPage = lazy(() => import("@/pages/case/next-page"))
const CueCardPage = lazy(() => import("@/pages/case/cue-card-page"))
const StoryPage = lazy(() => import("@/pages/story/story-page"))
const FamilyPage = lazy(() => import("@/pages/family/family-page"))
const DrillPage = lazy(() => import("@/pages/drill/drill-page"))
const QuickPage = lazy(() => import("@/pages/quick/quick-page"))
const PassportPage = lazy(() => import("@/pages/passport/passport-page"))
const HabitPage = lazy(() => import("@/pages/habit/habit-page"))
const PaisaStoryPage = lazy(() => import("@/pages/paisa-story/paisa-story-page"))
const PartyPage = lazy(() => import("@/pages/party/party-page"))
const PartyRoomPage = lazy(() => import("@/pages/party/party-room-page"))
const JoinPage = lazy(() => import("@/pages/party/join-page"))
const MakePage = lazy(() => import("@/pages/make/make-page"))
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
      { path: paths.protect, element: <ProtectPage /> },
      { path: "/tools", element: <Navigate to={paths.protect} replace /> },
      { path: paths.scamCheck, element: <ScamCheckPage /> },
      { path: paths.liveCall, element: <LiveCallPage /> },
      { path: paths.pause, element: <PausePage /> },
      { path: paths.proof, element: <ProofPage /> },
      { path: paths.demo, element: <DemoPage /> },
      { path: paths.billCheck, element: <BillCheckPage /> },
      { path: paths.offerLetter, element: <OfferLetterPage /> },
      { path: paths.quotes, element: <QuotesPage /> },
      { path: paths.emi, element: <EmiPage /> },
      { path: paths.emiPractice, element: <EmiPracticePage /> },
      { path: paths.escape, element: <CancelPracticePage /> },
      { path: paths.evidence, element: <EvidencePage /> },
      { path: paths.rights, element: <RightsPage /> },
      { path: paths.excuse, element: <ExcusePage /> },
      { path: paths.message, element: <MessagePage /> },
      { path: paths.promises, element: <PromisesPage /> },
      { path: paths.savings, element: <SavingsPage /> },
      { path: paths.talk, element: <TalkPage /> },
      { path: paths.lines, element: <LinesPage /> },
      { path: paths.smallPrint, element: <SmallPrintPage /> },
      { path: paths.price, element: <PricePage /> },
      { path: paths.wait, element: <WaitPage /> },
      { path: paths.spent, element: <SpentPage /> },
      { path: paths.repeats, element: <RepeatsPage /> },
      { path: paths.dates, element: <DatesPage /> },
      { path: paths.split, element: <SplitPage /> },
      { path: paths.deal, element: <DealPage /> },
      { path: paths.quiet, element: <QuietPage /> },
      { path: paths.catchPrice, element: <CatchPricePage /> },
      { path: paths.myData, element: <MyDataPage /> },
      { path: paths.cases, element: <CaseListPage /> },
      { path: paths.case(":id"), element: <CasePage /> },
      { path: paths.caseNext(":id"), element: <NextPage /> },
      { path: paths.story, element: <StoryPage /> },
      { path: paths.family, element: <FamilyPage /> },
      { path: paths.quick, element: <QuickPage /> },
      { path: paths.passport, element: <PassportPage /> },
      { path: paths.habit, element: <HabitPage /> },
      { path: paths.paisaStory, element: <PaisaStoryPage /> },
      { path: paths.party, element: <PartyPage /> },
      { path: paths.partyRoom(":code"), element: <PartyRoomPage /> },
      { path: paths.partyJoin(), element: <JoinPage /> },
      { path: paths.make, element: <MakePage /> },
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
