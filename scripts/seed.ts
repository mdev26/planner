import { writeFileSync } from "fs";
import { join } from "path";

const now = new Date();
const date = (offset: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() + offset);
  return d.toISOString().split("T")[0];
};

const areas = [
  {
    id: "area-health",
    name: "Health",
    description: "Marathon training, nutrition, and recovery.",
    accentColor: "#5B8DEF",
    icon: "🏃",
    createdAt: now.toISOString()
  },
  {
    id: "area-work",
    name: "Product",
    description: "Roadmaps, stakeholder updates, design reviews.",
    accentColor: "#9D79BC",
    icon: "💼",
    createdAt: now.toISOString()
  },
  {
    id: "area-home",
    name: "Home + Family",
    description: "Chores, planning, and family rituals.",
    accentColor: "#59CD90",
    icon: "🏡",
    createdAt: now.toISOString()
  },
  {
    id: "area-learning",
    name: "Learning",
    description: "Reading list, writing practice, and courses.",
    accentColor: "#FFE066",
    icon: "📚",
    createdAt: now.toISOString()
  }
];

const tasks = [
  {
    id: "task-longrun",
    title: "Long run - tempo finish",
    description: "18km with final 4km at marathon effort.",
    status: "in-progress",
    dueDate: date(0),
    startTime: "07:00",
    endTime: "09:00",
    priority: "high",
    areaId: "area-health",
    reminders: [{ id: "rem1", time: "06:00" }],
    recurrenceRule: { frequency: "weekly", weekdays: [0] },
    archived: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "task-sync",
    title: "Stakeholder sync deck",
    description: "Draft slides for Friday update.",
    status: "todo",
    dueDate: date(2),
    priority: "medium",
    areaId: "area-work",
    reminders: [],
    archived: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "task-grocery",
    title: "Groceries + meal prep",
    description: "Plan dinners, restock pantry.",
    status: "todo",
    dueDate: date(1),
    startTime: "17:30",
    endTime: "18:30",
    priority: "medium",
    areaId: "area-home",
    reminders: [{ id: "rem2", time: "17:00" }],
    archived: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "task-review",
    title: "Review onboarding flow",
    description: "Leave comments on new entry points.",
    status: "in-progress",
    dueDate: date(3),
    priority: "high",
    areaId: "area-work",
    reminders: [],
    archived: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "task-journal",
    title: "Weekly reflection",
    description: "Write 200 words about energy & focus.",
    status: "todo",
    priority: "low",
    reminders: [],
    archived: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  }
];

const habits = [
  {
    id: "habit-sleep",
    name: "Bed by 10:30pm",
    areaId: "area-health",
    schedule: { type: "daily" },
    archived: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  },
  {
    id: "habit-learning",
    name: "Write 3 atomic ideas",
    areaId: "area-learning",
    schedule: { type: "weekly", daysOfWeek: [1, 3, 5] },
    archived: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString()
  }
];

const notes = [
  {
    id: "note-work",
    title: "Product update talking points",
    content: "- lead with customer story\n- highlight velocity improvements\n- call out hiring needs",
    relatedAreaId: "area-work",
    pinned: true,
    tags: ["work", "communications"],
    archived: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    lastEdited: now.toISOString()
  },
  {
    id: "note-training",
    title: "Training block reflections",
    content: "Legs adapting. Watch hydration on longer tempo runs.",
    relatedAreaId: "area-health",
    pinned: false,
    tags: ["health"],
    archived: false,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    lastEdited: now.toISOString()
  }
];

const completions = {
  "habit-sleep": [date(-1), date(-2), date(-3)],
  "habit-learning": [date(-2)]
};

const makeStoreState = (key: string, data: unknown) =>
  JSON.stringify({
    state: { version: 0, hydrated: true, data }
  });

const payload = {
  "second-brain-areas": makeStoreState("areas", { areas }),
  "second-brain-tasks": makeStoreState("tasks", { tasks }),
  "second-brain-habits": makeStoreState("habits", { habits, completions }),
  "second-brain-notes": makeStoreState("notes", { notes }),
  "second-brain-settings": makeStoreState("settings", { theme: "light", aiAssistantEnabled: false })
};

const out = join(process.cwd(), ".seed");
writeFileSync(out, JSON.stringify(payload, null, 2));
console.log("Seed data written to .seed. Paste entries into localStorage for demo/screenshots.");
