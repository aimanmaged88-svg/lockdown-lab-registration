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

## To go live (once the product is published)

Need from Aiman: the **Gumroad product ID** (and confirm license keys are ON).

Then:
1. `supabase/migrations` → apply `migrations/ll_licenses.sql`.
2. Deploy `ll-license/index.ts` as an Edge Function.
3. Set function secrets:
   - `LL_PRODUCT_ID` = the Gumroad product ID
   - `LL_ADMIN_PIN`  = a private PIN for resetting a key when a buyer
     switches phones (strict 1-device means legit phone-swaps need a reset)
4. Swap the game gate (`site/play.html`) from the static launch code to
   license-key mode (asks for the key, posts `{action:'claim', key, device}`
   to the function, stores `ll_play_device`), and re-render the PDF so new
   packs say "enter the license key from your purchase" instead of a static
   code. The static launch code stays accepted as a fallback for the handful
   of launch-window buyers.

## Buyer who switched phones (strict 1-device)
`POST {action:'reset', key, pin:<LL_ADMIN_PIN>}` frees the key so they can
re-activate on the new device.
