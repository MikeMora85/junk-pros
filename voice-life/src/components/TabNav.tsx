import type { TabId } from "../types";
import {
  CalendarDays,
  CheckSquare,
  Bell,
  Flame,
  StickyNote,
} from "lucide-react";

const tabs: { id: TabId; label: string; icon: typeof CheckSquare }[] = [
  { id: "today", label: "Today", icon: CalendarDays },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
  { id: "reminders", label: "Reminders", icon: Bell },
  { id: "habits", label: "Habits", icon: Flame },
  { id: "notes", label: "Notes", icon: StickyNote },
];

interface TabNavProps {
  active: TabId;
  onChange: (tab: TabId) => void;
  counts: Record<TabId, number>;
}

export function TabNav({ active, onChange, counts }: TabNavProps) {
  return (
    <nav className="flex gap-1 overflow-x-auto px-4 pb-2 scrollbar-none">
      {tabs.map(({ id, label, icon: Icon }) => {
        const isActive = active === id;
        const count = counts[id];
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all ${
              isActive
                ? "bg-white/10 text-white shadow-inner"
                : "text-white/50 hover:bg-white/5 hover:text-white/80"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
            {count > 0 && id !== "today" && (
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs ${
                  isActive ? "bg-accent/20 text-accent" : "bg-white/10 text-white/60"
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
}
