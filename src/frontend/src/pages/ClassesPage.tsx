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
import { Badge } from "@/components/ui/badge";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BookOpen, Pencil, Plus, Trash2, Users } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { TableSkeleton } from "../components/LoadingSkeletons";
import {
  useCreateClass,
  useDeleteClass,
  useEnrollStudent,
  useListClasses,
  useListStudents,
  useListTeachers,
  useUnenrollStudent,
  useUpdateClass,
} from "../hooks/useQueries";
import type { Class, ClassId } from "../types";

interface ClassFormData {
  name: string;
  teacherId: string;
}
const EMPTY_FORM: ClassFormData = { name: "", teacherId: "" };

export function ClassesPage() {
  const { data: classes = [], isLoading } = useListClasses();
  const { data: teachers = [] } = useListTeachers();
  const { data: students = [] } = useListStudents();
  const createClass = useCreateClass();
  const updateClass = useUpdateClass();
  const deleteClass = useDeleteClass();
  const enroll = useEnrollStudent();
  const unenroll = useUnenrollStudent();

  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Class | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ClassId | null>(null);
  const [enrollClass, setEnrollClass] = useState<Class | null>(null);
  const [form, setForm] = useState<ClassFormData>(EMPTY_FORM);

  function openAdd() {
    setEditTarget(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  }
  function openEdit(c: Class) {
    setEditTarget(c);
    setForm({ name: c.name, teacherId: c.teacherId.toString() });
    setShowForm(true);
  }

  function teacherName(id: string) {
    return (
      teachers.find((t) => t.id.toString() === id)?.name ?? `${id.slice(0, 8)}…`
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const teacher = teachers.find((t) => t.id.toString() === form.teacherId);
    if (!teacher) {
      toast.error("Select a teacher");
      return;
    }
    try {
      if (editTarget) {
        await updateClass.mutateAsync({
          ...editTarget,
          name: form.name,
          teacherId: teacher.id,
        });
        toast.success("Class updated");
      } else {
        await createClass.mutateAsync({
          name: form.name,
          teacherId: teacher.id,
          schedule: [],
        });
        toast.success("Class created");
      }
      setShowForm(false);
    } catch {
      toast.error("Failed to save class");
    }
  }

  async function handleDelete() {
    if (deleteTarget === null) return;
    try {
      await deleteClass.mutateAsync(deleteTarget);
      toast.success("Class deleted");
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete class");
    }
  }

  async function handleEnroll(studentId: string) {
    if (!enrollClass) return;
    const student = students.find((s) => s.id.toString() === studentId);
    if (!student) return;
    const alreadyEnrolled = enrollClass.enrolledStudents.some(
      (id) => id.toString() === studentId,
    );
    try {
      if (alreadyEnrolled) {
        await unenroll.mutateAsync({
          classId: enrollClass.id,
          studentId: student.id,
        });
        toast.success("Student unenrolled");
      } else {
        await enroll.mutateAsync({
          classId: enrollClass.id,
          studentId: student.id,
        });
        toast.success("Student enrolled");
      }
    } catch {
      toast.error("Failed to update enrollment");
    }
  }

  return (
    <div className="space-y-6" data-ocid="classes.page">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold font-display tracking-tight">
            Classes
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {classes.length} classes
          </p>
        </div>
        <Button
          type="button"
          onClick={openAdd}
          className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          data-ocid="classes.add_button"
        >
          <Plus className="w-4 h-4" /> Add Class
        </Button>
      </div>

      <Card className="bg-card border-border" data-ocid="classes.table">
        <CardHeader className="pb-2 border-b border-border">
          <CardTitle className="text-sm font-semibold font-display text-muted-foreground uppercase tracking-widest">
            All Classes
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6">
              <TableSkeleton rows={4} />
            </div>
          ) : classes.length === 0 ? (
            <div
              className="flex flex-col items-center gap-3 py-16 text-center"
              data-ocid="classes.empty_state"
            >
              <BookOpen className="w-10 h-10 text-muted-foreground/40" />
              <p className="text-sm text-muted-foreground">No classes yet.</p>
              <Button type="button" size="sm" onClick={openAdd}>
                Add Class
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Class
                    </th>
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Teacher
                    </th>
                    <th className="text-left px-5 py-3 text-xs uppercase tracking-widest text-muted-foreground font-mono">
                      Students
                    </th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {classes.map((c, i) => (
                    <motion.tr
                      key={c.id.toString()}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.04 }}
                      className="border-b border-border/50 hover:bg-muted/30 transition-smooth"
                      data-ocid={`classes.item.${i + 1}`}
                    >
                      <td className="px-5 py-3 font-medium text-foreground">
                        {c.name}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {teacherName(c.teacherId.toString())}
                      </td>
                      <td className="px-5 py-3">
                        <Badge
                          variant="outline"
                          className="font-mono text-xs border-primary/30 text-primary bg-primary/10"
                        >
                          {c.enrolledStudents.length}
                        </Badge>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex gap-2 justify-end">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="gap-1.5 text-xs hover:bg-primary/10 hover:text-primary"
                            onClick={() => setEnrollClass(c)}
                            data-ocid={`classes.enroll_button.${i + 1}`}
                          >
                            <Users className="w-3.5 h-3.5" /> Enroll
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7 hover:bg-primary/10 hover:text-primary"
                            onClick={() => openEdit(c)}
                            data-ocid={`classes.edit_button.${i + 1}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="w-7 h-7 hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteTarget(c.id)}
                            data-ocid={`classes.delete_button.${i + 1}`}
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

      {/* Class form */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent
          className="bg-card border-border"
          data-ocid="classes.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              {editTarget ? "Edit Class" : "New Class"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="c-name">Class Name</Label>
              <Input
                id="c-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
                className="bg-background border-border"
                data-ocid="classes.name.input"
              />
            </div>
            <div className="space-y-1">
              <Label>Teacher</Label>
              <Select
                value={form.teacherId}
                onValueChange={(v) => setForm({ ...form, teacherId: v })}
              >
                <SelectTrigger
                  className="bg-background border-border"
                  data-ocid="classes.teacher.select"
                >
                  <SelectValue placeholder="Select teacher" />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border">
                  {teachers.map((t) => (
                    <SelectItem key={t.id.toString()} value={t.id.toString()}>
                      {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setShowForm(false)}
                data-ocid="classes.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createClass.isPending || updateClass.isPending}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-ocid="classes.submit_button"
              >
                {createClass.isPending || updateClass.isPending
                  ? "Saving…"
                  : "Save"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Enroll students dialog */}
      <Dialog
        open={!!enrollClass}
        onOpenChange={(o) => !o && setEnrollClass(null)}
      >
        <DialogContent
          className="bg-card border-border max-h-[80vh] overflow-y-auto"
          data-ocid="classes.enroll.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display">
              Enrollment — {enrollClass?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            {students.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No students registered.
              </p>
            )}
            {students.map((s) => {
              const enrolled =
                enrollClass?.enrolledStudents.some(
                  (id) => id.toString() === s.id.toString(),
                ) ?? false;
              return (
                <div
                  key={s.id.toString()}
                  className="flex items-center justify-between py-2 border-b border-border/50"
                >
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {s.name}
                    </p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {s.department} · Year {String(s.year)}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant={enrolled ? "destructive" : "default"}
                    className={
                      enrolled
                        ? "bg-destructive/15 text-destructive hover:bg-destructive/25 border-0"
                        : "bg-primary/15 text-primary hover:bg-primary/25 border-0"
                    }
                    onClick={() => handleEnroll(s.id.toString())}
                    data-ocid="classes.enroll.toggle_button"
                  >
                    {enrolled ? "Unenroll" : "Enroll"}
                  </Button>
                </div>
              );
            })}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEnrollClass(null)}
              data-ocid="classes.enroll.close_button"
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent
          className="bg-card border-border"
          data-ocid="classes.delete.dialog"
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Class?</AlertDialogTitle>
            <AlertDialogDescription>
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="classes.delete.cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-ocid="classes.delete.confirm_button"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
