import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Megaphone, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState, RowSkeleton } from "@/components/loaders";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { queryKeys, useAnnouncements, writeLog } from "@/lib/data";
import { formatDate } from "@/lib/educore";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/_app/admin/announcements")({
  head: () => ({
    meta: [
      { title: "Announcements — EduCore admin" },
      { name: "description", content: "Publish updates for your students." },
      { property: "og:title", content: "Announcements — EduCore admin" },
      { property: "og:description", content: "Publish and pin class updates." },
    ],
  }),
  component: AdminAnnouncements,
});

function AdminAnnouncements() {
  const { isAdmin, user } = useSession();
  const { data, isLoading } = useAnnouncements();
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const [busy, setBusy] = useState(false);

  async function publish(event: React.FormEvent) {
    event.preventDefault();
    if (title.trim().length < 2 || body.trim().length < 2) {
      toast.error("Add a title and a message");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("announcements").insert({
      title: title.trim().slice(0, 120),
      body: body.trim().slice(0, 2000),
      pinned,
      created_by: user?.id ?? null,
    });
    setBusy(false);
    if (error) {
      toast.error("Could not publish", { description: error.message });
      return;
    }
    await writeLog("announcement_published", title.trim().slice(0, 120));
    await queryClient.invalidateQueries({ queryKey: queryKeys.announcements });
    setTitle("");
    setBody("");
    setPinned(false);
    toast.success("Announcement published");
  }

  async function remove(id: string) {
    const { error } = await supabase.from("announcements").delete().eq("id", id);
    if (error) {
      toast.error("Delete failed", { description: error.message });
      return;
    }
    await queryClient.invalidateQueries({ queryKey: queryKeys.announcements });
    toast.success("Announcement removed");
  }

  if (!isAdmin) {
    return <PageHeader title="Administrators only" description="You cannot view this page." />;
  }

  const items = data ?? [];

  return (
    <>
      <PageHeader title="Announcements" description="Share updates with every student." />

      <Card className="glass-panel gap-4 rounded-2xl p-6">
        <form className="space-y-4" onSubmit={publish}>
          <div className="space-y-1.5">
            <Label htmlFor="a-title">Title</Label>
            <Input
              id="a-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="a-body">Message</Label>
            <Textarea
              id="a-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              maxLength={2000}
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <Switch id="a-pinned" checked={pinned} onCheckedChange={setPinned} />
            <Label htmlFor="a-pinned">Pin to the top</Label>
          </div>
          <Button type="submit" disabled={busy}>
            <Megaphone className="size-4" /> Publish
          </Button>
        </form>
      </Card>

      {isLoading ? (
        <RowSkeleton />
      ) : items.length === 0 ? (
        <EmptyState icon={Megaphone} title="No announcements yet" />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card
              key={item.id}
              className="glass-panel flex-row items-start justify-between gap-3 rounded-2xl p-5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{item.title}</p>
                <p className="text-muted-foreground line-clamp-2 text-xs whitespace-pre-line">
                  {item.body}
                </p>
                <p className="text-muted-foreground mt-1 text-xs">{formatDate(item.created_at)}</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => void remove(item.id)}
                aria-label={`Delete ${item.title}`}
              >
                <Trash2 className="size-4" />
              </Button>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
