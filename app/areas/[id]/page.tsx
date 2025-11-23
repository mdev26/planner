"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAreaStore } from "@/stores/areas";
import { useTaskStore } from "@/stores/tasks";
import { useHabitStore } from "@/stores/habits";
import { useNoteStore } from "@/stores/notes";
import { formatDate } from "@/lib/utils";
import type { TaskStatus } from "@/types";

const STATUSES: TaskStatus[] = ["todo", "in-progress", "done"];

const AreaDetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const { areas, removeArea } = useAreaStore((state) => ({
    areas: state.areas,
    removeArea: state.removeArea
  }));
  const areaId = params?.id as string;
  const area = areas.find((candidate) => candidate.id === areaId);

  const tasks = useTaskStore((state) =>
    state.tasks.filter((task) => task.areaId === areaId && !task.archived)
  );
  const { habits, getStreak } = useHabitStore((state) => ({
    habits: state.habits.filter(
      (habit) => habit.areaId === areaId && !habit.archived
    ),
    getStreak: state.getStreak
  }));
  const notes = useNoteStore((state) =>
    state.notes.filter(
      (note) => note.relatedAreaId === areaId && !note.archived
    )
  );

  if (!area) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Area not found.</p>
        <Button asChild variant="secondary">
          <Link href="/areas">Back to areas</Link>
        </Button>
      </div>
    );
  }

  const groupedTasks = STATUSES.map((status) => ({
    status,
    items: tasks.filter((task) => task.status === status)
  }));

  const handleRemove = () => {
    if (
      window.confirm(
        "Delete this area? Linked tasks, habits, and notes will keep their data but lose this association."
      )
    ) {
      removeArea(area.id);
      router.push("/areas");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/areas" className="text-sm text-muted-foreground">
            ← Areas
          </Link>
          <div className="mt-1 flex items-center gap-2">
            {area.icon ? <span className="text-3xl">{area.icon}</span> : null}
            <h1 className="text-3xl font-semibold">{area.name}</h1>
          </div>
          {area.description && (
            <p className="text-muted-foreground">{area.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Badge style={{ backgroundColor: area.accentColor }}>Active</Badge>
          <Button variant="outline" onClick={handleRemove}>
            Remove
          </Button>
        </div>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tasks by status</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {groupedTasks.map((group) => (
              <div key={group.status}>
                <p className="text-xs uppercase text-muted-foreground">
                  {group.status.replace("-", " ")}
                </p>
                {group.items.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Nothing here.</p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {group.items.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-lg border border-border/60 p-3"
                      >
                        <p className="font-medium">{task.title}</p>
                        {task.description && (
                          <p className="text-sm text-muted-foreground">
                            {task.description}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {task.dueDate ? `Due ${formatDate(task.dueDate)}` : "Any time"} —{" "}
                          {task.priority} priority
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Habits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {habits.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No habits mapped to this area yet.
              </p>
            )}
            {habits.map((habit) => (
              <div key={habit.id} className="rounded-lg border border-border/70 p-3">
                <p className="font-medium">{habit.name}</p>
                {habit.description && (
                  <p className="text-sm text-muted-foreground">{habit.description}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Schedule: {habit.schedule.type} — Streak {getStreak(habit.id)} days
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Notes</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          {notes.length === 0 && (
            <p className="text-sm text-muted-foreground">
              Capture ideas, references, or documentation for this area.
            </p>
          )}
          {notes.map((note) => (
            <div key={note.id} className="rounded-lg border border-border/70 p-3">
              <div className="flex items-center justify-between">
                <p className="font-medium">{note.title}</p>
                {note.pinned && <Badge variant="accent">Pinned</Badge>}
              </div>
              <p className="text-sm text-muted-foreground line-clamp-3">{note.content}</p>
              <p className="text-xs text-muted-foreground">
                Updated {formatDate(note.lastEdited)} —{" "}
                {note.tags.join(", ") || "no tags"}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};

export default AreaDetailPage;
