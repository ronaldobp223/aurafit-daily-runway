# Devpost Submission Copy & Reddit Launch Guide — AuraFit: Daily Runway

Ready-to-paste submission package for **Reddit’s Game of the Day Hackathon 2026** (`https://redditgameofday2026.devpost.com`) — Deadline: **December 8, 2026 @ 6:00 PM PST (09:00 AM Dec 9, 2026 GMT+7)**.

---

## 1. Quick Reddit Deploy & Playtest Checklist (10 Minutes)

> [!CAUTION]
> Per Hackathon Rules, **NEVER** run `devvit publish` / `npm run launch` before judging finishes! Only use `devvit upload` (`npm run deploy`) on a **Public Test Subreddit with <200 members**.

```powershell
cd d:\01.Hackathon\reddit-game-of-the-day\aurafit

# Step 1: Log in to Reddit Developer Platform in browser
npx devvit login

# Step 2: Verify TypeScript, ESLint, 7/7 Unit Tests & Production Vite Build
npm run test:types
npm run lint
npm run test:unit
npm run build

# Step 3: Upload app to Reddit Developer Portal (safe private/playtest upload)
npm run deploy

# Step 4: Live playtest on your <200-member Public Test Subreddit (e.g. r/AuraFitRunway)
npx devvit playtest <YourTestSubredditName>
```

Once installed on your test subreddit:
1. Open subreddit moderator menu (**`...`**) → click **`Post Today's AuraFit Runway`** to create the official Interactive Post (which also auto-pins the **`🎤 Official Runway Court Debrief`** comment!).
2. Play 1 full run on Account #1 and click **`⚖️ FLEX COURT TRANSCRIPT IN COMMENTS`**.
3. Have **Nguyễn Văn Hùng** play 1 full run on Account #2 — verify Account #1's **Reddit Opponent Clone (`u/username`)** appears on the Runway and both **Snoovatars + User Flairs** appear on the Leaderboard & Comments!
4. Fill in the 3 live URLs below before pasting into Devpost:
   - **Devvit App Portal URL:** `https://developers.reddit.com/apps/aurafit-daily-runway`
   - **Public Test Subreddit (<200 members):** `https://www.reddit.com/r/<YourTestSubredditName>/`
   - **Live Demo Post URL:** `https://www.reddit.com/r/<YourTestSubredditName>/comments/<post_id>/...`
   - **Cover Thumbnail (`1280×720`):** `d:\01.Hackathon\reddit-game-of-the-day\aurafit\devpost_cover.png`

---

## 2. Devpost Form Copy (Ready to Paste)

### Project Name
`AuraFit: Daily Runway`

### Elevator Pitch (Tagline — <200 chars)
`Style 45 pixel-art pieces, farm street trivia Aura buffs, and outsmart 10 chaotic Judges (plus real Redditors' outfit clones!) in a 90-second daily runway courtroom!`

### Project Story (Markdown)

#### Inspiration
Fashion games usually judge you on predictable tag matching, while daily trivia games rarely let you *wear* your knowledge. Meanwhile, Reddit’s comment sections are iconic courtrooms of petty rules, HOA drama, `AutoMod` regex filters, and wholesome plot twists. Inspired by *Papers, Please*, *Ace Attorney*, *Stardew Valley*, and *Dress to Impress*, we built **AuraFit: Daily Runway** — a 90-second daily pixel-art dress-up + street-trivia + courtroom elimination game inside a Reddit Interactive Post.

#### What it does
Every day at `13:00 UTC`, **AuraFit** drops a new **Daily Runway Edition** across three brisk acts:
1. **Act 1 — Home Closet & Daily Bureaucratic Memo (30s):** Choose a **Male or Female** pixel stylist sharing a unified 6-layer `160×200` paper-doll rig across **45 custom 16-bit items** and **8 fashion styles** (from *Cyber Nón Lá & Deal-With-It Shades* and *Peacock Floral Track Pants* to *Screaming Chicken Slippers* and a *Duct-Taped Banana*). Read today’s **Stage 1 Directive**, peek at the rotating **3-Judge Council**, and stack 3+ matching pieces for a **+24 Set Bonus**.
2. **Act 2 — Street Walk & Trivia Aura Farming (30s):** Stroll down a seamless parallax pixel boulevard and meet 3 Street NPCs (*Milo the Barista*, *Zara Lens*, *Prof. Hoot*). Pick your **Topic** (7 categories, **105 questions**) and **Difficulty** (Easy / Medium / Hard) to charge **Aura** and attach **7 distinct animated Pixel VFX** (*Photon Scanlines*, *Paparazzi Strobes*, *Iconic Crown Stars*, *Viral Sparks*) onto your avatar.
3. **Act 3 — 3-Round Runway Court & Secret Judge Coup (30s):** Face 10 rivals — blending escalating NPCs with **real Redditors’ saved Opponent Clones (`u/username`)**! Survive **Round 1 (11 → 7)**, deploy a tactical intermission move (**Appeal**, **Coffee Fee -15C**, or **Blame Rival -15 Aura**) for **Round 2 (7 → 3)**, and brave the **Grand Finale (3 → 1)** — where heavy bureaucratic fines can trigger a surprise coup by **Secret 10th Judge Nana Halo**, wiping your penalties and blessing underdog fits!

#### Deeply Reddit-y Features
- **Real Reddit Opponent Clones:** Every completed daily run saves your exact pixel outfit, gender, and Aura buffs to Devvit Redis so fellow subreddit members literally walk the catwalk against `u/your_name`!
- **Automatic Subreddit User Flairs & Streaks:** Dynamically awards real Reddit User Flairs (`👑 Runway Sovereign • 🔥3d`, `✨ Blessed by Nana Halo`, `💃 Runway Finalist`) via `reddit.setUserFlair`.
- **Snoovatar Daily Leaderboard & Live Pulse:** Displays players’ real Reddit **Snoovatars**, dominant style tags, daily streaks, and live community stats (`Stylists Today` & `Nana Blessings`).
- **Rule-Compliant Court Transcript Sharing:** Score-only ASCII **Runway Court Transcripts** reply cleanly under an app-pinned **`🎤 Official Runway Court Debrief`** comment (`runAs: 'USER'`), while transcripts with personal commentary post top-level to spark discussion.
- **Guest-Friendly + 14-Edition Practice Vault:** Logged-out players can play immediately with seamless `loid → userId` wardrobe migration on sign-in, plus an on-demand **Practice Vault (14 Curated Runway Editions)** so players and judges can explore more themes and earn extra coins anytime!

#### How we built it
- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Vite, Neo-Pixel tactile UI, pure CSS stepped animations (`image-rendering: pixelated`), and zero-dependency procedural 16-bit Web Audio API sound effects (`sfx.ts`).
- **Pixel Art Pipeline:** 63 custom pixel-art PNG assets (`640×800` 4× nearest-neighbor character/item layers, `10` judges, `3` NPCs, `3` `1280×720` scenes) locked to a single `160×200` coordinate lattice with `#18181b` outlines so every garment fits both Male and Female avatars pixel-for-pixel.
- **Backend:** Devvit Web (`@devvit/web` `0.15.4`), Hono server routes, Devvit Redis sorted sets (`zAdd`/`zRange`/`zCard`) & hashes, `postData` feed sync, and Devvit Cron Scheduler (`0 13 * * *`).

#### Challenges we ran into
- **Cross-gender pixel paper-doll alignment:** Ensuring 45 wildly different silhouettes—from *Boxer Shorts* and *Honeycomb Slides with Tube Socks* to *Back-Layer Fairy Wings*—aligned cleanly on both Male and Female sprites without clipping or waist gaps, solved via deterministic lattice snapping and ROI mask extraction (`extract_pixel_assets.py`).
- **Balancing satirical judges without soft-locking economy:** Designing 10 quirky judges (like *Rules Lawyer Timmy* auditing winter puffers over summer boxers, or *AutoMod-9000* running regex style checks) while guaranteeing players never go bankrupt via starter safety traits and *Nana Halo* comeback mechanics.

---

## 3. 55-Second Demo Video Script
- **0:00–0:08 (Feed Splash Card):** Show the live Reddit post in feed (`DAILY RUNWAY #X`) with Male & Female pixel models and tap **`✨ ENTER CLOSET & FARM AURA →`**.
- **0:08–0:22 (Closet & 45 Pixel Items):** Toggle `♀ FEMALE / ♂ MALE`, peek at the **Stage 1 Memo & 3 Judges**, equip standout pieces (*Cyber Nón Lá & Shades*, *Peacock Track Pants*, *Boba & Taped Banana*), and hit **`STEP OUTSIDE & FARM AURA →`**.
- **0:22–0:36 (Street Walk & 7 Buff VFX):** Walk the parallax street, answer a Hard Science/Meme quiz, and highlight the **Cyan Scanline + Camera Strobe VFX** and `+AURA • +COINS` toast popping over your character.
- **0:36–0:55 (Runway Court, Nana Halo & Reddit Share):** Watch Round 1’s **`animate-stamp-slam`** verdict against `u/` Reddit Clones, drop a **`☕ COFFEE FEE`** intervention for Round 2, hit Round 3 Finale with pixel confetti + **Subreddit Flair + Snoovatar Leaderboard**, and click **`⚖️ FLEX COURT TRANSCRIPT IN COMMENTS`**!
