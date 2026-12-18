import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Library, Trash2, UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { EmptyState, RowSkeleton } from "@/components/loaders";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { queryKeys, useMaterials, writeLog } from "@/lib/data";
import {
  ALLOWED_EXTENSIONS,
  CATEGORIES,
  MAX_UPLOAD_BYTES,
  fileExtension,
  formatBytes,
  sanitizeFileName,
} from "@/lib/educore";
import type { MaterialCategory } from "@/lib/educore";
import { useSession } from "@/lib/session";
import { publishMaterial, removeMaterial } from "@/lib/material-operations";

export const Route = createFileRoute("/_app/admin/materials")({
  head: () => ({
    meta: [
      { title: "Materials — EduCore admin" },
      { name: "description", content: "Upload and manage study materials." },
      { property: "og:title", content: "Materials — EduCore admin" },
      { property: "og:description", content: "Upload notes, papers and assignments." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminMaterials,
});

function AdminMaterials() {
  const { isAdmin, user } = useSession();
  const { data, isLoading, error: listError, refetch } = useMaterials(isAdmin);
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<MaterialCategory>("notes");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function upload(event: React.FormEvent) {
    event.preventDefault();
    if (!isAdmin || !user || busy) return;
    if (!file) {
      toast.error("Choose a file to upload");
      return;
    }
    if (title.trim().length < 2) {
      toast.error("Enter a title");
      return;
    }
    const ext = fileExtension(file.name);
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      toast.error("File type not allowed", { description: `Allowed: ${ALLOWED_EXTENSIONS.join(", ")}` });
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("File is too large", { description: `Maximum ${formatBytes(MAX_UPLOAD_BYTES)}` });
      return;
    }

    setBusy(true);
    const safeName = sanitizeFileName(file.name);
    const path = `${category}/${crypto.randomUUID()}-${safeName}`;
    try {
      await publishMaterial({
        upload: async () => {
          const { error } = await supabase.storage.from("materials").upload(path, file, { cacheControl: "3600", upsert: false });
          if (error) throw error;
        },
        save: async () => {
          const { data: saved, error } = await supabase.from("materials").insert({
            title: title.trim().slice(0, 120), subject: subject.trim().slice(0, 60),
            grade: grade.trim().slice(0, 30), description: description.trim().slice(0, 600),
            category, storage_path: path, file_type: ext, file_size: file.size, uploaded_by: user.id,
          }).select("id").single();
          if (error) throw error;
          if (!saved) throw new Error("The material was not saved. Please try again.");
        },
        cleanup: async () => {
          const { error } = await supabase.storage.from("materials").remove([path]);
          if (error) throw error;
        },
      });
      toast.success("Material published");
      setTitle(""); setSubject(""); setGrade(""); setDescription(""); setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      await queryClient.invalidateQueries({ queryKey: queryKeys.materials });
      await writeLog("material_uploaded", title.trim().slice(0, 120));
    } catch (error) {
      toast.error("Could not publish material", { description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string, path: string) {
    if (!isAdmin || removing || !window.confirm("Remove this material and its file permanently?")) return;
    setRemoving(id);
    try {
      await removeMaterial({
        removeFile: async () => {
          const { error } = await supabase.storage.from("materials").remove([path]);
          if (error) throw error;
        },
        removeRecord: async () => {
          const { data: deleted, error } = await supabase.from("materials").delete().eq("id", id).select("id");
          if (error) throw error;
          if (!deleted?.length) throw new Error("The material could not be removed. Please check your administrator access.");
        },
      });
      await queryClient.invalidateQueries({ queryKey: queryKeys.materials });
      toast.success("Material removed");
    } catch (error) {
      toast.error("Could not remove material", { description: error instanceof Error ? error.message : "Please try again." });
    } finally {
      setRemoving(null);
    }
  }

  if (!isAdmin) {
    return <PageHeader title="Administrators only" description="You cannot view this page." />;
  }

  const materials = data ?? [];

  return (
    <>
      <PageHeader title="Materials" description="Upload files and manage the library." />

      <Card className="glass-panel gap-4 rounded-2xl p-6">
        <h2 className="text-base font-semibold">Upload new material</h2>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={upload}>
          <div className="space-y-1.5">
            <Label htmlFor="m-title">Title</Label>
            <Input
              id="m-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-subject">Subject</Label>
            <Input
              id="m-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={60}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-grade">Grade</Label>
            <Input
              id="m-grade"
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              maxLength={30}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="m-category">Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as MaterialCategory)}>
              <SelectTrigger id="m-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c.value} value={c.value}>
                    {c.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="m-desc">Description</Label>
            <Textarea
              id="m-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={600}
              rows={3}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="m-file">File</Label>
            <Input
              id="m-file"
              ref={fileInput}
              type="file"
              accept={ALLOWED_EXTENSIONS.map((ext) => `.${ext}`).join(",")}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              required
            />
            <p className="text-muted-foreground text-xs">
              Max {formatBytes(MAX_UPLOAD_BYTES)} · {ALLOWED_EXTENSIONS.join(", ")}
            </p>
          </div>
          <Button type="submit" disabled={busy} className="w-fit">
            <UploadCloud className="size-4" /> {busy ? "Publishing…" : "Publish material"}
          </Button>
        </form>
      </Card>

      {listError ? (
        <Card role="alert" className="rounded-2xl p-5">
          <p>Could not load materials. Please try again.</p>
          <Button variant="outline" onClick={() => void refetch()}>Retry</Button>
        </Card>
      ) : isLoading ? (
        <RowSkeleton />
      ) : materials.length === 0 ? (
        <EmptyState icon={Library} title="No materials uploaded yet" />
      ) : (
        <div className="space-y-3">
          {materials.map((m) => (
            <Card
              key={m.id}
              className="glass-panel flex-row items-center justify-between gap-3 rounded-2xl p-5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{m.title}</p>
                <p className="text-muted-foreground truncate text-xs">
                  {m.category} · {formatBytes(m.file_size)} · {m.downloads} downloads
                </p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                disabled={removing !== null}
                onClick={() => void remove(m.id, m.storage_path)}
                aria-label={`Delete ${m.title}`}
              >
                <Trash2 className="size-4" /> {removing === m.id ? "Removing…" : "Remove"}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
