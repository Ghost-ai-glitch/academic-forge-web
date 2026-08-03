import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Library, Trash2, UploadCloud } from "lucide-react";
import { useState } from "react";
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

export const Route = createFileRoute("/_app/admin/materials")({
  head: () => ({
    meta: [
      { title: "Materials — EduCore admin" },
      { name: "description", content: "Upload and manage study materials." },
      { property: "og:title", content: "Materials — EduCore admin" },
      { property: "og:description", content: "Upload notes, papers and assignments." },
    ],
  }),
  component: AdminMaterials,
});

function AdminMaterials() {
  const { isAdmin, user } = useSession();
  const { data, isLoading } = useMaterials(true);
  const queryClient = useQueryClient();

  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [grade, setGrade] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<MaterialCategory>("notes");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function upload(event: React.FormEvent) {
    event.preventDefault();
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
    const path = `${category}/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage.from("materials").upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });
    if (uploadError) {
      setBusy(false);
      toast.error("Upload failed", { description: uploadError.message });
      return;
    }

    const { error } = await supabase.from("materials").insert({
      title: title.trim().slice(0, 120),
      subject: subject.trim().slice(0, 60),
      grade: grade.trim().slice(0, 30),
      description: description.trim().slice(0, 600),
      category,
      storage_path: path,
      file_type: ext,
      file_size: file.size,
      uploaded_by: user?.id ?? null,
    });
    setBusy(false);
    if (error) {
      toast.error("Could not save the material", { description: error.message });
      return;
    }
    await writeLog("material_uploaded", title.trim().slice(0, 120));
    await queryClient.invalidateQueries({ queryKey: queryKeys.materials });
    setTitle("");
    setSubject("");
    setGrade("");
    setDescription("");
    setFile(null);
    toast.success("Material published");
  }

  async function remove(id: string, path: string) {
    await supabase.storage.from("materials").remove([path]);
    const { error } = await supabase.from("materials").delete().eq("id", id);
    if (error) {
      toast.error("Delete failed", { description: error.message });
      return;
    }
    await queryClient.invalidateQueries({ queryKey: queryKeys.materials });
    toast.success("Material removed");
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
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              required
            />
            <p className="text-muted-foreground text-xs">
              Max {formatBytes(MAX_UPLOAD_BYTES)} · {ALLOWED_EXTENSIONS.join(", ")}
            </p>
          </div>
          <Button type="submit" disabled={busy} className="w-fit">
            <UploadCloud className="size-4" /> Publish material
          </Button>
        </form>
      </Card>

      {isLoading ? (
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
                onClick={() => void remove(m.id, m.storage_path)}
                aria-label={`Delete ${m.title}`}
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
