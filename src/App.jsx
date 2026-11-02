import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Homepage from './homepage';
import ArticleApp from './article';
import ProfileApp from './creator';
import GoalApp from './goal';
import WelcomePage from './welcome';
import RouteTransition from './ui/RouteTransition';
import VersionSwitch from './ui/VersionSwitch';

import leanConfig from './config/lean';
import strengthConfig from './config/strength';
import longevityConfig from './config/longevity';

const AtlasPage = lazy(() => import('./atlas/AtlasPage'));
const StoryPage = lazy(() => import('./story/StoryPage'));
const LibraryPage = lazy(() => import('./articles/LibraryPage'));
const ArticlePage = lazy(() => import('./articles/ArticlePage'));
const AudiencePage = lazy(() => import('./articles/AudiencePage'));
const PlayPage = lazy(() => import('./play/PlayPage'));
const YouPage = lazy(() => import('./you/YouPage'));
const GlossaryPage = lazy(() => import('./glossary/GlossaryPage'));
const plating = <div style={{ padding: 48, fontFamily: "Georgia, serif" }}>Plating it up…</div>;

export default function App() {
  return (
    <>
    <RouteTransition />
    <VersionSwitch />
    <Routes>
      <Route path="/" element={<Homepage />} />
      {/* the atlas preview redirects / to /story, so the homepage is also reachable here */}
      <Route path="/home" element={<Homepage />} />
      <Route path="/article" element={<ArticleApp />} />
      <Route path="/creator" element={<ProfileApp />} />
      <Route path="/lean" element={<GoalApp config={leanConfig} />} />
      <Route path="/strength" element={<GoalApp config={strengthConfig} />} />
      <Route path="/longevity" element={<GoalApp config={longevityConfig} />} />
      <Route path="/welcome" element={<WelcomePage />} />
      <Route path="/atlas" element={<Suspense fallback={<div style={{ padding: 48, fontFamily: "Georgia, serif" }}>Unfolding the atlas…</div>}><AtlasPage /></Suspense>} />
      <Route path="/articles" element={<Suspense fallback={plating}><LibraryPage /></Suspense>} />
      <Route path="/articles/:slug" element={<Suspense fallback={plating}><ArticlePage /></Suspense>} />
      <Route path="/for" element={<Suspense fallback={plating}><AudiencePage /></Suspense>} />
      <Route path="/play" element={<Suspense fallback={plating}><PlayPage /></Suspense>} />
      <Route path="/play/:id" element={<Suspense fallback={plating}><PlayPage /></Suspense>} />
      <Route path="/you" element={<Suspense fallback={plating}><YouPage /></Suspense>} />
      <Route path="/glossary" element={<Suspense fallback={plating}><GlossaryPage /></Suspense>} />
      <Route path="/for/:id" element={<Suspense fallback={plating}><AudiencePage /></Suspense>} />
      <Route path="/story" element={<Suspense fallback={<div style={{ padding: 48, fontFamily: "Georgia, serif" }}>Keeping it short…</div>}><StoryPage /></Suspense>} />
    </Routes>
    </>
  );
}
