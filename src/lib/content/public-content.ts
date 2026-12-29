import "server-only";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { env, hasSupabaseConfig } from "@/lib/env";

export type PublicAnnouncement = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  cover_image: string | null;
  published_at: string | null;
};

export type PublicEvent = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  venue: string;
  state_code: string;
  is_virtual: boolean;
  banner_url: string | null;
  start_date: string;
  end_date: string;
  capacity: number | null;
};

export function splitEventsByDate(items: PublicEvent[], now: number) {
  return {
    upcoming: items.filter((event) => new Date(event.end_date).getTime() >= now),
    recent: items
      .filter((event) => new Date(event.end_date).getTime() < now)
      .sort((a, b) => new Date(b.start_date).getTime() - new Date(a.start_date).getTime())
      .slice(0, 6),
  };
}

export async function getPublicContentTime(): Promise<number> {
  return Date.now();
}

export type PublicLeader = {
  id: string;
  full_name: string;
  title: string;
  biography: string;
  photo_url: string | null;
  unit_name: string | null;
};

export type PublicResult<T> =
  | { state: "ready"; items: T[] }
  | { state: "not-configured"; items: [] }
  | { state: "unavailable"; items: [] };

function publicClient() {
  if (!hasSupabaseConfig) return null;
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL!, env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

const getAnnouncementsCached = unstable_cache(
  async (): Promise<PublicResult<PublicAnnouncement>> => {
    const client = publicClient();
    if (!client) return { state: "not-configured", items: [] };
    const { data, error } = await client
      .from("announcements")
      .select("id,title,slug,excerpt,content,category,cover_image,published_at")
      .eq("is_published", true)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(50);
    if (error) return { state: "unavailable", items: [] };
    return { state: "ready", items: (data ?? []) as PublicAnnouncement[] };
  },
  ["public-announcements", env.NEXT_PUBLIC_SUPABASE_URL ?? ""],
  { revalidate: 60, tags: ["public-announcements"] },
);

export function getAnnouncements(): Promise<PublicResult<PublicAnnouncement>> {
  return getAnnouncementsCached();
}

const getAnnouncementCached = unstable_cache(
  async (slug: string): Promise<PublicAnnouncement | null> => {
    const client = publicClient();
    if (!client) return null;
    const { data, error } = await client
      .from("announcements")
      .select("id,title,slug,excerpt,content,category,cover_image,published_at")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    if (error) return null;
    return data as PublicAnnouncement | null;
  },
  ["public-announcement", env.NEXT_PUBLIC_SUPABASE_URL ?? ""],
  { revalidate: 60, tags: ["public-announcements"] },
);

export function getAnnouncement(slug: string): Promise<PublicAnnouncement | null> {
  return getAnnouncementCached(slug);
}

const getEventsCached = unstable_cache(
  async (): Promise<PublicResult<PublicEvent>> => {
    const client = publicClient();
    if (!client) return { state: "not-configured", items: [] };
    const { data, error } = await client
      .from("events")
      .select(
        "id,title,slug,description,category,venue,state_code,is_virtual,banner_url,start_date,end_date,capacity",
      )
      .eq("is_published", true)
      .order("start_date", { ascending: true })
      .limit(50);
    if (error) return { state: "unavailable", items: [] };
    return { state: "ready", items: (data ?? []) as PublicEvent[] };
  },
  ["public-events", env.NEXT_PUBLIC_SUPABASE_URL ?? ""],
  { revalidate: 60, tags: ["public-events"] },
);

export function getEvents(): Promise<PublicResult<PublicEvent>> {
  return getEventsCached();
}

const getEventCached = unstable_cache(
  async (slug: string): Promise<PublicEvent | null> => {
    const client = publicClient();
    if (!client) return null;
    const { data, error } = await client
      .from("events")
      .select(
        "id,title,slug,description,category,venue,state_code,is_virtual,banner_url,start_date,end_date,capacity",
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();
    if (error) return null;
    return data as PublicEvent | null;
  },
  ["public-event", env.NEXT_PUBLIC_SUPABASE_URL ?? ""],
  { revalidate: 60, tags: ["public-events"] },
);

export function getEvent(slug: string): Promise<PublicEvent | null> {
  return getEventCached(slug);
}

const getPublicLeadershipCached = unstable_cache(
  async (): Promise<PublicLeader[]> => {
    const client = publicClient();
    if (!client) return [];
    const { data, error } = await client.rpc("get_public_leadership");
    if (error || !Array.isArray(data)) return [];
    return data as unknown as PublicLeader[];
  },
  ["public-leadership", env.NEXT_PUBLIC_SUPABASE_URL ?? ""],
  { revalidate: 60, tags: ["public-leadership"] },
);

export function getPublicLeadership(): Promise<PublicLeader[]> {
  return getPublicLeadershipCached();
}
