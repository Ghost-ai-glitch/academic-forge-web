/**
 * Shared domain constants, types and pure helpers for EduCore.
 * Kept free of any backend/browser dependency so it can be imported anywhere.
 */

export type AccountStatus = "pending" | "active" | "suspended";
export type SubscriptionStatus = "active" | "expired" | "suspended";
export type MaterialCategory = "notes" | "pastpapers" | "assignments" | "resources" | "videos";
export type AppRole = "admin" | "student";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  grade: string | null;
  status: AccountStatus;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  status: SubscriptionStatus;
  expiry_date: string | null;
  plan: string;
  created_at: string;
  updated_at: string;
}

export interface Material {
  id: string;
  title: string;
  subject: string;
  grade: string;
  year: number | null;
  description: string;
  category: MaterialCategory;
  tags: string[];
  storage_path: string;
  file_type: string;
  file_size: number;
  downloads: number;
  uploaded_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  actor_id: string | null;
  actor_label: string;
  action: string;
  detail: string;
  created_at: string;
}

export const CATEGORIES: { value: MaterialCategory; label: string; blurb: string }[] = [
  { value: "notes", label: "Class Notes", blurb: "Lesson notes and summaries" },
  { value: "pastpapers", label: "Past Papers", blurb: "Exams and memos" },
  { value: "assignments", label: "Assignments", blurb: "Homework and projects" },
  { value: "resources", label: "Resources", blurb: "Extra study material" },
  { value: "videos", label: "Videos", blurb: "Recorded lessons" },
];

export const CATEGORY_LABEL: Record<MaterialCategory, string> = CATEGORIES.reduce(
  (acc, c) => ({ ...acc, [c.value]: c.label }),
  {} as Record<MaterialCategory, string>,
);

/** Upload restrictions enforced client-side and by bucket rules. */
export const MAX_UPLOAD_BYTES = 100 * 1024 * 1024; // 100 MB
export const ALLOWED_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
  "txt",
  "zip",
  "rar",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "mp4",
  "webm",
  "mov",
  "mp3",
];

export function fileExtension(name: string): string {
  const parts = name.split(".");
  return parts.length > 1 ? parts[parts.length - 1]!.toLowerCase() : "";
}

/**
 * Strips directory components and unsafe characters so a user-supplied
 * filename can never escape its category folder (directory traversal).
 */
export function sanitizeFileName(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "file";
  return (
    base
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^\.+/, "")
      .slice(0, 120) || "file"
  );
}

export function formatBytes(bytes: number): string {
  if (!bytes) return "—";
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(value >= 10 || i === 0 ? 0 : 1)} ${units[i]}`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "—";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

export function daysUntil(date: string | null): number | null {
  if (!date) return null;
  const target = new Date(`${date}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const diff = target.getTime() - new Date().setHours(0, 0, 0, 0);
  return Math.round(diff / 86_400_000);
}

/** Subscription is only usable when active and not past its expiry date. */
export function isSubscriptionUsable(sub: Subscription | null | undefined): boolean {
  if (!sub) return false;
  if (sub.status !== "active") return false;
  if (!sub.expiry_date) return true;
  return (daysUntil(sub.expiry_date) ?? -1) >= 0;
}

export function effectiveSubscriptionStatus(
  sub: Subscription | null | undefined,
): SubscriptionStatus {
  if (!sub) return "expired";
  if (sub.status === "suspended") return "suspended";
  return isSubscriptionUsable(sub) ? "active" : "expired";
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export interface PasswordCheck {
  ok: boolean;
  message: string;
  score: number;
}

export function checkPassword(password: string): PasswordCheck {
  const rules = [
    password.length >= 8,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
  ];
  const score = rules.filter(Boolean).length;
  if (password.length < 8) return { ok: false, message: "Use at least 8 characters", score };
  if (score < 3)
    return {
      ok: false,
      message: "Mix uppercase, lowercase and numbers",
      score,
    };
  return { ok: true, message: "Strong password", score };
}

/** Escapes text before it is rendered into any non-React context. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function matchesSearch(material: Material, term: string): boolean {
  const q = term.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    material.title,
    material.subject,
    material.grade,
    material.description,
    String(material.year ?? ""),
    CATEGORY_LABEL[material.category],
    material.tags.join(" "),
  ]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((token) => haystack.includes(token));
}
