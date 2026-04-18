import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { UserRole } from "./backend.d";
import { Layout } from "./components/Layout";
import {
  useCallerStudentProfile,
  useCallerTeacherProfile,
  useGetUserRole,
} from "./hooks/useQueries";
import { AttendancePage } from "./pages/AttendancePage";
import { ClassesPage } from "./pages/ClassesPage";
import { Dashboard } from "./pages/Dashboard";
import { LeavesPage } from "./pages/LeavesPage";
import { LoginPage } from "./pages/LoginPage";
import { MyAttendancePage } from "./pages/MyAttendancePage";
import { PendingPage } from "./pages/PendingPage";
import { ReportsPage } from "./pages/ReportsPage";
import { StudentsPage } from "./pages/StudentsPage";
import { TeachersPage } from "./pages/TeachersPage";
import type { AppRole } from "./types";

// ── Router setup ──────────────────────────────────────────────────────────────
const rootRoute = createRootRoute({ component: Outlet });
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Dashboard,
});
const studentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/students",
  component: StudentsPage,
});
const teachersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/teachers",
  component: TeachersPage,
});
const classesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/classes",
  component: ClassesPage,
});
const attendanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/attendance",
  component: AttendancePage,
});
const reportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/reports",
  component: ReportsPage,
});
const leavesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/leaves",
  component: LeavesPage,
});
const myAttendanceRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/my-attendance",
  component: MyAttendancePage,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  studentsRoute,
  teachersRoute,
  classesRoute,
  attendanceRoute,
  reportsRoute,
  leavesRoute,
  myAttendanceRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

// ── App shell ─────────────────────────────────────────────────────────────────
function AppShell() {
  const { loginStatus } = useInternetIdentity();
  const { data: userRole, isLoading: roleLoading } = useGetUserRole();
  const { data: studentProfile } = useCallerStudentProfile();
  const { data: teacherProfile } = useCallerTeacherProfile();

  if (loginStatus !== "success") {
    return <LoginPage />;
  }

  if (roleLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background dark">
        <div className="space-y-3 text-center">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-muted-foreground font-mono">
            Loading profile…
          </p>
        </div>
      </div>
    );
  }

  let appRole: AppRole = "pending";
  if (userRole === UserRole.admin) appRole = "admin";
  else if (teacherProfile) appRole = "teacher";
  else if (studentProfile) appRole = "student";

  if (appRole === "pending") {
    return <PendingPage />;
  }

  const userName = studentProfile?.name ?? teacherProfile?.name;

  return (
    <Layout role={appRole} userName={userName}>
      <RouterProvider router={router} />
    </Layout>
  );
}

export default AppShell;
