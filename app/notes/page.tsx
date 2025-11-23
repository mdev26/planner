"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNoteStore } from "@/stores/notes";
import { useAreaStore } from "@/stores/areas";
import { useTaskStore } from "@/stores/tasks";
import { formatDate } from "@/lib/utils";

const NotesPage = () => {
  const { notes, addNote, updateNote, toggleArchive, togglePin, removeNote } =
    useNoteStore();
  const areas = useAreaStore((state) => state.areas);
  const tasks = useTaskStore((state) => state.tasks);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [areaId, setAreaId] = useState("");
  const [taskId, setTaskId] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeNotes = useMemo(
    () =>
      notes
        .filter((note) => !note.archived)
        .sort((a, b) =>
          a.pinned === b.pinned
            ? b.lastEdited.localeCompare(a.lastEdited)
            : a.pinned
            ? -1
            : 1
        ),
    [notes]
  );
  const selectedNote =
    activeNotes.find((note) => note.id === selectedId) ?? activeNotes[0] ?? null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    addNote({
      title,
      content,
      relatedAreaId: areaId || undefined,
      relatedTaskId: taskId || undefined,
      tags: tagsInput
        ? tagsInput
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
      pinned: false
    });
    setTitle("");
    setContent("");
    setAreaId("");
    setTaskId("");
    setTagsInput("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Notes</h1>
        <p className="text-muted-foreground">
          Freeform documents connected to areas or tasks whenever helpful.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Capture note</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
            <Input
              placeholder="Title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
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
              placeholder="Write your note..."
              className="md:col-span-2"
              value={content}
              onChange={(event) => setContent(event.target.value)}
            />
            <select
              value={taskId}
              onChange={(event) => setTaskId(event.target.value)}
              className="h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              <option value="">Link to task (optional)</option>
              {tasks
                .filter((task) => !task.archived)
                .map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
            </select>
            <Input
              placeholder="Tags (comma separated)"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              className="md:col-span-2"
            />
            <Button type="submit" className="md:col-span-2">
              Save note
            </Button>
          </form>
        </CardContent>
      </Card>
      <div className="grid gap-4 md:grid-cols-[280px,1fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {activeNotes.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No notes yet — capture something above.
              </p>
            )}
            {activeNotes.map((note) => (
              <button
                key={note.id}
                onClick={() => setSelectedId(note.id)}
                className={`w-full rounded-lg border px-3 py-2 text-left ${
                  selectedNote?.id === note.id
                    ? "border-primary bg-primary/10"
                    : "border-border"
                }`}
              >
                <p className="font-medium">{note.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatDate(note.lastEdited)}
                </p>
                {note.pinned && (
                  <p className="text-[10px] uppercase text-primary">Pinned</p>
                )}
              </button>
            ))}
          </CardContent>
        </Card>
        {selectedNote ? (
          <Card>
            <CardHeader className="flex items-center justify-between">
              <div>
                <CardTitle>{selectedNote.title}</CardTitle>
                <p className="text-xs text-muted-foreground">
                  Updated {formatDate(selectedNote.lastEdited)}
                </p>
              </div>
              {(selectedNote.relatedAreaId || selectedNote.relatedTaskId) && (
                <div className="flex gap-2 text-xs text-muted-foreground">
                  {selectedNote.relatedAreaId && (
                    <Badge variant="outline">
                      Area: {areas.find((area) => area.id === selectedNote.relatedAreaId)?.name}
                    </Badge>
                  )}
                  {selectedNote.relatedTaskId && (
                    <Badge variant="outline">
                      Task: {tasks.find((task) => task.id === selectedNote.relatedTaskId)?.title}
                    </Badge>
                  )}
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                value={selectedNote.title}
                onChange={(event) =>
                  updateNote(selectedNote.id, { title: event.target.value })
                }
              />
              <div className="grid gap-3 md:grid-cols-2">
                <select
                  value={selectedNote.relatedAreaId ?? ""}
                  onChange={(event) =>
                    updateNote(selectedNote.id, {
                      relatedAreaId: event.target.value || undefined
                    })
                  }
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
                  value={selectedNote.relatedTaskId ?? ""}
                  onChange={(event) =>
                    updateNote(selectedNote.id, {
                      relatedTaskId: event.target.value || undefined
                    })
                  }
                  className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                >
                  <option value="">No task</option>
                  {tasks
                    .filter((task) => !task.archived)
                    .map((task) => (
                      <option key={task.id} value={task.id}>
                        {task.title}
                      </option>
                    ))}
                </select>
              </div>
              <Input
                placeholder="Tags"
                value={selectedNote.tags.join(", ")}
                onChange={(event) =>
                  updateNote(selectedNote.id, {
                    tags: event.target.value
                      .split(",")
                      .map((tag) => tag.trim())
                      .filter(Boolean)
                  })
                }
              />
              <Textarea
                value={selectedNote.content}
                onChange={(event) =>
                  updateNote(selectedNote.id, { content: event.target.value })
                }
              />
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => togglePin(selectedNote.id)}>
                  {selectedNote.pinned ? "Unpin" : "Pin note"}
                </Button>
                <Button variant="outline" onClick={() => toggleArchive(selectedNote.id)}>
                  {selectedNote.archived ? "Restore" : "Archive"}
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    if (window.confirm("Delete this note permanently?")) {
                      removeNote(selectedNote.id);
                      setSelectedId(null);
                    }
                  }}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              Select a note to view details.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default NotesPage;
