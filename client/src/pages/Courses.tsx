import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { Plus, Edit2, Trash2, Clock, DollarSign, MapPin } from "lucide-react";

interface Course {
  id: string;
  name: string;
  description: string | null;
  durationMin: number;
  price: number | null;
  currency: string;
  maxStudents: number;
  locationType: string;
  location: string | null;
  color: string;
}

const defaultForm = {
  name: "",
  description: "",
  durationMin: 60,
  price: 0,
  currency: "USD",
  maxStudents: 1,
  locationType: "ONLINE",
  location: "",
  color: "#6366f1",
};

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [loading, setLoading] = useState(false);

  async function loadCourses() {
    try {
      const data = await api.get<Course[]>("/courses");
      setCourses(data);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  function openEdit(course: Course) {
    setEditId(course.id);
    setForm({
      name: course.name,
      description: course.description || "",
      durationMin: course.durationMin,
      price: course.price || 0,
      currency: course.currency,
      maxStudents: course.maxStudents,
      locationType: course.locationType,
      location: course.location || "",
      color: course.color,
    });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      if (editId) {
        await api.put(`/courses/${editId}`, form);
      } else {
        await api.post("/courses", form);
      }
      setShowForm(false);
      setEditId(null);
      setForm(defaultForm);
      loadCourses();
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    if (confirm("Delete this course type?")) {
      await api.delete(`/courses/${id}`);
      loadCourses();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Course Types</h1>
        <Button
          onClick={() => {
            setEditId(null);
            setForm(defaultForm);
            setShowForm(true);
          }}
        >
          <Plus className="mr-2 h-4 w-4" /> Add Course
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((c) => (
          <Card key={c.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: c.color }}
                    />
                    <h3 className="font-semibold">{c.name}</h3>
                  </div>
                  {c.description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {c.description}
                    </p>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => openEdit(c)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(c.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {c.durationMin} min
                </span>
                {c.price != null && (
                  <span className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" /> {c.price} {c.currency}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {c.locationType}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
        {courses.length === 0 && (
          <p className="col-span-full text-center text-muted-foreground py-12">
            No course types yet. Create one to start scheduling.
          </p>
        )}
      </div>

      {/* Create/Edit dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogHeader>
          <DialogTitle>{editId ? "Edit Course" : "New Course Type"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label>Name *</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Input
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Duration (min)</Label>
              <Input
                type="number"
                value={form.durationMin}
                onChange={(e) =>
                  setForm({ ...form, durationMin: Number(e.target.value) })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Price</Label>
              <Input
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Max Students</Label>
              <Input
                type="number"
                value={form.maxStudents}
                onChange={(e) =>
                  setForm({ ...form, maxStudents: Number(e.target.value) })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Location Type</Label>
              <Select
                value={form.locationType}
                onChange={(e) =>
                  setForm({ ...form, locationType: e.target.value })
                }
              >
                <option value="ONLINE">Online</option>
                <option value="IN_PERSON">In Person</option>
                <option value="HYBRID">Hybrid</option>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label>Location Details</Label>
            <Input
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Zoom link, address, etc."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : editId ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
