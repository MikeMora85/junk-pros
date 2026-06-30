import type { LifeData } from "../types";
import { formatRelativeDate, formatShortDate, isSameDay } from "../lib/dateUtils";
import { CheckSquare, Bell, Flame, StickyNote, Sun } from "lucide-react";

interface TodaySummaryProps {
  data: LifeData;
}

export function TodaySummary({ data }: TodaySummaryProps) {
  const now = new Date().toISOString();
  const pendingTasks = data.tasks.filter((t) => !t.completed);
  const todayReminders = data.reminders.filter(
    (r) => !r.completed && isSameDay(r.datetime, now)
  );
  const habitsDue = data.habits.filter(
    (h) => !h.lastCompleted || !isSameDay(h.lastCompleted, now)
  );
  const recentNotes = data.notes.slice(0, 3);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="rounded-2xl border border-white/10 bg-surface-raised/80 p-5 backdrop-blur-sm">
        <div className="mb-4 flex items-center gap-2 text-accent">
          <Sun className="h-5 w-5" />
          <span className="font-display text-lg font-semibold text-white">
            {greeting}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-white/60">
          {pendingTasks.length === 0 && todayReminders.length === 0
            ? "You're all caught up. Tap the mic and tell me what you'd like to add."
            : `You have ${pendingTasks.length} open task${pendingTasks.length !== 1 ? "s" : ""} and ${todayReminders.length} reminder${todayReminders.length !== 1 ? "s" : ""} today.`}
        </p>
      </div>

      {pendingTasks.length > 0 && (
        <Section icon={CheckSquare} title="Open tasks" accent="text-sky-400">
          {pendingTasks.slice(0, 4).map((task) => (
            <li key={task.id} className="flex items-center gap-2 text-sm text-white/80">
              <span
                className={`h-2 w-2 rounded-full ${
                  task.priority === "high"
                    ? "bg-red-400"
                    : task.priority === "low"
                      ? "bg-white/30"
                      : "bg-amber-400"
                }`}
              />
              {task.title}
              {task.dueDate && (
                <span className="ml-auto text-xs text-white/40">
                  {formatShortDate(task.dueDate)}
                </span>
              )}
            </li>
          ))}
        </Section>
      )}

      {todayReminders.length > 0 && (
        <Section icon={Bell} title="Today's reminders" accent="text-violet-400">
          {todayReminders.map((r) => (
            <li key={r.id} className="text-sm text-white/80">
              {r.title}
              <span className="ml-2 text-xs text-white/40">
                {formatRelativeDate(r.datetime)}
              </span>
            </li>
          ))}
        </Section>
      )}

      {habitsDue.length > 0 && (
        <Section icon={Flame} title="Habits to log" accent="text-orange-400">
          {habitsDue.map((h) => (
            <li key={h.id} className="flex items-center justify-between text-sm text-white/80">
              <span>{h.name}</span>
              <span className="text-xs text-orange-400/80">{h.streak} day streak</span>
            </li>
          ))}
        </Section>
      )}

      {recentNotes.length > 0 && (
        <Section icon={StickyNote} title="Recent notes" accent="text-emerald-400">
          {recentNotes.map((n) => (
            <li key={n.id} className="text-sm text-white/70 line-clamp-2">
              {n.content}
            </li>
          ))}
        </Section>
      )}
    </div>
  );
}

function Section({
  icon: Icon,
  title,
  accent,
  children,
}: {
  icon: typeof CheckSquare;
  title: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-surface-raised/60 p-4 backdrop-blur-sm">
      <div className={`mb-3 flex items-center gap-2 ${accent}`}>
        <Icon className="h-4 w-4" />
        <h3 className="text-sm font-semibold text-white">{title}</h3>
      </div>
      <ul className="space-y-2">{children}</ul>
    </div>
  );
}
