import type { Reminder } from "../types";
import { formatRelativeDate } from "../lib/dateUtils";
import { Bell, Check, Trash2 } from "lucide-react";

interface ReminderPanelProps {
  reminders: Reminder[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ReminderPanel({ reminders, onToggle, onDelete }: ReminderPanelProps) {
  const upcoming = reminders
    .filter((r) => !r.completed)
    .sort((a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime());
  const past = reminders.filter((r) => r.completed);

  if (reminders.length === 0) {
    return (
      <EmptyState message='Say "remind me at 5pm to call mom" to set a reminder.' />
    );
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {upcoming.length > 0 && (
        <ReminderGroup
          title="Upcoming"
          reminders={upcoming}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      )}
      {past.length > 0 && (
        <ReminderGroup
          title="Done"
          reminders={past}
          onToggle={onToggle}
          onDelete={onDelete}
          muted
        />
      )}
    </div>
  );
}

function ReminderGroup({
  title,
  reminders,
  onToggle,
  onDelete,
  muted,
}: {
  title: string;
  reminders: Reminder[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  muted?: boolean;
}) {
  return (
    <div>
      <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-white/40">
        {title}
      </h3>
      <ul className="space-y-2">
        {reminders.map((reminder) => (
          <li
            key={reminder.id}
            className="group flex items-center gap-3 rounded-xl border border-white/10 bg-surface-raised/60 px-4 py-3 backdrop-blur-sm"
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 ${
                muted ? "opacity-50" : ""
              }`}
            >
              <Bell className="h-4 w-4 text-violet-400" />
            </div>

            <div className={`flex-1 min-w-0 ${muted ? "opacity-50" : ""}`}>
              <p
                className={`text-sm font-medium text-white truncate ${
                  reminder.completed ? "line-through" : ""
                }`}
              >
                {reminder.title}
              </p>
              <p className="text-xs text-white/40">
                {formatRelativeDate(reminder.datetime)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggle(reminder.id)}
              aria-label="Mark done"
              className="text-white/30 hover:text-accent transition-colors"
            >
              <Check className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onDelete(reminder.id)}
              aria-label="Delete reminder"
              className="opacity-0 group-hover:opacity-100 text-white/30 hover:text-red-400 transition-all"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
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
