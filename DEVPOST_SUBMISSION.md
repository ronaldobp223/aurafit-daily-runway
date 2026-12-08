# Devpost Submission Dossier & Reddit Launch Guide — AuraFit: Daily Runway

Complete, up-to-date submission package for **Reddit’s Game of the Day Hackathon 2026** (`https://redditgameofday2026.devpost.com`)  
**Submission Deadline:** **December 8, 2026 @ 6:00 PM PST (09:00 AM, December 9, 2026 GMT+7)**

---

## 1. Pre-Submission Launch Checklist (10–15 Minutes)

> [!CAUTION]
> Per Hackathon Rules, **NEVER** run `devvit publish` or `npm run launch` during judging! Only run `npm run deploy` (`devvit upload`) and install/playtest on a **Public Test Subreddit with `<200 members`**.

### Step A — Push Latest Local Commits & Assets to GitHub
```powershell
cd d:\01.Hackathon\reddit-game-of-the-day\aurafit

# Verify all 14/14 unit tests, TypeScript, ESLint & production build pass
npm run test:types; npm run lint; npm run test:unit; npm run build

# Stage, commit, and push today's latest sprites, street worlds, icons & updated docs
git add -A
git commit -m "docs & polish: finalize multi-stage street worlds, 7-lang i18n, app icons, and submission docs"
git push origin main
```

### Step B — Upload `aurafit-daily-runway` to Reddit Devvit & Create Live Demo Post
```powershell
cd d:\01.Hackathon\reddit-game-of-the-day\aurafit

# 1. Authenticate with Reddit Developer Platform
npx devvit login

# 2. Upload app privately to Reddit Developer Portal
npm run deploy

# 3. Start playtest / install onto your <200-member Public Test Subreddit (e.g., r/AuraFitRunway)
npx devvit playtest <YourPublicTestSubreddit>
```

Once uploaded & installed on your public test subreddit (`<200` members):
1. Visit `https://developers.reddit.com/apps/aurafit-daily-runway` → upload **`d:\01.Hackathon\reddit-game-of-the-day\aurafit\public\app-icon-512.png`** as the **512×512 App Icon**.
2. Open your test subreddit (`https://www.reddit.com/r/<YourPublicTestSubreddit>/`), click the moderator menu (**`...`**) → select **`Post Today's AuraFit Runway`** (this creates the official Interactive Post and auto-pins the **`🎤 Official Runway Court Debrief`** comment).
3. Play 1 full run, win or finish the runway, and click **`⚖️ FLEX COURT TRANSCRIPT IN COMMENTS`** so judges immediately see a live Snoovatar leaderboard entry, an active Reddit Opponent Clone (`u/your_username`), and a real comment transcript!

---

## 2. Media & Link Pack for Devpost Upload

| Field / Asset | Ready Value / Local File Path |
| :--- | :--- |
| **Devpost Thumbnail (`1280×720`, 16:9 PNG)** | `d:\01.Hackathon\reddit-game-of-the-day\aurafit\devpost_cover.png` |
| **Reddit Portal App Icon (`512×512` PNG)** | `d:\01.Hackathon\reddit-game-of-the-day\aurafit\public\app-icon-512.png` |
| **Game Logo PNG** | `d:\01.Hackathon\reddit-game-of-the-day\aurafit\public\assets\logo.png` |
| **Public GitHub Repository URL** | `https://github.com/ronaldobp223/aurafit-daily-runway` |
| **Reddit Developer Portal App URL** | `https://developers.reddit.com/apps/aurafit-daily-runway` |
| **Public Test Subreddit (`<200` members)** | `https://www.reddit.com/r/<YourPublicTestSubreddit>/` *(fill after creating/installing)* |
| **Live Playable Demo Post URL** | `https://www.reddit.com/r/<YourPublicTestSubreddit>/comments/<post_id>/...` *(fill after clicking "Post Today's AuraFit Runway")* |

---

## 3. Devpost Form Copy (Ready to Copy & Paste)

### Project Name
`AuraFit: Daily Runway`

### Elevator Pitch (`168 / 200` characters)
`Style 45 pixel-art pieces, farm 5,000+ street quizzes with Chips×Mult buffs, and outsmart 10 chaotic Judges & real Redditors' outfit clones in a 90s daily runway court!`

### Built With (Devpost Tags)
`devvit`, `reddit`, `react`, `typescript`, `tailwindcss`, `hono`, `redis`, `vite`, `html5-canvas`, `web-audio-api`, `pixel-art`

---

### Project Story (Paste Directly into Devpost Markdown Editor)

#### Inspiration
Fashion games usually score outfits on static tag matching, while daily trivia games rarely let you *wear* your knowledge on stage. Meanwhile, Reddit’s comment sections are iconic courtrooms of petty rules, HOA drama, `AutoMod` regex filters, and wholesome plot twists. Inspired by *Papers, Please*, *Ace Attorney*, *Balatro*, *Stardew Valley*, and *Dress to Impress*, we built **AuraFit: Daily Runway** — a 90-second daily pixel-art dress-up, street-trivia `CHIPS × MULT` engine, and courtroom catwalk elimination game running natively inside a Reddit Interactive Post.

#### What it does
Every day at `13:00 UTC`, **AuraFit: Daily Runway** drops a fresh **Daily Runway Edition** across three punchy acts:

1. **Act 1 — Fitting Room & Interactive Wooden Wardrobe (~30s):**
   - Pick a **Male or Female** stylist sharing a unified multi-angle `160×200` pixel paper-doll rig.
   - Browse **45 custom 16-bit items** across **5 slots** (`Head`, `Top`, `Bottom`, `Shoes`, `Accessory`) and **8 fashion styles** hung on an interactive **Wooden Wardrobe Rack** — from *Cyber Nón Lá & Deal-With-It Shades* and *Peacock Floral Track Pants* to *Screaming Chicken Slippers* and a *Duct-Taped Banana*.
   - Decode today’s **Stage 1 Bureaucratic Directive**, check **Cosmic Lucky/Cursed Styles**, stack 3+ matching pieces for a **+24 Set Bonus**, and slot Holo `X-Mult` traits.

2. **Act 2 — Multi-Stage Street Boulevard & `CHIPS × MULT` Trivia Aura Farming (~30s):**
   - Stroll across a living parallax pixel boulevard (*Boutique Avenue → Grand Plaza → Runway Hall Entrance*) with custom rear, 3/4 quarter-view, and stride walk cycles.
   - Encounter **6 animated Street NPCs** (*Milo the Barista*, *Zara Lens*, *Prof. Hoot*, *Old Beggar Ba*, *Tycoon Boss Phat*, and *Single Mom Mai & Baby Bo*), each with strict topic specialties and animated talking portraits.
   - Choose among **3 Quiz Modes** (`Open Vibe`, `True / False`, `4-Choice Fact`), **7 Topics**, and **4 Difficulty Tiers** (`Easy`, `Medium`, `Hard`, `Super Hard`) backed by a **5,000+ Bilingual Quiz Vault** with 2,000-question anti-repeat memory.
   - Watch a **Balatro-inspired `CHIPS × MULT` tally** compound answer streaks, Holo item traits, rare ~3% *Super-Hard Exponential Power* spikes, playful NPC nitpick taxes, and pity tips — awakening **8 Elemental Garment Upgrades** (`Neon`, `Water`, `Electric`, `Light`, `Earth`, `Sand`, `Leaf`, `Creature`) and **7 animated Pixel Aura VFX**.

3. **Act 3 — Perspective Catwalk Parade, 3×3 Disjoint Judge Court & 3-Chest Victory Loot (~30s):**
   - Walk an animated perspective catwalk against **10 Rivals** — blending escalating NPC stylists with **real Redditors’ saved Opponent Clones (`u/username`)** wearing their exact pixel builds and elemental upgrades!
   - Face **9 chaotic Judges** dealt in **3×3 disjoint councils** across **Round 1 (`11 → 7`)**, **Round 2 (`7 → 3`)**, and the **Grand Finale (`3 → 1`)**, complete with synthesized speech cadences and stamp-slam verdicts.
   - Trigger tactical intermission moves (**Appeal**, **Coffee Fee `-15 Coins`**, or **Blame Rival `-15 Aura`**) — or watch heavy bureaucratic fines spark a surprise courtroom coup by **Secret 10th Judge `Nana Halo`**!
   - Claim **1 of 3 Mystery Loot Chests** upon winning `#1` to unlock rare wardrobe drops and coin jackpots.

#### Deeply Reddit-y Features
- **Real `u/username` Opponent Clones:** Every completed daily run saves your exact gender, 5-piece pixel outfit, Aura buffs, and elemental garment levels to Devvit Redis so fellow subreddit members walk the catwalk directly against `u/your_name`.
- **Automatic Subreddit User Flairs & Daily Streaks:** Dynamically awards real Reddit User Flairs (`👑 Runway Sovereign • 🔥3d`, `✨ Blessed by Nana Halo`, `💃 Runway Finalist`) via `reddit.setUserFlair`.
- **Snoovatar Daily Leaderboard & Live Community Pulse:** Showcases players’ real Reddit **Snoovatars**, dominant style tags, streaks, `Stylists Today`, and `Nana Blessings`.
- **Rule-Compliant Court Transcript Sharing (`runAs: 'USER'`):** Score-only ASCII **Runway Court Transcripts** reply cleanly under an app-pinned **`🎤 Official Runway Court Debrief`** comment to prevent top-level spam, while transcripts with custom discussion notes post top-level.
- **Global 7-Language Switcher + Guest Play + 14-Edition Practice Vault:** Instant UI switching across `EN`, `VI`, `ES`, `DE`, `FR`, `PT`, and `HI` (with 100% EN/VI full-catalog & 5,000+ quiz localization), seamless logged-out `loid → userId` migration, and a **14-Edition Practice Vault** for unlimited replayability.

#### How we built it
- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Vite, HTML5 Canvas pixel-swarm & portrait animators (`PixelCharacterCanvas`, `AnimatedPortraitCanvas`, `PixelSwarmVfx`), and a zero-dependency procedural 16-bit Web Audio API synthesizer (`sfx.ts`) with per-judge voice cadences.
- **353-Sprite Multi-Angle Pixel Pipeline:** **353 custom pixel-art PNG assets** locked to a deterministic `160×200` coordinate lattice (`#18181b` outlines, 4× nearest-neighbor scaling) spanning front, rear, 3/4 quarter-view, stride, and catwalk left/right garment layers, wooden wardrobe hangers, 16 animated NPC/Judge strips, 16 elemental VFX sprites, and multi-stage animated street/runway environments.
- **Backend:** Devvit Web (`@devvit/web` `0.15.4`), Hono routes, Devvit Redis sorted sets (`zAdd`/`zRange`/`zCard`) & hashes, `postData` inline feed card sync, and Devvit Cron Scheduler (`0 13 * * *`).

#### Challenges we ran into
- **Multi-angle cross-gender paper-doll alignment across 353 sprites:** Keeping 45 wildly different silhouettes—from *Boxer Shorts* and *Screaming Chicken Slippers* to *Back-Layer Fairy Wings* and *Cyber Nón Lá*—pixel-locked across Male and Female bodies in front, rear, 3/4 quarter-view, stride, and catwalk poses without clipping or waist gaps.
- **Compounding `CHIPS × MULT` excitement without breaking daily fairness:** Balancing Holo `X-Mult` garments, 4 quiz difficulty tiers, 3×3 disjoint satirical judges (like *Rules Lawyer Timmy* and *AutoMod-9000*), and *Nana Halo* comeback mechanics—verified across **14 automated core-engine unit tests**.

#### Accomplishments that we're proud of
- Turning a Reddit Interactive Post into a responsive, fast-loading 16-bit world with **353 custom pixel sprites**, **5,000+ bilingual trivia variations**, and real **`u/username` catwalk battles** playable in 90 seconds on both mobile and desktop.

#### What's next for AuraFit: Daily Runway
- Subreddit-themed seasonal fashion capsules (e.g., `r/streetwear`, `r/gaming`, and `r/VietNam` crossover drops), community-submitted judge directives via Devvit Forms, and weekly weekend Tournament Brackets pitting top daily `u/username` clones against each other.

---

## 4. 55-Second Demo Video Shot List (Recommended Bonus!)

1. **0:00–0:07 — Inline Reddit Feed Card (`splash.tsx`):** Show the live post inside your test subreddit feed with `DAILY RUNWAY #X`, language switcher, Male & Female pixel models, and click **`✨ ENTER CLOSET & FARM AURA →`**.
2. **0:07–0:20 — Fitting Room & Wooden Wardrobe (`SceneCloset.tsx`):** Toggle `♀ FEMALE / ♂ MALE`, open the **Wooden Wardrobe Rack**, equip standout pieces (*Cyber Nón Lá*, *Peacock Track Pants*, *Screaming Chicken Slippers*, *Boba & Taped Banana*), inspect the **Stage 1 Directive**, and hit **`STEP OUTSIDE & FARM AURA →`**.
3. **0:20–0:36 — Multi-Stage Street & `CHIPS × MULT` Upgrade (`SceneStreet.tsx`):** Stride down the animated pixel boulevard, chat with an animated Street NPC, answer a Hard/Super-Hard quiz, and highlight the **`CHIPS × MULT` tally + Elemental Garment Level-Up + Pixel Swarm VFX**.
4. **0:36–0:55 — Catwalk Parade, 3×3 Judge Stamp Slam, 3-Chest Loot & Reddit Share (`SceneRunway.tsx`):** Show the perspective catwalk parade against `u/` Reddit Clones, Round 1–3 stamp-slam verdicts (and/or *Nana Halo* intervention), open **1 of 3 Victory Mystery Chests**, reveal the **Subreddit User Flair + Snoovatar Leaderboard**, and click **`⚖️ FLEX COURT TRANSCRIPT IN COMMENTS`**!
