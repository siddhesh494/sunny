import { daysBetween, parseISODate, todayISO, weekdayIndex } from './dates';
import { AppData, Completion, Recurrence, Task, TaskOccurrence } from './types';

export const KEEP_DONE_DAYS = 30;

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function emptyRecurrence(): Recurrence {
  return { type: 'none', days: [] };
}

export function occursOn(task: Task, date: string): boolean {
  if (date < task.date) {
    return false;
  }

  switch (task.recurrence.type) {
    case 'none':
      return date === task.date;
    case 'daily':
      return true;
    case 'weekdays': {
      const day = weekdayIndex(date);
      return day >= 1 && day <= 5;
    }
    case 'weekly':
      return task.recurrence.days.includes(weekdayIndex(date));
    case 'monthly':
      return parseISODate(date).getDate() === parseISODate(task.date).getDate();
    default:
      return false;
  }
}

export function completionKey(taskId: string, date: string): string {
  return `${taskId}:${date}`;
}

export function isCompleted(completions: Completion[], taskId: string, date: string): boolean {
  return completions.some((item) => item.taskId === taskId && item.date === date);
}

export function occurrencesForDate(
  tasks: Task[],
  completions: Completion[],
  date: string,
): TaskOccurrence[] {
  return tasks
    .filter((task) => occursOn(task, date))
    .map((task) => ({
      ...task,
      occurrenceDate: date,
      done: isCompleted(completions, task.id, date),
    }))
    .sort(compareOccurrences);
}

export function compareOccurrences(a: TaskOccurrence, b: TaskOccurrence): number {
  if (a.done !== b.done) {
    return a.done ? 1 : -1;
  }
  if (a.time && b.time && a.time !== b.time) {
    return a.time.localeCompare(b.time);
  }
  if (a.time && !b.time) {
    return -1;
  }
  if (!a.time && b.time) {
    return 1;
  }
  return a.title.localeCompare(b.title);
}

export function pruneOldDoneItems(data: AppData, today = todayISO()): AppData {
  const completions = data.completions.filter(
    (item) => daysBetween(item.date, today) <= KEEP_DONE_DAYS,
  );

  const tasks = data.tasks.filter((task) => {
    if (task.recurrence.type !== 'none') {
      return true;
    }

    const completion = data.completions.find(
      (item) => item.taskId === task.id && item.date === task.date,
    );

    if (!completion) {
      return true;
    }

    return daysBetween(completion.date, today) <= KEEP_DONE_DAYS;
  });

  const remainingIds = new Set(tasks.map((task) => task.id));
  return {
    tasks,
    completions: completions.filter((item) => remainingIds.has(item.taskId)),
  };
}

export function recurrenceLabel(task: Task): string {
  switch (task.recurrence.type) {
    case 'daily':
      return 'Every day';
    case 'weekdays':
      return 'Weekdays';
    case 'weekly':
      return 'Weekly';
    case 'monthly':
      return 'Monthly';
    default:
      return '';
  }
}
