"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Flame, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useHabitStore } from "@/stores/habits";
import { useAreaStore } from "@/stores/areas";
import type { HabitSchedule } from "@/types";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const weekdays = [
  { label: "M", value: 1 },
  { label: "T", value: 2 },
  { label: "W", value: 3 },
  { label: "T", value: 4 },
  { label: "F", value: 5 },
  { label: "S", value: 6 },
  { label: "S", value: 0 }
];

const HabitsPage = () => {
  const {
    habits,
    addHabit,
    updateHabit,
    toggleCompletion,
    toggleArchive,
    completions,
    getStreak,
    removeHabit
  } = useHabitStore();
  const areas = useAreaStore((state) => state.areas);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [areaId, setAreaId] = useState("");
  const [scheduleType, setScheduleType] = useState<HabitSchedule["type"]>("daily");
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 3, 5]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const todayIso = new Date().toISOString().split("T")[0];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    const schedule: HabitSchedule =
      scheduleType === "weekly"
        ? { type: "weekly", daysOfWeek: selectedDays }
        : scheduleType === "custom"
        ? { type: "custom", description: "Custom cadence" }
        : { type: "daily" };
    if (editingId) {
      updateHabit(editingId, {
        name,
        description,
        areaId: areaId || undefined,
        schedule
      });
    } else {
      addHabit({
        name,
        description,
        areaId: areaId || undefined,
        schedule
      });
    }
    setName("");
    setDescription("");
    setAreaId("");
    setScheduleType("daily");
    setSelectedDays([1, 3, 5]);
    setEditingId(null);
  };

  const recentDays = useMemo(() => {
    const days: string[] = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date();
      date.setDate(date.getDate() - offset);
      days.push(date.toISOString().split("T")[0]);
    }
    return days;
  }, []);
  const quickLogDays = useMemo(() => recentDays.slice(-3), [recentDays]);

  useEffect(() => {
    if (!editingId) return;
    const habit = habits.find((h) => h.id === editingId);
    if (!habit) return;
    setName(habit.name);
    setDescription(habit.description ?? "");
    setAreaId(habit.areaId ?? "");
    setScheduleType(habit.schedule.type);
    if (habit.schedule.type === "weekly") {
      setSelectedDays(habit.schedule.daysOfWeek);
    } else {
      setSelectedDays([1, 3, 5]);
    }
  }, [editingId, habits]);

  const cancelEditing = () => {
    setEditingId(null);
    setName("");
    setDescription("");
    setAreaId("");
    setScheduleType("daily");
    setSelectedDays([1, 3, 5]);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Habits</h1>
        <p className="text-muted-foreground">
          Repeatable behaviors with playful streak tracking.
        </p>
      </div>
      {!habits.length && (
        <Card>
          <CardContent className="space-y-2 py-4">
            <h2 className="text-lg font-semibold">Build your rhythm</h2>
            <p className="text-sm text-muted-foreground">
              Daily habits keep Areas healthy. Add a few keystone routines (morning review,
              workout, reach-outs) so you can mark them done from the dashboard each day.
            </p>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>{editingId ? "Edit habit" : "Add habit"}</CardTitle>
          {editingId && (
            <Button variant="ghost" size="sm" onClick={cancelEditing}>
              Cancel
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
            <Input
              placeholder="Habit name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <select
              value={areaId}
              onChange={(event) => setAreaId(event.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">No area</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.name}
                </option>
              ))}
            </select>
            <Textarea
              placeholder="Context or why the habit matters"
              className="md:col-span-2"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <select
              value={scheduleType}
              onChange={(event) =>
                setScheduleType(event.target.value as HabitSchedule["type"])
              }
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="custom">Custom</option>
            </select>
            {scheduleType === "weekly" && (
              <div className="md:col-span-2">
                <p className="text-xs text-muted-foreground">Select days</p>
                <div className="mt-2 flex gap-2">
                  {weekdays.map((day) => {
                    const active = selectedDays.includes(day.value);
                    return (
                      <button
                        key={day.label + day.value}
                        type="button"
                        onClick={() =>
                          setSelectedDays((prev) =>
                            active
                              ? prev.filter((value) => value !== day.value)
                              : [...prev, day.value]
                          )
                        }
                        className={`h-8 w-8 rounded-full border ${
                          active ? "border-primary bg-primary/10" : "border-border"
                        }`}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <Button type="submit" className="md:col-span-2">
              {editingId ? "Update habit" : "Save habit"}
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {habits.filter((habit) => !habit.archived).map((habit) => {
          const streak = getStreak(habit.id);
          const habitCompletions = completions[habit.id] ?? [];
          return (
            <Card key={habit.id}>
              <CardHeader className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{habit.name}</CardTitle>
                  {habit.description && (
                    <p className="text-sm text-muted-foreground">{habit.description}</p>
                  )}
                </div>
                <Badge variant="outline">{habit.schedule.type}</Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2 text-sm">
                  <Flame className="h-4 w-4 text-accent" />
                  <span>Streak {streak} day(s)</span>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Weekly rhythm</p>
                  <div className="flex items-end gap-1">
                    {recentDays.map((date) => {
                      const done = habitCompletions.includes(date);
                      return (
                        <div key={`${habit.id}-${date}`} className="flex flex-1 flex-col items-center">
                          <div
                            className={cn(
                              "w-full rounded-md bg-muted",
                              done && "bg-accent"
                            )}
                            style={{ height: done ? "48px" : "20px" }}
                          />
                          <span className="mt-1 text-[10px] uppercase text-muted-foreground">
                            {format(new Date(date), "EE")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="flex gap-2 text-xs text-muted-foreground">
                  {recentDays.map((date) => {
                    const done = habitCompletions.includes(date);
                    return (
                      <button
                        key={date}
                        type="button"
                        onClick={() => toggleCompletion(habit.id, date)}
                        className={`flex h-10 w-10 flex-col items-center justify-center rounded-lg border text-[10px] ${
                          done ? "border-accent bg-accent/10 text-accent-foreground" : "border-border"
                        }`}
                      >
                        {format(new Date(date), "EEE").slice(0, 2)}
                        <Check className={`h-3 w-3 ${done ? "opacity-100" : "opacity-30"}`} />
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap gap-2">
                  {quickLogDays.map((date) => (
                    <Button
                      key={`${habit.id}-${date}-quick`}
                      variant="outline"
                      size="sm"
                      onClick={() => toggleCompletion(habit.id, date)}
                    >
                      Log {format(new Date(date), "EEE")}
                    </Button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Button variant="secondary" onClick={() => toggleCompletion(habit.id, todayIso)}>
                    {completions[habit.id]?.includes(todayIso) ? "Unmark today" : "Mark today"}
                  </Button>
                  <Button variant="outline" onClick={() => setEditingId(habit.id)}>
                    Edit
                  </Button>
                  <Button variant="ghost" onClick={() => toggleArchive(habit.id)}>
                    Archive
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => {
                      if (
                        window.confirm(
                          "Delete this habit and its history? This cannot be undone."
                        )
                      ) {
                        removeHabit(habit.id);
                      }
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {habits.filter((habit) => !habit.archived).length === 0 && (
          <p className="text-sm text-muted-foreground">
            No active habits yet - add one above.
          </p>
        )}
      </div>
    </div>
  );
};

export default HabitsPage;
