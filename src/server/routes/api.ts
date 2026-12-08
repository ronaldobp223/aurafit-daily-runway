import { Hono } from 'hono';
import { context, reddit } from '@devvit/web/server';
import type {
  ApiErrorResponse,
  BuyItemRequest,
  BuyItemResponse,
  ClaimChestRequest,
  ClaimChestResponse,
  CompleteRunRequest,
  CompleteRunResponse,
  InitResponse,
  SaveOutfitRequest,
  SaveOutfitResponse,
  ShareRunRequest,
  ShareRunResponse,
} from '../../shared/api';
import { getDailyThemeForDate } from '../../shared/gameEngine';
import {
  buyFashionItem,
  claimVictoryChest,
  completeRunAndPersist,
  getActorKey,
  getCommunityPulse,
  getDailyClones,
  getDailyLeaderboard,
  getPlayerProfile,
  resolvePostDateKey,
  saveEquippedOutfit,
  shareRunComment,
} from '../core/store';

export const api = new Hono();

api.get('/init', async (c) => {
  const { postId, subredditName } = context;
  if (!postId) {
    return c.json<ApiErrorResponse>({ status: 'error', message: 'Missing postId in context' }, 400);
  }
  try {
    const dateKey = await resolvePostDateKey();
    const dailyTheme = getDailyThemeForDate(dateKey);
    const username = context.username ?? (await reddit.getCurrentUsername()) ?? 'stylist';
    const actorKey = getActorKey();

    const [profile, clones, leaderboard] = await Promise.all([
      getPlayerProfile(actorKey, username, dateKey),
      getDailyClones(dateKey),
      getDailyLeaderboard(dateKey),
    ]);
    const pulse = await getCommunityPulse(dateKey, leaderboard);

    return c.json<InitResponse>({
      status: 'ok',
      postId,
      subredditName: subredditName ?? 'reddit',
      dailyTheme,
      profile,
      clones,
      leaderboard,
      pulse,
    });
  } catch (err) {
    console.error('Init error:', err);
    return c.json<ApiErrorResponse>(
      { status: 'error', message: err instanceof Error ? err.message : 'Init failed' },
      500
    );
  }
});

api.post('/shop/buy', async (c) => {
  try {
    const body = await c.req.json<BuyItemRequest>();
    const dateKey = await resolvePostDateKey();
    const username = context.username ?? (await reddit.getCurrentUsername()) ?? 'stylist';
    const profile = await buyFashionItem(getActorKey(), username, dateKey, body.itemId);
    return c.json<BuyItemResponse>({ status: 'ok', profile });
  } catch (err) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: err instanceof Error ? err.message : 'Purchase failed' },
      400
    );
  }
});

api.post('/outfit/save', async (c) => {
  try {
    const body = await c.req.json<SaveOutfitRequest>();
    const dateKey = await resolvePostDateKey();
    const username = context.username ?? (await reddit.getCurrentUsername()) ?? 'stylist';
    const profile = await saveEquippedOutfit(
      getActorKey(),
      username,
      dateKey,
      body.equipped,
      body.gender
    );
    return c.json<SaveOutfitResponse>({ status: 'ok', profile });
  } catch (err) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: err instanceof Error ? err.message : 'Could not save outfit' },
      400
    );
  }
});

api.post('/run/complete', async (c) => {
  try {
    const body = await c.req.json<CompleteRunRequest>();
    const dateKey = await resolvePostDateKey();
    const username = context.username ?? (await reddit.getCurrentUsername()) ?? 'stylist';
    const outcome = await completeRunAndPersist({
      actorKey: getActorKey(),
      username,
      dateKey,
      equipped: body.equipped,
      gender: body.gender,
      quizOutcomes: body.quizOutcomes,
      intervention: body.intervention,
      practiceIndex: body.practiceIndex ?? null,
      ...(typeof body.runSeed === 'number' ? { runSeed: body.runSeed } : {}),
    });
    return c.json<CompleteRunResponse>({
      status: 'ok',
      ...outcome,
    });
  } catch (err) {
    console.error('Complete run error:', err);
    return c.json<ApiErrorResponse>(
      { status: 'error', message: err instanceof Error ? err.message : 'Run completion failed' },
      400
    );
  }
});

api.post('/run/claim-chest', async (c) => {
  try {
    const body = await c.req.json<ClaimChestRequest>();
    const dateKey = await resolvePostDateKey();
    const username = context.username ?? (await reddit.getCurrentUsername()) ?? 'stylist';
    const res = await claimVictoryChest({
      actorKey: getActorKey(),
      username,
      dateKey,
      chestIndex: body.chestIndex,
    });
    return c.json<ClaimChestResponse>({
      status: 'ok',
      ...res,
    });
  } catch (err) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: err instanceof Error ? err.message : 'Could not open chest' },
      400
    );
  }
});

api.post('/share', async (c) => {
  try {
    const body = await c.req.json<ShareRunRequest>();
    const res = await shareRunComment({
      shareText: body.shareText,
      note: body.note,
    });
    return c.json<ShareRunResponse>({
      status: 'ok',
      ...res,
    });
  } catch (err) {
    return c.json<ApiErrorResponse>(
      { status: 'error', message: err instanceof Error ? err.message : 'Could not share comment' },
      400
    );
  }
});
