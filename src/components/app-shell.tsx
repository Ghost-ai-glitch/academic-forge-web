import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  BellRing,
  CreditCard,
  LayoutDashboard,
  Library,
  LogOut,
  Megaphone,
  Menu,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

const STUDENT_NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/library", label: "Library", icon: Library },
  { to: "/announcements", label: "Announcements", icon: BellRing },
  { to: "/subscription", label: "Subscription", icon: CreditCard },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: ShieldCheck },
  { to: "/admin/students", label: "Students", icon: Users },
  { to: "/admin/materials", label: "Materials", icon: Library },
  { to: "/admin/announcements", label: "Announcements", icon: Megaphone },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const { isAdmin } = useSession();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const section = (title: string, items: readonly { to: string; label: string; icon: typeof Library }[]) => (
    <div className="space-y-1">
      <p className="text-muted-foreground px-3 pb-1 text-[11px] font-semibold tracking-widest uppercase">
        {title}
      </p>
      {items.map(({ to, label, icon: Icon }) => {
        const active = pathname === to || (to !== "/admin" && pathname.startsWith(`${to}/`));
        return (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
          </Link>
        );
      })}
    </div>
  );

  return (
    <nav className="space-y-6" aria-label="Main">
      {section("Learning", STUDENT_NAV)}
      {isAdmin && section("Administration", ADMIN_NAV)}
    </nav>
  );
}

function UserMenu() {
  const { profile, user, isAdmin, signOut } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const name = profile?.full_name || user?.email || "Account";
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await signOut();
    void navigate({ to: "/auth", replace: true });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-10 gap-2 rounded-full pr-3 pl-1.5">
          <Avatar className="size-7">
            <AvatarFallback className="gradient-brand text-primary-foreground text-xs font-semibold">
              {initials || "EC"}
            </AvatarFallback>
          </Avatar>
          <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">{name}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="space-y-0.5">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="text-muted-foreground truncate text-xs font-normal">
            {isAdmin ? "Administrator" : "Student"}
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/profile">
            <UserRound className="size-4" /> Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/subscription">
            <CreditCard className="size-4" /> Subscription
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => void handleSignOut()}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="size-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-background min-h-screen">
      <div className="mesh-backdrop" aria-hidden />

      <aside className="bg-sidebar border-sidebar-border fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r px-4 py-6 lg:flex">
        <Link to="/dashboard" className="px-2">
          <Logo />
        </Link>
        <div className="mt-8 flex-1 overflow-y-auto">
          <NavLinks />
        </div>
        <p className="text-sidebar-foreground/50 px-3 text-xs">EduCore · Learning platform</p>
      </aside>

      <div className="lg:pl-64">
        <header className="glass-panel sticky top-0 z-20 flex h-16 items-center gap-3 rounded-none border-x-0 border-t-0 px-4 sm:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-sidebar w-72 px-4 py-6">
              <SheetTitle className="sr-only">Navigation</SheetTitle>
              <Link to="/dashboard" onClick={() => setOpen(false)} className="px-2">
                <Logo />
              </Link>
              <div className="mt-8">
                <NavLinks onNavigate={() => setOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>

          <Link to="/dashboard" className="lg:hidden">
            <Logo compact />
          </Link>

          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <UserMenu />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
