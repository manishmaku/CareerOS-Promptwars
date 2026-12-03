import { Suspense, lazy, useState } from "react";
import { Menu, MessageSquare } from "lucide-react";
import { HomeHub } from "./components/HomeHub";
import { Sidebar } from "./components/Sidebar";
import { useCareerOS } from "./hooks/useCareerOS";
import { CareerBlockId } from "./types/career";

const DiscoverBlock = lazy(() =>
  import("./components/DiscoverBlock").then((m) => ({ default: m.DiscoverBlock }))
);
const RoadmapBlock = lazy(() =>
  import("./components/RoadmapBlock").then((m) => ({ default: m.RoadmapBlock }))
);
const LearnBuildHub = lazy(() =>
  import("./components/LearnBuildHub").then((m) => ({ default: m.LearnBuildHub }))
);
const OpportunitiesBlock = lazy(() =>
  import("./components/OpportunitiesBlock").then((m) => ({ default: m.OpportunitiesBlock }))
);
const JobAgentBlock = lazy(() =>
  import("./components/JobAgentBlock").then((m) => ({ default: m.JobAgentBlock }))
);
const ProfileModal = lazy(() =>
  import("./components/ProfileModal").then((m) => ({ default: m.ProfileModal }))
);
const CompanionDrawer = lazy(() =>
  import("./components/CompanionDrawer").then((m) => ({ default: m.CompanionDrawer }))
);

const PAGE_TITLES: Record<CareerBlockId, string> = {
  home: "My Home",
  journey: "My Home",
  brain: "My Home",
  discover: "Discover",
  roadmap: "Roadmap",
  learn: "Learn & Build",
  projects: "Learn & Build",
  opportunities: "Opportunities",
  "job-agent": "Career Agent",
};

export default function App() {
  const {
    state,
    metrics,
    updateProfile,
    setTargetTrack,
    updateDiscovery,
    toggleMilestone,
    replaceRoadmap,
    updateSkills,
    replaceLearningPlan,
    toggleDailyTask,
    replaceProjects,
    updateProjectStatus,
    setGitHubData,
    setGitHubCritique,
    mergeOpportunities,
    toggleOpportunityFlag,
    updateJobAgent,
    toggleWeeklyTask,
    replaceBrainPlan,
    setCompanionChat,
    clearAllData,
  } = useCareerOS();

  const [activeBlock, setActiveBlock] = useState<CareerBlockId>("home");
  const [profileOpen, setProfileOpen] = useState(false);
  const [companionOpen, setCompanionOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isHome = activeBlock === "home" || activeBlock === "journey" || activeBlock === "brain";
  const isLearnOrBuild = activeBlock === "learn" || activeBlock === "projects";

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-slate-900 focus:px-4 focus:py-2 focus:text-xs focus:font-medium focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Sidebar
        activeBlock={activeBlock}
        onSelectBlock={setActiveBlock}
        profile={state.profile}
        targetTrack={state.targetTrack}
        metrics={metrics}
        onOpenProfileModal={() => setProfileOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="signature-accent-bar shrink-0" aria-hidden="true" />
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-6 border-b border-slate-200 bg-white/95 backdrop-blur-xs px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm truncate">
              <span className="font-medium text-slate-500 whitespace-nowrap shrink-0">
                CareerOS
              </span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {PAGE_TITLES[activeBlock]}
              </span>
            </nav>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              aria-expanded={profileOpen}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              My Profile
            </button>
            <button
              type="button"
              onClick={() => setCompanionOpen(true)}
              aria-expanded={companionOpen}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Career Guide</span>
            </button>
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 focus:outline-none"
        >
          {isHome ? (
            <HomeHub
              state={state}
              metrics={metrics}
              onNavigate={setActiveBlock}
              onToggleWeeklyTask={toggleWeeklyTask}
              onReplaceBrainPlan={replaceBrainPlan}
            />
          ) : (
            <Suspense
              fallback={
                <div className="py-12 text-center text-xs text-slate-500" role="status">
                  Loading workspace view...
                </div>
              }
            >
              {activeBlock === "discover" && (
                <DiscoverBlock
                  state={state}
                  onSaveDiscovery={updateDiscovery}
                  onSelectTrack={setTargetTrack}
                  onReplaceRoadmap={replaceRoadmap}
                  onNavigate={setActiveBlock}
                />
              )}

              {activeBlock === "roadmap" && (
                <RoadmapBlock
                  state={state}
                  onToggleMilestone={toggleMilestone}
                  onReplaceRoadmap={replaceRoadmap}
                  onNavigate={setActiveBlock}
                />
              )}

              {isLearnOrBuild && (
                <LearnBuildHub
                  initialSubTab={activeBlock === "projects" ? "projects" : "learn"}
                  state={state}
                  onUpdateSkills={updateSkills}
                  onReplaceLearningPlan={replaceLearningPlan}
                  onToggleDailyTask={toggleDailyTask}
                  onReplaceProjects={replaceProjects}
                  onUpdateProjectStatus={updateProjectStatus}
                  onSetGitHubData={setGitHubData}
                  onSetGitHubCritique={setGitHubCritique}
                />
              )}

              {activeBlock === "opportunities" && (
                <OpportunitiesBlock
                  state={state}
                  onMergeOpportunities={mergeOpportunities}
                  onToggleFlag={toggleOpportunityFlag}
                />
              )}

              {activeBlock === "job-agent" && (
                <JobAgentBlock
                  state={state}
                  onUpdateJobAgent={updateJobAgent}
                  onNavigate={setActiveBlock}
                />
              )}
            </Suspense>
          )}
        </main>
      </div>

      {profileOpen && (
        <Suspense fallback={null}>
          <ProfileModal
            open={profileOpen}
            onClose={() => setProfileOpen(false)}
            state={state}
            onSaveProfile={updateProfile}
            onClearAllData={clearAllData}
          />
        </Suspense>
      )}

      {companionOpen && (
        <Suspense fallback={null}>
          <CompanionDrawer
            open={companionOpen}
            onClose={() => setCompanionOpen(false)}
            state={state}
            currentBlock={activeBlock}
            onUpdateChat={setCompanionChat}
            onNavigate={setActiveBlock}
          />
        </Suspense>
      )}
    </div>
  );
}
