import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Plus, Trash2, Save } from "lucide-react";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

interface Slot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

export default function Availability() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const data = await api.get<Slot[]>("/availability");
        setSlots(data);
      } catch {
        // ignore
      }
    }
    load();
  }, []);

  function addSlot(dayOfWeek: number) {
    setSlots([...slots, { dayOfWeek, startTime: "09:00", endTime: "17:00" }]);
  }

  function removeSlot(index: number) {
    setSlots(slots.filter((_, i) => i !== index));
  }

  function updateSlot(index: number, field: keyof Slot, value: string) {
    const updated = [...slots];
    (updated[index] as any)[field] = value;
    setSlots(updated);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const data = await api.put<Slot[]>("/availability", { slots });
      setSlots(data);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Availability</h1>
        <Button onClick={handleSave} disabled={saving}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>

      <div className="space-y-4">
        {DAYS.map((day, dayIndex) => {
          const daySlots = slots
            .map((s, i) => ({ ...s, _index: i }))
            .filter((s) => s.dayOfWeek === dayIndex);

          return (
            <Card key={dayIndex}>
              <CardHeader className="flex flex-row items-center justify-between py-3">
                <CardTitle className="text-sm font-medium">{day}</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => addSlot(dayIndex)}
                >
                  <Plus className="mr-1 h-3 w-3" /> Add
                </Button>
              </CardHeader>
              {daySlots.length > 0 && (
                <CardContent className="space-y-2 pt-0">
                  {daySlots.map((slot) => (
                    <div
                      key={slot._index}
                      className="flex items-center gap-2"
                    >
                      <Input
                        type="time"
                        value={slot.startTime}
                        onChange={(e) =>
                          updateSlot(slot._index, "startTime", e.target.value)
                        }
                        className="w-32"
                      />
                      <span className="text-muted-foreground">to</span>
                      <Input
                        type="time"
                        value={slot.endTime}
                        onChange={(e) =>
                          updateSlot(slot._index, "endTime", e.target.value)
                        }
                        className="w-32"
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeSlot(slot._index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
