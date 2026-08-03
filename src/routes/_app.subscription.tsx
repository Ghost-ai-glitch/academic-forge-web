import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, CheckCircle2 } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Card } from "@/components/ui/card";
import { daysUntil, effectiveSubscriptionStatus, formatDate } from "@/lib/educore";
import { useSession } from "@/lib/session";

export const Route = createFileRoute("/_app/subscription")({
  head: () => ({
    meta: [
      { title: "Subscription — EduCore" },
      { name: "description", content: "Check your EduCore subscription status and renewal date." },
      { property: "og:title", content: "Subscription — EduCore" },
      { property: "og:description", content: "Your plan, status and renewal date." },
    ],
  }),
  component: SubscriptionPage,
});

function SubscriptionPage() {
  const { subscription, profile } = useSession();
  const status = effectiveSubscriptionStatus(subscription);
  const remaining = daysUntil(subscription?.expiry_date ?? null);

  return (
    <>
      <PageHeader title="Subscription" description="Your access plan and renewal details." />

      <Card className="glass-panel animate-rise max-w-2xl gap-5 rounded-2xl p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Current plan
            </p>
            <p className="font-display text-2xl font-bold capitalize">
              {subscription?.plan ?? "Standard"}
            </p>
          </div>
          <StatusBadge status={status} />
        </div>

        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-xs">Account status</dt>
            <dd className="text-sm font-medium capitalize">{profile?.status ?? "pending"}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs">Renewal date</dt>
            <dd className="text-sm font-medium">
              {subscription?.expiry_date ? formatDate(subscription.expiry_date) : "Not set"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs">Days remaining</dt>
            <dd className="text-sm font-medium">
              {remaining !== null && remaining >= 0 ? `${remaining} days` : "—"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs">Started</dt>
            <dd className="text-sm font-medium">{formatDate(subscription?.created_at)}</dd>
          </div>
        </dl>

        <p className="text-muted-foreground flex items-start gap-2 text-sm">
          {status === "active" ? (
            <CheckCircle2 className="text-success mt-0.5 size-4 shrink-0" aria-hidden />
          ) : (
            <CalendarClock className="text-warning mt-0.5 size-4 shrink-0" aria-hidden />
          )}
          {status === "active"
            ? "Your subscription is active — every file in the library is available to you."
            : "Contact your tutor to renew. Access to downloads resumes as soon as your subscription is reactivated."}
        </p>
      </Card>
    </>
  );
}
