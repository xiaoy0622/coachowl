import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { ArrowLeft, Save, Trash2, Plus } from "lucide-react";

interface StudentData {
  id: string;
  firstName: string;
  lastName: string | null;
  email: string | null;
  phone: string | null;
  notes: string | null;
  tags: { tag: { id: string; name: string; color: string } }[];
  lessonAttendees: {
    id: string;
    attendance: string;
    lesson: { id: string; title: string; startTime: string; status: string };
  }[];
  studentPackages: {
    id: string;
    totalLessons: number;
    usedLessons: number;
    expiresAt: string | null;
    template: { name: string };
  }[];
}

export default function StudentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<StudentData | null>(null);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    notes: "",
  });
  const [tagName, setTagName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.get<StudentData>(`/students/${id}`);
        setStudent(data);
        setForm({
          firstName: data.firstName,
          lastName: data.lastName || "",
          email: data.email || "",
          phone: data.phone || "",
          notes: data.notes || "",
        });
      } catch {
        navigate("/students");
      }
    }
    load();
  }, [id]);

  async function handleSave() {
    setSaving(true);
    try {
      await api.put(`/students/${id}`, form);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (confirm("Are you sure you want to archive this student?")) {
      await api.delete(`/students/${id}`);
      navigate("/students");
    }
  }

  async function handleAddTag(e: React.FormEvent) {
    e.preventDefault();
    if (!tagName.trim()) return;
    await api.post(`/students/${id}/tags`, { name: tagName });
    setTagName("");
    const data = await api.get<StudentData>(`/students/${id}`);
    setStudent(data);
  }

  async function handleRemoveTag(tagId: string) {
    await api.delete(`/students/${id}/tags/${tagId}`);
    const data = await api.get<StudentData>(`/students/${id}`);
    setStudent(data);
  }

  if (!student) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/students")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">
          {student.firstName} {student.lastName}
        </h1>
        <div className="ml-auto flex gap-2">
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            <Trash2 className="mr-2 h-4 w-4" /> Archive
          </Button>
          <Button size="sm" onClick={handleSave} disabled={saving}>
            <Save className="mr-2 h-4 w-4" /> {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Profile form */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>First Name</Label>
                <Input
                  value={form.firstName}
                  onChange={(e) =>
                    setForm({ ...form, firstName: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Last Name</Label>
                <Input
                  value={form.lastName}
                  onChange={(e) =>
                    setForm({ ...form, lastName: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Input
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>

            {/* Tags */}
            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex flex-wrap gap-2">
                {student.tags.map((t) => (
                  <Badge
                    key={t.tag.id}
                    variant="secondary"
                    className="cursor-pointer"
                    style={{
                      backgroundColor: t.tag.color + "20",
                      color: t.tag.color,
                    }}
                    onClick={() => handleRemoveTag(t.tag.id)}
                  >
                    {t.tag.name} &times;
                  </Badge>
                ))}
              </div>
              <form onSubmit={handleAddTag} className="flex gap-2">
                <Input
                  placeholder="Add tag..."
                  value={tagName}
                  onChange={(e) => setTagName(e.target.value)}
                  className="max-w-[200px]"
                />
                <Button type="submit" size="sm" variant="outline">
                  <Plus className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>

        {/* Sidebar info */}
        <div className="space-y-6">
          {/* Packages */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Lesson Packages</CardTitle>
            </CardHeader>
            <CardContent>
              {student.studentPackages.length === 0 ? (
                <p className="text-sm text-muted-foreground">No packages</p>
              ) : (
                <div className="space-y-3">
                  {student.studentPackages.map((pkg) => (
                    <div key={pkg.id} className="text-sm">
                      <p className="font-medium">{pkg.template.name}</p>
                      <p className="text-muted-foreground">
                        {pkg.totalLessons - pkg.usedLessons} / {pkg.totalLessons} remaining
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent lessons */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Recent Lessons</CardTitle>
            </CardHeader>
            <CardContent>
              {student.lessonAttendees.length === 0 ? (
                <p className="text-sm text-muted-foreground">No lessons yet</p>
              ) : (
                <div className="space-y-2">
                  {student.lessonAttendees.slice(0, 5).map((att) => (
                    <div key={att.id} className="text-sm">
                      <p className="font-medium">{att.lesson.title}</p>
                      <p className="text-muted-foreground">
                        {new Date(att.lesson.startTime).toLocaleDateString()} -{" "}
                        {att.attendance}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
