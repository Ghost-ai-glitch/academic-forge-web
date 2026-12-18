import { Outlet, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { AppShell } from "@/components/app-shell";
import { FullPageLoader } from "@/components/loaders";
import { WaitingRoom } from "@/components/waiting-room";
import { useSession } from "@/lib/session";
import { canEnterWorkspace } from "@/lib/approval";

export const Route = createFileRoute("/_app")({
  ssr: false,
  component: ProtectedLayout,
});

function ProtectedLayout() {
  const { session, loading, profile, isAdmin } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !session) {
      void navigate({ to: "/auth", search: { mode: "signin" }, replace: true });
    }
  }, [loading, session, navigate]);

  if (loading || !session) return <FullPageLoader label="Preparing your workspace" />;

  // Unapproved (pending/suspended) students wait here until an admin approves them.
  if (!canEnterWorkspace(isAdmin, profile?.status)) return <WaitingRoom />;

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

