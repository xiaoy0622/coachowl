import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { Plus, Trash2 } from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
  attendees: {
    id: string;
    attendance: string;
    student: { firstName: string; lastName: string | null };
  }[];
  notes: { id: string; content: string; createdAt: string }[];
}

const attendanceOptions = ["PENDING", "PRESENT", "ABSENT", "LATE"];
const attendanceColors: Record<string, string> = {
  PENDING: "bg-gray-100 text-gray-600",
  PRESENT: "bg-green-100 text-green-800",
  ABSENT: "bg-red-100 text-red-800",
  LATE: "bg-yellow-100 text-yellow-800",
};

export default function Attendance() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [newNote, setNewNote] = useState<Record<string, string>>({});

  useEffect(() => {
    loadLessons();
  }, []);

  async function loadLessons() {
    try {
      // Load recent past lessons (last 7 days) and today
      const end = new Date();
      end.setDate(end.getDate() + 1);
      const start = new Date();
      start.setDate(start.getDate() - 7);
      const data = await api.get<Lesson[]>(
        `/lessons?start=${start.toISOString()}&end=${end.toISOString()}`
      );
      setLessons(data);
    } catch {
      // ignore
    }
  }

  async function saveAttendance(
    lessonId: string,
    attendees: { id: string; attendance: string }[]
  ) {
    await api.put(`/lessons/${lessonId}/attendance`, { attendees });
    loadLessons();
  }

  async function addNote(lessonId: string) {
    const content = newNote[lessonId];
    if (!content?.trim()) return;
    await api.post(`/lessons/${lessonId}/notes`, { content });
    setNewNote({ ...newNote, [lessonId]: "" });
    loadLessons();
  }

  async function deleteNote(lessonId: string, noteId: string) {
    await api.delete(`/lessons/${lessonId}/notes/${noteId}`);
    loadLessons();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Attendance & Notes</h1>

      <div className="space-y-4">
        {lessons.map((lesson) => (
          <Card key={lesson.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{lesson.title}</CardTitle>
                <span className="text-sm text-muted-foreground">
                  {new Date(lesson.startTime).toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Attendance */}
              {lesson.attendees.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm font-medium">Attendance</p>
                  {lesson.attendees.map((att) => (
                    <div
                      key={att.id}
                      className="flex items-center gap-3"
                    >
                      <span className="w-32 text-sm truncate">
                        {att.student.firstName} {att.student.lastName}
                      </span>
                      <div className="flex gap-1">
                        {attendanceOptions.map((opt) => (
                          <Badge
                            key={opt}
                            className={`cursor-pointer ${
                              att.attendance === opt
                                ? attendanceColors[opt]
                                : "bg-gray-50 text-gray-400"
                            }`}
                            onClick={() =>
                              saveAttendance(lesson.id, [
                                { id: att.id, attendance: opt },
                              ])
                            }
                          >
                            {opt}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Notes */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Lesson Notes</p>
                {lesson.notes.map((note) => (
                  <div
                    key={note.id}
                    className="flex items-start gap-2 rounded bg-muted p-2"
                  >
                    <p className="flex-1 text-sm whitespace-pre-wrap">
                      {note.content}
                    </p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 shrink-0"
                      onClick={() => deleteNote(lesson.id, note.id)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Add a note..."
                    value={newNote[lesson.id] || ""}
                    onChange={(e) =>
                      setNewNote({ ...newNote, [lesson.id]: e.target.value })
                    }
                    className="min-h-[60px]"
                  />
                  <Button
                    size="sm"
                    onClick={() => addNote(lesson.id)}
                    className="self-end"
                  >
                    <Plus className="mr-1 h-4 w-4" /> Add
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {lessons.length === 0 && (
          <p className="text-center text-muted-foreground py-12">
            No recent lessons to show.
          </p>
        )}
      </div>
    </div>
  );
}
