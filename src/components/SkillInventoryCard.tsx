import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { SkillLevel, StudentSkill } from "../types/career";

interface SkillInventoryCardProps {
  skills: StudentSkill[];
  onUpdateSkills: (skills: StudentSkill[]) => void;
}

const SKILL_LEVELS: SkillLevel[] = ["None", "Beginner", "Intermediate", "Confident"];

export function SkillInventoryCard({ skills, onUpdateSkills }: SkillInventoryCardProps) {
  const [newSkill, setNewSkill] = useState("");
  const [newLevel, setNewLevel] = useState<SkillLevel>("Beginner");

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    const exists = skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase());
    const next = exists
      ? skills.map((s) =>
          s.name.toLowerCase() === trimmed.toLowerCase() ? { ...s, level: newLevel } : s
        )
      : [...skills, { name: trimmed, level: newLevel }];
    onUpdateSkills(next);
    setNewSkill("");
  };

  const handleChangeLevel = (idx: number, level: SkillLevel) => {
    onUpdateSkills(skills.map((s, i) => (i === idx ? { ...s, level } : s)));
  };

  const handleRemoveSkill = (idx: number) => {
    onUpdateSkills(skills.filter((_, i) => i !== idx));
  };

  return (
    <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
      <h2 className="font-display text-base font-bold text-slate-900">Your Current Skills</h2>
      <form onSubmit={handleAddSkill} className="flex items-center gap-2">
        <input
          type="text"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          aria-label="New skill name"
          placeholder="Add skill (e.g. SQL)"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
        />
        <select
          value={newLevel}
          onChange={(e) => setNewLevel(e.target.value as SkillLevel)}
          aria-label="New skill proficiency"
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-800"
        >
          {SKILL_LEVELS.map((lvl) => (
            <option key={lvl} value={lvl}>
              {lvl}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-slate-900 p-2 text-white hover:bg-slate-800 shrink-0"
          aria-label="Add skill"
        >
          <Plus className="h-4 w-4" />
        </button>
      </form>

      <ul className="divide-y divide-slate-100">
        {skills.map((skill, idx) => (
          <li key={skill.name} className="flex items-center justify-between gap-2 py-2.5">
            <span className="text-sm font-medium text-slate-800 truncate">{skill.name}</span>
            <div className="flex items-center gap-2 shrink-0">
              <select
                value={skill.level}
                onChange={(e) => handleChangeLevel(idx, e.target.value as SkillLevel)}
                aria-label={`Proficiency for ${skill.name}`}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs text-slate-700"
              >
                {SKILL_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleRemoveSkill(idx)}
                className="p-1 text-slate-400 hover:text-red-600"
                aria-label={`Remove ${skill.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
