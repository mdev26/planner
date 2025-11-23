import { nanoid } from "nanoid";
import { createWithEqualityFn } from "zustand/traditional";
import { persist } from "zustand/middleware";
import type { Area } from "@/types";
import { createPersistStorage } from "@/lib/storage";

export const AREA_ICON_PRESETS = ["⚙️", "🧠", "🏡", "💼", "🌱", "❤️", "🎯", "📚"];

type AreaInput = {
  name: string;
  description?: string;
  accentColor?: string;
  icon?: string;
};

type AreaStore = {
  areas: Area[];
  addArea: (input: AreaInput) => void;
  updateArea: (id: string, input: Partial<AreaInput>) => void;
  removeArea: (id: string) => void;
};

const FALLBACK_COLORS = [
  "#5B8DEF",
  "#EE6352",
  "#59CD90",
  "#FFE066",
  "#9D79BC"
];

export const useAreaStore = createWithEqualityFn<AreaStore>()(
  persist(
    (set) => ({
      areas: [],
      addArea: (input) =>
        set((state) => ({
          areas: [
            ...state.areas,
            {
              id: nanoid(),
              name: input.name,
              description: input.description,
              accentColor:
                input.accentColor ??
                FALLBACK_COLORS[state.areas.length % FALLBACK_COLORS.length],
              icon: input.icon,
              createdAt: new Date().toISOString()
            }
          ]
        })),
      updateArea: (id, input) =>
        set((state) => ({
          areas: state.areas.map((area) =>
            area.id === id ? { ...area, ...input } : area
          )
        })),
      removeArea: (id) =>
        set((state) => ({
          areas: state.areas.filter((area) => area.id !== id)
        }))
    }),
    {
      name: "second-brain-areas",
      storage: createPersistStorage()
    }
  )
);
