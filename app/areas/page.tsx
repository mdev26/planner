"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAreaStore, AREA_ICON_PRESETS } from "@/stores/areas";
import { useTaskStore } from "@/stores/tasks";
import { useHabitStore } from "@/stores/habits";
import { useNoteStore } from "@/stores/notes";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const AreasPage = () => {
  const { areas, addArea, removeArea } = useAreaStore((state) => ({
    areas: state.areas,
    addArea: state.addArea,
    removeArea: state.removeArea
  }));
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("");
  const tasks = useTaskStore((state) => state.tasks);
  const habits = useHabitStore((state) => state.habits);
  const notes = useNoteStore((state) => state.notes);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    addArea({ name, description, icon: icon || undefined, accentColor: undefined });
    setName("");
    setDescription("");
    setIcon("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Areas</h1>
        <p className="text-muted-foreground">
          Create containers for ongoing responsibilities and link work to them.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>New area</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
            <Input
              placeholder="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <div className="md:col-span-2 space-y-2">
              <p className="text-xs text-muted-foreground">Icon (optional)</p>
              <div className="flex flex-wrap gap-2">
                {AREA_ICON_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setIcon(preset)}
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border text-lg transition",
                      icon === preset
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-muted"
                    )}
                  >
                    {preset}
                  </button>
                ))}
                <Input
                  placeholder="Custom emoji"
                  value={icon}
                  onChange={(event) => setIcon(event.target.value)}
                  className="h-10 max-w-[140px]"
                />
              </div>
            </div>
            <Textarea
              placeholder="Why does this area matter?"
              className="md:col-span-2"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <Button type="submit" className="md:col-span-2">
              <Plus className="mr-2 h-4 w-4" /> Save area
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {areas.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No areas yet — capture your first above.
          </p>
        )}
        {areas.map((area) => {
          const taskCount = tasks.filter(
            (task) => task.areaId === area.id && !task.archived
          ).length;
          const habitCount = habits.filter(
            (habit) => habit.areaId === area.id && !habit.archived
          ).length;
          const noteCount = notes.filter(
            (note) => note.relatedAreaId === area.id && !note.archived
          ).length;
          const totalItems = taskCount + habitCount + noteCount;

          return (
            <Card key={area.id} className="flex flex-col justify-between">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    {area.icon ? (
                      <span className="text-xl">{area.icon}</span>
                    ) : (
                      <span
                        className="inline-flex h-3 w-3 rounded-full"
                        style={{ backgroundColor: area.accentColor }}
                      />
                    )}
                    {area.name}
                  </span>
                  <Badge variant="outline">{totalItems} items</Badge>
                </CardTitle>
                {area.description && (
                  <p className="text-sm text-muted-foreground">{area.description}</p>
                )}
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex gap-4 text-sm">
                  <span>{taskCount} Tasks</span>
                  <span>{habitCount} Habits</span>
                  <span>{noteCount} Notes</span>
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="secondary">
                    <Link href={`/areas/${area.id}`}>Open area</Link>
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Delete this area? Linked tasks/habits/notes keep their data but lose this association."
                        )
                      ) {
                        removeArea(area.id);
                      }
                    }}
                  >
                    Remove
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

export default AreasPage;

