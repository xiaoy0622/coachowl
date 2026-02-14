import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { api } from "@/lib/api";
import { Save } from "lucide-react";

interface UserProfile {
  id: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  timezone: string;
  tutorProfile: {
    bio: string | null;
    slug: string | null;
  } | null;
}

interface BookingSettings {
  requireApproval: boolean;
  cancellationHours: number;
  bookingLink: string | null;
  welcomeMessage: string | null;
}

export default function Settings() {
  const [_profile, setProfile] = useState<UserProfile | null>(null);
  const [bookingSettings, setBookingSettings] = useState<BookingSettings>({
    requireApproval: true,
    cancellationHours: 24,
    bookingLink: null,
    welcomeMessage: null,
  });
  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    timezone: "UTC",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const [p, bs] = await Promise.all([
          api.get<UserProfile>("/users/me"),
          api.get<BookingSettings>("/bookings/settings").catch(() => null),
        ]);
        setProfile(p);
        setProfileForm({
          firstName: p.firstName || "",
          lastName: p.lastName || "",
          phone: p.phone || "",
          timezone: p.timezone,
        });
        if (bs) setBookingSettings(bs);
      } catch {
        // ignore
      }
    }
    load();
  }, []);

  async function handleSaveProfile() {
    setSaving(true);
    try {
      await api.put("/users/me", profileForm);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveBookingSettings() {
    setSaving(true);
    try {
      await api.put("/bookings/settings", bookingSettings);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>First Name</Label>
              <Input
                value={profileForm.firstName}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, firstName: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>Last Name</Label>
              <Input
                value={profileForm.lastName}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, lastName: e.target.value })
                }
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Phone</Label>
            <Input
              value={profileForm.phone}
              onChange={(e) =>
                setProfileForm({ ...profileForm, phone: e.target.value })
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Timezone</Label>
            <Input
              value={profileForm.timezone}
              onChange={(e) =>
                setProfileForm({ ...profileForm, timezone: e.target.value })
              }
            />
          </div>
          <Button onClick={handleSaveProfile} disabled={saving}>
            <Save className="mr-2 h-4 w-4" /> Save Profile
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Booking Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="requireApproval"
              checked={bookingSettings.requireApproval}
              onChange={(e) =>
                setBookingSettings({
                  ...bookingSettings,
                  requireApproval: e.target.checked,
                })
              }
              className="h-4 w-4"
            />
            <Label htmlFor="requireApproval">
              Require approval for new bookings
            </Label>
          </div>
          <div className="space-y-2">
            <Label>Cancellation notice (hours)</Label>
            <Input
              type="number"
              value={bookingSettings.cancellationHours}
              onChange={(e) =>
                setBookingSettings({
                  ...bookingSettings,
                  cancellationHours: Number(e.target.value),
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label>Booking Link Slug</Label>
            <Input
              value={bookingSettings.bookingLink || ""}
              onChange={(e) =>
                setBookingSettings({
                  ...bookingSettings,
                  bookingLink: e.target.value,
                })
              }
              placeholder="your-unique-slug"
            />
          </div>
          <div className="space-y-2">
            <Label>Welcome Message</Label>
            <Textarea
              value={bookingSettings.welcomeMessage || ""}
              onChange={(e) =>
                setBookingSettings({
                  ...bookingSettings,
                  welcomeMessage: e.target.value,
                })
              }
              placeholder="Message shown on your public booking page"
            />
          </div>
          <Button onClick={handleSaveBookingSettings} disabled={saving}>
            <Save className="mr-2 h-4 w-4" /> Save Booking Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
