import { TimeBlockId } from './theme';

export type RecurrenceType = 'none' | 'daily' | 'weekdays' | 'weekly' | 'monthly';

export type Recurrence = {
  type: RecurrenceType;
  days: number[];
};

export type Task = {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string | null;
  timeBlock: TimeBlockId | null;
  recurrence: Recurrence;
  createdAt: string;
};

export type Completion = {
  taskId: string;
  date: string;
  completedAt: string;
};

export type TaskOccurrence = Task & {
  occurrenceDate: string;
  done: boolean;
};

export type AppData = {
  tasks: Task[];
  completions: Completion[];
};

export type TabId = 'today' | 'week' | 'settings';
