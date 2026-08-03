import { Link, createFileRoute } from "@tanstack/react-router";
import { Library, Megaphone, ShieldCheck, Users } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useActivityLogs, useAnnouncements, useMaterials, useStudents } from "@/lib/data";
import { formatDate } from "@/lib/educore";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/_app/admin/")({
  head: () => ({
    meta: [
      { title: "Admin overview — EduCore" },
      { name: "description", content: "Manage students, materials and announcements." },
      { property: "og:title", content: "Admin overview — EduCore" },
      { property: "og:description", content: "EduCore administrator dashboard." },
    ],
  }),
  component: AdminOverview,
});

function AdminOverview() {
  const { isAdmin } = useSession();
  const students = useStudents(isAdmin);
  const materials = useMaterials(true);
  const announcements = useAnnouncements();
  const logs = useActivityLogs(isAdmin);

  if (!isAdmin) {
    return (
      <PageHeader
        title="Administrators only"
        description="You do not have permission to view this area."
      />
    );
  }

  const list = students.data ?? [];

  return (
    <>
      <PageHeader
        title="Administrator overview"
        description="A snapshot of your platform activity."
        actions={
          <Button asChild>
            <Link to="/admin/materials">
              <Library className="size-4" /> Upload material
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Students"
          value={list.length}
          icon={Users}
          loading={students.isLoading}
          hint={`${list.filter((s) => s.status === "pending").length} awaiting approval`}
        />
        <StatCard
          label="Active accounts"
          value={list.filter((s) => s.status === "active").length}
          icon={ShieldCheck}
          tone="success"
          loading={students.isLoading}
        />
        <StatCard
          label="Materials"
          value={(materials.data ?? []).length}
          icon={Library}
          tone="warning"
          loading={materials.isLoading}
        />
        <StatCard
          label="Announcements"
          value={(announcements.data ?? []).length}
          icon={Megaphone}
          loading={announcements.isLoading}
        />
      </div>

      <Card className="glass-panel gap-3 rounded-2xl p-6">
        <h2 className="text-base font-semibold">Recent activity</h2>
        {(logs.data ?? []).length === 0 ? (
          <p className="text-muted-foreground text-sm">No recorded activity yet.</p>
        ) : (
          <ul className="divide-border divide-y">
            {(logs.data ?? []).map((log) => (
              <li key={log.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="truncate">
                  <span className="font-medium capitalize">{log.action.replace(/_/g, " ")}</span>
                  {log.detail && <span className="text-muted-foreground"> — {log.detail}</span>}
                </span>
                <span className="text-muted-foreground shrink-0 text-xs">
                  {formatDate(log.created_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
