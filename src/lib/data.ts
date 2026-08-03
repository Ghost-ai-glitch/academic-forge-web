import { useQuery } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type {
  ActivityLog,
  Announcement,
  Material,
  MaterialCategory,
  Profile,
  Subscription,
} from "@/lib/educore";

/* ------------------------------------------------------------------ *
 * Read hooks. Row-level security decides what each role actually sees, *
 * so the same hook is safe for students and administrators alike.      *
 * ------------------------------------------------------------------ */

export const queryKeys = {
  materials: ["materials"] as const,
  announcements: ["announcements"] as const,
  students: ["students"] as const,
  subscriptions: ["subscriptions"] as const,
  logs: ["activity-logs"] as const,
};

export function useMaterials(enabled = true) {
  return useQuery({
    queryKey: queryKeys.materials,
    enabled,
    queryFn: async (): Promise<Material[]> => {
      const { data, error } = await supabase
        .from("materials")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Material[];
    },
  });
}

export function useAnnouncements() {
  return useQuery({
    queryKey: queryKeys.announcements,
    queryFn: async (): Promise<Announcement[]> => {
      const { data, error } = await supabase
        .from("announcements")
        .select("*")
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Announcement[];
    },
  });
}

export interface StudentRecord extends Profile {
  subscription: Subscription | null;
  roles: string[];
}

export function useStudents(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.students,
    enabled,
    queryFn: async (): Promise<StudentRecord[]> => {
      const [profilesRes, subsRes, rolesRes] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("subscriptions").select("*"),
        supabase.from("user_roles").select("user_id, role"),
      ]);
      if (profilesRes.error) throw profilesRes.error;
      if (subsRes.error) throw subsRes.error;

      const subs = new Map((subsRes.data ?? []).map((s) => [s.user_id, s as Subscription]));
      const roles = new Map<string, string[]>();
      (rolesRes.data ?? []).forEach((r) => {
        roles.set(r.user_id, [...(roles.get(r.user_id) ?? []), r.role]);
      });

      return (profilesRes.data ?? []).map((p) => ({
        ...(p as Profile),
        subscription: subs.get(p.id) ?? null,
        roles: roles.get(p.id) ?? [],
      }));
    },
  });
}

export function useActivityLogs(enabled: boolean, limit = 12) {
  return useQuery({
    queryKey: [...queryKeys.logs, limit],
    enabled,
    queryFn: async (): Promise<ActivityLog[]> => {
      const { data, error } = await supabase
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as ActivityLog[];
    },
  });
}

/* ------------------------------------------------------------------ *
 * File access. Storage rules only issue links to administrators and    *
 * approved students with a live subscription.                          *
 * ------------------------------------------------------------------ */

export async function createSignedUrl(path: string, download = false): Promise<string> {
  const { data, error } = await supabase.storage
    .from("materials")
    .createSignedUrl(path, 60 * 10, download ? { download: true } : undefined);
  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? "You do not have access to this file");
  }
  return data.signedUrl;
}

export async function registerDownload(materialId: string): Promise<void> {
  await supabase.rpc("increment_download", { _material_id: materialId });
}

export async function writeLog(action: string, detail: string): Promise<void> {
  await supabase.rpc("log_activity", { _action: action, _detail: detail });
}

/* ------------------------------------------------------------------ *
 * Recently viewed — a lightweight per-browser list of opened files.    *
 * ------------------------------------------------------------------ */

const RECENT_KEY = "educore-recent";

export function pushRecent(materialId: string): void {
  if (typeof window === "undefined") return;
  const current = readRecent().filter((id) => id !== materialId);
  window.localStorage.setItem(RECENT_KEY, JSON.stringify([materialId, ...current].slice(0, 8)));
}

export function readRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed.filter((v) => typeof v === "string") as string[]) : [];
  } catch {
    return [];
  }
}

export function categoryCount(materials: Material[], category: MaterialCategory): number {
  return materials.filter((m) => m.category === category).length;
}
