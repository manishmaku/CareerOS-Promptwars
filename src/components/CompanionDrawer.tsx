import { useEffect, useState } from "react";
import { ArrowRight, Send, X } from "lucide-react";
import { apiCompanionChat } from "../lib/api";
import { CareerBlockId, CareerOSState, JobAgentChatMessage } from "../types/career";

interface CompanionDrawerProps {
  open: boolean;
  onClose: () => void;
  state: CareerOSState;
  currentBlock: CareerBlockId;
  onUpdateChat: (messages: JobAgentChatMessage[]) => void;
  onNavigate: (block: CareerBlockId) => void;
}

export function CompanionDrawer({
  open,
  onClose,
  state,
  currentBlock,
  onUpdateChat,
  onNavigate,
}: CompanionDrawerProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  const isStarter =
    state.profile.year.toLowerCase().includes("10th") ||
    state.profile.confusionLevel === "Completely Lost";
  const guidedSituations = isStarter
    ? [
        "How do I mix basic coding, UI trends, and photography into a real path?",
        "What should I learn first in 6 hrs/week during 1st Year B.Tech CSE?",
        "Which beginner projects or ideathons fit my current level?",
      ]
    : [
        "What should I focus on first this week based on my roadmap?",
        "What skill or project should I finish next before aiming for fellowships or internships?",
        "Which hackathon or project gives me the best progress right now?",
      ];

  const handleSend = async (e: React.FormEvent, presetQuestion?: string) => {
    e.preventDefault();
    const text = (presetQuestion ?? input).trim();
    if (!text || loading) return;

    const userMsg: JobAgentChatMessage = {
      id: `cc-u-${Date.now()}`,
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [...state.companionChat, userMsg];
    onUpdateChat(nextHistory);
    if (!presetQuestion) setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await apiCompanionChat(
        state,
        currentBlock,
        nextHistory.map((m) => ({ role: m.role, content: m.content })),
        text
      );
      onUpdateChat([
        ...nextHistory,
        {
          id: `cc-a-${Date.now()}`,
          role: "assistant",
          content: res.reply,
          createdAt: new Date().toISOString(),
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach your Career Guide.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/30"
      role="dialog"
      aria-modal="true"
      aria-labelledby="companion-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <h2 id="companion-drawer-title" className="font-display text-base font-bold text-slate-900">
              Personal Career Guide
            </h2>
            <p className="text-xs text-slate-500 truncate">
              Remembers <strong className="text-slate-700">{state.profile.name}</strong> · {state.targetTrack}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close career guide drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Proactive Next Step Reminder (Guide-First, Not Passive Chatbot) */}
        <div className="border-b border-blue-200 bg-blue-50/70 px-5 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-blue-900">
              Your Next Step · {state.brainPlan.rightNowAction.estimatedMinutes} mins
            </div>
            <div className="text-xs font-medium text-slate-800 truncate">
              {state.brainPlan.rightNowAction.title}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onNavigate(state.brainPlan.rightNowAction.targetBlock);
              onClose();
            }}
            className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <span>Open</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>

        <div className="border-b border-slate-100 bg-slate-50 px-5 py-3 space-y-2">
          <div className="text-xs font-medium text-slate-600">
            Pick a situation for tailored guidance
          </div>
          <div className="flex flex-wrap gap-1.5">
            {guidedSituations.map((q) => (
              <button
                key={q}
                type="button"
                onClick={(e) => handleSend(e, q)}
                disabled={loading}
                className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-left text-xs text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4" aria-live="polite">
          {state.companionChat.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === "user"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-800"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="text-xs text-slate-500">
              Checking your milestones, skills, and deadlines...
            </div>
          )}
          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => handleSend(e)}
          className="border-t border-slate-200 p-4 flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label="Ask your personal career guide"
            placeholder="Tell your guide where you feel stuck..."
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="rounded-lg bg-slate-900 p-2.5 text-white hover:bg-slate-800 disabled:opacity-50 shrink-0"
            aria-label="Ask personal career guide"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
