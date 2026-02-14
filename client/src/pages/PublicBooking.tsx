import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Calendar, User } from "lucide-react";

interface PublicData {
  tutor: {
    firstName: string | null;
    lastName: string | null;
    avatarUrl: string | null;
    bio: string | null;
  };
  availability: { dayOfWeek: number; startTime: string; endTime: string }[];
  courses: {
    id: string;
    name: string;
    description: string | null;
    durationMin: number;
    price: number | null;
    currency: string;
    locationType: string;
  }[];
  welcomeMessage: string | null;
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default function PublicBooking() {
  const { tutorSlug } = useParams<{ tutorSlug: string }>();
  const [data, setData] = useState<PublicData | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    guestName: "",
    guestEmail: "",
    guestPhone: "",
    courseId: "",
    startTime: "",
    endTime: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const d = await api.get<PublicData>(`/booking/${tutorSlug}/public`);
        setData(d);
      } catch {
        setError("Tutor not found");
      }
    }
    load();
  }, [tutorSlug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post(`/booking/${tutorSlug}/public`, form);
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "Booking failed");
    } finally {
      setLoading(false);
    }
  }

  if (error && !data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="py-12">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <Calendar className="h-6 w-6 text-green-600" />
            </div>
            <h2 className="text-xl font-bold">Booking Submitted!</h2>
            <p className="mt-2 text-muted-foreground">
              Your booking request has been sent. You'll receive a confirmation
              once the tutor reviews it.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 p-4">
      <div className="mx-auto max-w-2xl space-y-6">
        {/* Tutor info */}
        <Card>
          <CardContent className="flex items-center gap-4 p-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              {data.tutor.avatarUrl ? (
                <img
                  src={data.tutor.avatarUrl}
                  className="h-16 w-16 rounded-full object-cover"
                  alt=""
                />
              ) : (
                <User className="h-8 w-8 text-primary" />
              )}
            </div>
            <div>
              <h1 className="text-xl font-bold">
                {data.tutor.firstName} {data.tutor.lastName}
              </h1>
              {data.tutor.bio && (
                <p className="text-muted-foreground">{data.tutor.bio}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {data.welcomeMessage && (
          <Card>
            <CardContent className="p-4">
              <p className="text-sm">{data.welcomeMessage}</p>
            </CardContent>
          </Card>
        )}

        {/* Availability */}
        <Card>
          <CardHeader>
            <CardTitle>Available Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 sm:grid-cols-2">
              {DAYS.map((day, i) => {
                const slots = data.availability.filter(
                  (a) => a.dayOfWeek === i
                );
                if (slots.length === 0) return null;
                return (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className="w-24 font-medium">{day}</span>
                    <div className="flex flex-wrap gap-1">
                      {slots.map((s, j) => (
                        <span key={j} className="text-muted-foreground">
                          {s.startTime} - {s.endTime}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Booking form */}
        <Card>
          <CardHeader>
            <CardTitle>Book a Session</CardTitle>
            <CardDescription>
              Fill in your details to request a booking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Your Name *</Label>
                  <Input
                    value={form.guestName}
                    onChange={(e) =>
                      setForm({ ...form, guestName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Your Email *</Label>
                  <Input
                    type="email"
                    value={form.guestEmail}
                    onChange={(e) =>
                      setForm({ ...form, guestEmail: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Phone (optional)</Label>
                <Input
                  value={form.guestPhone}
                  onChange={(e) =>
                    setForm({ ...form, guestPhone: e.target.value })
                  }
                />
              </div>
              {data.courses.length > 0 && (
                <div className="space-y-2">
                  <Label>Course</Label>
                  <Select
                    value={form.courseId}
                    onChange={(e) =>
                      setForm({ ...form, courseId: e.target.value })
                    }
                  >
                    <option value="">Select a course</option>
                    {data.courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.durationMin}min
                        {c.price ? ` - $${c.price}` : ""})
                      </option>
                    ))}
                  </Select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Preferred Start Time *</Label>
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
                    onChange={(e) =>
                      setForm({ ...form, endTime: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea
                  value={form.notes}
                  onChange={(e) =>
                    setForm({ ...form, notes: e.target.value })
                  }
                  placeholder="Anything you'd like the tutor to know"
                />
              </div>
              {error && (
                <p className="text-sm text-destructive">{error}</p>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Submitting..." : "Request Booking"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Powered by CoachOwl
        </p>
      </div>
    </div>
  );
}
