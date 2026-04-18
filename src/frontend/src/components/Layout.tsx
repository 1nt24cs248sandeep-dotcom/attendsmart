import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart2,
  BookOpen,
  Calendar,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import type { AppRole } from "../types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  roles: AppRole[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/",
    icon: <LayoutDashboard className="w-4 h-4" />,
    roles: ["admin", "teacher", "student"],
  },
  {
    label: "Students",
    href: "/students",
    icon: <Users className="w-4 h-4" />,
    roles: ["admin"],
  },
  {
    label: "Teachers",
    href: "/teachers",
    icon: <GraduationCap className="w-4 h-4" />,
    roles: ["admin"],
  },
  {
    label: "Classes",
    href: "/classes",
    icon: <BookOpen className="w-4 h-4" />,
    roles: ["admin", "teacher"],
  },
  {
    label: "Attendance",
    href: "/attendance",
    icon: <ClipboardCheck className="w-4 h-4" />,
    roles: ["admin", "teacher"],
  },
  {
    label: "Reports",
    href: "/reports",
    icon: <BarChart2 className="w-4 h-4" />,
    roles: ["admin", "teacher"],
  },
  {
    label: "Leave Requests",
    href: "/leaves",
    icon: <Calendar className="w-4 h-4" />,
    roles: ["admin", "teacher", "student"],
  },
  {
    label: "My Attendance",
    href: "/my-attendance",
    icon: <UserCheck className="w-4 h-4" />,
    roles: ["student"],
  },
];

interface LayoutProps {
  children: React.ReactNode;
  role: AppRole;
  userName?: string;
}

export function Layout({ children, role, userName }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { clear } = useInternetIdentity();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const visibleNav = NAV_ITEMS.filter((item) => item.roles.includes(role));
  const year = new Date().getFullYear();
  const hostname = encodeURIComponent(window.location.hostname);

  return (
    <div className="flex h-screen bg-background overflow-hidden dark">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          role="button"
          tabIndex={0}
          className="fixed inset-0 z-20 bg-background/80 lg:hidden cursor-default"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) => e.key === "Escape" && setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-60 flex flex-col bg-sidebar border-r border-border transition-smooth lg:relative lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-5 py-5 border-b border-border">
          <div className="w-7 h-7 rounded bg-primary/20 border border-primary/40 flex items-center justify-center">
            <span className="text-primary text-xs font-bold font-mono">A</span>
          </div>
          <span className="font-display font-bold text-base tracking-tight text-foreground">
            AttendSmart
          </span>
          <button
            type="button"
            className="ml-auto lg:hidden text-muted-foreground"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Role badge */}
        <div className="px-5 py-3 border-b border-border">
          <Badge
            variant="outline"
            className="text-xs uppercase tracking-widest font-mono border-primary/30 text-primary bg-primary/10"
          >
            {role}
          </Badge>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <ul className="space-y-0.5">
            {visibleNav.map((item) => {
              const isActive = currentPath === item.href;
              return (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    data-ocid={`nav.${item.label.toLowerCase().replace(/\s+/g, "_")}.link`}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-smooth ${
                      isActive
                        ? "bg-primary/15 text-primary font-medium border border-primary/20"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                    }`}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User section */}
        <div className="px-4 py-4 border-t border-border space-y-3">
          {userName && (
            <p className="text-xs text-muted-foreground truncate font-mono">
              {userName}
            </p>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={() => clear()}
            data-ocid="nav.logout_button"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </Button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top header */}
        <header className="flex items-center gap-4 px-5 py-3.5 bg-card border-b border-border shadow-subtle shrink-0">
          <button
            type="button"
            className="lg:hidden text-muted-foreground hover:text-foreground transition-smooth"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sidebar"
            data-ocid="nav.menu_button"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-semibold font-display text-foreground truncate">
              {visibleNav.find((n) => n.href === currentPath)?.label ??
                "Dashboard"}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs text-muted-foreground font-mono hidden sm:block">
              {new Date().toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">{children}</main>

        {/* Footer */}
        <footer className="bg-muted/40 border-t border-border px-6 py-3 shrink-0">
          <p className="text-xs text-muted-foreground text-center">
            © {year}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${hostname}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
