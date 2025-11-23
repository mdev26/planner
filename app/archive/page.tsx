"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTaskStore } from "@/stores/tasks";
import { useHabitStore } from "@/stores/habits";
import { useNoteStore } from "@/stores/notes";
import { formatDate } from "@/lib/utils";

const ArchivePage = () => {
  const { tasks, toggleArchive } = useTaskStore();
  const { habits, toggleArchive: toggleHabitArchive } = useHabitStore();
  const { notes, toggleArchive: toggleNoteArchive } = useNoteStore();

  const archivedTasks = tasks.filter((task) => task.archived);
  const archivedHabits = habits.filter((habit) => habit.archived);
  const archivedNotes = notes.filter((note) => note.archived);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Archive</h1>
        <p className="text-muted-foreground">
          Completed or shelved items live here but stay searchable.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Tasks</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {archivedTasks.length === 0 && (
              <p className="text-sm text-muted-foreground">No archived tasks.</p>
            )}
            {archivedTasks.map((task) => (
              <div key={task.id} className="rounded-lg border border-border/70 p-3">
                <p className="font-medium">{task.title}</p>
                <p className="text-xs text-muted-foreground">
                  Archived {formatDate(task.updatedAt)}
                </p>
                <Button className="mt-2" size="sm" onClick={() => toggleArchive(task.id)}>
                  Restore
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Habits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {archivedHabits.length === 0 && (
              <p className="text-sm text-muted-foreground">No archived habits.</p>
            )}
            {archivedHabits.map((habit) => (
              <div key={habit.id} className="rounded-lg border border-border/70 p-3">
                <p className="font-medium">{habit.name}</p>
                <Button
                  size="sm"
                  className="mt-2"
                  onClick={() => toggleHabitArchive(habit.id)}
                >
                  Restore
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {archivedNotes.length === 0 && (
              <p className="text-sm text-muted-foreground">No archived notes.</p>
            )}
            {archivedNotes.map((note) => (
              <div key={note.id} className="rounded-lg border border-border/70 p-3">
                <p className="font-medium">{note.title}</p>
                <p className="text-xs text-muted-foreground">
                  Updated {formatDate(note.lastEdited)}
                </p>
                <Button
                  size="sm"
                  className="mt-2"
                  onClick={() => toggleNoteArchive(note.id)}
                >
                  Restore
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ArchivePage;
