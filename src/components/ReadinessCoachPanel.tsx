import { useState } from "react";
import { Send } from "lucide-react";
import { apiJobAgentChat } from "../lib/api";
import { createChatMessage } from "../lib/careerUtils";
import { CareerOSState } from "../types/career";

interface ReadinessCoachPanelProps {
  state: CareerOSState;
  selectedRole: string;
  onUpdateChat: (chatHistory: CareerOSState["jobAgent"]["chatHistory"]) => void;
  onError: (msg: string | null) => void;
}

export function ReadinessCoachPanel({
  state,
  selectedRole,
  onUpdateChat,
  onError,
}: ReadinessCoachPanelProps) {
  const [chatInput, setChatInput] = useState("");
  const [loadingChat, setLoadingChat] = useState(false);

  const handleSendCoach = async (e: React.FormEvent, quickPrompt?: string) => {
    e.preventDefault();
    const messageText = (quickPrompt ?? chatInput).trim();
    if (!messageText || loadingChat) return;

    const userMsg = createChatMessage("u", "user", messageText);
    const nextHistory = [...state.jobAgent.chatHistory, userMsg];
    onUpdateChat(nextHistory);
    if (!quickPrompt) setChatInput("");
    setLoadingChat(true);
    onError(null);

    try {
      const res = await apiJobAgentChat(
        state,
        selectedRole,
        nextHistory.map((m) => ({ role: m.role, content: m.content })),
        messageText
      );
      onUpdateChat([...nextHistory, createChatMessage("a", "assistant", res.reply)]);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Could not reach Career Agent.");
    } finally {
      setLoadingChat(false);
    }
  };

  return (
    <div className="lg:col-span-5 flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden h-[600px]">
      <div className="border-b border-slate-200 px-5 py-4">
        <h2 className="font-display text-base font-bold text-slate-900">
          Student Readiness &amp; Mock Practice
        </h2>
        <p className="text-xs text-slate-500 truncate">
          Focus: <strong className="text-slate-700">{selectedRole}</strong>
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
        <button
          type="button"
          onClick={(e) =>
            handleSendCoach(
              e,
              "Be honest: what exact 2 skills or project steps should I finish before aiming for internships or fellowships?"
            )
          }
          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          Am I ready yet?
        </button>
        <button
          type="button"
          onClick={(e) =>
            handleSendCoach(
              e,
              `Ask me 1 realistic beginner question about "${
                state.projects[0]?.title || state.targetTrack
              }" and coach my answer.`
            )
          }
          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          Practice explaining my work
        </button>
        <button
          type="button"
          onClick={(e) =>
            handleSendCoach(
              e,
              "What is the biggest gap holding me back this month, and how do I fix it?"
            )
          }
          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          Spot my biggest gap
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-4" aria-live="polite">
        {state.jobAgent.chatHistory.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        {loadingChat && (
          <div className="text-xs text-slate-500">
            Checking your roadmap, skills, and projects...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => handleSendCoach(e)}
        className="border-t border-slate-200 p-3 flex items-center gap-2"
      >
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          aria-label="Practice your answer or ask Career Agent"
          placeholder="Practice your answer or ask what to work on next..."
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loadingChat || !chatInput.trim()}
          className="rounded-lg bg-slate-900 p-2.5 text-white hover:bg-slate-800 disabled:opacity-50 shrink-0"
          aria-label="Send reply to Career Agent"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
