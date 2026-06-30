import { useCallback, useEffect, useState } from "react";
import type { Habit, LifeData, Note, ParsedIntent, Reminder, Task } from "../types";
import { isSameDay, todayIso } from "../lib/dateUtils";
import { generateId, loadLifeData, saveLifeData } from "../lib/storage";

function updateHabitStreak(habit: Habit, now: string): Habit {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const wasYesterday =
    habit.lastCompleted && isSameDay(habit.lastCompleted, yesterday.toISOString());

  const newStreak =
    habit.lastCompleted && isSameDay(habit.lastCompleted, now)
      ? habit.streak
      : wasYesterday
        ? habit.streak + 1
        : 1;

  return {
    ...habit,
    streak: newStreak,
    lastCompleted: now,
    completions: [...habit.completions, now],
  };
}

export function useLifeData() {
  const [data, setData] = useState<LifeData>(loadLifeData);

  useEffect(() => {
    saveLifeData(data);
  }, [data]);

  const applyIntent = useCallback((intent: ParsedIntent): void => {
    const now = todayIso();

    setData((prev) => {
      switch (intent.action) {
        case "add_task": {
          if (!intent.title) return prev;
          const task: Task = {
            id: generateId(),
            title: intent.title,
            completed: false,
            priority: intent.priority ?? "medium",
            dueDate: intent.datetime,
            createdAt: now,
          };
          return { ...prev, tasks: [task, ...prev.tasks] };
        }

        case "complete_task": {
          if (!intent.title) return prev;
          const lower = intent.title.toLowerCase();
          return {
            ...prev,
            tasks: prev.tasks.map((t) =>
              t.title.toLowerCase().includes(lower) ||
              lower.includes(t.title.toLowerCase())
                ? { ...t, completed: true }
                : t
            ),
          };
        }

        case "add_reminder": {
          if (!intent.title) return prev;
          const reminder: Reminder = {
            id: generateId(),
            title: intent.title,
            datetime: intent.datetime ?? now,
            completed: false,
            createdAt: now,
          };
          return { ...prev, reminders: [...prev.reminders, reminder].sort(
            (a, b) => new Date(a.datetime).getTime() - new Date(b.datetime).getTime()
          ) };
        }

        case "complete_reminder": {
          if (!intent.title) return prev;
          const lower = intent.title.toLowerCase();
          return {
            ...prev,
            reminders: prev.reminders.map((r) =>
              r.title.toLowerCase().includes(lower) ? { ...r, completed: true } : r
            ),
          };
        }

        case "add_habit": {
          if (!intent.title) return prev;
          const existing = prev.habits.find(
            (h) => h.name.toLowerCase() === intent.title!.toLowerCase()
          );
          if (existing) {
            return {
              ...prev,
              habits: prev.habits.map((h) =>
                h.id === existing.id ? updateHabitStreak(h, now) : h
              ),
            };
          }
          const habit: Habit = {
            id: generateId(),
            name: intent.title,
            streak: 1,
            lastCompleted: now,
            completions: [now],
            createdAt: now,
          };
          return { ...prev, habits: [...prev.habits, habit] };
        }

        case "log_habit": {
          if (!intent.title) return prev;
          const lower = intent.title.toLowerCase();
          return {
            ...prev,
            habits: prev.habits.map((h) =>
              h.name.toLowerCase().includes(lower) ||
              lower.includes(h.name.toLowerCase())
                ? updateHabitStreak(h, now)
                : h
            ),
          };
        }

        case "add_note": {
          if (!intent.title) return prev;
          const note: Note = {
            id: generateId(),
            content: intent.title,
            createdAt: now,
            updatedAt: now,
          };
          return { ...prev, notes: [note, ...prev.notes] };
        }

        default:
          return prev;
      }
    });
  }, []);

  const toggleTask = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const toggleReminder = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      reminders: prev.reminders.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      ),
    }));
  }, []);

  const deleteReminder = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  }, []);

  const logHabit = useCallback((id: string) => {
    const now = todayIso();
    setData((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => (h.id === id ? updateHabitStreak(h, now) : h)),
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  }, []);

  return {
    data,
    applyIntent,
    toggleTask,
    deleteTask,
    toggleReminder,
    deleteReminder,
    logHabit,
    deleteHabit,
    deleteNote,
  };
}
