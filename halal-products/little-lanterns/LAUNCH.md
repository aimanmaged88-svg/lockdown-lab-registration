# Little Lanterns — Launch Readiness

_The Ramadan Game for Muslim kids (ages 4–11). Last updated by Claude, Dec 2026._

**One-liner for investors:** A festive, browser-based Ramadan game for Muslim kids — a
glowing iftar countdown, prayer times, a 30-day good-deeds journey, games, gentle
stories and duas. Built, live, and selling at A$10 on Gumroad. No app store, no
sign-up. Target: Ramadan 2027 (begins ~Feb 2027).

---

## ✅ Done & live (checked 7 Dec 2026)

| Thing | Status | Where |
|---|---|---|
| **The game** | Live; full QA green (35 checks + countdown, checklist & celebration tests, no errors) | https://little-lanterns-tnxx.netlify.app/play.html |
| **Landing / sales page** | Live countdown to Ramadan, "teaches them to pray & fast" section, direct checkout | https://little-lanterns-tnxx.netlify.app |
| **Gumroad listing** | Published, A$10 AUD, old PDFs removed, receipt points to the game | https://littlelanternsau.gumroad.com/l/vytocl |
| **Store payments** | Ready: email confirmed, payout method connected, nothing missing | — |
| **Unlock backend** | `ll-license` edge function ACTIVE (v2) | — |
| **Backup master key** | Rotated 7 Dec 2026. Only a hash is in the page; the key itself is NOT in this repo (ask Claude / your chat history) | — |

**What's in the game:** a live countdown to Ramadan (switches to Day 1–30 once it starts),
a 7-step **Get Ramadan Ready** checklist + badge, step-by-step lessons on **wudu, how to
pray (Al-Fatihah & Al-Ikhlas in Arabic) and how to fast**, an iftar countdown (+ practice
fast), prayer times for your city, a 30-day lantern journey, 5 games, 6 Ramadan stories,
Dua of the Day with sound, 13 badges + a named certificate, 3 age modes, and big
celebration animations on every right answer.

---

## 🔴 Before you launch — only you can do these

1. **Do one real test purchase.** ⚠️ _The only thing never proven end-to-end._ Gumroad
   shows 0 sales and the unlock database has 0 claims, so a real buyer's key has never
   unlocked the game yet. Buy it with the free test code (see below),
   then: key on the receipt → tap **Play** → enter the key → game unlocks.
   Afterwards Claude can free that key so it doesn't count against you.
2. **Delete the first two cover images on Gumroad.** The product now has 3 images:
   #1 = the OLD printable-pack cover (still the main image!), #2 = the earlier game cover,
   #3 = the new "Get them Ramadan ready" cover (`site/assets/cover2.png`, added 7 Dec).
   Gumroad's API can't delete or reorder covers, so in the editor delete #1 and #2;
   the new one then becomes the main image automatically.
3. ~~Approve the refreshed listing copy~~ ✅ Done 7 Dec 2026: the Gumroad description,
   summary and "Inside" row now lead with the Ramadan countdown + learn to pray & fast.

_A 100%-off, single-use test code for step 1 was made on 7 Dec 2026 (expires 31 Dec);
it's in your chat with Claude, not in this public repo._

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
Gumroad and binds it to that device → unlocked, progress saved locally. (There's also a private
backup master key for demos/gifting; only its hash is in the page.) Switched phones? A buyer DMs
@littlelanternsau and you free the device.

## If you want to change the price, copy, or cover later
- Price / description / tags / cover: Gumroad product editor (`vytocl`).
- Game or landing page: edit in `halal-products/little-lanterns/site/`, then redeploy
  (Claude can do this). The cover is regenerated from `site/assets/cover.src.html`.
