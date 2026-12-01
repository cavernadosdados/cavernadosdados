import { supabase } from "@/integrations/supabase/client";

export interface PublicProfileSummary {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
}

export async function fetchPublicProfilesMap(
  ids: Array<string | null | undefined>
): Promise<Map<string, PublicProfileSummary>> {
  const uniqueIds = Array.from(new Set(ids.filter((id): id is string => Boolean(id))));
  if (uniqueIds.length === 0) return new Map();

  const { data, error } = await (supabase as any).rpc("get_public_profiles", {
    _user_ids: uniqueIds,
  });
  if (error) throw error;

  const rows = (data ?? []) as PublicProfileSummary[];
  return new Map(rows.map((p) => [p.id, p]));
}

export async function fetchPublicProfile(userId: string) {
  const { data, error } = await (supabase as any).rpc("get_public_profile", {
    _user_id: userId,
  });
  if (error) throw error;
  const rows = (data ?? []) as any[];
  return rows[0] ?? null;
}