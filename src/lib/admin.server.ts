/**
 * Server-only helpers for privileged administrator operations.
 * Never imported from client code — only from `*.functions.ts` handlers.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

/** Throws unless the calling user holds the admin role (checked as the user, under RLS). */
export async function assertAdmin(supabase: SupabaseClient, userId: string): Promise<void> {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error || !data) throw new Error("Forbidden: administrator role required");
}

export function assertStrongPassword(password: string): void {
  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password must be at least 8 characters");
  }
  if (password.length > 128) throw new Error("Password is too long");
}

export function assertUuid(value: string): void {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
    throw new Error("Invalid identifier");
  }
}
