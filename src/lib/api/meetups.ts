import { apiRequest } from "@/lib/api/client";

export async function listMeetupGroups(token: string) {
  return apiRequest<{ ok: true; groups: Array<Record<string, unknown>> }>(
    "/admin/meetup-groups",
    { token },
  );
}

export async function createMeetupGroup(
  token: string,
  body: Record<string, unknown>,
) {
  return apiRequest<{ ok: true; group: Record<string, unknown> }>(
    "/admin/meetup-groups",
    { method: "POST", token, body },
  );
}

export async function listAdminMeetups(
  token: string,
  query?: { status?: string; kind?: string },
) {
  const params = new URLSearchParams();
  if (query?.status) params.set("status", query.status);
  if (query?.kind) params.set("kind", query.kind);
  const q = params.toString();
  return apiRequest<{ ok: true; meetups: Array<Record<string, unknown>> }>(
    `/admin/meetups${q ? `?${q}` : ""}`,
    { token },
  );
}

export async function getAdminMeetup(token: string, id: string) {
  return apiRequest<{ ok: true; meetup: Record<string, unknown> }>(
    `/admin/meetups/${id}`,
    { token },
  );
}

export async function createAdminMeetup(
  token: string,
  body: Record<string, unknown>,
) {
  return apiRequest<{ ok: true; meetup: Record<string, unknown> }>(
    "/admin/meetups",
    { method: "POST", token, body },
  );
}

export async function updateAdminMeetup(
  token: string,
  id: string,
  body: Record<string, unknown>,
) {
  return apiRequest<{ ok: true; meetup: Record<string, unknown> }>(
    `/admin/meetups/${id}`,
    { method: "PATCH", token, body },
  );
}

export async function publishAdminMeetup(token: string, id: string) {
  return apiRequest<{ ok: true; meetup: Record<string, unknown> }>(
    `/admin/meetups/${id}/publish`,
    { method: "POST", token },
  );
}

export async function unpublishAdminMeetup(token: string, id: string) {
  return apiRequest<{ ok: true; meetup: Record<string, unknown> }>(
    `/admin/meetups/${id}/unpublish`,
    { method: "POST", token },
  );
}
