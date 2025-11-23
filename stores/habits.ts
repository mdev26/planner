import { nanoid } from "nanoid";
import { createWithEqualityFn } from "zustand/traditional";
import { persist } from "zustand/middleware";
import type { Habit, HabitCompletions, HabitSchedule } from "@/types";
import { createPersistStorage } from "@/lib/storage";
import { todayISO } from "@/lib/utils";
import { subDays } from "date-fns";

type HabitInput = {
  name: string;
  description?: string;
  areaId?: string;
  schedule: HabitSchedule;
};

export type HabitStore = {
  habits: Habit[];
  completions: HabitCompletions;
  addHabit: (input: HabitInput) => void;
  updateHabit: (id: string, updates: Partial<HabitInput>) => void;
  toggleCompletion: (id: string, date?: string) => void;
  toggleArchive: (id: string) => void;
  removeHabit: (id: string) => void;
  getStreak: (id: string) => number;
};

const computeStreak = (dates: string[]) => {
  if (!dates?.length) return 0;
  const dateSet = new Set(dates);
  let cursor = todayISO();
  let streak = 0;
  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = subDays(new Date(cursor), 1).toISOString().split("T")[0];
  }
  return streak;
};

export const useHabitStore = createWithEqualityFn<HabitStore>()(
  persist(
    (set, get) => ({
      habits: [],
      completions: {},
      addHabit: (input) =>
        set((state) => ({
          habits: [
            ...state.habits,
            {
              id: nanoid(),
              name: input.name,
              description: input.description,
              areaId: input.areaId,
              schedule: input.schedule,
              archived: false,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            }
          ]
        })),
      updateHabit: (id, updates) =>
        set((state) => ({
          habits: state.habits.map((habit) =>
            habit.id === id
              ? { ...habit, ...updates, updatedAt: new Date().toISOString() }
              : habit
          )
        })),
      toggleCompletion: (id, targetDate) =>
        set((state) => {
          const date = targetDate ?? todayISO();
          const current = state.completions[id] ?? [];
          const exists = current.includes(date);
          const next = exists
            ? current.filter((value) => value !== date)
            : [...current, date];
          return {
            completions: {
              ...state.completions,
              [id]: next
            }
          };
        }),
      toggleArchive: (id) =>
        set((state) => ({
          habits: state.habits.map((habit) =>
            habit.id === id ? { ...habit, archived: !habit.archived } : habit
          )
        })),
      removeHabit: (id) =>
        set((state) => {
          const { [id]: _, ...rest } = state.completions;
          return {
            habits: state.habits.filter((habit) => habit.id !== id),
            completions: rest
          };
        }),
      getStreak: (id) => computeStreak(get().completions[id] ?? [])
    }),
    {
      name: "second-brain-habits",
      storage: createPersistStorage()
    }
  )
);
