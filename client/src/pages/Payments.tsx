import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/lib/api";
import { Plus, DollarSign, TrendingUp } from "lucide-react";

interface Payment {
  id: string;
  amount: number;
  currency: string;
  description: string | null;
  status: string;
  paidAt: string;
}

interface RevenueReport {
  totalRevenue: number;
  totalPayments: number;
  breakdown: { period: string; total: number; count: number }[];
}

export default function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [report, setReport] = useState<RevenueReport | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    amount: 0,
    currency: "USD",
    description: "",
    paidAt: new Date().toISOString().split("T")[0],
  });
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      const [payments, revenue] = await Promise.all([
        api.get<Payment[]>("/payments"),
        api.get<RevenueReport>("/payments/reports/revenue"),
      ]);
      setPayments(payments);
      setReport(revenue);
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/payments", form);
      setShowAdd(false);
      setForm({
        amount: 0,
        currency: "USD",
        description: "",
        paidAt: new Date().toISOString().split("T")[0],
      });
      load();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Payments</h1>
        <Button onClick={() => setShowAdd(true)}>
          <Plus className="mr-2 h-4 w-4" /> Record Payment
        </Button>
      </div>

      {/* Revenue summary */}
      {report && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Revenue
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${report.totalRevenue.toFixed(2)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Payments
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{report.totalPayments}</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Revenue breakdown */}
      {report && report.breakdown.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {report.breakdown.map((b) => (
                <div
                  key={b.period}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-muted-foreground">{b.period}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-muted-foreground">
                      {b.count} payment{b.count > 1 ? "s" : ""}
                    </span>
                    <span className="font-medium">${b.total.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {payments.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-md border p-3"
              >
                <div>
                  <p className="text-sm font-medium">
                    {p.description || "Payment"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(p.paidAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <span className="font-semibold">
                  ${p.amount.toFixed(2)} {p.currency}
                </span>
              </div>
            ))}
            {payments.length === 0 && (
              <p className="text-center text-muted-foreground py-6">
                No payments recorded yet.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Add payment dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogHeader>
          <DialogTitle>Record Payment</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleAdd} className="mt-4 space-y-4">
          <div className="space-y-2">
            <Label>Amount *</Label>
            <Input
              type="number"
              step="0.01"
              value={form.amount}
              onChange={(e) =>
                setForm({ ...form, amount: Number(e.target.value) })
              }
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
              placeholder="e.g. 10-Lesson Pack payment"
            />
          </div>
          <div className="space-y-2">
            <Label>Date</Label>
            <Input
              type="date"
              value={form.paidAt}
              onChange={(e) => setForm({ ...form, paidAt: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowAdd(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Record"}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
