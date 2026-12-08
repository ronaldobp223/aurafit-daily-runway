import { Hono } from 'hono';
import { redis } from '@devvit/web/server';
import type { TaskRequest, TaskResponse } from '@devvit/web/server';
import { getUtcDateKey } from '../../shared/gameEngine';
import { DAILY_POSTED_HASH, createPost } from '../core/post';

export const schedulerRoutes = new Hono();

schedulerRoutes.post('/daily-post', async (c) => {
  try {
    await c.req.json<TaskRequest>();
    const todayKey = getUtcDateKey();
    const alreadyPosted = await redis.hGet(DAILY_POSTED_HASH, todayKey);
    if (!alreadyPosted) {
      const post = await createPost(todayKey);
      console.log(`Scheduled daily AuraFit post for ${todayKey}: ${post.id}`);
    }
    return c.json<TaskResponse>({ status: 'ok' }, 200);
  } catch (err) {
    console.error('Daily scheduler error:', err);
    return c.json<TaskResponse>({ status: 'ok' }, 200);
  }
});
