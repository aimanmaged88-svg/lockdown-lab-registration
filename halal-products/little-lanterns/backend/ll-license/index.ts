// Little Lanterns — license gate (Supabase Edge Function)
// Strict 1-device-per-key. Verifies the key is a real Gumroad purchase,
// then binds it to the first device that claims it. A shared key will not
// open on any other device.
//
// Secrets required (set in Supabase → Edge Functions → ll-license):
//   LL_PRODUCT_ID   = the Gumroad product ID (from the published product)
//   LL_ADMIN_PIN    = a PIN only Aiman knows, to reset a key when a buyer switches phones
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY are injected automatically.
//
// Public actions (anon key as Bearer + apikey, same as the other functions):
//   {action:'claim', key, device}        -> activate / check this device
//   {action:'reset', key, pin}           -> admin: free a key for a new device
//
// Returns: {ok:true,status:'activated'|'ok'} or {ok:false,reason:'badkey'|'refunded'|'inuse'|'...'}

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// The Gumroad product id is public (it shows in product URLs), so it is safe to
// bake in as a default. LL_PRODUCT_ID / LL_PRODUCT_PERMALINK env vars override.
const PRODUCT_ID        = Deno.env.get("LL_PRODUCT_ID")        || "zPTMuq7b9nZBrGp0BeKkfw==";
const PRODUCT_PERMALINK = Deno.env.get("LL_PRODUCT_PERMALINK") || "vytocl";
const ADMIN_PIN  = Deno.env.get("LL_ADMIN_PIN")  ?? "";
const SB_URL     = Deno.env.get("SUPABASE_URL")!;
const SB_KEY     = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GUMROAD_VERIFY = "https://api.gumroad.com/v2/licenses/verify";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const clean = (s: unknown) => String(s ?? "").trim();

async function callGumroad(params: Record<string, string>) {
  try {
    const r = await fetch(GUMROAD_VERIFY, { method: "POST", body: new URLSearchParams(params) });
    const d = await r.json().catch(() => ({}));
    return { httpOk: r.ok, d, threw: false };
  } catch {
    return { httpOk: false, d: null as any, threw: true };
  }
}

// Ask Gumroad whether this key is a real, good-standing purchase of our product.
// Tries product_id first, then product_permalink — Gumroad accepts either as the
// product selector, and which one its verify API wants can vary by product.
async function verifyWithGumroad(key: string) {
  if (!PRODUCT_ID && !PRODUCT_PERMALINK) return { ok: false, reason: "notconfigured" };
  const base = { license_key: key, increment_uses_count: "false" }; // we do our own per-device accounting
  const selectors = [
    PRODUCT_ID ? { product_id: PRODUCT_ID } : null,
    PRODUCT_PERMALINK ? { product_permalink: PRODUCT_PERMALINK } : null,
  ].filter(Boolean) as Record<string, string>[];

  let threw = false;
  for (const sel of selectors) {
    const { httpOk, d, threw: t } = await callGumroad({ ...base, ...sel });
    if (t) { threw = true; continue; }
    if (httpOk && d?.success) {
      const p = d.purchase ?? {};
      if (p.refunded || p.chargebacked || p.disputed) return { ok: false, reason: "refunded" };
      return { ok: true, email: clean(p.email) };
    }
  }
  return { ok: false, reason: threw ? "gumroad_unreachable" : "badkey" };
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

  // 1) must be a real purchase
  const v = await verifyWithGumroad(key);
  if (!v.ok) return json({ ok: false, reason: v.reason });

  // 2) bind strictly to one device
  const { data: row } = await sb.from("ll_licenses").select("device_id").eq("license_key", key).maybeSingle();
  if (!row) {
    const { error } = await sb.from("ll_licenses").insert({
      license_key: key, device_id: device, buyer_email: v.email || null,
    });
    // if two devices race, the loser gets a unique-violation -> re-read below
    if (error) {
      const { data: r2 } = await sb.from("ll_licenses").select("device_id").eq("license_key", key).maybeSingle();
      if (r2?.device_id === device) return json({ ok: true, status: "ok" });
      return json({ ok: false, reason: "inuse" });
    }
    return json({ ok: true, status: "activated" });
  }
  if (row.device_id === device) {
    await sb.from("ll_licenses").update({ last_seen: new Date().toISOString() }).eq("license_key", key);
    return json({ ok: true, status: "ok" });
  }
  // bound to a different device -> strict refuse
  return json({ ok: false, reason: "inuse" });
});
