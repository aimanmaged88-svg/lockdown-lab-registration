# Little Lanterns — anti-scam / license lock

Two layers, because a PDF file can never be truly locked:

1. **PDF stamping (deterrent, ON at launch).** Gumroad stamps each buyer's
   email onto the PDF. Toggle: product → Content tab → under the PDF file,
   "Stamp PDFs with the buyer information".

2. **Per-buyer license key + strict 1-device lock (the real lock).**
   - Gumroad generates a unique key per sale (product → Settings →
     "Generate a unique license key per sale").
   - The game asks for that key and calls `ll-license`, which verifies the
     key with Gumroad and binds it to the FIRST device that uses it.
     A shared key won't open on any second device.

## Status

- ✅ DEPLOYED to the `lockdown-lab` Supabase project (`ymuwuhvqqftgpxwhzoub`):
  table `ll_licenses` + edge function `ll-license` (verify_jwt off).
- Currently INERT: `LL_PRODUCT_ID` is unset, so every claim returns
  `notconfigured`. No buyers yet, so that's fine.

## To go live (once the product is published)

Need from Aiman: the **Gumroad product ID** (not a secret — fine to paste in
chat; it shows in Gumroad URLs) and confirmation that license keys are ON.

Then:
1. ~~apply migration~~ (done) / ~~deploy function~~ (done).
2. Bake the product ID in: redeploy `ll-license` with `LL_PRODUCT_ID` set
   (or set it as a function secret). The product ID is safe in code; the repo
   is public, so the ADMIN PIN must NOT be — keep it as a secret only.
3. Set function secret `LL_ADMIN_PIN` (dashboard) for the reset path.
4. Swap the game gate (`site/play.html`) from the static launch code to
   license-key mode (asks for the key, posts `{action:'claim', key, device}`
   to the function, stores `ll_play_device`), and re-render the PDF so new
   packs say "enter the license key from your purchase" instead of a static
   code. The static launch code stays accepted as a fallback for the handful
   of launch-window buyers.

## Buyer who switched phones (strict 1-device)
`POST {action:'reset', key, pin:<LL_ADMIN_PIN>}` frees the key so they can
re-activate on the new device.

## Pricing v2 (18 Dec 2026) — Ramadan pass + yearly Keep Playing

> **20 Dec 2026: the yearly plan was dropped** before any sales (Gumroad `zmkwc` unpublished). The `yearly` code below is left in place, unused.
- `ll-license` v3 answers a good key with `{ok, plan, until?}`. `plan:'pass'` = the A$10 (A$9.99 until 20 Dec 2026)
  game (`vytocl`), `until` = Eid + a few days of the first Ramadan not yet over at purchase
  time. `plan:'yearly'` = the A$4.99/yr membership (`zmkwc`); refused with `needpass` unless
  the device already holds a pass, and `lapsed` once the membership has ended or failed.
- Table `ll_licenses` gained `plan` (migration `migrations/ll_licenses_plan.sql`).
- The membership must have **"Generate a unique license key per sale"** switched on in Gumroad,
  like the main product, or its keys can't be verified.
