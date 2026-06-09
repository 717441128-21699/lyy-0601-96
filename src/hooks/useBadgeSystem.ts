import { useState, useCallback, useEffect } from 'react';
import type { Badge, GameState } from '@/types';

interface BadgeCondition {
  check: (state: GameState, stats: BadgeStats) => boolean;
}

interface BadgeStats {
  maxConsecutiveCorrect: number;
  totalGamesPlayed: number;
  perfectGames: number;
  totalRescued: number;
  itemsUsed: Record<string, number>;
  fastestCompletion: number;
  roomsExplored: Set<string>;
  itemsCollected: Set<string>;
}

interface UseBadgeSystemOptions {
  badges: Badge[];
  storageKey?: string;
}

interface UseBadgeSystemReturn {
  unlockedBadges: Badge[];
  lockedBadges: Badge[];
  newlyUnlocked: Badge | null;
  checkAndUnlock: (state: GameState, stats: Partial<BadgeStats>) => Badge[];
  isUnlocked: (badgeId: string) => boolean;
  unlockBadge: (badgeId: string) => Badge | null;
  clearNewlyUnlocked: () => void;
  reset: () => void;
}

const defaultBadgeConditions: Record<string, BadgeCondition> = {
  survivalMaster: {
    check: (state) => state.isCompleted && state.rating === 'S',
  },
  knowledgeExpert: {
    check: (_, stats) => (stats.maxConsecutiveCorrect || 0) >= 10,
  },
  teamLeader: {
    check: (state) => state.rescuedTeammates >= 3,
  },
  firstAidExpert: {
    check: (_, stats) => {
      const used = stats.itemsUsed || {};
      return (
        (used['water'] || 0) >= 1 &&
        (used['medicine'] || 0) >= 1 &&
        (used['bandage'] || 0) >= 1 &&
        (used['firstAidKit'] || 0) >= 1
      );
    },
  },
  quickResponse: {
    check: (_, stats) => (stats.fastestCompletion || Infinity) <= 120,
  },
  perfectClear: {
    check: (state) => state.isCompleted && state.wrongChoices === 0,
  },
  explorer: {
    check: (_, stats) => (stats.roomsExplored?.size || 0) >= 10,
  },
  safetyOfficer: {
    check: (_, stats) => (stats.itemsCollected?.size || 0) >= 8,
  },
};

export function useBadgeSystem(options: UseBadgeSystemOptions): UseBadgeSystemReturn {
  const { badges, storageKey = 'unlockedBadges' } = options;

  const [unlockedIds, setUnlockedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? new Set(JSON.parse(saved)) : new Set();
    } catch {
      return new Set();
    }
  });

  const [newlyUnlocked, setNewlyUnlocked] = useState<Badge | null>(null);

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(Array.from(unlockedIds)));
  }, [unlockedIds, storageKey]);

  const unlockedBadges = badges.filter((b) => unlockedIds.has(b.id));
  const lockedBadges = badges.filter((b) => !unlockedIds.has(b.id));

  const isUnlocked = useCallback(
    (badgeId: string) => unlockedIds.has(badgeId),
    [unlockedIds]
  );

  const unlockBadge = useCallback(
    (badgeId: string): Badge | null => {
      if (unlockedIds.has(badgeId)) return null;

      const badge = badges.find((b) => b.id === badgeId);
      if (!badge) return null;

      setUnlockedIds((prev) => new Set(Array.from(prev).concat(badgeId)));
      setNewlyUnlocked(badge);

      return {
        ...badge,
        unlocked: true,
        unlockedAt: Date.now(),
      };
    },
    [badges, unlockedIds]
  );

  const checkAndUnlock = useCallback(
    (state: GameState, stats: Partial<BadgeStats>): Badge[] => {
      const newlyUnlockedBadges: Badge[] = [];

      for (const badge of lockedBadges) {
        const condition = defaultBadgeConditions[badge.id];
        if (condition?.check(state, stats as BadgeStats)) {
          const unlocked = unlockBadge(badge.id);
          if (unlocked) {
            newlyUnlockedBadges.push(unlocked);
          }
        }
      }

      return newlyUnlockedBadges;
    },
    [lockedBadges, unlockBadge]
  );

  const clearNewlyUnlocked = useCallback(() => {
    setNewlyUnlocked(null);
  }, []);

  const reset = useCallback(() => {
    setUnlockedIds(new Set());
    setNewlyUnlocked(null);
    localStorage.removeItem(storageKey);
  }, [storageKey]);

  return {
    unlockedBadges,
    lockedBadges,
    newlyUnlocked,
    checkAndUnlock,
    isUnlocked,
    unlockBadge,
    clearNewlyUnlocked,
    reset,
  };
}
