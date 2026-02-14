import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Check, X } from "lucide-react";

interface Booking {
  id: string;
  guestName: string | null;
  guestEmail: string | null;
  startTime: string;
  endTime: string;
  status: string;
  notes: string | null;
  student: { firstName: string; lastName: string | null } | null;
}

const statusColors: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  APPROVED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
  CANCELLED: "bg-gray-100 text-gray-600",
};

export default function Bookings() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [filter, setFilter] = useState<string>("");

  async function loadBookings() {
    try {
      const data = await api.get<Booking[]>(
        `/bookings${filter ? `?status=${filter}` : ""}`
      );
      setBookings(data);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadBookings();
  }, [filter]);

  async function handleAction(id: string, action: string) {
    await api.put(`/bookings/${id}/${action}`, {});
    loadBookings();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Bookings</h1>

      {/* Filter tabs */}
      <div className="flex gap-2">
        {["", "PENDING", "APPROVED", "CANCELLED"].map((s) => (
          <Button
            key={s}
            variant={filter === s ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(s)}
          >
            {s || "All"}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {bookings.map((b) => (
          <Card key={b.id}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-medium">
                    {b.student
                      ? `${b.student.firstName} ${b.student.lastName}`
                      : b.guestName || "Unknown"}
                  </p>
                  <Badge className={statusColors[b.status]}>{b.status}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {new Date(b.startTime).toLocaleString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  -{" "}
                  {new Date(b.endTime).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
                {b.guestEmail && (
                  <p className="text-sm text-muted-foreground">
                    {b.guestEmail}
                  </p>
                )}
                {b.notes && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {b.notes}
                  </p>
                )}
              </div>
              {b.status === "PENDING" && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleAction(b.id, "approve")}
                  >
                    <Check className="mr-1 h-4 w-4" /> Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleAction(b.id, "reject")}
                  >
                    <X className="mr-1 h-4 w-4" /> Reject
                  </Button>
                </div>
              )}
              {b.status === "APPROVED" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAction(b.id, "cancel")}
                >
                  Cancel
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
        {bookings.length === 0 && (
          <p className="text-center text-muted-foreground py-12">
            No bookings yet.
          </p>
        )}
      </div>
    </div>
  );
}
