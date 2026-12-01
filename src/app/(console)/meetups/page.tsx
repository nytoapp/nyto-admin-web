"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { ModuleHero, ModulePill } from "@/components/ui/ModuleShell";
import { EmptyState, ErrorBanner, Skeleton } from "@/components/ui/Page";
import {
  createAdminMeetup,
  listAdminMeetups,
  listMeetupGroups,
  publishAdminMeetup,
  unpublishAdminMeetup,
} from "@/lib/api/meetups";
import { useAdminResource } from "@/lib/hooks/useAdminResource";
import { useAuth } from "@/providers/auth-provider";

type KindFilter = "all" | "FREE" | "PAID";
type StatusFilter = "all" | "DRAFT" | "PUBLISHED" | "UNPUBLISHED";

export default function MeetupsPage() {
  const { getToken, mockMode } = useAuth();
  const [kind, setKind] = useState<KindFilter>("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [groupId, setGroupId] = useState("");
  const [meetupKind, setMeetupKind] = useState<"FREE" | "PAID">("FREE");
  const [ticketAmount, setTicketAmount] = useState("0");
  const [publicLocation, setPublicLocation] = useState("Hyderabad");
  const [exactLocation, setExactLocation] = useState("");
  const [startsAt, setStartsAt] = useState("");
  const [creating, setCreating] = useState(false);

  const groupsRes = useAdminResource(!mockMode, async (token) => {
    const res = await listMeetupGroups(token);
    return res.groups;
  });

  const { data, loading, error, reload } = useAdminResource(
    !mockMode,
    async (token) => {
      const res = await listAdminMeetups(token, {
        kind: kind === "all" ? undefined : kind,
        status: status === "all" ? undefined : status,
      });
      return res.meetups;
    },
    [kind, status],
  );

  const groups = groupsRes.data ?? [];
  const meetups = data ?? [];

  const selectedGroupId = useMemo(() => {
    if (groupId) return groupId;
    return String(groups[0]?.id ?? "");
  }, [groupId, groups]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (mockMode) {
      setActionError("Create meetups in live auth mode.");
      return;
    }
    setCreating(true);
    setActionError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error("Session expired");
      if (!selectedGroupId) throw new Error("Create a group first");
      if (!startsAt) throw new Error("startsAt required");
      await createAdminMeetup(token, {
        groupId: selectedGroupId,
        kind: meetupKind,
        title,
        publicLocation,
        exactLocation: exactLocation || null,
        startsAt: new Date(startsAt).toISOString(),
        ticketAmount: meetupKind === "PAID" ? Number(ticketAmount || 0) : 0,
        capacity: 30,
      });
      setTitle("");
      setExactLocation("");
      await reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  async function togglePublish(id: string, published: boolean) {
    if (mockMode) return;
    setBusyId(id);
    setActionError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error("Session expired");
      if (published) await unpublishAdminMeetup(token, id);
      else await publishAdminMeetup(token, id);
      await reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <ModuleHero
        eyebrow="Operations"
        title="Meetups"
        description="Publish free RSVPs and ticketed hosted nights. Exact location is required before publish."
      />

      {(error || actionError) && (
        <ErrorBanner message={error || actionError || ""} />
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All kinds"],
            ["FREE", "Free"],
            ["PAID", "Paid"],
          ] as const
        ).map(([id, label]) => (
          <ModulePill
            key={id}
            active={kind === id}
            onClick={() => setKind(id)}
            label={label}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", "All status"],
            ["DRAFT", "Draft"],
            ["PUBLISHED", "Published"],
            ["UNPUBLISHED", "Unpublished"],
          ] as const
        ).map(([id, label]) => (
          <ModulePill
            key={id}
            active={status === id}
            onClick={() => setStatus(id)}
            label={label}
          />
        ))}
      </div>

      <form
        onSubmit={onCreate}
        className="space-y-3 rounded-2xl border border-border bg-bg-elevated p-4"
      >
        <p className="text-[13px] font-semibold text-ink">Create meetup</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <select
            className="h-10 rounded-xl border border-border bg-bg px-3 text-[13px]"
            value={selectedGroupId}
            onChange={(e) => setGroupId(e.target.value)}
          >
            {groups.map((g) => (
              <option key={String(g.id)} value={String(g.id)}>
                {String(g.name)}
              </option>
            ))}
          </select>
          <select
            className="h-10 rounded-xl border border-border bg-bg px-3 text-[13px]"
            value={meetupKind}
            onChange={(e) => setMeetupKind(e.target.value as "FREE" | "PAID")}
          >
            <option value="FREE">Free</option>
            <option value="PAID">Paid</option>
          </select>
          <Input
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            required
          />
          <Input
            placeholder="Public location"
            value={publicLocation}
            onChange={(e) => setPublicLocation(e.target.value)}
            required
          />
          <Input
            placeholder="Exact door location"
            value={exactLocation}
            onChange={(e) => setExactLocation(e.target.value)}
          />
          {meetupKind === "PAID" ? (
            <Input
              type="number"
              min={1}
              placeholder="Ticket INR"
              value={ticketAmount}
              onChange={(e) => setTicketAmount(e.target.value)}
            />
          ) : null}
        </div>
        <Button type="submit" disabled={creating}>
          {creating ? "Saving…" : "Save draft"}
        </Button>
      </form>

      {loading && !data ? (
        <Skeleton className="h-28" />
      ) : meetups.length === 0 ? (
        <EmptyState
          title="No meetups"
          description="Create a draft, set exact location, then publish."
        />
      ) : (
        <ul className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border">
          {meetups.map((m) => {
            const id = String(m.id);
            const published = String(m.status) === "PUBLISHED";
            return (
              <li
                key={id}
                className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <Link
                    href={`/meetups/${id}`}
                    className="text-[15px] font-semibold text-ink hover:underline"
                  >
                    {String(m.title)}
                  </Link>
                  <p className="mt-1 text-[12px] text-text-faint">
                    {String(m.kind)} · {String(m.status)} · seats{" "}
                    {String(m.seatsTaken ?? 0)}/{String(m.capacity ?? 0)}
                  </p>
                </div>
                <Button
                  variant={published ? "secondary" : "primary"}
                  disabled={busyId === id}
                  onClick={() => void togglePublish(id, published)}
                >
                  {busyId === id
                    ? "…"
                    : published
                      ? "Unpublish"
                      : "Publish"}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
