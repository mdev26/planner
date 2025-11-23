"use client";

import { useMemo, useState } from "react";
import { nanoid } from "nanoid";
import {
  Plus,
  Repeat,
  ArchiveRestore,
  Copy,
  Trash2,
  CircleCheck,
  CircleDashed,
  PencilLine
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTaskStore } from "@/stores/tasks";
import { useAreaStore } from "@/stores/areas";
import { useSettingsStore } from "@/stores/settings";
import type { RecurrenceRule, TaskPriority, TaskStatus } from "@/types";
import { cn, formatDate } from "@/lib/utils";

const statuses: TaskStatus[] = ["todo", "in-progress", "done"];
const weekdayOptions = [
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
  { label: "Sun", value: 0 }
];

type AssistantSuggestion = {
  title: string;
  description?: string;
  dueDate?: string;
  priority?: TaskPriority;
};

const TasksPage = () => {
  const {
    tasks,
    addTask,
    updateTask,
    setStatus,
    toggleArchive,
    duplicateTask,
    removeTask
  } = useTaskStore();
  const areas = useAreaStore((state) => state.areas);
  const aiEnabled = useSettingsStore((state) => state.aiAssistantEnabled);
  const toggleAiAssistant = useSettingsStore((state) => state.toggleAiAssistant);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [duration, setDuration] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [reminderInput, setReminderInput] = useState("");
  const [areaId, setAreaId] = useState("");
  const [frequency, setFrequency] =
    useState<RecurrenceRule["frequency"] | "none">("none");
  const [weekdays, setWeekdays] = useState<number[]>([1]);

  const [aiPrompt, setAiPrompt] = useState("");
  const [aiAreaId, setAiAreaId] = useState("");
  const [aiSuggestions, setAiSuggestions] = useState<AssistantSuggestion[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  const areaMap = useMemo(() => {
    const map = new Map<string, string>();
    areas.forEach((area) => map.set(area.id, area.name));
    return map;
  }, [areas]);

  const hasActiveTasks = tasks.some((task) => !task.archived);

  const grouped = useMemo(() => {
    const activeTasks = tasks.filter((task) => !task.archived);
    return statuses.map((status) => ({
      status,
      items: activeTasks
        .filter((task) => task.status === status)
        .sort((a, b) => {
          if (status === "done") {
            return b.updatedAt.localeCompare(a.updatedAt);
          }
          return a.updatedAt.localeCompare(b.updatedAt);
        })
    }));
  }, [tasks]);

  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const isEditing = Boolean(editingTaskId);

  const resetForm = () => {
    setEditingTaskId(null);
    setTitle("");
    setDescription("");
    setDueDate("");
    setStartTime("");
    setEndTime("");
    setDuration("");
    setPriority("medium");
    setReminderInput("");
    setAreaId("");
    setFrequency("none");
    setWeekdays([1]);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    const reminders = reminderInput
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((time) => ({ id: nanoid(), time }));
    const recurrenceRule =
      frequency === "none"
        ? undefined
        : {
            frequency,
            weekdays: frequency === "weekly" || frequency === "custom" ? weekdays : undefined
          };
    const taskPayload = {
      title,
      description,
      dueDate: dueDate || undefined,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      durationMinutes: duration ? Number(duration) : undefined,
      priority,
      reminders,
      areaId: areaId || undefined,
      recurrenceRule
    };
    if (isEditing && editingTaskId) {
      updateTask(editingTaskId, taskPayload);
    } else {
      addTask(taskPayload);
    }
    resetForm();
  };

  const handleAssistant = async () => {
    if (!aiPrompt.trim()) {
      setAiError("Write a short brief first.");
      return;
    }
    setAiLoading(true);
    setAiError("");
    setAiSuggestions([]);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: aiPrompt,
          areaName: aiAreaId ? areaMap.get(aiAreaId) : undefined
        })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "Assistant error");
      }
      setAiSuggestions(data.suggestions ?? []);
    } catch (error) {
      setAiError(
        error instanceof Error
          ? error.message
          : "Unable to reach the assistant right now."
      );
    } finally {
      setAiLoading(false);
    }
  };

  const importSuggestion = (suggestion: AssistantSuggestion) => {
    addTask({
      title: suggestion.title,
      description: suggestion.description,
      dueDate: suggestion.dueDate,
      priority: suggestion.priority ?? "medium",
      areaId: aiAreaId || undefined
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Tasks</h1>
        <p className="text-muted-foreground">
          Structured task lists with recurring support and clean grouping.
        </p>
      </div>
      {!hasActiveTasks && (
        <Card>
          <CardContent className="space-y-2 py-4">
            <h2 className="text-lg font-semibold">Let&apos;s plan your work</h2>
            <p className="text-sm text-muted-foreground">
              Start with a quick capture above or try the assistant to break down what&apos;s on
              your mind. Tasks can include times, priorities, and reminders so today&apos;s agenda
              stays clear.
            </p>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Create task</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
            <Input
              placeholder="Task title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <Input type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} />
            <Input
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
              placeholder="Start time"
            />
            <Input
              type="time"
              value={endTime}
              onChange={(event) => setEndTime(event.target.value)}
              placeholder="End time"
            />
            <Input
              type="number"
              min="0"
              placeholder="Duration (minutes)"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
            />
            <select
              value={priority}
              onChange={(event) => setPriority(event.target.value as TaskPriority)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
            </select>
            <Textarea
              placeholder="Details"
              className="md:col-span-2"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <Input
              placeholder="Reminders e.g. 09:00, 13:00"
              value={reminderInput}
              onChange={(event) => setReminderInput(event.target.value)}
              className="md:col-span-2"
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
            <select
              value={frequency}
              onChange={(event) =>
                setFrequency(event.target.value as RecurrenceRule["frequency"] | "none")
              }
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="none">One-off</option>
              <option value="daily">Daily</option>
              <option value="weekday">Weekdays</option>
              <option value="weekly">Weekly</option>
            </select>
            {frequency === "weekly" && (
              <div className="md:col-span-2">
                <p className="text-xs text-muted-foreground">Repeats on</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {weekdayOptions.map((day) => {
                    const active = weekdays.includes(day.value);
                    return (
                      <button
                        type="button"
                        key={day.value}
                        onClick={() =>
                          setWeekdays((prev) =>
                            prev.includes(day.value)
                              ? prev.filter((value) => value !== day.value)
                              : [...prev, day.value]
                          )
                        }
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs",
                          active
                            ? "border-primary bg-primary/10 text-foreground"
                            : "border-border text-muted-foreground"
                        )}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="flex gap-2 md:col-span-2">
              <Button type="submit">
                <Plus className="mr-2 h-4 w-4" />
                {isEditing ? "Update task" : "Add task"}
              </Button>
              {isEditing && (
                <Button type="button" variant="ghost" onClick={resetForm}>
                  Cancel editing
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>AI assistant</CardTitle>
            <p className="text-sm text-muted-foreground">
              Let Atlas draft tasks from a short brief. Requires an API key on the server.
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span>{aiEnabled ? "Enabled" : "Disabled"}</span>
            <Button size="sm" variant="outline" onClick={toggleAiAssistant}>
              {aiEnabled ? "Disable" : "Enable"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {aiEnabled ? (
            <>
              <Textarea
                placeholder="e.g. Break down onboarding a new engineer this week..."
                value={aiPrompt}
                onChange={(event) => setAiPrompt(event.target.value)}
              />
              <select
                value={aiAreaId}
                onChange={(event) => setAiAreaId(event.target.value)}
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="">No specific area</option>
                {areas.map((area) => (
                  <option key={area.id} value={area.id}>
                    {area.name}
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={handleAssistant} disabled={aiLoading}>
                  {aiLoading ? "Thinking..." : "Generate suggestions"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={aiLoading && !aiSuggestions.length}
                  onClick={() => {
                    setAiPrompt("");
                    setAiSuggestions([]);
                    setAiAreaId("");
                  }}
                >
                  Clear
                </Button>
              </div>
              {aiError && <p className="text-sm text-destructive">{aiError}</p>}
              {aiSuggestions.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs uppercase text-muted-foreground">Suggestions</p>
                  {aiSuggestions.map((suggestion, index) => (
                    <div key={`${suggestion.title}-${index}`} className="rounded-lg border border-border/70 p-3">
                      <p className="font-medium">{suggestion.title}</p>
                      {suggestion.description && (
                        <p className="text-sm text-muted-foreground">
                          {suggestion.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{suggestion.dueDate || "No due date"}</span>
                        <span>{suggestion.priority ?? "medium"} priority</span>
                      </div>
                      <Button
                        size="sm"
                        className="mt-2"
                        onClick={() => importSuggestion(suggestion)}
                      >
                        Add task
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Enable the assistant to generate task drafts with OpenAI. Make sure
              <code className="mx-1 rounded bg-muted px-1 py-0.5 text-xs">
                OPENAI_API_KEY
              </code>
              is set on the server or `.env.local`.
            </p>
          )}
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        {grouped.map((column) => (
          <Card key={column.status}>
            <CardHeader>
              <CardTitle className="text-base uppercase tracking-wide text-muted-foreground">
                {column.status.replace("-", " ")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {column.items.length === 0 && (
                <p className="text-sm text-muted-foreground">No tasks here.</p>
              )}
              {column.items.map((task) => (
                <div key={task.id} className="space-y-2 rounded-lg border border-border/70 p-3">
                  <div className="flex items-start justify-between">
                    <div className={cn("space-y-1", task.status === "done" && "opacity-70")}>
                      <p
                        className={cn(
                          "font-medium",
                          task.status === "done" && "line-through decoration-muted-foreground"
                        )}
                      >
                        {task.title}
                      </p>
                      {task.description && (
                        <p className="text-sm text-muted-foreground">{task.description}</p>
                      )}
                    </div>
                    {task.recurrenceRule && (
                      <Badge variant="outline" className="flex items-center gap-1 text-xs">
                        <Repeat className="h-3.5 w-3.5" />
                        {task.recurrenceRule.frequency}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>{task.dueDate ? `Due ${formatDate(task.dueDate)}` : "No due date"}</span>
                    <span>
                      {task.areaId ? areaMap.get(task.areaId) ?? "No area" : "No area"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit task"
                      onClick={() => {
                        setEditingTaskId(task.id);
                        setTitle(task.title);
                        setDescription(task.description ?? "");
                        setDueDate(task.dueDate ?? "");
                        setStartTime(task.startTime ?? "");
                        setEndTime(task.endTime ?? "");
                        setDuration(task.durationMinutes ? String(task.durationMinutes) : "");
                        setPriority(task.priority);
                        setAreaId(task.areaId ?? "");
                        setReminderInput(
                          (task.reminders ?? []).map((reminder) => reminder.time).join(", ")
                        );
                        setFrequency(task.recurrenceRule?.frequency ?? "none");
                        setWeekdays(task.recurrenceRule?.weekdays ?? [1]);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <PencilLine className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Edit task"
                      onClick={() => {
                        setEditingTaskId(task.id);
                        setTitle(task.title);
                        setDescription(task.description ?? "");
                        setDueDate(task.dueDate ?? "");
                        setStartTime(task.startTime ?? "");
                        setEndTime(task.endTime ?? "");
                        setDuration(task.durationMinutes ? String(task.durationMinutes) : "");
                        setPriority(task.priority);
                        setAreaId(task.areaId ?? "");
                        setReminderInput(
                          (task.reminders ?? []).map((reminder) => reminder.time).join(", ")
                        );
                        setFrequency(task.recurrenceRule?.frequency ?? "none");
                        setWeekdays(task.recurrenceRule?.weekdays ?? [1]);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      <PencilLine className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={task.status === "done" ? "Mark as todo" : "Mark as done"}
                      onClick={() =>
                        setStatus(task.id, task.status === "done" ? "todo" : "done")
                      }
                    >
                      {task.status === "done" ? (
                        <CircleDashed className="h-4 w-4" />
                      ) : (
                        <CircleCheck className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Duplicate task"
                      onClick={() => duplicateTask(task.id)}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Archive task"
                      onClick={() => toggleArchive(task.id)}
                    >
                      <ArchiveRestore className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      aria-label="Delete task"
                      onClick={() => {
                        if (
                          window.confirm(
                            "Delete this task permanently? This cannot be undone."
                          )
                        ) {
                          removeTask(task.id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default TasksPage;

