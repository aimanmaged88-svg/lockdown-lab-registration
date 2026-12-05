# Little Lanterns — Launch Readiness

_The Ramadan Game for Muslim kids (ages 4–11). Last updated by Claude, Dec 2026._

**One-liner for investors:** A festive, browser-based Ramadan game for Muslim kids — a
glowing iftar countdown, prayer times, a 30-day good-deeds journey, games, gentle
stories and duas. Built, live, and selling at A$10 on Gumroad. No app store, no
sign-up. Target: Ramadan 2027 (begins ~Feb 2027).

---

## ✅ Done & live

| Thing | Status | Where |
|---|---|---|
| **The game** | Live, QA-passed (34 checks, no errors) | https://little-lanterns-tnxx.netlify.app/play.html |
| **Landing / sales page** | Rewritten to sell the game, direct checkout links | https://little-lanterns-tnxx.netlify.app |
| **Sales cover (2560×1440)** | Built + uploaded to Gumroad | `site/assets/cover.png` |
| **Gumroad listing** | Published, A$10 AUD, great description, tags, receipt | https://littlelanternsau.gumroad.com/l/vytocl |
| **Store payments** | Ready — email confirmed, payout method connected | — |
| **Unlock backend** | `ll-license` edge function ACTIVE (v2) on `lockdown-lab` Supabase | — |

**What's in the game:** iftar fast-breaking countdown (+ practice-fast mode), prayer
times for your city with nudges, a 30-day lantern journey, 5 games, 6 Ramadan stories
(why we fast, the origins, the Night of Power, the ten companions, the caliphs, the Five
Pillars), Dua of the Day with sound, badges + a named finisher certificate, 3 age modes.

---

## 🔴 Before you launch — only you can do these (I can't via API)

1. **Remove the 2 old PDF files from the Gumroad product.** ⚠️ _Most important._
   The product still has the old "Ramadan Activity Pack" PDF attached (twice). Buyers of
   the **game** should NOT get a PDF — they get an unlock key + the Play button.
   → Gumroad → edit product `vytocl` → **Content** → delete both PDF files.

2. **Make the new cover the main image.** I uploaded the new cover (the one with the
   phone + countdown); it's currently the 2nd image.
   → In the product editor, **drag the new cover to first**, and you can delete the old one.

3. **Confirm license keys are ON + do a test purchase.**
   The unlock works by Gumroad giving each buyer a license key. Confirm
   "Generate a unique license key per sale" is ON (product settings), then run one test
   purchase to check the whole flow: key shows on the receipt → tap **Play** → enter the
   key → game unlocks.
   → _Want a free test? Reply "make a test code" and I'll generate a 100%-off single-use
   discount code so you can test buy→key→unlock without spending a cent._

4. **Confirm the "Play Little Lanterns" button** appears on the download page (the receipt
   references it). If it's missing, tell me and I'll add the link.

---

## 🟡 Nice next (not blockers)

- **Voice/sound:** ElevenLabs is ready to generate kid-friendly voice lines (iftar cheer,
  prayer nudge, badge celebration) — it's just blocked by a failed/incomplete invoice on
  your ElevenLabs account. Clear it at elevenlabs.io → Billing, and I'll bake the audio in.
- **Richer art set:** I can generate a badge-icon set / IG launch posts via Canva.
- **Instagram launch posts** for @littlelanternsau — I can draft captions + make the
  images, but posting is always manual (never automated).

---

## How the unlock works (plain version)

Buy on Gumroad → Gumroad issues a unique **license key** → buyer opens `play.html`, enters
the key once → the game calls the `ll-license` function, which verifies the key with
Gumroad and binds it to that device → unlocked, progress saved locally. (There's a backup
master/demo key baked in for testing: `LANTERN2027`.) Switched phones? A buyer DMs
@littlelanternsau and you free the device.

## If you want to change the price, copy, or cover later
- Price / description / tags / cover: Gumroad product editor (`vytocl`).
- Game or landing page: edit in `halal-products/little-lanterns/site/`, then redeploy
  (Claude can do this). The cover is regenerated from `site/assets/cover.src.html`.
