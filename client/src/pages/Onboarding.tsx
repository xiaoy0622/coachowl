import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@/lib/clerk";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { api } from "@/lib/api";
import { GraduationCap, Users, ArrowLeft, ArrowRight } from "lucide-react";

const SUBJECTS = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "English",
  "Spanish",
  "French",
  "Music",
  "Art",
  "Computer Science",
  "History",
  "Geography",
  "Economics",
  "Business",
];

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-6">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          className={`h-2 w-2 rounded-full transition-colors ${
            i + 1 <= current ? "bg-primary" : "bg-muted"
          }`}
        />
      ))}
    </div>
  );
}

function ChipGrid({
  items,
  selected,
  onToggle,
}: {
  items: string[];
  selected: string[];
  onToggle: (item: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => {
        const isSelected = selected.includes(item);
        return (
          <button
            key={item}
            type="button"
            onClick={() => onToggle(item)}
            className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
              isSelected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border hover:border-primary/50"
            }`}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}

export default function Onboarding() {
  const { user } = useUser();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [role, setRole] = useState<"TUTOR" | "STUDENT" | null>(null);
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [phone, setPhone] = useState("");

  // Coach fields
  const [bio, setBio] = useState("");
  const [slug, setSlug] = useState("");
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [isPublic, setIsPublic] = useState(false);

  // Student fields
  const [interests, setInterests] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);

  function toggleChip(
    item: string,
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>
  ) {
    setList(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item]
    );
  }

  function selectRole(r: "TUTOR" | "STUDENT") {
    setRole(r);
    setStep(2);
  }

  function canAdvanceStep2() {
    return firstName.trim().length > 0;
  }

  async function handleSubmit() {
    if (!role) return;
    setLoading(true);
    try {
      await api.post("/users/me/complete-onboarding", {
        role,
        firstName,
        lastName,
        phone,
        ...(role === "TUTOR" && { bio, slug, specialties, isPublic }),
        ...(role === "STUDENT" && { interests }),
      });
      navigate("/dashboard");
    } catch (err) {
      console.error("Onboarding failed:", err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <StepIndicator current={step} total={3} />
          <CardTitle className="text-2xl">
            {step === 1 && "Welcome to CoachOwl"}
            {step === 2 && "Your Profile"}
            {step === 3 && role === "TUTOR" && "Coach Setup"}
            {step === 3 && role === "STUDENT" && "Your Interests"}
          </CardTitle>
          <CardDescription>
            {step === 1 && "Choose your role to get started."}
            {step === 2 && "Tell us a bit about yourself."}
            {step === 3 &&
              role === "TUTOR" &&
              "Set up your coaching profile."}
            {step === 3 &&
              role === "STUDENT" &&
              "What subjects are you interested in?"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {/* Step 1 — Role Selection */}
          {step === 1 && (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => selectRole("TUTOR")}
                className={`flex flex-col items-center gap-2 rounded-lg border-2 p-6 transition-colors ${
                  role === "TUTOR"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <GraduationCap className="h-10 w-10" />
                <span className="font-medium">I'm a Coach</span>
                <span className="text-xs text-center text-muted-foreground">
                  Manage students & lessons
                </span>
              </button>
              <button
                type="button"
                onClick={() => selectRole("STUDENT")}
                className={`flex flex-col items-center gap-2 rounded-lg border-2 p-6 transition-colors ${
                  role === "STUDENT"
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <Users className="h-10 w-10" />
                <span className="font-medium">I'm a Student</span>
                <span className="text-xs text-center text-muted-foreground">
                  Book & track lessons
                </span>
              </button>
            </div>
          )}

          {/* Step 2 — Profile */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 234 567 890"
                />
              </div>
              <div className="flex justify-between pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep(1)}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={() => setStep(3)}
                  disabled={!canAdvanceStep2()}
                >
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3a — Coach Setup */}
          {step === 3 && role === "TUTOR" && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell students about yourself and your teaching style..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Booking Link</Label>
                <div className="flex items-center gap-1">
                  <span className="text-sm text-muted-foreground whitespace-nowrap">
                    /book/
                  </span>
                  <Input
                    id="slug"
                    value={slug}
                    onChange={(e) =>
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9-]/g, "")
                      )
                    }
                    placeholder="your-name"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Specialties</Label>
                <ChipGrid
                  items={SUBJECTS}
                  selected={specialties}
                  onToggle={(item) =>
                    toggleChip(item, specialties, setSpecialties)
                  }
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <button
                  type="button"
                  role="switch"
                  aria-checked={isPublic}
                  onClick={() => setIsPublic(!isPublic)}
                  className={`relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors ${
                    isPublic ? "bg-primary" : "bg-muted"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 rounded-full bg-background shadow-sm transition-transform ${
                      isPublic ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
                <span className="text-sm">
                  List my profile on the public marketplace
                </span>
              </label>

              <div className="flex justify-between pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep(2)}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? "Setting up..." : "Get Started"}
                </Button>
              </div>
            </div>
          )}

          {/* Step 3b — Student Interests */}
          {step === 3 && role === "STUDENT" && (
            <div className="space-y-4">
              <ChipGrid
                items={SUBJECTS}
                selected={interests}
                onToggle={(item) =>
                  toggleChip(item, interests, setInterests)
                }
              />
              <div className="flex justify-between pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep(2)}
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? "Setting up..." : "Get Started"}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
