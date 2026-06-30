import type { Task } from "../types";
import { formatShortDate } from "../lib/dateUtils";
import { Check, Trash2 } from "lucide-react";

interface TaskPanelProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskPanel({ tasks, onToggle, onDelete }: TaskPanelProps) {
  const pending = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  if (tasks.length === 0) {
    return <EmptyState message='Say "add task buy groceries" to get started.' />;
  }

  return (
    <div className="space-y-4 animate-fade-up">
      {pending.length > 0 && (
        <TaskGroup title="To do" tasks={pending} onToggle={onToggle} onDelete={onDelete} />
      )}
      {done.length > 0 && (
        <TaskGroup
          title="Completed"
          tasks={done}
          onToggle={onToggle}
          onDelete={onDelete}
          muted
        />
      )}
    </div>
  );
}

function TaskGroup({
  title,
  tasks,
  onToggle,
  onDelete,
  muted,
}: {
  title: string;
  tasks: Task[];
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
        {tasks.map((task) => (
          <li
            key={task.id}
            className="group flex items-center gap-3 rounded-xl border border-white/10 bg-surface-raised/60 px-4 py-3 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => onToggle(task.id)}
              aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                task.completed
                  ? "border-accent bg-accent/20 text-accent"
                  : "border-white/30 hover:border-accent"
              }`}
            >
              {task.completed && <Check className="h-3.5 w-3.5" />}
            </button>

            <div className={`flex-1 min-w-0 ${muted ? "opacity-50" : ""}`}>
              <p
                className={`text-sm font-medium text-white truncate ${
                  task.completed ? "line-through" : ""
                }`}
              >
                {task.title}
              </p>
              <div className="mt-0.5 flex items-center gap-2">
                <PriorityDot priority={task.priority} />
                {task.dueDate && (
                  <span className="text-xs text-white/40">
                    {formatShortDate(task.dueDate)}
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDelete(task.id)}
              aria-label="Delete task"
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

function PriorityDot({ priority }: { priority: Task["priority"] }) {
  const colors = {
    high: "bg-red-400",
    medium: "bg-amber-400",
    low: "bg-white/30",
  };
  const labels = { high: "High", medium: "Medium", low: "Low" };
  return (
    <span className="flex items-center gap-1 text-xs text-white/40">
      <span className={`h-1.5 w-1.5 rounded-full ${colors[priority]}`} />
      {labels[priority]}
    </span>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-12 text-center">
      <p className="max-w-xs text-sm text-white/40">{message}</p>
    </div>
  );
}
