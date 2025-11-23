import {
  addDays,
  differenceInCalendarDays,
  differenceInCalendarWeeks,
  differenceInMinutes,
  isAfter,
  isSameDay,
  startOfDay
} from "date-fns";
import type { Task, TaskInstance } from "@/types";

const parseDate = (value?: string) =>
  value ? new Date(value) : new Date();

const matchesRecurrence = (taskDate: Date, reference: Date, rule: Task["recurrenceRule"]) => {
  if (!rule) return false;
  const interval = Math.max(rule.interval ?? 1, 1);
  const daysDiff = differenceInCalendarDays(taskDate, reference);

  switch (rule.frequency) {
    case "daily":
      return daysDiff % interval === 0;
    case "weekday":
      return (
        [1, 2, 3, 4, 5].includes(taskDate.getDay()) && daysDiff % interval === 0
      );
    case "weekly": {
      const weekDiff = differenceInCalendarWeeks(taskDate, reference);
      const matchesWeek = weekDiff % interval === 0;
      const weekdays = rule.weekdays ?? [reference.getDay()];
      return matchesWeek && weekdays.includes(taskDate.getDay());
    }
    case "custom": {
      const weekdays = rule.weekdays ?? [];
      if (!weekdays.length) return daysDiff % interval === 0;
      return weekdays.includes(taskDate.getDay());
    }
    default:
      return false;
  }
};

const asInstance = (task: Task, date: Date, isRecurring: boolean): TaskInstance => ({
  ...task,
  instanceDate: date.toISOString(),
  isRecurringInstance: isRecurring
});

export const isTaskDueOn = (task: Task, targetDate: Date) => {
  if (task.archived) return false;
  if (task.recurrenceRule) {
    const anchor = startOfDay(parseDate(task.dueDate ?? task.createdAt));
    if (isAfter(targetDate, anchor) || isSameDay(targetDate, anchor)) {
      return matchesRecurrence(targetDate, anchor, task.recurrenceRule);
    }
    return false;
  }
  return !!task.dueDate && isSameDay(parseDate(task.dueDate), targetDate);
};

export const getUpcomingTaskInstances = (
  tasks: Task[],
  daysAhead = 7,
  referenceDate = new Date()
) => {
  const start = startOfDay(referenceDate);
  const instances: TaskInstance[] = [];

  tasks.forEach((task) => {
    if (task.archived) return;
    if (task.recurrenceRule) {
      const anchor = startOfDay(parseDate(task.dueDate ?? task.createdAt));
      const windowStart = isAfter(anchor, start) ? anchor : start;
      for (let offset = 0; offset <= daysAhead; offset += 1) {
        const day = addDays(windowStart, offset);
        if (matchesRecurrence(day, anchor, task.recurrenceRule)) {
          instances.push(asInstance(task, day, true));
        }
      }
      return;
    }
    if (!task.dueDate) return;
    const due = parseDate(task.dueDate);
    const withinWindow =
      differenceInCalendarDays(due, start) >= 0 &&
      differenceInCalendarDays(due, start) <= daysAhead;
    if (withinWindow) {
      instances.push(asInstance(task, due, false));
    }
  });

  return instances.sort((a, b) => a.instanceDate.localeCompare(b.instanceDate));
};

const parseTimeValue = (time?: string) => {
  if (!time) return null;
  const [hours, minutes] = time.split(":").map(Number);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

export const compareTasksByTime = (a: Task, b: Task) => {
  const aTime = parseTimeValue(a.startTime) ?? parseDate(a.dueDate);
  const bTime = parseTimeValue(b.startTime) ?? parseDate(b.dueDate);
  return aTime.getTime() - bTime.getTime();
};

export const isTaskHappeningNow = (task: Task, reference = new Date()) => {
  const start = parseTimeValue(task.startTime);
  const end = parseTimeValue(task.endTime);
  if (!start || !end) return false;
  return (
    differenceInMinutes(reference, start) >= 0 &&
    differenceInMinutes(end, reference) >= 0
  );
};

export const taskTimeLabel = (task: Task) => {
  if (task.startTime && task.endTime) {
    return `${task.startTime}-${task.endTime}`;
  }
  if (task.startTime) return task.startTime;
  return task.dueDate ? formatDateShort(task.dueDate) : "Any time";
};

const formatDateShort = (value: string) => value.split("T")[0] ?? value;
