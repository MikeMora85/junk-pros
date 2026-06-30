import type { LifeData, ParsedIntent, Priority } from "../types";
import { formatRelativeDate, parseNaturalDatetime } from "./dateUtils";

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/[.,!?]+$/, "");
}

function extractAfter(text: string, patterns: RegExp[]): string | undefined {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1].trim();
  }
  return undefined;
}

function detectPriority(text: string): Priority {
  if (/\b(urgent|asap|important|high priority)\b/.test(text)) return "high";
  if (/\b(low priority|whenever|someday)\b/.test(text)) return "low";
  return "medium";
}

function findTaskByTitle(data: LifeData, title: string) {
  const lower = title.toLowerCase();
  return (
    data.tasks.find((t) => t.title.toLowerCase() === lower) ??
    data.tasks.find((t) => t.title.toLowerCase().includes(lower)) ??
    data.tasks.find((t) => lower.includes(t.title.toLowerCase()))
  );
}

function findHabitByName(data: LifeData, name: string) {
  const lower = name.toLowerCase();
  return (
    data.habits.find((h) => h.name.toLowerCase() === lower) ??
    data.habits.find((h) => h.name.toLowerCase().includes(lower)) ??
    data.habits.find((h) => lower.includes(h.name.toLowerCase()))
  );
}

function buildBriefing(data: LifeData): string {
  const pendingTasks = data.tasks.filter((t) => !t.completed);
  const upcomingReminders = data.reminders
    .filter((r) => !r.completed && new Date(r.datetime) >= new Date())
    .slice(0, 3);
  const habits = data.habits.filter(
    (h) => !h.lastCompleted || !isCompletedToday(h.lastCompleted)
  );

  const parts: string[] = [];

  if (pendingTasks.length === 0 && upcomingReminders.length === 0 && habits.length === 0) {
    return "You're all clear! No pending tasks, reminders, or habits for today.";
  }

  parts.push("Here's your daily briefing.");

  if (pendingTasks.length > 0) {
    const top = pendingTasks.slice(0, 3).map((t) => t.title).join(", ");
    parts.push(
      `You have ${pendingTasks.length} open task${pendingTasks.length > 1 ? "s" : ""}: ${top}.`
    );
  } else {
    parts.push("No open tasks. Nice work!");
  }

  if (upcomingReminders.length > 0) {
    const reminderText = upcomingReminders
      .map((r) => `${r.title} ${formatRelativeDate(r.datetime)}`)
      .join(", ");
    parts.push(`Upcoming reminders: ${reminderText}.`);
  }

  if (habits.length > 0) {
    parts.push(`Habits to log today: ${habits.map((h) => h.name).join(", ")}.`);
  }

  return parts.join(" ");
}

function isCompletedToday(iso: string): boolean {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

const HELP_TEXT =
  "I can help you manage tasks, reminders, habits, and notes. Try saying: add task buy groceries, remind me at 5pm to call mom, log habit meditate, note meeting went well, or what's my day look like.";

export function parseIntent(transcript: string, data: LifeData): ParsedIntent {
  const text = normalize(transcript);
  if (!text) {
    return { action: "unknown", response: "I didn't catch that. Try again?" };
  }

  if (/\b(help|what can you do|commands)\b/.test(text)) {
    return { action: "help", response: HELP_TEXT };
  }

  if (
    /\b(daily briefing|what's my day|whats my day|what do i have today|good morning|brief me)\b/.test(
      text
    )
  ) {
    return { action: "daily_briefing", response: buildBriefing(data) };
  }

  if (/\b(show|list|what are) (my )?tasks\b/.test(text) || text === "tasks") {
    const pending = data.tasks.filter((t) => !t.completed);
    if (pending.length === 0) {
      return { action: "list_tasks", response: "You have no open tasks." };
    }
    const list = pending.map((t) => t.title).join(", ");
    return {
      action: "list_tasks",
      response: `You have ${pending.length} task${pending.length > 1 ? "s" : ""}: ${list}.`,
    };
  }

  if (/\b(show|list|what are) (my )?reminders\b/.test(text) || text === "reminders") {
    const upcoming = data.reminders.filter((r) => !r.completed);
    if (upcoming.length === 0) {
      return { action: "list_reminders", response: "No reminders set." };
    }
    const list = upcoming
      .map((r) => `${r.title} ${formatRelativeDate(r.datetime)}`)
      .join(", ");
    return { action: "list_reminders", response: `Your reminders: ${list}.` };
  }

  if (/\b(show|list|what are) (my )?habits\b/.test(text) || text === "habits") {
    if (data.habits.length === 0) {
      return { action: "list_habits", response: "No habits tracked yet." };
    }
    const list = data.habits
      .map((h) => `${h.name}, ${h.streak} day streak`)
      .join(", ");
    return { action: "list_habits", response: `Your habits: ${list}.` };
  }

  if (/\b(show|list|what are) (my )?notes\b/.test(text) || text === "notes") {
    if (data.notes.length === 0) {
      return { action: "list_notes", response: "No notes saved." };
    }
    const recent = data.notes.slice(-3).map((n) => n.content).join(". ");
    return { action: "list_notes", response: `Recent notes: ${recent}.` };
  }

  if (
    /\b(complete|done with|finish|mark done|checked off)\b/.test(text) &&
    /\btask\b/.test(text)
  ) {
    const title = extractAfter(text, [
      /(?:complete|finish|done with|mark done|checked off)\s+(?:task\s+)?(.+)/,
      /task\s+(.+)\s+(?:is\s+)?(?:done|complete)/,
    ]);
    if (title) {
      const task = findTaskByTitle(data, title);
      if (task) {
        return {
          action: "complete_task",
          title: task.title,
          response: `Marked "${task.title}" as done. Great job!`,
        };
      }
      return { action: "complete_task", title, response: `I couldn't find a task called "${title}".` };
    }
  }

  if (/\b(complete|done with|finish)\b/.test(text) && !/\bhabit\b/.test(text)) {
    const title = extractAfter(text, [
      /(?:complete|finish|done with|mark done)\s+(.+)/,
    ]);
    if (title) {
      const task = findTaskByTitle(data, title);
      if (task) {
        return {
          action: "complete_task",
          title: task.title,
          response: `Marked "${task.title}" as done.`,
        };
      }
    }
  }

  if (/\b(log|complete|did|track)\s+habit\b/.test(text) || /\bhabit\s+(log|done)\b/.test(text)) {
    const name = extractAfter(text, [
      /(?:log|complete|did|track)\s+habit\s+(.+)/,
      /habit\s+(.+)\s+(?:done|complete|logged)/,
      /(?:log|did)\s+(.+)/,
    ]);
    if (name) {
      const habit = findHabitByName(data, name);
      if (habit) {
        return {
          action: "log_habit",
          title: habit.name,
          response: `Logged "${habit.name}". Streak: ${habit.streak + 1} days!`,
        };
      }
      return {
        action: "add_habit",
        title: name,
        response: `Created habit "${name}" and logged it for today.`,
      };
    }
  }

  if (/\b(add|create|track|start)\s+habit\b/.test(text) || /\bhabit\s+(track|add)\b/.test(text)) {
    const name = extractAfter(text, [
      /(?:add|create|track|start)\s+habit\s+(.+)/,
      /habit\s+(?:to\s+)?(?:track|add)\s+(.+)/,
      /track\s+(.+)\s+(?:daily|every day|as a habit)/,
    ]);
    if (name) {
      return {
        action: "add_habit",
        title: name,
        response: `Now tracking habit: ${name}.`,
      };
    }
  }

  if (/\b(remind me|set reminder|add reminder)\b/.test(text)) {
    const datetime = parseNaturalDatetime(text);
    const title = extractAfter(text, [
      /remind me(?:\s+at\s+[\w\s:]+)?\s+to\s+(.+)/,
      /remind me to\s+(.+?)(?:\s+at\s+|\s+tomorrow\s+at\s+|\s+in\s+\d+)/,
      /(?:set|add) reminder(?:\s+to)?\s+(.+)/,
      /remind me\s+(.+)/,
    ]);

    if (title) {
      const cleanTitle = title
        .replace(/\s+at\s+\d{1,2}(?::\d{2})?\s*(?:am|pm)?/i, "")
        .replace(/\s+tomorrow/i, "")
        .replace(/\s+in\s+\d+\s+(?:minutes?|hours?)/i, "")
        .trim();

      if (datetime) {
        return {
          action: "add_reminder",
          title: cleanTitle,
          datetime,
          response: `Reminder set: ${cleanTitle}, ${formatRelativeDate(datetime)}.`,
        };
      }
      return {
        action: "add_reminder",
        title: cleanTitle,
        datetime: new Date(Date.now() + 3600000).toISOString(),
        response: `Reminder set for ${cleanTitle} in one hour.`,
      };
    }
  }

  if (/\b(note|remember that|jot down|write down)\b/.test(text)) {
    const content = extractAfter(text, [
      /(?:note|remember that|jot down|write down)\s+(.+)/,
      /take a note\s+(.+)/,
    ]);
    if (content) {
      return {
        action: "add_note",
        title: content,
        response: "Note saved.",
      };
    }
  }

  if (/\b(add|create|new)\s+task\b/.test(text)) {
    const title = extractAfter(text, [/(?:add|create|new)\s+task\s+(.+)/]);
    if (title) {
      const priority = detectPriority(text);
      const datetime = parseNaturalDatetime(text);
      return {
        action: "add_task",
        title,
        priority,
        datetime,
        response: `Added task: ${title}.`,
      };
    }
  }

  if (/\b(i need to|don't forget to|have to)\b/.test(text)) {
    const title = extractAfter(text, [
      /i need to\s+(.+)/,
      /don't forget to\s+(.+)/,
      /have to\s+(.+)/,
    ]);
    if (title) {
      return {
        action: "add_task",
        title,
        priority: detectPriority(text),
        response: `Added task: ${title}.`,
      };
    }
  }

  return {
    action: "unknown",
    response:
      "I'm not sure what you mean. Say help to hear what I can do.",
  };
}
