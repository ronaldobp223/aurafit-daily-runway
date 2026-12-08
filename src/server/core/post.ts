import { context, reddit, redis } from '@devvit/web/server';
import { getDailyThemeForDate, getUtcDateKey } from '../../shared/gameEngine';

export const POST_META_HASH = 'af:post_meta';
export const DAILY_POSTED_HASH = 'af:daily_posts';

export const ensurePinnedRunwayThread = async (
  postId: `t3_${string}`,
  editionNumber: number,
  themeTitle: string
): Promise<string | null> => {
  const existing = await redis.hGet(POST_META_HASH, `${postId}:pinnedCommentId`);
  if (existing && existing.startsWith('t1_')) {
    return existing;
  }

  try {
    const comment = await reddit.submitComment({
      id: postId,
      text: [
        `🎤 **Official Runway Court Debrief — AuraFit #${editionNumber}** (*${themeTitle}*)`,
        '',
        'Reply below with your spoiler-free Runway Court Transcript, or add a note when sharing to start a top-level discussion about which Judge fined or blessed your fit!',
      ].join('\n'),
      runAs: 'APP',
    });

    try {
      await comment.distinguish(true);
    } catch (distinguishErr) {
      console.warn('Could not sticky runway debrief comment (non-fatal):', distinguishErr);
    }

    await redis.hSet(POST_META_HASH, {
      [`${postId}:pinnedCommentId`]: comment.id,
    });
    return comment.id;
  } catch (err) {
    console.warn('Failed to create pinned runway thread comment:', err);
    return null;
  }
};

export const createPost = async (explicitDateKey?: string) => {
  const { subredditName } = context;
  const dateKey = explicitDateKey ?? getUtcDateKey();
  const theme = getDailyThemeForDate(dateKey);

  const post = await reddit.submitCustomPost({
    subredditName,
    title: `✨ AuraFit Daily #${theme.editionNumber}: ${theme.title}`,
    entry: 'default',
    textFallback: {
      text: `Play AuraFit: Daily Runway #${theme.editionNumber} (${theme.title}) — Dress up in 45 pixel items, farm street trivia Aura buffs, and survive 3 chaotic Judges!`,
    },
    postData: {
      dateKey,
      editionNumber: theme.editionNumber,
      themeTitle: theme.title,
      stylistsToday: 0,
      topStylist: '',
      topScore: 0,
    },
  });

  await redis.hSet(POST_META_HASH, {
    [`${post.id}:dateKey`]: dateKey,
    [`${post.id}:editionNumber`]: String(theme.editionNumber),
  });
  await redis.hSet(DAILY_POSTED_HASH, {
    [dateKey]: post.id,
  });

  await ensurePinnedRunwayThread(post.id, theme.editionNumber, theme.title);

  return post;
};
