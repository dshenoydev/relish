import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { setMusicRoute } from './ui/music';
import WelcomePage from './welcome';
import VersionSwitch from './ui/VersionSwitch';
import Lens from './ui/Lens';
import SafetyNet from './ui/SafetyNet';
import Ready, { Loading } from './ui/Ready';
import { bootAccounts } from './account/boot';


const Home = lazy(() => import('./home/Home'));
// feat/og-cutesy: Diya's original page order in the cutesy look is the home page; the v2 landing stays at /v2-home
const OgHome = lazy(() => import('./home/OgHome'));
const ConsultPage = lazy(() => import('./home/ConsultPage'));
const TrackPage = lazy(() => import('./home/TrackPage'));
const DiyaPage = lazy(() => import('./home/DiyaPage'));
const First = lazy(() => import('./first/First'));
const IconsPage = lazy(() => import('./icons/IconsPage'));
const KitchenPage = lazy(() => import('./kitchen/KitchenPage'));
const AtlasPage = lazy(() => import('./atlas/AtlasPage'));
const LibraryPage = lazy(() => import('./articles/LibraryPage'));
const ArticlePage = lazy(() => import('./articles/ArticlePage'));
const AudiencePage = lazy(() => import('./articles/AudiencePage'));
const PlayPage = lazy(() => import('./play/PlayPage'));
const YouPage = lazy(() => import('./you/YouPage'));
const GlossaryPage = lazy(() => import('./glossary/GlossaryPage'));
const CertifiedPage = lazy(() => import('./certified/CertifiedPage'));
const NutrientsIndex = lazy(() => import('./nutrients/NutrientsIndex'));
const NutrientPage = lazy(() => import('./nutrients/NutrientPage'));
const PlatePage = lazy(() => import('./plate/PlatePage'));
const BuildPage = lazy(() => import('./plate/build/BuildPage'));
const FoodsIndex = lazy(() => import('./foods/FoodsIndex'));
const FoodPage = lazy(() => import('./foods/FoodPage'));
const AccountPage = lazy(() => import('./account/AccountPage'));
const PrivacyPage = lazy(() => import('./account/PrivacyPage'));
// test feature on the preview (Amit, 2026-12-15): a messaging-style demo of working with Diya
const ChatDemo = lazy(() => import('./chat/ChatDemo'));
const BodyPage = lazy(() => import('./body/BodyPage'));
const ActivePage = lazy(() => import('./active/ActivePage'));
// resumes account sync on any page for a device that is already signed in; compiles to nothing with VITE_ACCOUNTS off
bootAccounts();
const L = (el) => <Suspense fallback={<Loading />}><Ready>{el}</Ready></Suspense>;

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
    <Routes>
      <Route path="/" element={L(<OgHome />)} />
      <Route path="/v2-home" element={L(<Home />)} />
      {/* 2026-12-13 audit: these four showed fictional credentialed experts (/home, /article, /creator) or a calorie
          counter (/lean). Retired by redirect; the components stay in src/ (homepage.jsx, article.jsx, creator.jsx,
          config/lean.js). To restore, put the old <Route> lines back (git show 1ecdf5a:src/App.jsx). */}
      <Route path="/home" element={<Navigate to="/" replace />} />
      <Route path="/article" element={<Navigate to="/articles" replace />} />
      <Route path="/creator" element={<Navigate to="/diya" replace />} />
      <Route path="/lean" element={L(<TrackPage id="lean" />)} />
      <Route path="/strength" element={L(<TrackPage id="strength" />)} />
      <Route path="/longevity" element={L(<TrackPage id="longevity" />)} />
      <Route path="/welcome" element={<Ready><WelcomePage /></Ready>} />
      <Route path="/consult" element={L(<ConsultPage />)} />
      <Route path="/diya" element={L(<DiyaPage />)} />
      <Route path="/demo/chat" element={L(<ChatDemo />)} />
      <Route path="/start" element={L(<First mode="page" />)} />
      <Route path="/icons" element={L(<IconsPage />)} />
      <Route path="/kitchen" element={L(<KitchenPage />)} />
      <Route path="/nutrients" element={L(<NutrientsIndex />)} />
      <Route path="/nutrients/:id" element={L(<NutrientPage />)} />
      <Route path="/plate" element={L(<PlatePage />)} />
      <Route path="/plate/build" element={L(<BuildPage />)} />
      <Route path="/foods" element={L(<FoodsIndex />)} />
      <Route path="/foods/:id" element={L(<FoodPage />)} />
      <Route path="/atlas" element={L(<AtlasPage />)} />
      <Route path="/articles" element={L(<LibraryPage />)} />
      <Route path="/articles/:slug" element={L(<ArticlePage />)} />
      <Route path="/for" element={L(<AudiencePage />)} />
      <Route path="/for/:id" element={L(<AudiencePage />)} />
      <Route path="/play" element={L(<PlayPage />)} />
      <Route path="/play/:id" element={L(<PlayPage />)} />
      <Route path="/you" element={L(<YouPage />)} />
      <Route path="/certified" element={L(<CertifiedPage />)} />
      <Route path="/certified/:route" element={L(<CertifiedPage />)} />
      <Route path="/glossary" element={L(<GlossaryPage />)} />
      <Route path="/account" element={L(<AccountPage />)} />
      <Route path="/privacy" element={L(<PrivacyPage />)} />
      <Route path="/body" element={L(<BodyPage />)} />
      <Route path="/active" element={L(<ActivePage />)} />
      {/* v2 retires the scroll story as a landing page (docs/v2-plan.md); v1 keeps it */}
      <Route path="/story" element={<Navigate to="/" replace />} />
    </Routes>
    </SafetyNet>
    <MusicRoute />
    <VersionSwitch />
    {/* feat/og-cutesy: no "which look?" question; the cutesy look is the default and the toggle stays in the top bar */}
    <Lens />
    </>
  );
}
