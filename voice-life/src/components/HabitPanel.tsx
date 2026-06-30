import type { Habit } from "../types";
import { isSameDay } from "../lib/dateUtils";
import { Flame, Plus, Trash2 } from "lucide-react";

interface HabitPanelProps {
  habits: Habit[];
  onLog: (id: string) => void;
  onDelete: (id: string) => void;
}

export function HabitPanel({ habits, onLog, onDelete }: HabitPanelProps) {
  const now = new Date().toISOString();

  if (habits.length === 0) {
    return (
      <EmptyState message='Say "track habit meditate daily" to start a streak.' />
    );
  }

  return (
    <div className="space-y-2 animate-fade-up">
      {habits.map((habit) => {
        const loggedToday =
          habit.lastCompleted && isSameDay(habit.lastCompleted, now);

        return (
          <div
            key={habit.id}
            className="group flex items-center gap-3 rounded-xl border border-white/10 bg-surface-raised/60 px-4 py-3 backdrop-blur-sm"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-500/20">
              <Flame className="h-5 w-5 text-orange-400" />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white">{habit.name}</p>
              <p className="text-xs text-orange-400/80">
                {habit.streak} day streak
                {loggedToday && " · logged today"}
              </p>
            </div>

            {!loggedToday && (
              <button
                type="button"
                onClick={() => onLog(habit.id)}
                aria-label={`Log ${habit.name}`}
                className="flex items-center gap-1 rounded-lg bg-orange-500/20 px-3 py-1.5 text-xs font-medium text-orange-300 hover:bg-orange-500/30 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Log
              </button>
            )}

            <button
              type="button"
              onClick={() => onDelete(habit.id)}
              aria-label="Delete habit"
              className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-12 text-center">
      <p className="max-w-xs text-sm text-white/40">{message}</p>
    </div>
  );
}
