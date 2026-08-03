import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({
    meta: [
      { title: "Profile — EduCore" },
      { name: "description", content: "Update your EduCore contact details and password." },
      { property: "og:title", content: "Profile — EduCore" },
      { property: "og:description", content: "Manage your EduCore account details." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { profile, user, isAdmin, refresh } = useSession();
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [grade, setGrade] = useState(profile?.grade ?? "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    if (fullName.trim().length < 2) {
      toast.error("Enter your full name");
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: fullName.trim().slice(0, 80),
        phone: phone.trim().slice(0, 30) || null,
        grade: grade.trim().slice(0, 30) || null,
      })
      .eq("id", user?.id ?? "");
    setBusy(false);
    if (error) {
      toast.error("Could not save", { description: error.message });
      return;
    }
    await refresh();
    toast.success("Profile updated");
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < 8) {
      toast.error("Use at least 8 characters");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error("Could not update password", { description: error.message });
      return;
    }
    setPassword("");
    toast.success("Password updated");
  }

  return (
    <>
      <PageHeader
        title="Profile"
        description="Keep your details current so your tutor can reach you."
        actions={
          <div className="flex items-center gap-2">
            <StatusBadge status={profile?.status ?? "pending"} />
            {isAdmin && <StatusBadge status="active" label="Administrator" />}
          </div>
        }
      />

      <div className="grid max-w-4xl gap-6 lg:grid-cols-2">
        <Card className="glass-panel gap-4 rounded-2xl p-6">
          <h2 className="text-base font-semibold">Personal details</h2>
          <form className="space-y-4" onSubmit={saveProfile}>
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={80}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email-display">Email</Label>
              <Input id="email-display" value={user?.email ?? ""} disabled />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="grade">Grade</Label>
                <Input
                  id="grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  maxLength={30}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  maxLength={30}
                />
              </div>
            </div>
            <Button type="submit" disabled={busy}>
              Save changes
            </Button>
          </form>
        </Card>

        <Card className="glass-panel h-fit gap-4 rounded-2xl p-6">
          <h2 className="text-base font-semibold">Change password</h2>
          <form className="space-y-4" onSubmit={changePassword}>
            <div className="space-y-1.5">
              <Label htmlFor="new-password">New password</Label>
              <Input
                id="new-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                maxLength={128}
                placeholder="At least 8 characters"
              />
            </div>
            <Button type="submit" variant="outline" disabled={busy}>
              Update password
            </Button>
          </form>
        </Card>
      </div>
    </>
  );
}
