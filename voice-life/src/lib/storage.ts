import type { LifeData } from "../types";

const STORAGE_KEY = "vocalife-data";

const defaultData: LifeData = {
  tasks: [],
  reminders: [],
  habits: [],
  notes: [],
};

export function loadLifeData(): LifeData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultData };
    const parsed = JSON.parse(raw) as LifeData;
    return {
      tasks: parsed.tasks ?? [],
      reminders: parsed.reminders ?? [],
      habits: parsed.habits ?? [],
      notes: parsed.notes ?? [],
    };
  } catch {
    return { ...defaultData };
  }
}

export function saveLifeData(data: LifeData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
