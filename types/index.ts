export type RecurrenceFrequency = "daily" | "weekly" | "weekday" | "custom";

export type RecurrenceRule = {
  frequency: RecurrenceFrequency;
  interval?: number;
  weekdays?: number[];
};

export type TaskStatus = "todo" | "in-progress" | "done";

export type TaskPriority = "low" | "medium" | "high";

export type TaskReminder = {
  id: string;
  time: string;
  note?: string;
};

export type Task = {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  dueDate?: string;
  startTime?: string;
  endTime?: string;
  durationMinutes?: number;
  priority: TaskPriority;
  createdAt: string;
  updatedAt: string;
  areaId?: string;
  recurrenceRule?: RecurrenceRule;
  reminders: TaskReminder[];
  archived: boolean;
};

export type TaskInstance = Task & {
  instanceDate: string;
  isRecurringInstance: boolean;
};

export type Area = {
  id: string;
  name: string;
  description?: string;
  accentColor: string;
  icon?: string;
  createdAt: string;
};

export type HabitSchedule =
  | { type: "daily"; timesPerDay?: number }
  | { type: "weekly"; daysOfWeek: number[] }
  | { type: "custom"; description: string };

export type Habit = {
  id: string;
  name: string;
  description?: string;
  areaId?: string;
  schedule: HabitSchedule;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
};

export type HabitCompletions = Record<string, string[]>;

export type Note = {
  id: string;
  title: string;
  content: string;
  relatedAreaId?: string;
  relatedTaskId?: string;
  tags: string[];
  pinned: boolean;
  lastEdited: string;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ThemePreference = "light" | "dark";
