import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { TableSkeleton } from "../components/LoadingSkeletons";
import {
  useDeleteTeacher,
  useListTeachers,
  useRegisterTeacher,
  useUpdateTeacher,
} from "../hooks/useQueries";
import type { TeacherProfile, UserId } from "../types";

interface TeacherFormData {
  name: string;
  email: string;
  department: string;
  subjects: string;
}
const EMPTY_FORM: TeacherFormData = {
  name: "",
  email: "",
  department: "",
  subjects: "",
};

export function TeachersPage() {
  const { identity } = useInternetIdentity();
  const { data: teachers = [], isLoading } = useListTeachers();
  const register = useRegisterTeacher();
  const update = useUpdateTeacher();
  const del = useDeleteTeacher();

  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<TeacherProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserId | null>(null);
  const [form, setForm] = useState<TeacherFormData>(EMPTY_FORM);

  function openAdd() {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }
  function openEdit(t: TeacherProfile) {
    setEditTarget(t);
    setForm({
      name: t.name,
      email: t.email,
      department: t.department,
      subjects: t.subjects.join(", "),
    });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!identity) return;
    try {
      const profile: TeacherProfile = {
        id: editTarget?.id ?? identity.getPrincipal(),
        name: form.name,
        email: form.email,
        department: form.department,
        subjects: form.subjects
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editTarget) {
        await update.mutateAsync(profile);
        toast.success("Teacher updated");
      } else {
        await register.mutateAsync(profile);
        toast.success("Teacher added");
      }
      setShowForm(false);
    } catch {
      toast.error("Failed to save teacher");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await del.mutateAsync(deleteTarget);
      toast.success("Teacher removed");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete teacher");
    }
  }

  return (
    <div className="space-y-6" data-ocid="teachers.page">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-display tracking-tight">
            Teachers
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {teachers.length} registered teachers
          </p>
        </div>
        <Button
          type="button"
          onClick={openAdd}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          data-ocid="teachers.add_button"
        >
          <Plus className="w-4 h-4" /> Add Teacher
        </Button>
      </div>

      <Card className="bg-card border-border" data-ocid="teachers.table">
        <CardHeader className="pb-2 border-b border-border">
          <CardTitle className="text-sm font-semibold font-display text-muted-foreground uppercase tracking-widest">
            All Teachers
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6">
              <TableSkeleton rows={4} />
            </div>
          ) : teachers.length === 0 ? (
            <div
              className="flex flex-col items-center gap-3 py-16 text-center"
              data-ocid="teachers.empty_state"
            >
              <GraduationCap className="w-10 h-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No teachers yet.</p>
              <Button
                type="button"
                size="sm"
                onClick={openAdd}
                data-ocid="teachers.empty_add_button"
              >
                Add Teacher
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Name
                    </th>
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Email
                    </th>
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Dept
                    </th>
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Subjects
                    </th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((t, i) => (
                    <motion.tr
                      key={t.id.toString()}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border/50 hover:bg-muted/30 transition-smooth"
                      data-ocid={`teachers.item.${i + 1}`}
                    >
                      <td className="px-5 py-3 font-medium text-foreground">
                        {t.name}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground font-mono text-xs">
                        {t.email}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {t.department}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground text-xs">
                        {t.subjects.join(", ")}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-2 justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7 hover:bg-primary/10 hover:text-primary"
                            onClick={() => openEdit(t)}
                            data-ocid={`teachers.edit_button.${i + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7 hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteTarget(t.id)}
                            data-ocid={`teachers.delete_button.${i + 1}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="teachers.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              {editTarget ? "Edit Teacher" : "Add Teacher"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="t-name">Name</Label>
              <Input
                id="t-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="bg-background border-border"
                data-ocid="teachers.name.input"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="t-email">Email</Label>
              <Input
                id="t-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="bg-background border-border"
                data-ocid="teachers.email.input"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="t-dept">Department</Label>
              <Input
                id="t-dept"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                required
                className="bg-background border-border"
                data-ocid="teachers.department.input"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="t-subj">Subjects (comma-separated)</Label>
              <Input
                id="t-subj"
                value={form.subjects}
                onChange={(e) => setForm({ ...form, subjects: e.target.value })}
                className="bg-background border-border"
                data-ocid="teachers.subjects.input"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowForm(false)}
                data-ocid="teachers.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={register.isPending || update.isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-ocid="teachers.submit_button"
              >
                {register.isPending || update.isPending ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="teachers.delete.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Teacher?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="teachers.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="teachers.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
