# AuraFit: Daily Runway

**AuraFit: Daily Runway** is a 90-second daily 2D pixel-art fashion, street-trivia, and courtroom runway elimination game built natively for **Reddit Interactive Posts (Devvit Web)**.

---

## Gameplay Loop (3 Brisk Acts • ~90 Seconds)

1. **Act 1 — Fitting Room & Interactive Wooden Wardrobe (~30s)**
   - Choose a **Male or Female** stylist sharing a unified multi-angle `160×200` (`640×800` 4× nearest-neighbor) pixel paper-doll rig.
   - Browse **45 custom 16-bit garments** across **5 slots** (`Head`, `Top`, `Bottom`, `Shoes`, `Accessory`) and **8 styles** (`Daily`, `Vintage`, `Hiphop`, `Elegant`, `Avant-Garde`, `Cyber`, `Y2K`, `Cozy`) hung directly on an interactive **Wooden Wardrobe Rack**.
   - Inspect today's **Bureaucratic Stage 1 Directive**, **Cosmic Lucky/Cursed Styles**, and **3×3 Disjoint Judge Councils**. Stack 3+ matching pieces for a **+24 Set Bonus** and activate Holo `X-Mult` traits.

2. **Act 2 — Multi-Stage Street Boulevard & `CHIPS × MULT` Aura Farming (~30s)**
   - Stroll down a living parallax pixel avenue (*Boutique Street → Grand Plaza → Runway Hall Entrance*) with animated rear, 3/4 quarter-view, and stride walk cycles.
   - Meet **6 animated Street NPCs** (*Milo the Barista*, *Zara Lens*, *Prof. Hoot*, *Old Beggar Ba*, *Tycoon Boss Phat*, *Single Mom Mai & Baby Bo*), each curating their own specialty topics.
   - Choose from **3 Quiz Formats** (`Open Vibe`, `True / False`, `4-Choice Fact`), **7 Topics**, and **4 Difficulty Tiers** (`Easy`, `Medium`, `Hard`, `Super Hard`) powered by a **5,000+ Bilingual Quiz Vault** with a 2,000-question anti-repeat memory.
   - Compound **Balatro-inspired `CHIPS × MULT`** streaks, awaken **8 Elemental Garment Upgrades** (`Neon`, `Water`, `Electric`, `Light`, `Earth`, `Sand`, `Leaf`, `Creature`), and attach **7 animated Pixel Aura VFX** to your outfit.

3. **Act 3 — Perspective Catwalk Parade, 3×3 Disjoint Judge Court & 3-Chest Loot (~30s)**
   - Walk an animated catwalk against **10 Rivals** — blending escalating NPC stylists with **real Redditors' saved Opponent Clones (`u/username`)** wearing their exact pixel builds and elemental upgrades.
   - Face **9 rotating Judges** dealt in **3×3 disjoint panels** across **Round 1 (`11 → 7`)**, **Round 2 (`7 → 3`)**, and the **Grand Finale (`3 → 1`)**, complete with synthesized judge voice cadences and courtroom stamp slams.
   - Deploy tactical intermission moves (**Appeal**, **Coffee Fee `-15 Coins`**, or **Blame Rival `-15 Aura`**) — or survive unfair bureaucratic fines via a dramatic coup from **Secret 10th Judge `Nana Halo`**!
   - Win `#1` to open **1 of 3 Mystery Loot Chests** for rare fashion drops, earn dynamic Reddit User Flairs, and share your **Runway Court Transcript** to the thread.

---

## Deeply Reddit-y & Community Features

- **Real `u/username` Opponent Clones:** Every completed daily run snapshots your gender, 5-piece outfit, Aura buffs, and garment upgrades into Devvit Redis so fellow subreddit members face your stylist on stage.
- **Automatic Subreddit User Flairs & Streaks:** Awards live Reddit User Flairs (`👑 Runway Sovereign • 🔥3d`, `✨ Blessed by Nana Halo`, `💃 Runway Finalist`) via `reddit.setUserFlair`.
- **Snoovatar Leaderboard & Live Pulse:** Displays players' real Reddit **Snoovatars**, dominant style tags, daily streaks, `Stylists Today`, and `Nana Blessings`.
- **Rule-Compliant Court Transcript Sharing (`runAs: 'USER'`):** Score-only ASCII transcripts reply cleanly under the app-pinned **`🎤 Official Runway Court Debrief`** comment, while transcripts with personal commentary post top-level to spark discussion.
- **7-Language UI & Guest-Friendly Access:** Instant language switcher (`EN`, `VI`, `ES`, `DE`, `FR`, `PT`, `HI`) with 100% EN/VI catalog & 5,000+ quiz localization, seamless guest `loid → userId` migration, and an on-demand **14-Edition Practice Vault**.

---

## Architecture & Project Structure

- `src/shared/` — 45-item fashion catalog (`fashionCatalog.ts`), 5,000+ quiz vault & anti-repeat selector (`quizVault5000.ts`, `quizBank.ts`), 10-judge courtroom engine (`judgeEngine.ts`), `CHIPS × MULT` & 8-element runway simulator (`gameEngine.ts`), and 7-language localization (`i18nGlobal.ts`, `i18nCatalogVi.ts`, `quizTranslationsVi.ts`).
- `src/client/` — React 19 + Tailwind CSS 4 + multi-angle layered pixel renderer (`Avatar2D.tsx`, `PixelCharacterCanvas.tsx`, `BackStylist2D.tsx`), interactive wooden rack (`WoodenWardrobeOverlay.tsx`), animated talking portraits (`AnimatedPortraitCanvas.tsx`), elemental pixel-swarm celebrations (`PixelSwarmVfx.tsx`), 3-chest loot modal (`LootRevealModal.tsx`), and zero-dependency procedural 16-bit Web Audio SFX (`sfx.ts`).
- `src/server/` — Hono backend on `@devvit/web` (`0.15.4`) with Devvit Redis sorted sets/hashes, `postData` inline splash sync, `0 13 * * *` daily cron scheduler, and moderator post-creation action.
- `public/assets/` — **353 custom pixel-art PNG assets** across front, rear, 3/4 quarter-view, stride, catwalk left/right, wooden wardrobe hangers, animated NPC/Judge strips, elemental VFX, and multi-stage street/runway scenes.

---

## Development, Testing & Devvit Commands

```bash
npm install

# Quality gates (TypeScript, ESLint, 14/14 unit tests, production Vite bundle)
npm run test:types
npm run lint
npm run test:unit
npm run build

# Local standalone browser preview with mock Reddit clones
npm run preview

# Live Reddit playtest & upload (DO NOT run `npm run launch` / `devvit publish` during hackathon judging)
npx devvit login
npm run deploy
npm run dev
```
