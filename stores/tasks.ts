import { nanoid } from "nanoid";
import { createWithEqualityFn } from "zustand/traditional";
import { persist } from "zustand/middleware";
import type {
  RecurrenceRule,
  Task,
  TaskReminder,
  TaskStatus,
  TaskPriority
} from "@/types";
import { createPersistStorage } from "@/lib/storage";

type TaskInput = {
  title: string;
  description?: string;
  dueDate?: string;
  startTime?: string;
  endTime?: string;
  durationMinutes?: number;
  reminders?: TaskReminder[];
  priority?: TaskPriority;
  areaId?: string;
  recurrenceRule?: RecurrenceRule;
};

export type TaskStore = {
  tasks: Task[];
  addTask: (input: TaskInput) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  setStatus: (id: string, status: TaskStatus) => void;
  toggleArchive: (id: string) => void;
  removeTask: (id: string) => void;
  duplicateTask: (id: string) => void;
};

export const useTaskStore = createWithEqualityFn<TaskStore>()(
  persist(
    (set) => ({
      tasks: [],
      addTask: (input) =>
        set((state) => ({
          tasks: [
            ...state.tasks,
            {
              id: nanoid(),
              title: input.title,
              description: input.description,
              dueDate: input.dueDate,
              startTime: input.startTime,
              endTime: input.endTime,
              durationMinutes: input.durationMinutes,
              reminders: input.reminders ?? [],
              priority: input.priority ?? "medium",
              status: "todo",
              areaId: input.areaId,
              recurrenceRule: input.recurrenceRule,
              archived: false,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          ]
        })),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, ...updates, updatedAt: new Date().toISOString() }
              : task
          )
        })),
      setStatus: (id, status) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id
              ? { ...task, status, updatedAt: new Date().toISOString() }
              : task
          )
        })),
      toggleArchive: (id) =>
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, archived: !task.archived } : task
          )
        })),
      removeTask: (id) =>
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id)
        })),
      duplicateTask: (id) =>
        set((state) => {
          const original = state.tasks.find((task) => task.id === id);
          if (!original) return state;
          const now = new Date().toISOString();
          const copy: Task = {
            ...original,
            id: nanoid(),
            recurrenceRule: original.recurrenceRule
              ? {
                  ...original.recurrenceRule,
                  weekdays: original.recurrenceRule.weekdays
                    ? [...original.recurrenceRule.weekdays]
                    : undefined
                }
              : undefined,
            reminders: (original.reminders ?? []).map((reminder) => ({
              ...reminder,
              id: nanoid()
            })),
            title: `${original.title} (Copy)`,
            status: "todo",
            archived: false,
            createdAt: now,
            updatedAt: now
          };
          return {
            tasks: [...state.tasks, copy]
          };
        })
    }),
    {
      name: "second-brain-tasks",
      storage: createPersistStorage()
    }
  )
);
