import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { Plus, Package as PackageIcon } from "lucide-react";

interface PackageTemplate {
  id: string;
  name: string;
  totalLessons: number;
  price: number;
  currency: string;
  validDays: number | null;
}

export default function Packages() {
  const [templates, setTemplates] = useState<PackageTemplate[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: "",
    totalLessons: 10,
    price: 0,
    currency: "USD",
    validDays: 0,
  });
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      const data = await api.get<PackageTemplate[]>("/packages");
      setTemplates(data);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/packages", {
        ...form,
        validDays: form.validDays || null,
      });
      setShowCreate(false);
      setForm({ name: "", totalLessons: 10, price: 0, currency: "USD", validDays: 0 });
      load();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Lesson Packages</h1>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Package
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((t) => (
          <Card key={t.id}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <PackageIcon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{t.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {t.totalLessons} lessons
                  </p>
                  <p className="text-lg font-bold mt-1">
                    ${t.price} {t.currency}
                  </p>
                  {t.validDays && (
                    <p className="text-xs text-muted-foreground">
                      Valid for {t.validDays} days
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {templates.length === 0 && (
          <p className="col-span-full text-center text-muted-foreground py-12">
            No packages yet. Create a package template to get started.
          </p>
        )}
      </div>

      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogHeader>
          <DialogTitle>New Package Template</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleCreate} className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label>Name *</Label>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. 10-Lesson Pack"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Total Lessons *</Label>
              <Input
                type="number"
                value={form.totalLessons}
                onChange={(e) =>
                  setForm({ ...form, totalLessons: Number(e.target.value) })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Price *</Label>
              <Input
                type="number"
                step="0.01"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: Number(e.target.value) })
                }
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Valid Days (0 = no expiry)</Label>
            <Input
              type="number"
              value={form.validDays}
              onChange={(e) =>
                setForm({ ...form, validDays: Number(e.target.value) })
              }
            />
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
              {loading ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
