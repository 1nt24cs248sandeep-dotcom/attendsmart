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
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { TableSkeleton } from "../components/LoadingSkeletons";
import {
  useDeleteStudent,
  useListStudents,
  useRegisterStudent,
  useUpdateStudent,
} from "../hooks/useQueries";
import type { StudentProfile, UserId } from "../types";

interface StudentFormData {
  name: string;
  email: string;
  department: string;
  year: string;
}

const EMPTY_FORM: StudentFormData = {
  name: "",
  email: "",
  department: "",
  year: "1",
};

export function StudentsPage() {
  const { identity } = useInternetIdentity();
  const { data: students = [], isLoading } = useListStudents();
  const register = useRegisterStudent();
  const update = useUpdateStudent();
  const del = useDeleteStudent();

  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<StudentProfile | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserId | null>(null);
  const [form, setForm] = useState<StudentFormData>(EMPTY_FORM);

  function openAdd() {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function openEdit(s: StudentProfile) {
    setEditTarget(s);
    setForm({
      name: s.name,
      email: s.email,
      department: s.department,
      year: String(s.year),
    });
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!identity) return;
    try {
      const profile: StudentProfile = {
        id: editTarget?.id ?? identity.getPrincipal(),
        name: form.name,
        email: form.email,
        department: form.department,
        year: BigInt(form.year),
      };
      if (editTarget) {
        await update.mutateAsync(profile);
        toast.success("Student updated");
      } else {
        await register.mutateAsync(profile);
        toast.success("Student added");
      }
      setShowForm(false);
    } catch {
      toast.error("Failed to save student");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await del.mutateAsync(deleteTarget);
      toast.success("Student removed");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete student");
    }
  }

  return (
    <div className="space-y-6" data-ocid="students.page">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-display tracking-tight">
            Students
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {students.length} registered students
          </p>
        </div>
        <Button
          type="button"
          onClick={openAdd}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 transition-smooth"
          data-ocid="students.add_button"
        >
          <Plus className="w-4 h-4" /> Add Student
        </Button>
      </div>

      <Card className="bg-card border-border" data-ocid="students.table">
        <CardHeader className="pb-2 border-b border-border">
          <CardTitle className="text-sm font-semibold font-display text-muted-foreground uppercase tracking-widest">
            All Students
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6">
              <TableSkeleton rows={5} />
            </div>
          ) : students.length === 0 ? (
            <div
              className="flex flex-col items-center gap-3 py-16 text-center"
              data-ocid="students.empty_state"
            >
              <Users className="w-10 h-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">
                No students yet. Add your first student.
              </p>
              <Button
                type="button"
                size="sm"
                onClick={openAdd}
                data-ocid="students.empty_add_button"
              >
                Add Student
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
                      Year
                    </th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {students.map((s, i) => (
                    <motion.tr
                      key={s.id.toString()}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border/50 hover:bg-muted/30 transition-smooth"
                      data-ocid={`students.item.${i + 1}`}
                    >
                      <td className="px-5 py-3 font-medium text-foreground">
                        {s.name}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground font-mono text-xs">
                        {s.email}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {s.department}
                      </td>
                      <td className="px-5 py-3 font-mono text-muted-foreground">
                        {String(s.year)}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-2 justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7 hover:bg-primary/10 hover:text-primary"
                            onClick={() => openEdit(s)}
                            data-ocid={`students.edit_button.${i + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7 hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteTarget(s.id)}
                            data-ocid={`students.delete_button.${i + 1}`}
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

      {/* Add/Edit dialog */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="students.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              {editTarget ? "Edit Student" : "Add Student"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="s-name">Name</Label>
              <Input
                id="s-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="bg-background border-border"
                data-ocid="students.name.input"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="s-email">Email</Label>
              <Input
                id="s-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
                className="bg-background border-border"
                data-ocid="students.email.input"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="s-dept">Department</Label>
              <Input
                id="s-dept"
                value={form.department}
                onChange={(e) =>
                  setForm({ ...form, department: e.target.value })
                }
                required
                className="bg-background border-border"
                data-ocid="students.department.input"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="s-year">Year</Label>
              <Input
                id="s-year"
                type="number"
                min="1"
                max="6"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                required
                className="bg-background border-border"
                data-ocid="students.year.input"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowForm(false)}
                data-ocid="students.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={register.isPending || update.isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-ocid="students.submit_button"
              >
                {register.isPending || update.isPending ? "Saving…" : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="students.delete.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Student?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="students.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="students.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
