// Little Lanterns — license gate (Supabase Edge Function)
// One device per copy bought. Verifies the key is a real Gumroad purchase,
// then binds it to the first N devices that claim it, where N is the order's
// quantity (a 3-copy order opens on 3 devices). Any further device is refused.
// v4 (23 Dec 2026): seats = purchase quantity; ll_licenses key is now
// (license_key, device_id), one row per device.
//
// Pricing (v2, 18 Dec 2026):
//   'pass'   — the A$9.99 game (Gumroad vytocl). Runs from purchase right through
//              the next Ramadan and Eid: it ends EID_GRACE_DAYS after the first
//              Ramadan that hadn't finished when the purchase was made.
//   'yearly' — the A$4.99/yr Keep Playing membership (Gumroad zmkwc). Only
//              activates on a device that has held a pass (it's a renewal, not a
//              cheaper way in). Valid while the membership is active.
//
// Secrets (set in Supabase → Edge Functions → ll-license):
//   LL_PRODUCT_ID / LL_PRODUCT_PERMALINK = override the baked-in pass product (optional)
//   LL_YEARLY_ID  / LL_YEARLY_PERMALINK  = override the baked-in membership (optional)
//   LL_ADMIN_PIN    = a PIN only Aiman knows, to reset a key when a buyer switches phones
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY are injected automatically.
//
// Public actions:
//   {action:'claim', key, device}        -> activate / check this device
//   {action:'reset', key, pin}           -> admin: free a key for a new device
//
// Returns: {ok:true,status:'activated'|'ok',plan:'pass'|'yearly',until?:'YYYY-MM-DD'}
//       or {ok:false,reason:'badkey'|'refunded'|'inuse'|'lapsed'|'needpass'|'...'}

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Gumroad product ids are public (they show in product URLs), so they are safe
// to bake in as defaults. The env vars override.
const PASS = {
  id:        Deno.env.get("LL_PRODUCT_ID")        || "zPTMuq7b9nZBrGp0BeKkfw==",
  permalink: Deno.env.get("LL_PRODUCT_PERMALINK") || "vytocl",
};
const YEARLY = {
  id:        Deno.env.get("LL_YEARLY_ID")        || "iaJlYXniHHEnQJC-1uJbjQ==",
  permalink: Deno.env.get("LL_YEARLY_PERMALINK") || "zmkwc",
};
const ADMIN_PIN  = Deno.env.get("LL_ADMIN_PIN")  ?? "";
const SB_URL     = Deno.env.get("SUPABASE_URL")!;
const SB_KEY     = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GUMROAD_VERIFY = "https://api.gumroad.com/v2/licenses/verify";

// Estimated first days of Ramadan — keep in step with RAMADAN_DATES in play.html.
const RAMADAN_STARTS = ["2027-02-08", "2028-01-28", "2029-01-17", "2030-01-06", "2030-12-26", "2031-12-15"];
const RAMADAN_DAYS = 30;     // a pass covers a Ramadan until it's over…
const EID_GRACE_DAYS = 33;   // …and ends 33 days after it began: Eid plus a few days
const DAY = 86400000;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const clean = (s: unknown) => String(s ?? "").trim();
const ymd = (d: Date) => d.toISOString().slice(0, 10);

// The day a pass bought at `sold` stops: Eid-plus-grace of the first Ramadan
// that hadn't finished when it was bought.
export function passUntil(sold: Date): string {
  for (const s of RAMADAN_STARTS) {
    const start = new Date(s + "T00:00:00Z").getTime();
    if (sold.getTime() < start + RAMADAN_DAYS * DAY) return ymd(new Date(start + EID_GRACE_DAYS * DAY));
  }
  return ymd(new Date(sold.getTime() + 365 * DAY)); // past the table: a year
}

async function callGumroad(params: Record<string, string>) {
  try {
    const r = await fetch(GUMROAD_VERIFY, { method: "POST", body: new URLSearchParams(params) });
    const d = await r.json().catch(() => ({}));
    return { httpOk: r.ok, d, threw: false };
  } catch {
    return { httpOk: false, d: null as any, threw: true };
  }
}

// Is this key a purchase of this product? Tries product_id, then
// product_permalink (which one Gumroad's verify API wants can vary by product).
async function findPurchase(key: string, prod: { id: string; permalink: string }) {
  const base = { license_key: key, increment_uses_count: "false" }; // we do our own per-device accounting
  const selectors = [
    prod.id ? { product_id: prod.id } : null,
    prod.permalink ? { product_permalink: prod.permalink } : null,
  ].filter(Boolean) as Record<string, string>[];
  let threw = false;
  for (const sel of selectors) {
    const { httpOk, d, threw: t } = await callGumroad({ ...base, ...sel });
    if (t) { threw = true; continue; }
    if (httpOk && d?.success) return { found: true, p: d.purchase ?? {}, threw };
  }
  return { found: false, p: null as any, threw };
}

// devices a key may open: the number of copies in the order (1..20)
const seatsOf = (p: any) => Math.min(20, Math.max(1, parseInt(clean(p?.quantity), 10) || 1));

const past = (t: unknown) => { const n = Date.parse(clean(t)); return !isNaN(n) && n <= Date.now(); };

async function verifyWithGumroad(key: string) {
  const pass = await findPurchase(key, PASS);
  if (pass.found) {
    const p = pass.p;
    if (p.refunded || p.chargebacked || p.disputed) return { ok: false, reason: "refunded" };
    const sold = new Date(clean(p.sale_timestamp) || clean(p.created_at) || Date.now());
    return { ok: true, plan: "pass", until: passUntil(isNaN(sold.getTime()) ? new Date() : sold), email: clean(p.email), seats: seatsOf(p) };
  }
  const yr = await findPurchase(key, YEARLY);
  if (yr.found) {
    const p = yr.p;
    if (p.refunded || p.chargebacked || p.disputed) return { ok: false, reason: "refunded" };
    if (past(p.subscription_ended_at) || clean(p.subscription_failed_at)) return { ok: false, reason: "lapsed" };
    return { ok: true, plan: "yearly", email: clean(p.email), seats: seatsOf(p) };
  }
  return { ok: false, reason: pass.threw || yr.threw ? "gumroad_unreachable" : "badkey" };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  let payload: any = {};
  try { payload = await req.json(); } catch { return json({ ok: false, reason: "badreq" }, 400); }

  const action = clean(payload.action) || "claim";
  const key = clean(payload.key).toUpperCase();
  const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: false } });

  // ---- admin reset: free a key so the buyer can re-activate on a new device ----
  if (action === "reset") {
    if (!ADMIN_PIN || clean(payload.pin) !== ADMIN_PIN) return json({ ok: false, reason: "noauth" }, 401);
    if (!key) return json({ ok: false, reason: "nokey" }, 400);
    await sb.from("ll_licenses").delete().eq("license_key", key);
    return json({ ok: true, status: "reset" });
  }

  // ---- claim / check ----
  if (!key) return json({ ok: false, reason: "nokey" }, 400);
  const device = clean(payload.device);
  if (device.length < 6 || device.length > 80) return json({ ok: false, reason: "nodevice" }, 400);

  // 1) must be a real purchase in good standing
  const v: any = await verifyWithGumroad(key);
  if (!v.ok) return json({ ok: false, reason: v.reason });
  const good = (status: string) => json({ ok: true, status, plan: v.plan, ...(v.until ? { until: v.until } : {}) });

  // 2) bind to at most `seats` devices
  const seats: number = v.seats || 1;
  const rowsOf = async () => {
    const { data, error } = await sb.from("ll_licenses").select("device_id,created_at")
      .eq("license_key", key).order("created_at", { ascending: true }).order("device_id", { ascending: true });
    return { rows: (data ?? []) as { device_id: string }[], error };
  };
  const first = await rowsOf();
  if (first.error) return json({ ok: false, reason: "server" });
  if (first.rows.some((r) => r.device_id === device)) {
    await sb.from("ll_licenses").update({ last_seen: new Date().toISOString() })
      .eq("license_key", key).eq("device_id", device);
    return good("ok");
  }
  if (first.rows.length >= seats) return json({ ok: false, reason: "inuse" });
  // a yearly key renews a game this device already has
  if (v.plan === "yearly") {
    const { data: had } = await sb.from("ll_licenses").select("license_key")
      .eq("device_id", device).eq("plan", "pass").limit(1).maybeSingle();
    if (!had) return json({ ok: false, reason: "needpass" });
  }
  const { error } = await sb.from("ll_licenses").insert({
    license_key: key, device_id: device, buyer_email: v.email || null, plan: v.plan,
  });
  // re-read: if devices raced past the seat count, the latest arrivals give their seat back
  const after = await rowsOf();
  const idx = after.rows.findIndex((r) => r.device_id === device);
  if (idx < 0) return json({ ok: false, reason: error ? "inuse" : "server" });
  if (idx >= seats) {
    await sb.from("ll_licenses").delete().eq("license_key", key).eq("device_id", device);
    return json({ ok: false, reason: "inuse" });
  }
  return good(error ? "ok" : "activated");
});
