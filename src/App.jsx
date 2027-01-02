import { lazy, Suspense, useEffect } from 'react';
import { RouteLoading } from "./looks/RouteLoading.jsx";
import Motion from './ui/Motion.jsx';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { setMusicRoute } from './ui/music';
import WelcomePage from './welcome';
import VersionSwitch from './ui/VersionSwitch';
import WorldAsk from './ui/WorldAsk';
import Lens from './ui/Lens';
import SafetyNet from './ui/SafetyNet';
import { SourceHost } from './sources/SourceButton.jsx';
import NutrientSheets from './sheet/NutrientSheets.jsx';
import Calm from './calm/Calm.jsx';
import ReadMarks from './read/ReadMarks';
import { bootAccounts } from './account/boot';

// tab intros and the first-visit tour (src/tabintro): its own chunk, so it never delays a page
import CitrusHome from './ui/CitrusHome.jsx';
// The canvas text intros (src/tabintro, 19 Dec) are no longer mounted (25 Dec: restore the Blender intros, src/alive).
// The first-visit pointer tour lives in src/tabintro/Tour.jsx and keeps its menu-pause fix.
const PointerTour = lazy(() => import('./tabintro/Tour.jsx'));
const Guide = lazy(() => import('./guide/Guide.jsx'));
const Modes = lazy(() => import('./modes/Modes.jsx'));   // guide, whole page, or one thing at a time
const Montage = lazy(() => import('./montage/Montage.jsx'));
const Home = lazy(() => import('./home/Home'));
const HomeNext = lazy(() => import('./home/HomeNext.jsx'));
const HomeDiya = lazy(() => import('./home/HomeDiya.jsx'));
const First = lazy(() => import('./first/First'));
const ConsultPage = lazy(() => import('./home/ConsultPage'));
const TrackPage = lazy(() => import('./home/TrackPage'));
const DiyaPage = lazy(() => import('./home/DiyaPage'));
const AtlasPage = lazy(() => import('./atlas/AtlasPage'));
const FieldAtlas = lazy(() => import('./fieldatlas/FieldAtlas'));
const SmallStudy = lazy(() => import('./simulate/SmallStudy.jsx'));
const SimIndex = lazy(() => import('./simulate/SimIndex.jsx'));
const Confounding = lazy(() => import('./simulate/Confounding.jsx'));
const RegressionToMean = lazy(() => import('./simulate/RegressionToMean.jsx'));
const RiskSizes = lazy(() => import('./simulate/RiskSizes.jsx'));
const ManyTests = lazy(() => import('./simulate/ManyTests.jsx'));
const GraphPage = lazy(() => import('./graph/GraphPage.jsx'));
const ResearchPage = lazy(() => import('./research/ResearchPage.jsx'));
const CoursePage = lazy(() => import('./certified/course/CoursePage.jsx'));
const UkCoursePage = lazy(() => import('./certified/ukcourse/CoursePage.jsx'));
const LiverCell = lazy(() => import('./cellmap/LiverCell.jsx'));
const Mysteries = lazy(() => import('./mysteries/Mysteries'));
const LibraryPage = lazy(() => import('./articles/LibraryPage'));
const ArticlePage = lazy(() => import('./articles/ArticlePage'));
const AudiencePage = lazy(() => import('./articles/AudiencePage'));
const PlayPage = lazy(() => import('./play/PlayPage'));
const YouPage = lazy(() => import('./you/YouPage'));
const TermHost = lazy(() => import('./glossary/TermHost'));
const GlossaryPage = lazy(() => import('./glossary/GlossaryPage'));
const LadderPage = lazy(() => import('./deepterms/LadderPage.jsx'));
const RefPage = lazy(() => import('./refcards/RefPage.jsx'));
const RefRoute = lazy(() => import('./refcards/RefRoute.jsx'));
const CertifiedPage = lazy(() => import('./certified/CertifiedPage'));
const CertLanding = lazy(() => import('./certified/LandingPage'));
const CertTrack = lazy(() => import('./certified/TrackPage'));
const CertCompare = lazy(() => import('./certified/Compare'));
const SurveyPage = lazy(() => import('./survey/SurveyPage'));
import Christmas from './christmas/Christmas.jsx';
import Gate from './first/Gate.jsx';   // the first visit: one path, then one thing at a time (src/ui/turns.js)
const NutrientsIndex = lazy(() => import('./nutrients/NutrientsIndex'));
const NutrientPage = lazy(() => import('./nutrients/NutrientPage'));
const PlatePage = lazy(() => import('./plate/PlatePage'));
const BuildPage = lazy(() => import('./plate/build/BuildPage'));
const ScanPage = lazy(() => import('./plate/scan/ScanPage.jsx'));   // photograph a plate (docs/plate-scan.md)
const FoodsIndex = lazy(() => import('./foods/FoodsIndex'));
const FoodPage = lazy(() => import('./foods/FoodPage'));
const DigestionPage = lazy(() => import('./digestion/DigestionPage.jsx'));
const AccountPage = lazy(() => import('./account/AccountPage'));
const PrivacyPage = lazy(() => import('./account/PrivacyPage'));
const HowWeGrade = lazy(() => import('./method/HowWeGrade.jsx'));
const BodyPage = lazy(() => import('./body/BodyPage'));
const ActivePage = lazy(() => import('./active/ActivePage'));
const FestivitiesPage = lazy(() => import('./festivities/FestivitiesPage.jsx'));   // the Festivities tab (src/festivities)
// resumes account sync on any page for a device that is already signed in; compiles to nothing with VITE_ACCOUNTS off
bootAccounts();
const loading = <RouteLoading />;
const L = (el) => <Suspense fallback={loading}>{el}</Suspense>;

// site music follows the route (src/content/music.json, docs/music.md); silent unless the viewer turned it on
function MusicRoute() {
  const { pathname } = useLocation();
  useEffect(() => { setMusicRoute(pathname); }, [pathname]);
  return null;
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <>
    <SafetyNet at={pathname}>
    {/* every known word on every page opens its card, at every mention (src/glossary/engine.js) */}
    <Suspense fallback={null}><TermHost /></Suspense>
    <NutrientSheets />
    <SourceHost />
    <Motion />
    <Calm />
    <Suspense fallback={null}><Guide /></Suspense>
    <Suspense fallback={null}><Modes /></Suspense>
    <ReadMarks />
    <Christmas card={pathname === "/"} />
    <Gate />
    <Routes>
      <Route path="/" element={L(<Home />)} />
      <Route path="/home-next" element={L(<HomeNext />)} />
      <Route path="/home-diya" element={L(<HomeDiya />)} />
      {/* The v1 home, article and creator pages showed fictional experts and invented reader quotes, and /lean a calorie
          counter. Retired here as on og (2026-12-16); the components stay in src/. */}
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="/article" element={<Navigate to="/articles" replace />} />
      <Route path="/creator" element={<Navigate to="/diya" replace />} />
      <Route path="/lean" element={L(<TrackPage id="lean" />)} />
      <Route path="/strength" element={L(<TrackPage id="strength" />)} />
      <Route path="/longevity" element={L(<TrackPage id="longevity" />)} />
      <Route path="/start" element={L(<First mode="page" />)} />
      <Route path="/welcome" element={<WelcomePage />} />
      <Route path="/consult" element={L(<ConsultPage />)} />
      <Route path="/diya" element={L(<DiyaPage />)} />
      <Route path="/nutrients" element={L(<NutrientsIndex />)} />
      <Route path="/nutrients/:id" element={L(<NutrientPage />)} />
      <Route path="/plate" element={L(<PlatePage />)} />
      <Route path="/plate/build" element={L(<BuildPage />)} />
      <Route path="/plate/scan" element={L(<ScanPage />)} />
      <Route path="/foods" element={L(<FoodsIndex />)} />
      <Route path="/foods/:id" element={L(<FoodPage />)} />
      <Route path="/digestion" element={L(<DigestionPage />)} />
      <Route path="/fields" element={L(<FieldAtlas />)} />
      <Route path="/simulate" element={L(<SimIndex />)} />
      <Route path="/simulate/small-study" element={L(<SmallStudy />)} />
      <Route path="/simulate/confounding" element={L(<Confounding />)} />
      <Route path="/simulate/regression-to-the-mean" element={L(<RegressionToMean />)} />
      <Route path="/simulate/relative-and-absolute-risk" element={L(<RiskSizes />)} />
      <Route path="/simulate/many-tests" element={L(<ManyTests />)} />
      <Route path="/graph" element={L(<GraphPage />)} />
      <Route path="/research" element={L(<ResearchPage />)} />
      <Route path="/certified/us-dietitian/course" element={L(<CoursePage />)} />
      <Route path="/certified/uk-dietitian/course" element={L(<UkCoursePage />)} />
      <Route path="/cell/liver" element={L(<LiverCell />)} />
      <Route path="/mysteries" element={L(<Mysteries />)} />
      <Route path="/atlas" element={L(<AtlasPage />)} />
      <Route path="/articles" element={L(<LibraryPage />)} />
      <Route path="/articles/:slug" element={L(<ArticlePage />)} />
      <Route path="/for" element={L(<AudiencePage />)} />
      <Route path="/for/:id" element={L(<AudiencePage />)} />
      <Route path="/play" element={L(<PlayPage />)} />
      <Route path="/play/:id" element={L(<PlayPage />)} />
      {/* shelved (docs/shelf.md): old links land on the home page; the page code stays in src/you */}
      <Route path="/you" element={<Navigate to="/" replace />} />
      <Route path="/certified" element={L(<CertLanding />)} />
      <Route path="/certified/track/:track" element={L(<CertTrack />)} />
      <Route path="/certified/compare" element={L(<CertCompare />)} />
      <Route path="/survey" element={L(<SurveyPage />)} />
      <Route path="/hi/survey" element={L(<SurveyPage />)} />
      <Route path="/certified/:route" element={L(<CertifiedPage />)} />
      <Route path="/glossary" element={L(<GlossaryPage />)} />
      <Route path="/deep/niacin" element={L(<LadderPage id="niacin" />)} />
      <Route path="/deep/iron" element={L(<RefPage id="iron" />)} />
      <Route path="/deep/vitamin-b12" element={L(<RefPage id="vitamin-b12" />)} />
      <Route path="/deep/:id" element={L(<RefRoute />)} />
      <Route path="/account" element={L(<AccountPage />)} />
      <Route path="/privacy" element={L(<PrivacyPage />)} />
      <Route path="/how-we-grade" element={L(<HowWeGrade />)} />
      {/* shelved (docs/shelf.md): old links land on the home page; the page code stays in src/body */}
      <Route path="/body" element={<Navigate to="/" replace />} />
      <Route path="/active" element={L(<ActivePage />)} />
      <Route path="/festivities" element={L(<FestivitiesPage />)} />
      <Route path="/festivities/:id" element={L(<FestivitiesPage />)} />
      {/* v2 retires the scroll story as a landing page (docs/v2-plan.md); v1 keeps it */}
      <Route path="/story" element={<Navigate to="/" replace />} />
    </Routes>
    </SafetyNet>
    <Suspense fallback={null}><PointerTour /></Suspense>
    <Suspense fallback={null}><Montage /></Suspense>
    <CitrusHome />
    <MusicRoute />
    <VersionSwitch />
    <WorldAsk />
    <Lens />
    </>
  );
}
