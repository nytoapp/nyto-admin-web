"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ModuleHero } from "@/components/ui/ModuleShell";
import { EmptyState, ErrorBanner, Skeleton } from "@/components/ui/Page";
import { getAdminMeetup } from "@/lib/api/meetups";
import { useAdminResource } from "@/lib/hooks/useAdminResource";
import { useAuth } from "@/providers/auth-provider";

export default function MeetupDetailPage() {
  const params = useParams();
  const id = String(params.id ?? "");
  const { mockMode } = useAuth();

  const { data, loading, error } = useAdminResource(
    !mockMode && Boolean(id),
    async (token) => {
      const res = await getAdminMeetup(token, id);
      return res.meetup;
    },
    [id],
  );

  if (mockMode) {
    return (
      <EmptyState
        title="Live mode required"
        description="Meetup detail needs live auth against the API."
      />
    );
  }

  if (loading && !data) return <Skeleton className="h-40" />;
  if (error) return <ErrorBanner message={error} />;
  if (!data) {
    return (
      <EmptyState title="Not found" description="Meetup missing." />
    );
  }

  const regs = (data.registrations as Array<Record<string, unknown>>) ?? [];

  return (
    <div className="space-y-6">
      <ModuleHero
        eyebrow="Meetup"
        title={String(data.title)}
        description={`${String(data.kind)} · ${String(data.status)} · ${String(data.publicLocation)}`}
      />
      <p className="text-[13px] text-text-muted">
        Exact location: {String(data.exactLocation ?? "—")}
      </p>
      <Link href="/meetups" className="text-[13px] font-semibold text-accent">
        ← Back to meetups
      </Link>

      <div className="overflow-hidden rounded-2xl border border-border">
        <div className="border-b border-border-subtle px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-text-faint">
          Attendees ({regs.length})
        </div>
        <ul className="divide-y divide-border-subtle">
          {regs.length === 0 ? (
            <li className="px-5 py-4 text-[13px] text-text-muted">
              No registrations yet.
            </li>
          ) : (
            regs.map((r) => {
              const user = r.user as Record<string, unknown> | undefined;
              return (
                <li key={String(r.id)} className="px-5 py-3 text-[13px]">
                  <span className="font-semibold text-ink">
                    {String(user?.fullName || user?.firstName || "Guest")}
                  </span>
                  <span className="text-text-faint">
                    {" "}
                    · {String(r.status)}
                    {r.checkInCode ? ` · ${String(r.checkInCode)}` : ""}
                  </span>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
