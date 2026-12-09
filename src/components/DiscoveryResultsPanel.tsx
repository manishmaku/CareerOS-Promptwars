import { ArrowRight, Check } from "lucide-react";
import { CareerBlockId, DiscoveryResult } from "../types/career";

interface DiscoveryResultsPanelProps {
  studentName: string;
  targetTrack: string;
  discoveryResult: DiscoveryResult | null;
  selectingTrack: string | null;
  onSelectTrackAndBuild: (trackTitle: string) => void;
  onNavigate: (block: CareerBlockId) => void;
}

export function DiscoveryResultsPanel({
  studentName,
  targetTrack,
  discoveryResult,
  selectingTrack,
  onSelectTrackAndBuild,
  onNavigate,
}: DiscoveryResultsPanelProps) {
  if (!discoveryResult) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center space-y-3">
        <h3 className="font-display text-lg font-bold text-slate-900">
          Ready for your 3 personalized paths
        </h3>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          Tap or edit any of the 10 quick answers on the left and submit. Gemini will suggest 3 fitting streams or career paths, explain why each fits, and give you a 2-hour test drive.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <div className="text-xs font-medium text-slate-500">
            Personalized Insights · {studentName}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-800">{discoveryResult.summary}</p>
          <p className="mt-2 text-xs text-slate-500">{discoveryResult.clarityInsight}</p>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <div className="text-xs font-semibold text-slate-700">
            Strengths Observed From Your Answers
          </div>
          <div className="mt-2 divide-y divide-slate-100">
            {discoveryResult.discoveredTraits.map((t) => (
              <div key={t.trait} className="py-2 text-sm">
                <span className="font-semibold text-slate-900">{t.trait}</span>
                <span className="text-slate-400"> · </span>
                <span className="text-slate-600">{t.evidence}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {discoveryResult.recommendedTracks.map((track, index) => {
          const isSelected = targetTrack === track.title;
          const isBuilding = selectingTrack === track.title;
          return (
            <div
              key={track.id}
              className={`rounded-xl border bg-white p-6 space-y-4 ${
                isSelected ? "border-blue-600" : "border-slate-200"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-mono tabular-nums text-slate-500">
                    Path 0{index + 1} · {track.entryRoles.join(" / ")}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-bold text-slate-900">
                    {track.title}
                  </h3>
                </div>
                <button
                  type="button"
                  disabled={Boolean(selectingTrack)}
                  onClick={() => onSelectTrackAndBuild(track.title)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 disabled:opacity-60 ${
                    isSelected
                      ? "bg-blue-700 text-white"
                      : "bg-slate-900 text-white hover:bg-slate-800"
                  }`}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                  <span>
                    {isBuilding
                      ? "Building Roadmap..."
                      : isSelected
                      ? "Selected · Rebuild Roadmap"
                      : "Pick Path & Build Roadmap"}
                  </span>
                </button>
              </div>

              <div className="space-y-2.5 text-sm text-slate-600 border-t border-slate-100 pt-3">
                <div>
                  <span className="text-xs font-semibold text-slate-800">Why It Fits You: </span>
                  {track.fitReason}
                </div>
                <div>
                  <span className="text-xs font-semibold text-slate-800">
                    What Daily Work Feels Like:{" "}
                  </span>
                  {track.dayInTheLife}
                </div>
                <div className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">Core Skills: </span>
                  {track.coreSkills.join(" · ")}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-800">2-Hour Test Drive: </span>
                  {track.twoHourTestDrive}
                </div>
                {isSelected && (
                  <button
                    type="button"
                    onClick={() => onNavigate("roadmap")}
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline whitespace-nowrap shrink-0"
                  >
                    <span>Open Roadmap</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
