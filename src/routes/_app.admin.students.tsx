import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";
import { toast } from "sonner";

import { EmptyState, RowSkeleton } from "@/components/loaders";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { queryKeys, useStudents } from "@/lib/data";
import { effectiveSubscriptionStatus, formatDate } from "@/lib/educore";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/_app/admin/students")({
  head: () => ({
    meta: [
      { title: "Students — EduCore admin" },
      { name: "description", content: "Approve, suspend and manage student accounts." },
      { property: "og:title", content: "Students — EduCore admin" },
      { property: "og:description", content: "Manage student accounts and subscriptions." },
    ],
  }),
  component: AdminStudents,
});

function AdminStudents() {
  const { isAdmin } = useSession();
  const { data, isLoading } = useStudents(isAdmin);
  const queryClient = useQueryClient();

  async function setStatus(userId: string, status: "active" | "pending" | "suspended") {
    const { error } = await supabase.from("profiles").update({ status }).eq("id", userId);
    if (error) {
      toast.error("Update failed", { description: error.message });
      return;
    }
    await queryClient.invalidateQueries({ queryKey: queryKeys.students });
    toast.success(`Account marked ${status}`);
  }

  async function renew(userId: string) {
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + 1);
    const { error } = await supabase
      .from("subscriptions")
      .update({ status: "active", expiry_date: expiry.toISOString() })
      .eq("user_id", userId);
    if (error) {
      toast.error("Renewal failed", { description: error.message });
      return;
    }
    await queryClient.invalidateQueries({ queryKey: queryKeys.students });
    toast.success("Subscription renewed for one month");
  }

  if (!isAdmin) {
    return <PageHeader title="Administrators only" description="You cannot view this page." />;
  }

  const students = data ?? [];

  return (
    <>
      <PageHeader title="Students" description="Approve access and manage subscriptions." />
      {isLoading ? (
        <RowSkeleton />
      ) : students.length === 0 ? (
        <EmptyState icon={Users} title="No students yet" />
      ) : (
        <div className="space-y-3">
          {students.map((student) => (
            <Card
              key={student.id}
              className="glass-panel flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{student.full_name || "Unnamed"}</p>
                <p className="text-muted-foreground truncate text-xs">
                  {student.email} · joined {formatDate(student.created_at)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={student.status} />
                <StatusBadge status={effectiveSubscriptionStatus(student.subscription)} />
                {student.status !== "active" && (
                  <Button size="sm" onClick={() => void setStatus(student.id, "active")}>
                    Approve
                  </Button>
                )}
                {student.status === "active" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => void setStatus(student.id, "suspended")}
                  >
                    Suspend
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => void renew(student.id)}>
                  Renew
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
