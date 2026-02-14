import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
  course: { name: string; color: string } | null;
  attendees: { student: { firstName: string; lastName: string | null } }[];
}

interface Course {
  id: string;
  name: string;
  durationMin: number;
}

interface Student {
  id: string;
  firstName: string;
  lastName: string | null;
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<"week" | "month">("week");
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: "",
    courseId: "",
    startTime: "",
    endTime: "",
    studentIds: [] as string[],
    locationType: "ONLINE",
    location: "",
  });
  const [loading, setLoading] = useState(false);

  function getWeekRange(date: Date) {
    const start = new Date(date);
    start.setDate(date.getDate() - date.getDay());
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    return { start, end };
  }

  function getMonthRange(date: Date) {
    const start = new Date(date.getFullYear(), date.getMonth(), 1);
    const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
    return { start, end };
  }

  async function loadLessons() {
    const range =
      view === "week" ? getWeekRange(currentDate) : getMonthRange(currentDate);
    try {
      const data = await api.get<Lesson[]>(
        `/lessons?start=${range.start.toISOString()}&end=${range.end.toISOString()}`
      );
      setLessons(data);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadLessons();
  }, [currentDate, view]);

  useEffect(() => {
    async function loadMeta() {
      try {
        const [c, s] = await Promise.all([
          api.get<Course[]>("/courses"),
          api.get<{ students: Student[] }>("/students"),
        ]);
        setCourses(c);
        setStudents(s.students || []);
      } catch {
        // ignore
      }
    }
    loadMeta();
  }, []);

  function navigate(dir: number) {
    const d = new Date(currentDate);
    if (view === "week") {
      d.setDate(d.getDate() + dir * 7);
    } else {
      d.setMonth(d.getMonth() + dir);
    }
    setCurrentDate(d);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/lessons", form);
      setShowCreate(false);
      setForm({
        title: "",
        courseId: "",
        startTime: "",
        endTime: "",
        studentIds: [],
        locationType: "ONLINE",
        location: "",
      });
      loadLessons();
    } finally {
      setLoading(false);
    }
  }

  // Generate week days for the current week view
  const weekDays: Date[] = [];
  if (view === "week") {
    const start = new Date(currentDate);
    start.setDate(currentDate.getDate() - currentDate.getDay());
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      weekDays.push(d);
    }
  }

  function getLessonsForDay(date: Date) {
    return lessons.filter((l) => {
      const ld = new Date(l.startTime);
      return ld.toDateString() === date.toDateString();
    });
  }

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Calendar</h1>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Lesson
        </Button>
      </div>

      {/* Navigation */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate(-1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-lg font-medium">
          {view === "week"
            ? `Week of ${currentDate.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
            : currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </span>
        <Button variant="outline" size="icon" onClick={() => navigate(1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
        <div className="ml-auto flex gap-1">
          <Button
            variant={view === "week" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("week")}
          >
            Week
          </Button>
          <Button
            variant={view === "month" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("month")}
          >
            Month
          </Button>
        </div>
      </div>

      {/* Week view */}
      {view === "week" && (
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day) => {
            const dayLessons = getLessonsForDay(day);
            const isToday = day.toDateString() === new Date().toDateString();
            return (
              <div key={day.toISOString()} className="min-h-[200px]">
                <div
                  className={`mb-2 text-center text-sm font-medium ${
                    isToday ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  <div>{dayNames[day.getDay()]}</div>
                  <div
                    className={`mx-auto mt-1 flex h-8 w-8 items-center justify-center rounded-full ${
                      isToday ? "bg-primary text-primary-foreground" : ""
                    }`}
                  >
                    {day.getDate()}
                  </div>
                </div>
                <div className="space-y-1">
                  {dayLessons.map((l) => (
                    <Card
                      key={l.id}
                      className="cursor-pointer"
                      style={{
                        borderLeftWidth: "3px",
                        borderLeftColor: l.course?.color || "#6366f1",
                      }}
                    >
                      <CardContent className="p-2">
                        <p className="text-xs font-medium truncate">
                          {l.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(l.startTime).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Month view */}
      {view === "month" && (
        <div className="grid grid-cols-7 gap-1">
          {dayNames.map((d) => (
            <div key={d} className="p-2 text-center text-xs font-medium text-muted-foreground">
              {d}
            </div>
          ))}
          {(() => {
            const firstDay = new Date(
              currentDate.getFullYear(),
              currentDate.getMonth(),
              1
            );
            const lastDay = new Date(
              currentDate.getFullYear(),
              currentDate.getMonth() + 1,
              0
            );
            const cells: React.ReactNode[] = [];

            // Empty cells before first day
            for (let i = 0; i < firstDay.getDay(); i++) {
              cells.push(<div key={`empty-${i}`} />);
            }

            for (let d = 1; d <= lastDay.getDate(); d++) {
              const date = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth(),
                d
              );
              const dayLessons = getLessonsForDay(date);
              const isToday = date.toDateString() === new Date().toDateString();

              cells.push(
                <div
                  key={d}
                  className="min-h-[80px] rounded border p-1"
                >
                  <div
                    className={`text-xs font-medium ${
                      isToday ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    {d}
                  </div>
                  {dayLessons.slice(0, 2).map((l) => (
                    <div
                      key={l.id}
                      className="mt-0.5 truncate rounded px-1 text-xs"
                      style={{
                        backgroundColor: (l.course?.color || "#6366f1") + "20",
                        color: l.course?.color || "#6366f1",
                      }}
                    >
                      {l.title}
                    </div>
                  ))}
                  {dayLessons.length > 2 && (
                    <div className="text-xs text-muted-foreground">
                      +{dayLessons.length - 2} more
                    </div>
                  )}
                </div>
              );
            }

            return cells;
          })()}
        </div>
      )}

      {/* Create lesson dialog */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogHeader>
          <DialogTitle>New Lesson</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleCreate} className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label>Title *</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Course</Label>
            <Select
              value={form.courseId}
              onChange={(e) => setForm({ ...form, courseId: e.target.value })}
            >
              <option value="">No course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Start Time *</Label>
              <Input
                type="datetime-local"
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>End Time *</Label>
              <Input
                type="datetime-local"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Students</Label>
            <Select
              multiple
              value={form.studentIds}
              onChange={(e) => {
                const selected = Array.from(
                  e.target.selectedOptions,
                  (o) => o.value
                );
                setForm({ ...form, studentIds: selected });
              }}
              className="h-24"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.firstName} {s.lastName}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowCreate(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Lesson"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
