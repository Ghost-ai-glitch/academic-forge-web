import { createFileRoute } from "@tanstack/react-router";
import { Library, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { CardSkeletonGrid, EmptyState } from "@/components/loaders";
import { MaterialCard } from "@/components/material-card";
import { PageHeader } from "@/components/page-header";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMaterials } from "@/lib/data";
import { CATEGORIES, matchesSearch } from "@/lib/educore";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/_app/library")({
  head: () => ({
    meta: [
      { title: "Library — EduCore" },
      {
        name: "description",
        content: "Browse notes, past papers, assignments, resources and videos.",
      },
      { property: "og:title", content: "Library — EduCore" },
      { property: "og:description", content: "Your complete EduCore study library." },
    ],
  }),
  component: LibraryPage,
});

function LibraryPage() {
  const { canAccessLibrary } = useSession();
  const { data, isLoading } = useMaterials(canAccessLibrary);
  const [term, setTerm] = useState("");
  const [category, setCategory] = useState("all");

  const filtered = useMemo(() => {
    return (data ?? []).filter(
      (m) => (category === "all" || m.category === category) && matchesSearch(m, term),
    );
  }, [data, term, category]);

  return (
    <>
      <PageHeader
        title="Study library"
        description="Search by title, subject, grade, year or tag."
      />

      <div className="space-y-4">
        <div className="relative max-w-md">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search materials…"
            className="pl-9"
            maxLength={80}
            aria-label="Search materials"
          />
        </div>

        <Tabs value={category} onValueChange={setCategory}>
          <TabsList className="flex-wrap">
            <TabsTrigger value="all">All</TabsTrigger>
            {CATEGORIES.map((c) => (
              <TabsTrigger key={c.value} value={c.value}>
                {c.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {isLoading ? (
        <CardSkeletonGrid />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Library}
          title={canAccessLibrary ? "No matching materials" : "Library locked"}
          description={
            canAccessLibrary
              ? "Try a different search term or category."
              : "Your account needs approval and an active subscription to view files."
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((material) => (
            <MaterialCard key={material.id} material={material} locked={!canAccessLibrary} />
          ))}
        </div>
      )}
    </>
  );
}
