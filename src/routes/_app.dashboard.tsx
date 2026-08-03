import { Link, createFileRoute } from "@tanstack/react-router";
import {
  BellRing,
  BookOpen,
  CalendarClock,
  ClipboardList,
  Clock3,
  FileText,
  Library,
  ShieldAlert,
} from "lucide-react";

import { CardSkeletonGrid, EmptyState } from "@/components/loaders";
import { MaterialCard } from "@/components/material-card";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { categoryCount, useAnnouncements, useMaterials } from "@/lib/data";
import { daysUntil, effectiveSubscriptionStatus, formatDate } from "@/lib/educore";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — EduCore" },
      { name: "description", content: "Your EduCore study overview, latest files and updates." },
      { property: "og:title", content: "Dashboard — EduCore" },
      { property: "og:description", content: "Your study overview at a glance." },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const { profile, subscription, canAccessLibrary, isAdmin } = useSession();
  const materials = useMaterials(canAccessLibrary);
  const announcements = useAnnouncements();

  const status = effectiveSubscriptionStatus(subscription);
  const remaining = daysUntil(subscription?.expiry_date ?? null);
  const list = materials.data ?? [];
  const recent = list.slice(0, 3);
  const pinned = (announcements.data ?? []).filter((a) => a.pinned).slice(0, 2);

  return (
    <>
      <PageHeader
        title={`Hello, ${profile?.full_name?.split(" ")[0] ?? "there"}`}
        description="Here is what is new in your study library today."
        actions={
          <Button asChild>
            <Link to="/library">
              <Library className="size-4" /> Open library
            </Link>
          </Button>
        }
      />

      {!canAccessLibrary && (
        <Alert className="glass-panel border-warning/30 rounded-2xl">
          <ShieldAlert className="size-4" />
          <AlertTitle>
            {profile?.status === "pending"
              ? "Your account is awaiting approval"
              : "Your subscription is not active"}
          </AlertTitle>
          <AlertDescription>
            {profile?.status === "pending"
              ? "An administrator will approve your account shortly. You will get full access to files as soon as that happens."
              : "Renew your subscription to unlock downloads. Visit the subscription page for details."}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Notes"
          value={categoryCount(list, "notes")}
          icon={FileText}
          loading={materials.isLoading}
        />
        <StatCard
          label="Past papers"
          value={categoryCount(list, "pastpapers")}
          icon={ClipboardList}
          tone="success"
          loading={materials.isLoading}
        />
        <StatCard
          label="Assignments"
          value={categoryCount(list, "assignments")}
          icon={BookOpen}
          tone="warning"
          loading={materials.isLoading}
        />
        <StatCard
          label="Subscription"
          value={status === "active" ? "Active" : status === "expired" ? "Expired" : "Suspended"}
          icon={CalendarClock}
          tone={status === "active" ? "success" : "destructive"}
          hint={
            subscription?.expiry_date
              ? remaining !== null && remaining >= 0
                ? `${remaining} days left · ${formatDate(subscription.expiry_date)}`
                : `Ended ${formatDate(subscription.expiry_date)}`
              : "No end date set"
          }
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Latest uploads</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/library">View all</Link>
            </Button>
          </div>
          {materials.isLoading ? (
            <CardSkeletonGrid count={2} />
          ) : recent.length === 0 ? (
            <EmptyState
              icon={Library}
              title="No materials yet"
              description={
                canAccessLibrary
                  ? "New notes and papers will appear here as soon as they are uploaded."
                  : "Materials unlock once your account is approved and your subscription is active."
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {recent.map((material) => (
                <MaterialCard key={material.id} material={material} locked={!canAccessLibrary} />
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Announcements</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/announcements">All</Link>
            </Button>
          </div>
          {pinned.length === 0 ? (
            <EmptyState
              icon={BellRing}
              title="Nothing pinned"
              description="Important class updates will show up here."
            />
          ) : (
            pinned.map((item) => (
              <Card key={item.id} className="glass-panel gap-2 rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="truncate text-sm font-semibold">{item.title}</h3>
                  <StatusBadge status="active" label="Pinned" />
                </div>
                <p className="text-muted-foreground line-clamp-3 text-sm whitespace-pre-line">
                  {item.body}
                </p>
                <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                  <Clock3 className="size-3.5" aria-hidden /> {formatDate(item.created_at)}
                </p>
              </Card>
            ))
          )}
          {isAdmin && (
            <Card className="glass-panel gap-2 rounded-2xl p-5">
              <h3 className="text-sm font-semibold">Administrator tools</h3>
              <p className="text-muted-foreground text-sm">
                Manage students, upload materials and publish announcements.
              </p>
              <Button asChild size="sm" className="mt-1 w-fit">
                <Link to="/admin">Open dashboard</Link>
              </Button>
            </Card>
          )}
        </section>
      </div>
    </>
  );
}
