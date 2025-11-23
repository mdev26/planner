"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { shallow } from "zustand/shallow";
import { format, isSameDay } from "date-fns";
import {
  Plus,
  Sparkles,
  StickyNote,
  Flame,
  Clock3,
  Pin,
  ArrowRight,
  ListChecks,
  NotebookPen,
  Layers3,
  ClipboardList
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn, formatDate, todayISO } from "@/lib/utils";
import {
  compareTasksByTime,
  getUpcomingTaskInstances,
  isTaskDueOn,
  isTaskHappeningNow,
  taskTimeLabel
} from "@/lib/task-utils";
import { useTaskStore, type TaskStore } from "@/stores/tasks";
import { useHabitStore, type HabitStore } from "@/stores/habits";
import { useNoteStore, type NoteStore } from "@/stores/notes";
import { useAreaStore } from "@/stores/areas";
import type { Area, Habit, Note, Task } from "@/types";

type QuickCaptureProps = {
  areas: Area[];
  addTask: TaskStore["addTask"];
  addNote: NoteStore["addNote"];
};

const QuickCapture = ({ areas, addTask, addNote }: QuickCaptureProps) => {
  const [mode, setMode] = useState<"task" | "note">("task");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [areaId, setAreaId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const reset = () => {
    setTitle("");
    setDetails("");
    setAreaId("");
    setDueDate("");
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    if (mode === "task") {
      addTask({
        title,
        description: details,
        dueDate: dueDate || undefined,
        areaId: areaId || undefined
      });
    } else {
      addNote({
        title,
        content: details,
        relatedAreaId: areaId || undefined,
        tags: []
      });
    }
    reset();
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <ClipboardList className="h-4 w-4 text-muted-foreground" />
          Quick capture
        </CardTitle>
        <div className="flex gap-2 rounded-full bg-muted p-1 text-xs">
          {["task", "note"].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setMode(value as "task" | "note")}
              className={cn(
                "rounded-full px-3 py-1 capitalize transition",
                mode === value ? "bg-card text-foreground shadow" : "text-muted-foreground"
              )}
            >
              {value}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <form className="grid gap-3" onSubmit={handleSubmit}>
          <Input
            placeholder={mode === "task" ? "New task" : "New note"}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <Textarea
            placeholder={mode === "task" ? "Details, context, next steps" : "Write freely..."}
            value={details}
            onChange={(event) => setDetails(event.target.value)}
          />
          <div className="grid gap-3 md:grid-cols-3">
            <select
              value={areaId}
              onChange={(event) => setAreaId(event.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground"
            >
              <option value="">No area</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
            {mode === "task" ? (
              <Input
                type="date"
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            ) : (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <StickyNote className="h-4 w-4" />
                Notes live completely offline.
              </div>
            )}
            <Button type="submit" className="md:col-span-1">
              <Plus className="mr-2 h-4 w-4" />
              Save {mode}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

type TaskDigestProps = {
  tasks: Task[];
  setStatus: TaskStore["setStatus"];
};

type TaskInboxProps = {
  tasks: Task[];
  setStatus: TaskStore["setStatus"];
};

type DashboardStatsProps = {
  tasks: Task[];
  habits: Habit[];
  notes: Note[];
  areas: Area[];
};

const DashboardStats = ({ tasks, habits, notes, areas }: DashboardStatsProps) => {
  const openTasks = tasks.filter((task) => !task.archived && task.status !== "done").length;
  const activeHabits = habits.filter((habit) => !habit.archived).length;
  const pinnedNotes = notes.filter((note) => note.pinned && !note.archived).length;

  const stats = [
    { label: "Open tasks", value: openTasks, icon: ListChecks },
    { label: "Active habits", value: activeHabits, icon: Flame },
    { label: "Pinned notes", value: pinnedNotes, icon: NotebookPen },
    { label: "Areas", value: areas.length, icon: Layers3 }
  ];

  return (
    <div className="grid gap-3 md:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card/80 px-4 py-3 shadow-sm"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <Icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="text-lg font-semibold">{stat.value}</p>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {stat.label}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const TaskDigest = ({ tasks, setStatus }: TaskDigestProps) => {
  const today = useMemo(() => new Date(), []);

  const grouped = useMemo(() => {
    const instances = getUpcomingTaskInstances(tasks, 5, today);
    const todayItems = instances
      .filter((instance) => isSameDay(new Date(instance.instanceDate), today))
      .sort(compareTasksByTime);
    const upcoming = instances
      .filter((instance) => !isSameDay(new Date(instance.instanceDate), today))
      .sort((a, b) => a.instanceDate.localeCompare(b.instanceDate));
    return { today: todayItems, upcoming };
  }, [tasks, today]);

  const renderList = (label: string, items: typeof grouped.today, highlight = false) => (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-3 space-y-3 overflow-y-auto max-h-[320px] pr-1">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing here.</p>
        ) : (
          items.map((task) => {
            const happening = highlight && isTaskHappeningNow(task);
            return (
              <div
                key={`${task.id}-${task.instanceDate}`}
                className="flex items-start justify-between rounded-lg border border-border/70 p-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground">{task.title}</p>
                    {happening && (
                      <Badge variant="accent" className="flex items-center gap-1 text-xs">
                        <Clock3 className="h-3 w-3" />
                        Next up
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">{taskTimeLabel(task)}</p>
                  {task.description && (
                    <p className="text-sm text-muted-foreground">{task.description}</p>
                  )}
                </div>
                <Button
                  size="sm"
                  variant={task.status === "done" ? "secondary" : "outline"}
                  onClick={() =>
                    setStatus(task.id, task.status === "done" ? "todo" : "done")
                  }
                >
                  {task.status === "done" ? "Reopen" : "Done"}
                </Button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <ListChecks className="h-4 w-4 text-primary" />
          Tasks snapshot
        </CardTitle>
        <Badge variant="outline">{format(today, "EEEE, MMM d")}</Badge>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2">
        {renderList("Today", grouped.today, true)}
        {renderList("Upcoming", grouped.upcoming)}
      </CardContent>
    </Card>
  );
};

const TaskInbox = ({ tasks, setStatus }: TaskInboxProps) => {
  const inboxItems = useMemo(
    () =>
      tasks
        .filter((task) => !task.archived && (!task.dueDate || !task.areaId))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [tasks]
  );

  if (inboxItems.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Inbox</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Tasks without a due date or area will surface here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <ClipboardList className="h-4 w-4 text-muted-foreground" />
          Inbox
        </CardTitle>
        <Badge variant="outline">{inboxItems.length}</Badge>
      </CardHeader>
      <CardContent className="space-y-3 overflow-y-auto max-h-[360px] pr-1">
        {inboxItems.map((task) => (
          <div
            key={task.id}
            className="space-y-2 rounded-lg border border-border/70 p-3"
          >
            <div className="flex items-center justify-between">
              <p className="font-medium">{task.title}</p>
              <Button
                size="sm"
                variant={task.status === "done" ? "secondary" : "outline"}
                onClick={() =>
                  setStatus(task.id, task.status === "done" ? "todo" : "done")
                }
              >
                {task.status === "done" ? "Reopen" : "Done"}
              </Button>
            </div>
            {task.description && (
              <p className="text-sm text-muted-foreground">{task.description}</p>
            )}
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              {!task.dueDate && <Badge variant="outline">No due date</Badge>}
              {!task.areaId && <Badge variant="outline">No area</Badge>}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

type DailyAgendaProps = {
  tasks: Task[];
  areas: Area[];
};

const DailyAgenda = ({ tasks, areas }: DailyAgendaProps) => {
  const today = useMemo(() => new Date(), []);
  const areaLookup = useMemo(() => {
    const map = new Map<string, string>();
    areas.forEach((area) => map.set(area.id, area.name));
    return map;
  }, [areas]);

  const todayTasks = useMemo(() => {
    return tasks
      .filter((task) => isTaskDueOn(task, today) && !task.archived)
      .sort(compareTasksByTime);
  }, [tasks, today]);

  const getAreaName = (areaId?: string) =>
    areaId ? areaLookup.get(areaId) ?? "Area" : "General";

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <Clock3 className="h-4 w-4 text-primary" />
          Daily agenda
        </CardTitle>
        <Badge variant="outline">Today</Badge>
      </CardHeader>
      <CardContent className="space-y-3">
        {todayTasks.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No scheduled work today. Enjoy the space.
          </p>
        )}
        {todayTasks.map((task) => (
          <div
            key={task.id}
            className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2"
          >
            <div>
              <p className="font-medium">{task.title}</p>
              <p className="text-xs text-muted-foreground">
                {taskTimeLabel(task)} • {getAreaName(task.areaId)}
              </p>
            </div>
            <Badge variant="outline" className="capitalize">
              {task.priority}
            </Badge>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

type HabitChecklistProps = {
  habits: Habit[];
  completions: HabitStore["completions"];
  toggleCompletion: HabitStore["toggleCompletion"];
  getStreak: HabitStore["getStreak"];
};

const HabitChecklist = ({
  habits,
  completions,
  toggleCompletion,
  getStreak
}: HabitChecklistProps) => {
  const todaysDate = todayISO();
  const activeHabits = habits.filter((habit) => !habit.archived);

  if (activeHabits.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Habit check-in</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Add a habit to start tracking your streaks.
          </p>
        </CardContent>
      </Card>
    );
  }

  const todayHabits = activeHabits.filter((habit) => {
    const dayCompletions = completions[habit.id] ?? [];
    return dayCompletions.includes(todaysDate);
  });

  const remainingHabits = activeHabits.filter(
    (habit) => !completions[habit.id]?.includes(todaysDate)
  );

  const renderBlock = (label: string, habitsList: Habit[]) => (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-3 space-y-3">
        {habitsList.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing here.</p>
        ) : (
          habitsList.map((habit) => {
            const dayCompletions = completions[habit.id] ?? [];
            const doneToday = dayCompletions.includes(todaysDate);
            const streak = getStreak(habit.id);
            return (
              <div
                key={habit.id}
                className="flex items-center justify-between rounded-lg border border-border/70 px-3 py-2"
              >
                <div>
                  <p className="font-medium">{habit.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Badge variant="accent" className="flex items-center gap-1 text-[11px]">
                      <Flame className="h-3 w-3" />
                      {streak} day streak
                    </Badge>
                    <span>• {habit.schedule.type}</span>
                  </div>
                </div>
                <button
                  onClick={() => toggleCompletion(habit.id, todaysDate)}
                  className={cn(
                    "flex h-9 items-center rounded-full border px-4 text-sm uppercase tracking-wide transition",
                    doneToday
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-card text-muted-foreground"
                  )}
                >
                  {doneToday ? "Logged" : "Mark"}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <Flame className="h-4 w-4 text-accent" />
          Habit check-in
        </CardTitle>
        <Sparkles className="h-5 w-5 text-accent" />
      </CardHeader>
      <CardContent className="space-y-4">
        {renderBlock("Remaining", remainingHabits)}
        <Separator />
        {renderBlock("Done today", todayHabits)}
      </CardContent>
    </Card>
  );
};

type QuickNotesPadProps = {
  notes: Note[];
  upsertDailyScratch: NoteStore["upsertDailyScratch"];
};

const QuickNotesPad = ({ notes, upsertDailyScratch }: QuickNotesPadProps) => {
  const [draft, setDraft] = useState("");
  const dateLabel = todayISO();

  const scratch = useMemo(
    () => notes.find((note) => note.id === `scratch-${dateLabel}`),
    [notes, dateLabel]
  );

  useEffect(() => {
    setDraft(scratch?.content ?? "");
  }, [scratch]);

  const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = event.target.value;
    setDraft(value);
    upsertDailyScratch(dateLabel, value);
  };

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <NotebookPen className="h-4 w-4 text-muted-foreground" />
          Quick notes
        </CardTitle>
        <Badge variant="outline">{dateLabel}</Badge>
      </CardHeader>
      <CardContent>
        <Textarea
          value={draft}
          placeholder="Scratchpad for today..."
          onChange={handleChange}
        />
      </CardContent>
    </Card>
  );
};

type RecentNotesProps = {
  notes: Note[];
};

const RecentNotes = ({ notes }: RecentNotesProps) => {
  const recent = useMemo(() => {
    return [...notes]
      .filter((note) => !note.archived)
      .sort((a, b) =>
        a.pinned === b.pinned
          ? b.lastEdited.localeCompare(a.lastEdited)
          : a.pinned
          ? -1
          : 1
      )
      .slice(0, 3);
  }, [notes]);

  if (recent.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent notes</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Your latest notes will surface here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <NotebookPen className="h-4 w-4 text-muted-foreground" />
          Recent notes
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {recent.map((note) => (
          <div key={note.id} className="rounded-lg border border-border/60 p-3">
            <div className="flex items-center justify-between">
              <p className="font-medium">{note.title}</p>
                {note.pinned && (
                <Badge variant="accent" className="flex items-center gap-1">
                  <Pin className="h-3 w-3" />
                  Pinned
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Edited {formatDate(note.lastEdited)} • {note.tags.join(", ") || "no tags"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
              {note.content}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

type AreaOverviewProps = {
  areas: Area[];
  tasks: Task[];
  habits: Habit[];
  notes: Note[];
};

const AreaOverview = ({ areas, tasks, habits, notes }: AreaOverviewProps) => {
  const data = useMemo(
    () =>
      areas.map((area) => ({
        ...area,
        taskCount: tasks.filter((task) => task.areaId === area.id && !task.archived)
          .length,
        habitCount: habits.filter((habit) => habit.areaId === area.id && !habit.archived)
          .length,
        noteCount: notes.filter(
          (note) => note.relatedAreaId === area.id && !note.archived
        ).length
      })),
    [areas, tasks, habits, notes]
  );

  if (!data.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Areas</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Create areas to bucket your responsibilities.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle className="flex items-center gap-2 text-base">
          <Layers3 className="h-4 w-4 text-primary" />
          Areas overview
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        {data.map((area) => (
          <div
            key={area.id}
            className="rounded-xl border border-border/70 bg-card p-4 shadow-sm"
            style={{ borderColor: area.accentColor }}
          >
            <p className="text-sm uppercase tracking-wide text-muted-foreground flex items-center gap-2">
              {area.icon ? <span>{area.icon}</span> : null}
              {area.name}
            </p>
            {area.description && (
              <p className="mb-3 text-sm text-muted-foreground">{area.description}</p>
            )}
            <div className="flex gap-4 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Tasks</p>
                <p className="text-lg font-semibold">{area.taskCount}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Habits</p>
                <p className="text-lg font-semibold">{area.habitCount}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Notes</p>
                <p className="text-lg font-semibold">{area.noteCount}</p>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};

const WelcomePanel = () => {
  const steps: {
    title: string;
    description: string;
    href: "/areas" | "/tasks" | "/habits";
  }[] = [
    {
      title: "Create Areas",
      description: "Bucket your responsibilities to anchor tasks, habits, and notes.",
      href: "/areas"
    },
    {
      title: "Capture tasks",
      description: "Outline the work ahead with due dates, times, and priorities.",
      href: "/tasks"
    },
    {
      title: "Track rituals",
      description: "Add habits or notes to keep routines and context close by.",
      href: "/habits"
    }
  ];

  return (
    <Card className="bg-gradient-to-r from-primary/10 via-background to-background">
      <CardHeader>
        <CardTitle>Welcome to Atlas</CardTitle>
        <p className="text-sm text-muted-foreground">
          Atlas is blank by design. Start with the steps below to shape your second
          brain.
        </p>
      </CardHeader>
      <CardContent className="grid gap-3 md:grid-cols-3">
        {steps.map((step, index) => (
          <Link
            key={step.title}
            href={step.href}
            className="group rounded-xl border border-border/70 bg-card/90 p-4 shadow-sm transition hover:border-primary/60"
          >
            <p className="text-xs font-medium text-muted-foreground">Step {index + 1}</p>
            <p className="mt-1 text-base font-semibold">{step.title}</p>
            <p className="text-sm text-muted-foreground">{step.description}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm text-primary">
              Open <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
};

const Dashboard = () => {
  const { tasks, addTask, setStatus } = useTaskStore(
    (state) => ({
      tasks: state.tasks,
      addTask: state.addTask,
      setStatus: state.setStatus
    }),
    shallow
  );
  const areas = useAreaStore((state) => state.areas);
  const { habits, completions, toggleCompletion, getStreak } = useHabitStore(
    (state) => ({
      habits: state.habits,
      completions: state.completions,
      toggleCompletion: state.toggleCompletion,
      getStreak: state.getStreak
    }),
    shallow
  );
  const { notes, addNote, upsertDailyScratch } = useNoteStore(
    (state) => ({
      notes: state.notes,
      addNote: state.addNote,
      upsertDailyScratch: state.upsertDailyScratch
    }),
    shallow
  );
  const hasExistingData =
    areas.length > 0 || tasks.length > 0 || habits.length > 0 || notes.length > 0;

  return (
    <div className="space-y-8">
      {!hasExistingData && <WelcomePanel />}
      <DashboardStats tasks={tasks} habits={habits} notes={notes} areas={areas} />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6">
          <QuickCapture areas={areas} addTask={addTask} addNote={addNote} />
          <QuickNotesPad notes={notes} upsertDailyScratch={upsertDailyScratch} />
        </div>
        <DailyAgenda tasks={tasks} areas={areas} />
        <HabitChecklist
          habits={habits}
          completions={completions}
          toggleCompletion={toggleCompletion}
          getStreak={getStreak}
        />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <TaskDigest tasks={tasks} setStatus={setStatus} />
        <TaskInbox tasks={tasks} setStatus={setStatus} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <AreaOverview areas={areas} tasks={tasks} habits={habits} notes={notes} />
        <RecentNotes notes={notes} />
      </div>
    </div>
  );
};

export default Dashboard;
