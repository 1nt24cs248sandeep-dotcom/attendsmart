import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Calendar, Check, Plus, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { TableSkeleton } from "../components/LoadingSkeletons";
import { StatusBadge } from "../components/StatusBadge";
import {
  useIsAdmin,
  useListAllLeaves,
  useListPendingLeaves,
  useMyLeaveRequests,
  useReviewLeaveRequest,
  useSubmitLeaveRequest,
} from "../hooks/useQueries";
import { LeaveStatus } from "../types";
import type { LeaveRequest } from "../types";

function dateToInt(s: string): bigint {
  const [y, m, d] = s.split("-").map(Number);
  return BigInt(y * 10000 + m * 100 + d);
}
function intToDate(d: bigint): string {
  const s = String(d).padStart(8, "0");
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
}
function todayStr() {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`;
}

interface LeaveRowProps {
  leave: LeaveRequest;
  index: number;
  canReview?: boolean;
  onApprove?: (id: bigint) => void;
  onReject?: (id: bigint) => void;
}

function LeaveRow({
  leave,
  index,
  canReview,
  onApprove,
  onReject,
}: LeaveRowProps) {
  return (
    <tr
      className="border-b border-border/50 hover:bg-muted/20 transition-smooth"
      data-ocid={`leaves.item.${index + 1}`}
    >
      <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
        {intToDate(leave.startDate)}
      </td>
      <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
        {intToDate(leave.endDate)}
      </td>
      <td className="px-5 py-3 text-sm text-foreground max-w-xs truncate">
        {leave.reason}
      </td>
      <td className="px-5 py-3">
        <StatusBadge status={leave.status} />
      </td>
      {canReview && (
        <td className="px-5 py-3">
          {leave.status === LeaveStatus.Pending && (
            <div className="flex gap-1.5">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="w-7 h-7 hover:bg-success/15 hover:text-success"
                onClick={() => onApprove?.(leave.id)}
                data-ocid={`leaves.approve_button.${index + 1}`}
              >
                <Check className="w-3.5 h-3.5" />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="w-7 h-7 hover:bg-destructive/15 hover:text-destructive"
                onClick={() => onReject?.(leave.id)}
                data-ocid={`leaves.reject_button.${index + 1}`}
              >
                <X className="w-3.5 h-3.5" />
              </Button>
            </div>
          )}
        </td>
      )}
    </tr>
  );
}

export function LeavesPage() {
  const { data: isAdmin } = useIsAdmin();
  const { data: myLeaves = [], isLoading: myLoading } = useMyLeaveRequests();
  const { data: pendingLeaves = [], isLoading: pendingLoading } =
    useListPendingLeaves();
  const { data: allLeaves = [], isLoading: allLoading } = useListAllLeaves();
  const submit = useSubmitLeaveRequest();
  const review = useReviewLeaveRequest();

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    startDate: todayStr(),
    endDate: todayStr(),
    reason: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await submit.mutateAsync({
        startDate: dateToInt(form.startDate),
        endDate: dateToInt(form.endDate),
        reason: form.reason,
      });
      toast.success("Leave request submitted");
      setShowForm(false);
      setForm({ startDate: todayStr(), endDate: todayStr(), reason: "" });
    } catch {
      toast.error("Failed to submit leave request");
    }
  }

  async function handleApprove(leaveId: bigint) {
    try {
      await review.mutateAsync({ leaveId, status: LeaveStatus.Approved });
      toast.success("Leave approved");
    } catch {
      toast.error("Failed to review");
    }
  }
  async function handleReject(leaveId: bigint) {
    try {
      await review.mutateAsync({ leaveId, status: LeaveStatus.Rejected });
      toast.success("Leave rejected");
    } catch {
      toast.error("Failed to review");
    }
  }

  function LeaveTable({
    leaves,
    loading,
    canReview,
  }: { leaves: LeaveRequest[]; loading: boolean; canReview?: boolean }) {
    if (loading)
      return (
        <div className="p-6">
          <TableSkeleton rows={3} />
        </div>
      );
    if (leaves.length === 0)
      return (
        <div
          className="flex flex-col items-center gap-2 py-12 text-center"
          data-ocid="leaves.empty_state"
        >
          <Calendar className="w-8 h-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            No leave requests found.
          </p>
        </div>
      );
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                From
              </th>
              <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                To
              </th>
              <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                Reason
              </th>
              <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                Status
              </th>
              {canReview && <th className="px-5 py-3" />}
            </tr>
          </thead>
          <tbody>
            {leaves.map((l, i) => (
              <LeaveRow
                key={l.id.toString()}
                leave={l}
                index={i}
                canReview={canReview}
                onApprove={handleApprove}
                onReject={handleReject}
              />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-ocid="leaves.page">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-display tracking-tight">
            Leave Requests
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage attendance leave requests.
          </p>
        </div>
        <Button
          type="button"
          onClick={() => setShowForm(true)}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          data-ocid="leaves.add_button"
        >
          <Plus className="w-4 h-4" /> Submit Leave
        </Button>
      </div>

      {isAdmin ? (
        <Tabs defaultValue="pending">
          <TabsList className="bg-muted/40 border border-border">
            <TabsTrigger value="pending" data-ocid="leaves.pending.tab">
              Pending ({pendingLeaves.length})
            </TabsTrigger>
            <TabsTrigger value="all" data-ocid="leaves.all.tab">
              All Requests
            </TabsTrigger>
            <TabsTrigger value="mine" data-ocid="leaves.mine.tab">
              My Requests
            </TabsTrigger>
          </TabsList>
          <TabsContent value="pending">
            <Card className="bg-card border-border mt-4">
              <CardContent className="p-0">
                <LeaveTable
                  leaves={pendingLeaves}
                  loading={pendingLoading}
                  canReview
                />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="all">
            <Card className="bg-card border-border mt-4">
              <CardContent className="p-0">
                <LeaveTable leaves={allLeaves} loading={allLoading} canReview />
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="mine">
            <Card className="bg-card border-border mt-4">
              <CardContent className="p-0">
                <LeaveTable leaves={myLeaves} loading={myLoading} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      ) : (
        <Card
          className="bg-card border-border"
          data-ocid="leaves.my_requests.card"
        >
          <CardHeader className="pb-2 border-b border-border">
            <CardTitle className="text-sm font-semibold font-display text-muted-foreground uppercase tracking-widest">
              My Leave Requests
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <LeaveTable leaves={myLeaves} loading={myLoading} />
          </CardContent>
        </Card>
      )}

      {/* Submit leave dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="leaves.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              Submit Leave Request
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="l-start">Start Date</Label>
                <input
                  id="l-start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                  required
                  className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  data-ocid="leaves.start_date.input"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="l-end">End Date</Label>
                <input
                  id="l-end"
                  type="date"
                  value={form.endDate}
                  onChange={(e) =>
                    setForm({ ...form, endDate: e.target.value })
                  }
                  required
                  className="flex h-9 w-full rounded-md border border-border bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                  data-ocid="leaves.end_date.input"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="l-reason">Reason</Label>
              <Textarea
                id="l-reason"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                required
                rows={3}
                className="bg-background border-border resize-none"
                placeholder="Briefly describe the reason for your leave."
                data-ocid="leaves.reason.textarea"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowForm(false)}
                data-ocid="leaves.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submit.isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-ocid="leaves.submit_button"
              >
                {submit.isPending ? "Submitting…" : "Submit Request"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
