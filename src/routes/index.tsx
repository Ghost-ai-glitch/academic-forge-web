import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  BellRing,
  BookOpen,
  ClipboardList,
  FileText,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WaitingRoom } from "@/components/waiting-room";
import { FullPageLoader } from "@/components/loaders";
import { useSession } from "@/lib/session";
import { canEnterWorkspace } from "@/lib/approval";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { application?: "submitted" } =>
    search["application"] === "submitted" ? { application: "submitted" } : {},
  head: () => ({
    meta: [
      { title: "EduCore — Secure tutoring platform for students & tutors" },
      {
        name: "description",
        content:
          "Share notes, past papers, assignments and announcements with your students. Subscription-controlled access, admin dashboard and a private file library.",
      },
      { property: "og:title", content: "EduCore — Secure tutoring platform for students & tutors" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      {
        property: "og:description",
        content:
          "Share notes, past papers, assignments and announcements with your students. Subscription-controlled access, admin dashboard and a private file library.",
      },
    ],
  }),
  component: Landing,
});

const FEATURES = [
  {
    icon: BookOpen,
    title: "Organised study library",
    body: "Notes, past papers, assignments, resources and videos filtered by subject, grade and year.",
  },
  {
    icon: Lock,
    title: "Subscription-gated files",
    body: "Every download is issued through short-lived signed links, only for approved and paid students.",
  },
  {
    icon: BellRing,
    title: "Announcements",
    body: "Pin class updates, deadlines and exam schedules so nobody misses the important things.",
  },
  {
    icon: Users,
    title: "Student management",
    body: "Approve sign-ups, suspend accounts, renew subscriptions and reset passwords in seconds.",
  },
  {
    icon: ShieldCheck,
    title: "Security first",
    body: "Hashed passwords, role-based permissions, validated inputs and sanitised uploads by default.",
  },
  {
    icon: ClipboardList,
    title: "Activity trail",
    body: "Logins, uploads and administrative actions are recorded for a clear audit history.",
  },
];

function Landing() {
  const { session, loading, profile, isAdmin } = useSession();
  const { application } = Route.useSearch();
  if (loading) return <FullPageLoader label="Checking your account" />;
  if (session && !canEnterWorkspace(isAdmin, profile?.status)) return <WaitingRoom />;

  return (
    <div className="bg-background relative min-h-screen">
      <div className="mesh-backdrop" aria-hidden />

      <header className="glass-panel sticky top-0 z-20 rounded-none border-x-0 border-t-0">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild variant="ghost" className="hidden sm:inline-flex">
              <Link to="/auth" search={{ mode: "signin" }}>
                Sign in
              </Link>
            </Button>
            <Button asChild>
              <Link to="/auth" search={{ mode: "signup" }}>
                Get started
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {application === "submitted" && !session && (
          <Card role="status" className="glass-panel mx-auto mt-6 max-w-xl gap-2 rounded-2xl p-6 text-center">
            <h2 className="text-lg font-semibold">Application submitted</h2>
            <p className="text-muted-foreground text-sm">Your account is awaiting administrator approval. If you receive an email confirmation link, confirm your email first. The study workspace stays locked until your application is approved.</p>
            <Button asChild variant="outline"><Link to="/auth" search={{ mode: "signin" }}>Sign in to check approval</Link></Button>
          </Card>
        )}
        <section className="mx-auto w-full max-w-6xl px-4 pt-16 pb-20 sm:px-6 lg:pt-24">
          <div className="animate-rise mx-auto max-w-3xl text-center">
            <span className="border-primary/25 bg-primary/10 text-primary inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold">
              <Sparkles className="size-3.5" aria-hidden />
              Built for tutors and their students
            </span>
            <h1 className="font-display mt-6 text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              One secure home for every <span className="text-gradient">study material</span> you
              share
            </h1>
            <p className="text-muted-foreground mx-auto mt-5 max-w-2xl text-base sm:text-lg">
              EduCore keeps notes, past papers and assignments behind a subscription wall, while
              giving you a complete dashboard to manage students, files and announcements.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="shadow-glow w-full sm:w-auto">
                <Link to="/auth" search={{ mode: "signup" }}>
                  Create a student account
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
                <Link to="/auth" search={{ mode: "signin" }}>
                  I already have an account
                </Link>
              </Button>
            </div>
          </div>

          <div className="mt-14 grid gap-3 sm:grid-cols-3">
            {[
              { icon: FileText, label: "Notes & summaries" },
              { icon: ClipboardList, label: "Past papers & memos" },
              { icon: BookOpen, label: "Assignments & videos" },
            ].map(({ icon: Icon, label }) => (
              <Card
                key={label}
                className="glass-panel hover-lift flex-row items-center gap-3 rounded-2xl px-5 py-4"
              >
                <span className="bg-primary/12 text-primary flex size-10 items-center justify-center rounded-xl">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="text-sm font-semibold">{label}</span>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
          <h2 className="font-display text-center text-2xl font-bold sm:text-3xl">
            Everything a tutoring practice needs
          </h2>
          <p className="text-muted-foreground mx-auto mt-3 max-w-xl text-center text-sm">
            Purpose-built workflows for both sides of the classroom.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body }) => (
              <Card key={title} className="glass-panel hover-lift gap-3 rounded-2xl p-6">
                <span className="bg-primary/12 text-primary flex size-11 items-center justify-center rounded-xl">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="text-base font-semibold">{title}</h3>
                <p className="text-muted-foreground text-sm">{body}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
          <Card className="gradient-brand shadow-glow items-center gap-4 rounded-3xl px-6 py-12 text-center">
            <h2 className="font-display text-primary-foreground text-2xl font-bold sm:text-3xl">
              Ready to open your classroom?
            </h2>
            <p className="text-primary-foreground/85 max-w-xl text-sm">
              Create your account in under a minute. The first account to register can claim
              administrator access and start uploading immediately.
            </p>
            <Button asChild size="lg" variant="secondary">
              <Link to="/auth" search={{ mode: "signup" }}>
                Get started free
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </Card>
        </section>
      </main>

      <footer className="border-border border-t py-8">
        <div className="text-muted-foreground mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm sm:flex-row sm:px-6">
          <Logo compact />
          <p>© {new Date().getFullYear()} EduCore. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
