import { useEffect } from "react";
import {
  BookOpen,
  Briefcase,
  CalendarClock,
  Compass,
  Home,
  Map,
  X,
} from "lucide-react";
import { CareerBlockId, StudentProfile } from "../types/career";

interface SidebarProps {
  activeBlock: CareerBlockId;
  onSelectBlock: (block: CareerBlockId) => void;
  profile: StudentProfile;
  targetTrack: string;
  metrics: {
    completedMilestones: number;
    totalMilestones: number;
    shippedProjects: number;
    activeReminders: number;
    weeklyCompleted: number;
    weeklyTotal: number;
    journeyStage: number;
  };
  onOpenProfileModal: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeBlock,
  onSelectBlock,
  profile,
  targetTrack,
  metrics,
  onOpenProfileModal,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: Array<{
    id: CareerBlockId;
    label: string;
    detail: string;
    icon: typeof Compass;
    matches: CareerBlockId[];
  }> = [
    {
      id: "home",
      label: "My Home",
      detail: `Stage ${metrics.journeyStage}/5 · ${metrics.weeklyCompleted}/${metrics.weeklyTotal} this week`,
      icon: Home,
      matches: ["home", "journey", "brain"],
    },
    {
      id: "discover",
      label: "Discover",
      detail: targetTrack === "Undecided Explorer" ? "10 quick questions" : "Track selected",
      icon: Compass,
      matches: ["discover"],
    },
    {
      id: "roadmap",
      label: "Roadmap",
      detail: `${metrics.completedMilestones}/${metrics.totalMilestones} steps done`,
      icon: Map,
      matches: ["roadmap"],
    },
    {
      id: "learn",
      label: "Learn & Build",
      detail: `Skills · ${metrics.shippedProjects} built`,
      icon: BookOpen,
      matches: ["learn", "projects"],
    },
    {
      id: "opportunities",
      label: "Opportunities",
      detail: `${metrics.activeReminders} deadlines`,
      icon: CalendarClock,
      matches: ["opportunities"],
    },
    {
      id: "job-agent",
      label: "Career Agent",
      detail: "Readiness & guidance",
      icon: Briefcase,
      matches: ["job-agent"],
    },
  ];

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  const handleSelect = (id: CareerBlockId) => {
    onSelectBlock(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Workspace sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-150 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6">
          <button
            type="button"
            onClick={() => handleSelect("home")}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            CareerOS
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1.5" aria-label="Main Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.matches.includes(activeBlock);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? "page" : undefined}
                className={`group flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-left transition-colors ${
                  active
                    ? "bg-slate-900 text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`h-4 w-4 shrink-0 ${
                    active ? "text-blue-300" : "text-slate-400 group-hover:text-slate-700"
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{item.label}</div>
                  <div
                    className={`text-xs tabular-nums truncate ${
                      active ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {item.detail}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          <button
            type="button"
            onClick={onOpenProfileModal}
            aria-label={`Edit profile for ${profile.name}`}
            className="flex w-full items-center gap-3 rounded-lg p-2 text-left transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-lg object-cover bg-slate-200"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium text-slate-900 truncate">{profile.name}</div>
              <div className="text-xs text-slate-500 truncate">
                {profile.year} · {profile.weeklyHours}h/wk
              </div>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}
