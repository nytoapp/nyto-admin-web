"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { ModuleHero } from "@/components/ui/ModuleShell";
import { EmptyState, ErrorBanner, Skeleton } from "@/components/ui/Page";
import {
  createMeetupGroup,
  listMeetupGroups,
} from "@/lib/api/meetups";
import { useAdminResource } from "@/lib/hooks/useAdminResource";
import { useAuth } from "@/providers/auth-provider";

export default function GroupsPage() {
  const { getToken, mockMode } = useAuth();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data, loading, error, reload } = useAdminResource(
    !mockMode,
    async (token) => {
      const res = await listMeetupGroups(token);
      return res.groups;
    },
  );

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    if (mockMode) {
      setActionError("Create groups in live auth mode.");
      return;
    }
    setBusy(true);
    setActionError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error("Session expired");
      await createMeetupGroup(token, {
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      });
      setName("");
      setSlug("");
      await reload();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  const groups = data ?? [];

  return (
    <div className="space-y-6">
      <ModuleHero
        eyebrow="Network"
        title="Groups"
        description="Interest communities that publish meetups. Guests join groups without reserving a seat."
      />

      {(error || actionError) && (
        <ErrorBanner message={error || actionError || ""} />
      )}

      <form
        onSubmit={onCreate}
        className="grid gap-3 rounded-2xl border border-border bg-bg-elevated p-4 sm:grid-cols-[1fr_1fr_auto]"
      >
        <Input
          placeholder="Group name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          placeholder="slug-optional"
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
        />
        <Button type="submit" disabled={busy}>
          {busy ? "Saving…" : "Create"}
        </Button>
      </form>

      {loading && !data ? (
        <Skeleton className="h-24" />
      ) : groups.length === 0 ? (
        <EmptyState
          title="No groups yet"
          description="Create Hyderabad Film Club style communities here."
        />
      ) : (
        <ul className="divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border">
          {groups.map((g) => (
            <li key={String(g.id)} className="px-5 py-4">
              <p className="text-[15px] font-semibold text-ink">
                {String(g.name)}
              </p>
              <p className="mt-1 text-[12px] text-text-faint">
                {String(g.slug)} · members{" "}
                {String((g._count as { members?: number } | undefined)?.members ?? "—")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
