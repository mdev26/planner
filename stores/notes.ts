import { nanoid } from "nanoid";
import { createWithEqualityFn } from "zustand/traditional";
import { persist } from "zustand/middleware";
import type { Note } from "@/types";
import { createPersistStorage } from "@/lib/storage";

type NoteInput = {
  title: string;
  content: string;
  relatedAreaId?: string;
  relatedTaskId?: string;
  tags?: string[];
  pinned?: boolean;
};

export type NoteStore = {
  notes: Note[];
  addNote: (input: NoteInput) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  toggleArchive: (id: string) => void;
  removeNote: (id: string) => void;
  togglePin: (id: string) => void;
  upsertDailyScratch: (date: string, content: string) => void;
};

const createBaseNote = (input: NoteInput, idOverride?: string): Note => ({
  id: idOverride ?? nanoid(),
  title: input.title,
  content: input.content,
  relatedAreaId: input.relatedAreaId,
  relatedTaskId: input.relatedTaskId,
  tags: input.tags ?? [],
  pinned: input.pinned ?? false,
  archived: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  lastEdited: new Date().toISOString()
});

export const useNoteStore = createWithEqualityFn<NoteStore>()(
  persist(
    (set, get) => ({
      notes: [],
      addNote: (input) =>
        set((state) => ({
          notes: [...state.notes, createBaseNote(input)]
        })),
      updateNote: (id, updates) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id
              ? {
                  ...note,
                  ...updates,
                  lastEdited: new Date().toISOString(),
                  updatedAt: new Date().toISOString()
                }
              : note
          )
        })),
      toggleArchive: (id) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, archived: !note.archived } : note
          )
        })),
      removeNote: (id) =>
        set((state) => ({
          notes: state.notes.filter((note) => note.id !== id)
        })),
      togglePin: (id) =>
        set((state) => ({
          notes: state.notes.map((note) =>
            note.id === id ? { ...note, pinned: !note.pinned } : note
          )
        })),
      upsertDailyScratch: (date, content) =>
        set((state) => {
          const scratchId = `scratch-${date}`;
          const existing = state.notes.find((note) => note.id === scratchId);
          if (existing) {
            return {
              notes: state.notes.map((note) =>
                note.id === scratchId
                  ? {
                      ...note,
                      content,
                      lastEdited: new Date().toISOString(),
                      updatedAt: new Date().toISOString()
                    }
                  : note
              )
            };
          }
          const scratch = createBaseNote(
            {
              title: `Daily Scratchpad - ${date}`,
              content,
              tags: ["scratchpad", date],
              pinned: false
            },
            scratchId
          );
          return { notes: [...state.notes, scratch] };
        })
    }),
    {
      name: "second-brain-notes",
      storage: createPersistStorage()
    }
  )
);
