import { useCallback, useEffect, useState } from 'react';
import type {
  BuyItemResponse,
  ClaimChestResponse,
  CompleteRunResponse,
  InitResponse,
  SaveOutfitResponse,
  ShareRunResponse,
} from '../../shared/api';
import type {
  CharacterGender,
  CommunityPulse,
  DailyTheme,
  EquippedOutfit,
  InterventionAction,
  LeaderboardEntry,
  MysteryChestReward,
  OpponentCloneRecord,
  PlayerProfile,
  RunwayResult,
  StreetQuizOutcome,
} from '../../shared/types';

import { isStaticPagesMode, staticPagesApi } from '../utils/pagesRuntime';

export const useAuraFit = () => {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subredditName, setSubredditName] = useState('reddit');
  const [dailyTheme, setDailyTheme] = useState<DailyTheme | null>(null);
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [clones, setClones] = useState<OpponentCloneRecord[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [pulse, setPulse] = useState<CommunityPulse | null>(null);

  const fetchInitData = useCallback(async () => {
    if (isStaticPagesMode()) {
      return staticPagesApi.init();
    }
    const res = await fetch('/api/init');
    const data = (await res.json()) as InitResponse | { status: 'error'; message: string };
    if (!res.ok || data.status === 'error') {
      throw new Error(data.status === 'error' ? data.message : 'Failed to initialize');
    }
    return data;
  }, []);

  const loadInit = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchInitData();
      setSubredditName(data.subredditName);
      setDailyTheme(data.dailyTheme);
      setProfile(data.profile);
      setClones(data.clones);
      setLeaderboard(data.leaderboard);
      setPulse(data.pulse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection error');
    } finally {
      setLoading(false);
    }
  }, [fetchInitData]);

  useEffect(() => {
    let cancelled = false;
    void fetchInitData()
      .then((data) => {
        if (cancelled) return;
        setSubredditName(data.subredditName);
        setDailyTheme(data.dailyTheme);
        setProfile(data.profile);
        setClones(data.clones);
        setLeaderboard(data.leaderboard);
        setPulse(data.pulse);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Connection error');
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchInitData]);

  const buyItem = useCallback(async (itemId: string): Promise<boolean> => {
    setBusy(true);
    setError(null);
    try {
      if (isStaticPagesMode()) {
        const data = staticPagesApi.buyItem(itemId);
        setProfile(data.profile);
        return true;
      }
      const res = await fetch('/api/shop/buy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ itemId }),
      });
      const data = (await res.json()) as BuyItemResponse | { status: 'error'; message: string };
      if (!res.ok || data.status === 'error') {
        throw new Error(data.status === 'error' ? data.message : 'Purchase failed');
      }
      setProfile(data.profile);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Purchase error');
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const saveOutfit = useCallback(
    async (equipped: EquippedOutfit, gender?: CharacterGender): Promise<void> => {
      try {
        if (isStaticPagesMode()) {
          const data = staticPagesApi.saveOutfit(equipped, gender);
          setProfile(data.profile);
          return;
        }
        const res = await fetch('/api/outfit/save', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ equipped, gender }),
        });
        const data = (await res.json()) as SaveOutfitResponse | { status: 'error'; message: string };
        if (res.ok && data.status === 'ok') {
          setProfile(data.profile);
        }
      } catch {
        // Non-blocking background save
      }
    },
    []
  );

  const completeRun = useCallback(
    async (
      equipped: EquippedOutfit,
      quizOutcomes: StreetQuizOutcome[],
      intervention: InterventionAction = 'none',
      gender?: CharacterGender,
      practiceIndex: number | null = null,
      runSeed?: number
    ): Promise<RunwayResult | null> => {
      setBusy(true);
      setError(null);
      try {
        if (isStaticPagesMode()) {
          const data = staticPagesApi.completeRun({
            equipped,
            gender,
            quizOutcomes,
            intervention,
            practiceIndex,
            runSeed,
          });
          setProfile(data.profile);
          setLeaderboard(data.leaderboard);
          setPulse(data.pulse);
          return data.result;
        }
        const res = await fetch('/api/run/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            equipped,
            gender,
            quizOutcomes,
            intervention,
            practiceIndex,
            ...(typeof runSeed === 'number' ? { runSeed } : {}),
          }),
        });
        const data = (await res.json()) as CompleteRunResponse | { status: 'error'; message: string };
        if (!res.ok || data.status === 'error') {
          throw new Error(data.status === 'error' ? data.message : 'Run completion failed');
        }
        setProfile(data.profile);
        setLeaderboard(data.leaderboard);
        setPulse(data.pulse);
        return data.result;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to score runway');
        return null;
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const claimChest = useCallback(
    async (
      chestIndex: 0 | 1 | 2
    ): Promise<{
      chosen: MysteryChestReward;
      allChests: [MysteryChestReward, MysteryChestReward, MysteryChestReward];
    } | null> => {
      setBusy(true);
      setError(null);
      try {
        if (isStaticPagesMode()) {
          const data = staticPagesApi.claimChest(chestIndex);
          setProfile(data.profile);
          return { chosen: data.chosen, allChests: data.allChests };
        }
        const res = await fetch('/api/run/claim-chest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chestIndex }),
        });
        const data = (await res.json()) as ClaimChestResponse | { status: 'error'; message: string };
        if (!res.ok || data.status === 'error') {
          throw new Error(data.status === 'error' ? data.message : 'Could not open chest');
        }
        setProfile(data.profile);
        return { chosen: data.chosen, allChests: data.allChests };
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Chest claim failed');
        return null;
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const shareRun = useCallback(async (shareText: string, note?: string): Promise<string> => {
    setBusy(true);
    try {
      if (isStaticPagesMode()) {
        const data = await staticPagesApi.shareRun(shareText);
        return data.message;
      }
      const res = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shareText, note }),
      });
      const data = (await res.json()) as ShareRunResponse | { status: 'error'; message: string };
      if (!res.ok || data.status === 'error') {
        throw new Error(data.status === 'error' ? data.message : 'Failed to post comment');
      }
      return data.message;
    } finally {
      setBusy(false);
    }
  }, []);

  return {
    loading,
    busy,
    error,
    clearError: () => setError(null),
    subredditName,
    dailyTheme,
    profile,
    clones,
    leaderboard,
    pulse,
    buyItem,
    saveOutfit,
    completeRun,
    claimChest,
    shareRun,
    reload: loadInit,
  };
};
