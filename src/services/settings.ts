import "server-only";
import { cache } from "react";
import { remember } from "./cache";
import { json, query } from "@/lib/db";

export type Settings = {
  brand: { name: string; tagline: string; email: string; phone: string; address: string; instagram: string; facebook: string; youtube: string; preview_mode: boolean };
  announcement: { text: string; link: string; enabled: boolean };
  hero: { line1: string; line2: string; line3: string; copy: string; image: string };
  delivery: { delivery_enabled: boolean; pickup_enabled: boolean; slots_enabled: boolean; days_ahead: number };
  payments: { cod_enabled: boolean; online_enabled: boolean };
  tax: { rate_percent: number; label: string };
  about: { intro: string; story: string; philosophy: string; quality: string; freshness: string; timeline: { when: string; title: string; text: string }[]; is_sample: boolean };
  pages: Record<string, string>;
};

export const getSettings = cache(remember("settings", async (): Promise<Settings> => {
  const rows = await query<{ key: string; value: unknown }>("select key, value from site_settings");
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Settings;
}));
export async function saveSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  await query("insert into site_settings (key, value) values ($1, $2::text::jsonb) on conflict (key) do update set value = excluded.value, updated_at = now()", [key, json(value)]);
}
