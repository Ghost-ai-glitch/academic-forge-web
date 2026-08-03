import { createFileRoute } from "@tanstack/react-router";
import { BellRing, Pin } from "lucide-react";

import { EmptyState, RowSkeleton } from "@/components/loaders";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Card } from "@/components/ui/card";
import { useAnnouncements } from "@/lib/data";
import { formatDate } from "@/lib/educore";

export const Route = createFileRoute("/_app/announcements")({
  head: () => ({
    meta: [
      { title: "Announcements — EduCore" },
      { name: "description", content: "Class updates, deadlines and exam schedules." },
      { property: "og:title", content: "Announcements — EduCore" },
      { property: "og:description", content: "Stay up to date with your tutor's updates." },
    ],
  }),
  component: AnnouncementsPage,
});

function AnnouncementsPage() {
  const { data, isLoading } = useAnnouncements();
  const items = data ?? [];

  return (
    <>
      <PageHeader title="Announcements" description="Updates published by your tutors." />
      {isLoading ? (
        <RowSkeleton />
      ) : items.length === 0 ? (
        <EmptyState icon={BellRing} title="No announcements yet" />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <Card key={item.id} className="glass-panel animate-rise gap-2 rounded-2xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold">{item.title}</h2>
                {item.pinned && (
                  <span className="text-primary flex items-center gap-1 text-xs font-semibold">
                    <Pin className="size-3.5" aria-hidden /> Pinned
                  </span>
                )}
              </div>
              <p className="text-muted-foreground text-sm whitespace-pre-line">{item.body}</p>
              <p className="text-muted-foreground text-xs">{formatDate(item.created_at)}</p>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
