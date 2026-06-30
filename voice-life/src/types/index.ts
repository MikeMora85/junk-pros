export type Priority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: Priority;
  dueDate?: string;
  createdAt: string;
}

export interface Reminder {
  id: string;
  title: string;
  datetime: string;
  completed: boolean;
  createdAt: string;
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  lastCompleted?: string;
  completions: string[];
  createdAt: string;
}

export interface Note {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface LifeData {
  tasks: Task[];
  reminders: Reminder[];
  habits: Habit[];
  notes: Note[];
}

export type IntentAction =
  | "add_task"
  | "complete_task"
  | "list_tasks"
  | "add_reminder"
  | "complete_reminder"
  | "list_reminders"
  | "add_habit"
  | "log_habit"
  | "list_habits"
  | "add_note"
  | "list_notes"
  | "daily_briefing"
  | "help"
  | "unknown";

export interface ParsedIntent {
  action: IntentAction;
  title?: string;
  datetime?: string;
  priority?: Priority;
  response: string;
}

export interface CommandEntry {
  id: string;
  transcript: string;
  intent: ParsedIntent;
  timestamp: string;
}

export type TabId = "today" | "tasks" | "reminders" | "habits" | "notes";
