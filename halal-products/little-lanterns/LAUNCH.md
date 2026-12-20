# Little Lanterns — Launch Readiness

_The Ramadan Game for Muslim kids (ages 4–11). Last updated by Claude, Dec 2026._

**One-liner for investors:** A festive, browser-based Ramadan game for Muslim kids — a
glowing iftar countdown, prayer times, a 30-day good-deeds journey, games, gentle
stories and duas. Built, live, and selling at A$10 on Gumroad (a Ramadan pass; A$4.99/yr to keep playing after Eid). No app store, no
sign-up. Target: Ramadan 2027 (begins ~Feb 2027).

---

## ✅ Done & live (checked 7 Dec 2026)

| Thing | Status | Where |
|---|---|---|
| **The game** | Live; full QA green (35 checks + countdown, checklist & celebration tests, no errors) | https://little-lanterns-tnxx.netlify.app/play.html |
| **Landing / sales page** | Live countdown to Ramadan, "teaches them to pray & fast" section, direct checkout | https://little-lanterns-tnxx.netlify.app |
| **Gumroad listing** | Published, A$10 AUD Ramadan pass, old PDFs removed, receipt points to the game | https://littlelanternsau.gumroad.com/l/vytocl |
| **Store payments** | Ready: email confirmed, payout method connected, nothing missing | — |
| **Unlock backend** | `ll-license` edge function ACTIVE (v3: Ramadan pass end dates + yearly plan) | — |
| **Keep Playing (yearly)** | A$4.99/yr Gumroad membership, LIVE since 18 Dec 2026 (cover: site/assets/keep-cover.png) · game shows a Keep Playing screen once a pass ends (13 Mar 2027 for this season) | https://littlelanternsau.gumroad.com/l/zmkwc |
| **Backup master key** | Rotated 7 Dec 2026. Only a hash is in the page; the key itself is NOT in this repo (ask Claude / your chat history) | — |

**Pricing (from 18 Dec 2026; pass price A$10 since 20 Dec, was A$9.99):**
- **A$10 Ramadan pass** (Gumroad `vytocl`). Runs from the day it's bought right through the
  next Ramadan and a few days of Eid. The server works out the end date from the purchase
  date: anyone buying now through the last day of Ramadan 2027 plays until **13 Mar 2027**;
  anyone buying after Eid gets the next Ramadan (until 1 Mar 2028).
- **A$4.99/yr Keep Playing** (Gumroad `zmkwc`, membership). After the pass ends, the game shows
  a "Keep your lanterns glowing" screen with their saved stars, lanterns and badges, a button
  to subscribe, and a box for the yearly key. A yearly key only opens on a device that already
  had a pass, so it can't be used as a cheaper way in. The game re-checks it about once a week;
  if the membership ends, the Keep Playing screen comes back. Progress is never deleted.
- Ramadan dates live in two places that must match: `RAMADAN_DATES` in `site/play.html` and
  `RAMADAN_STARTS` in `backend/ll-license/index.ts`.

**What's in the game:** a live countdown to Ramadan (switches to Day 1–30 once it starts),
a 7-step **Get Ramadan Ready** checklist + badge, step-by-step lessons on **wudu, how to
pray (Al-Fatihah & Al-Ikhlas line by line in Arabic + English, and both recited by
Sheikh Saad Al-Ghamdi — see `AUDIO-SOURCES.md`) and how to fast**, an iftar countdown (+ practice
fast), prayer times for your city, a 30-day lantern journey, 6 games (incl. Build Your Suhoor
& Iftar with real dishes from 24 countries — sources in `WORLD-FOODS.md`), 6 Ramadan stories,
Dua of the Day, 13 badges + a named certificate, 3 age modes, and big
celebration animations on every right answer.

---

## 🔴 Before you launch — only you can do these

1. **Do one real test purchase.** ⚠️ _The only thing never proven end-to-end._ Gumroad
   shows 0 sales and the unlock database has 0 claims, so a real buyer's key has never
   unlocked the game yet. Buy it with the free test code (see below),
   then: key on the receipt → tap **Play** → enter the key → game unlocks.
   Afterwards Claude can free that key so it doesn't count against you.
2. ~~Delete the first two cover images on Gumroad~~ ✅ Done 7 Dec 2026: the old printable-pack
   and earlier game covers are gone; "Get them Ramadan ready" (`site/assets/cover2.png`)
   is now the only cover (confirmed via the Gumroad API).
2b. **Delete the second cover image on Gumroad** (the one that says A$9.99, added 18 Dec).
   The price went back to A$10 on 20 Dec, so the first cover (A$10) is right again.
   Step-by-step on the launch page: https://little-lanterns-tnxx.netlify.app/launch.html
3. ~~Approve the refreshed listing copy~~ ✅ Done 7 Dec 2026: the Gumroad description,
   summary and "Inside" row now lead with the Ramadan countdown + learn to pray & fast.

_A 100%-off, single-use test code for step 1 was made on 7 Dec 2026 (expires 31 Dec);
it's in your chat with Claude, not in this public repo._

---

## 🟡 Nice next (not blockers)

- **Voice/sound:** decided 17 Dec 2026 — NO AI or browser text-to-speech anywhere in the game.
  The only voice is the real Qur'an recitation (Sheikh Saad Al-Ghamdi, public-domain upload)
  on the salah lesson. More surahs can be added the same way (`@quran:<nnn>` marker).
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
  (Claude can do this). The cover is regenerated from `site/assets/cover2.src.html` (render → `cover2.png`).
