import { ArrowRight, CheckCircle2, CircleDot } from "lucide-react";
import { JOURNEY_STAGES } from "../data/journeyStages";
import { CareerBlockId } from "../types/career";

interface JourneyMapPanelProps {
  journeyStage: number;
  selectedStage: number;
  onSelectStage: (stage: number) => void;
  onNavigate: (block: CareerBlockId) => void;
}

export function JourneyMapPanel({
  journeyStage,
  selectedStage,
  onSelectStage,
  onNavigate,
}: JourneyMapPanelProps) {
  const activeStageInfo =
    JOURNEY_STAGES.find((s) => s.stage === selectedStage) ?? JOURNEY_STAGES[journeyStage];

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        {JOURNEY_STAGES.map((item) => {
          const done = item.stage < journeyStage;
          const current = item.stage === journeyStage;
          const selected = item.stage === selectedStage;
          return (
            <button
              key={item.stage}
              type="button"
              onClick={() => onSelectStage(item.stage)}
              aria-pressed={selected}
              className={`rounded-xl border p-3.5 text-left transition-colors ${
                selected
                  ? "border-slate-900 bg-slate-900 text-white"
                  : current
                  ? "border-blue-600 bg-blue-50/60 text-slate-900"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs tabular-nums opacity-75">0{item.stage}</span>
                {done ? (
                  <CheckCircle2
                    className={`h-4 w-4 ${selected ? "text-emerald-300" : "text-emerald-600"}`}
                  />
                ) : current ? (
                  <CircleDot
                    className={`h-4 w-4 ${selected ? "text-blue-300" : "text-blue-600"}`}
                  />
                ) : null}
              </div>
              <div className="mt-2 text-sm font-semibold">{item.shortTitle}</div>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 text-sm">
          <div className="text-xs font-mono tabular-nums text-slate-500">
            Stage {activeStageInfo.stage} ·{" "}
            {activeStageInfo.stage < journeyStage
              ? "Done"
              : activeStageInfo.stage === journeyStage
              ? "You are here"
              : "Coming up"}
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900">
            {activeStageInfo.shortTitle}
          </h3>
          <div className="text-slate-700">
            <strong>Problem:</strong> {activeStageInfo.start}
          </div>
          <div className="text-slate-700">
            <strong>Result:</strong> {activeStageInfo.result}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate(activeStageInfo.block)}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <span>{activeStageInfo.action}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
