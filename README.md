# AuraFit: Daily Runway

**AuraFit: Daily Runway** is a daily 2D pixel-art dress-up, street trivia, and runway elimination game built on **Reddit’s Developer Platform (Devvit Web)**.

## How to Play
1. **Home Closet & Shop (30s):** Pick **Male or Female** stylist, check today’s Daily Runway Theme, **Stage 1 Bureaucratic Memo**, Lucky/Cursed cosmic styles, and Judge hints. Equip items across 5 slots (**Head, Top, Bottom, Shoes, Accessory**) or spend coins on new pieces with unique outfit traits and 3+ piece style synergies.
2. **Street Walk & Farm Aura (45s):** Stroll down Fashion Ave and meet 3 street NPCs. Pick a **Quiz Topic** (Lifestyle, Culture, Language, Science, Pop Culture, Animals, Fashion) and **Difficulty** (Easy / Medium / Hard). Correct answers charge your **Aura Score**, earn coins, and attach glowing visual buffs tied directly to matching outfit styles.
3. **3-Round Runway Elimination & Judge Interventions (45s):** Compete on stage against 10 rivals (a mix of escalating NPCs and real Reddit players’ saved outfit clones!) judged by a rotating council of **9 chaotic Judges + 1 Secret Judge (`Nana Halo`)**. Survive **Round 1 (11 → 7)**, pick a tactical intermission move (**Appeal**, **Coffee Fee -15 Coins**, or **Blame Rival -15 Aura**) for **Round 2 (7 → 3)**, and survive the **Grand Finale (3 → 1)** to win coins, unlock rare drops & flairs, pay living expenses, and share your **Runway Court Transcript** directly to Reddit comments.

## Project Structure
- `src/shared/` — Fashion catalog (45 items across 8 styles & 5 slots), quiz bank (105 questions across 7 topics × 3 tiers), 10-judge rotation & intervention engine (`judgeEngine.ts`), daily themes/memos, and runway simulator (`gameEngine.ts`).
- `src/client/` — React 19 + Tailwind CSS + layered 2D Paper-Doll Avatar (`Avatar2D.tsx` with 63 crisp pixel PNG layers + vector fallback, 7 per-buff Pixel VFX, stamp slams, and confetti) and Web Audio SFX (`sfx.ts`).
- `src/server/` — Hono backend with Devvit Redis persistence for player profiles, wardrobe unlocks, daily leaderboards, Reddit opponent clones, and comment sharing.
- `ASSET_SPEC.md` — Detailed 2D art specifications for custom character, item, NPC, and background PNGs.
- `CONTENT_GUIDE.md` — Guide for expanding fashion items, quiz questions, and daily themes.

## Development & Playtest Commands
```bash
npm install
npm run test:types
npm run lint
npm run test:unit
npm run build
npm run dev      # Playtest on your Devvit test subreddit
npm run deploy   # Upload to Devvit (do NOT publish publicly during the hackathon)
```
