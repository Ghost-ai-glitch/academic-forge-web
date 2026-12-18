import { Clock, LogOut, RefreshCcw, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSession } from "@/lib/session";

export function WaitingRoom() {
  const { profile, refresh, signOut } = useSession();
  const [busy, setBusy] = useState(false);
  const suspended = profile?.status === "suspended";

  return (
    <div className="bg-background relative flex min-h-screen flex-col">
      <div className="mesh-backdrop" aria-hidden />

      <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button variant="ghost" size="sm" onClick={() => void signOut()}>
            <LogOut className="size-4" /> Sign out
          </Button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <Card className="glass-panel animate-rise w-full max-w-lg rounded-3xl p-8 text-center">
          <span className="bg-primary/12 text-primary mx-auto flex size-14 items-center justify-center rounded-2xl">
            {suspended ? (
              <ShieldAlert className="size-7" aria-hidden />
            ) : (
              <Clock className="size-7" aria-hidden />
            )}
          </span>

          <h1 className="font-display mt-5 text-2xl font-bold">
            {suspended ? "Your account is suspended" : "You're in the waiting room"}
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {suspended
              ? "An administrator has suspended access to this account. Please reach out to your tutor to have it restored."
              : "Thanks for registering" +
                (profile?.full_name ? `, ${profile.full_name.split(" ")[0]}` : "") +
                ". Your application is awaiting administrator approval. You cannot access the dashboard, library or announcements until your account is approved. Check your approval status here before signing in again."}
          </p>

          <div className="border-border/60 bg-muted/30 mt-6 rounded-2xl border p-4 text-left">
            <p className="text-muted-foreground text-xs">Registered email</p>
            <p className="text-sm font-medium">{profile?.email || "—"}</p>
            <p className="text-muted-foreground mt-3 text-xs">Status</p>
            <p className="text-sm font-medium capitalize">{profile?.status ?? "pending"}</p>
          </div>

          <Button
            className="mt-6 w-full"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await refresh();
              } catch {
                toast.error("Could not check approval. Please try again.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <RefreshCcw className={busy ? "size-4 animate-spin" : "size-4"} />
            Check approval status
          </Button>
        </Card>
      </main>
    </div>
  );
}
