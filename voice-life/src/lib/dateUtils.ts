import {
  addDays,
  addHours,
  addMinutes,
  format,
  isToday,
  isTomorrow,
  nextMonday,
  parse,
  setHours,
  setMinutes,
  startOfDay,
} from "date-fns";

export function formatRelativeDate(iso: string): string {
  const date = new Date(iso);
  if (isToday(date)) return `today at ${format(date, "h:mm a")}`;
  if (isTomorrow(date)) return `tomorrow at ${format(date, "h:mm a")}`;
  return format(date, "EEE, MMM d 'at' h:mm a");
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  return format(date, "MMM d");
}

export function parseNaturalDatetime(text: string, now = new Date()): string | undefined {
  const lower = text.toLowerCase();
  let base = startOfDay(now);

  if (/\btomorrow\b/.test(lower)) {
    base = addDays(base, 1);
  } else if (/\bnext week\b/.test(lower)) {
    base = addDays(base, 7);
  } else if (/\bmonday\b/.test(lower)) {
    base = nextMonday(now);
  } else if (/\btuesday\b/.test(lower)) {
    base = addDays(nextMonday(now), 1);
  } else if (/\bwednesday\b/.test(lower)) {
    base = addDays(nextMonday(now), 2);
  } else if (/\bthursday\b/.test(lower)) {
    base = addDays(nextMonday(now), 3);
  } else if (/\bfriday\b/.test(lower)) {
    base = addDays(nextMonday(now), 4);
  } else if (/\bsaturday\b/.test(lower)) {
    base = addDays(nextMonday(now), 5);
  } else if (/\bsunday\b/.test(lower)) {
    base = addDays(nextMonday(now), 6);
  }

  const inMinutes = lower.match(/\bin\s+(\d+)\s+minutes?\b/);
  if (inMinutes) {
    return addMinutes(now, parseInt(inMinutes[1], 10)).toISOString();
  }

  const inHours = lower.match(/\bin\s+(\d+)\s+hours?\b/);
  if (inHours) {
    return addHours(now, parseInt(inHours[1], 10)).toISOString();
  }

  const atMatch = lower.match(/\bat\s+(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/);
  if (atMatch) {
    let hours = parseInt(atMatch[1], 10);
    const minutes = atMatch[2] ? parseInt(atMatch[2], 10) : 0;
    const meridiem = atMatch[3];

    if (meridiem === "pm" && hours < 12) hours += 12;
    if (meridiem === "am" && hours === 12) hours = 0;
    if (!meridiem && hours <= 7) hours += 12;

    const result = setMinutes(setHours(base, hours), minutes);
    if (result < now && !/\btomorrow\b/.test(lower)) {
      return addDays(result, 1).toISOString();
    }
    return result.toISOString();
  }

  if (/\btonight\b/.test(lower)) {
    const tonight = setMinutes(setHours(base, 20), 0);
    return tonight.toISOString();
  }

  if (/\bmorning\b/.test(lower)) {
    return setMinutes(setHours(base, 9), 0).toISOString();
  }

  if (/\bafternoon\b/.test(lower)) {
    return setMinutes(setHours(base, 14), 0).toISOString();
  }

  if (/\bevening\b/.test(lower)) {
    return setMinutes(setHours(base, 18), 0).toISOString();
  }

  return undefined;
}

export function todayIso(): string {
  return new Date().toISOString();
}

export function isSameDay(a: string, b: string): boolean {
  return format(new Date(a), "yyyy-MM-dd") === format(new Date(b), "yyyy-MM-dd");
}

export function tryParseTime(text: string): Date | undefined {
  const formats = ["h:mm a", "h a", "HH:mm"];
  for (const fmt of formats) {
    const parsed = parse(text.trim(), fmt, new Date());
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return undefined;
}
