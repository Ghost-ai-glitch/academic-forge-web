import { Download, Eye, FileArchive, FileText, Film, Image as ImageIcon, Presentation } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { createSignedUrl, pushRecent, registerDownload } from "@/lib/data";
import type { Material } from "@/lib/educore";
import { CATEGORY_LABEL, formatBytes, formatDate } from "@/lib/educore";

function iconFor(type: string) {
  const t = type.toLowerCase();
  if (["mp4", "webm", "mov"].includes(t)) return Film;
  if (["ppt", "pptx"].includes(t)) return Presentation;
  if (["zip", "rar"].includes(t)) return FileArchive;
  if (["png", "jpg", "jpeg", "webp"].includes(t)) return ImageIcon;
  return FileText;
}

export function MaterialCard({
  material,
  locked,
  onOpened,
}: {
  material: Material;
  locked: boolean;
  onOpened?: () => void;
}) {
  const [busy, setBusy] = useState<"view" | "download" | null>(null);
  const Icon = iconFor(material.file_type);

  async function open(mode: "view" | "download") {
    if (locked) {
      toast.error("Your subscription is not active", {
        description: "Renew to unlock downloads and previews.",
      });
      return;
    }
    setBusy(mode);
    try {
      const url = await createSignedUrl(material.storage_path, mode === "download");
      pushRecent(material.id);
      if (mode === "download") await registerDownload(material.id);
      window.open(url, "_blank", "noopener,noreferrer");
      onOpened?.();
    } catch (error) {
      toast.error("Could not open the file", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <Card className="hover-lift glass-panel animate-rise flex h-full flex-col gap-4 rounded-2xl p-5">
      <div className="flex items-start gap-3">
        <span className="bg-primary/12 text-primary flex size-11 shrink-0 items-center justify-center rounded-xl">
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold" title={material.title}>
            {material.title}
          </h3>
          <p className="text-muted-foreground text-xs">
            {CATEGORY_LABEL[material.category]} · {material.file_type.toUpperCase() || "FILE"} ·{" "}
            {formatBytes(material.file_size)}
          </p>
        </div>
      </div>

      {material.description && (
        <p className="text-muted-foreground line-clamp-2 text-sm">{material.description}</p>
      )}

      <div className="flex flex-wrap gap-1.5">
        {material.subject && (
          <Badge variant="secondary" className="rounded-full text-xs">
            {material.subject}
          </Badge>
        )}
        {material.grade && (
          <Badge variant="secondary" className="rounded-full text-xs">
            Grade {material.grade}
          </Badge>
        )}
        {material.year && (
          <Badge variant="secondary" className="rounded-full text-xs">
            {material.year}
          </Badge>
        )}
        {material.tags.slice(0, 3).map((tag) => (
          <Badge key={tag} variant="outline" className="rounded-full text-xs">
            #{tag}
          </Badge>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <span className="text-muted-foreground text-xs">
          {formatDate(material.created_at)} · {material.downloads} downloads
        </span>
        <div className="flex gap-1.5">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => void open("view")}
            disabled={busy !== null}
            aria-label={`Preview ${material.title}`}
          >
            <Eye className="size-4" />
            <span className="sr-only sm:not-sr-only">Preview</span>
          </Button>
          <Button
            size="sm"
            onClick={() => void open("download")}
            disabled={busy !== null}
            aria-label={`Download ${material.title}`}
          >
            <Download className="size-4" />
            <span className="sr-only sm:not-sr-only">Get</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
