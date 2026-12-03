import { queryClient } from '@services/queryClient';
import { useAuthStore } from '@store/useAuthStore';
import { getToday } from '@utils/helpers';
import { differenceInCalendarDays } from 'date-fns';
import { doc, runTransaction } from 'firebase/firestore';
import type { GameInfo } from 'types/puzzles';
import type { DailyUser, GameCompletionStatus, GameStat } from 'types/user';
import { firestore } from './firebase';

/**
 * Computes the next `DailyUser` object after a game outcome,
 * advancing the daily streak at most once per day (on the first game
 * completed that day, regardless of outcome) and updating the per-game
 * `stats` counters. A same-day retry does not count as another play;
 * a tried outcome can be upgraded to a win or loss, but never downgraded.
 *
 * @param current - The user's current, cached `DailyUser`.
 * @param gameId - Game storage key, matching a `GameInfo.key`.
 * @param status - Whether the game was tried, won, or lost.
 * @param today - Today's date (`YYYY-MM-DD`).
 * @returns The full, updated `DailyUser` object.
 */
export function buildDailyUserUpdate(
  current: DailyUser,
  gameId: string,
  status: GameCompletionStatus,
  today: string,
): DailyUser {
  // A new day resets today's results instead of merging into a stale day.
  const todayResultsBeforeThisGame =
    current.today.date === today ? current.today.results : {};
  const previousStatus = todayResultsBeforeThisGame[gameId];

  if (
    previousStatus === status ||
    previousStatus === 'win' ||
    previousStatus === 'lose'
  ) {
    return current;
  }

  const isFirstCompletionToday =
    Object.keys(todayResultsBeforeThisGame).length === 0;

  let { currentStreak, longestStreak, lastPlayedDate } = current;

  if (isFirstCompletionToday) {
    const isConsecutiveDay =
      current.lastPlayedDate !== '' &&
      differenceInCalendarDays(
        new Date(today),
        new Date(current.lastPlayedDate),
      ) === 1;

    currentStreak = isConsecutiveDay ? current.currentStreak + 1 : 1;
    longestStreak = Math.max(current.longestStreak, currentStreak);
    lastPlayedDate = today;
  }

  const previousStat = current.stats[gameId];
  const nextStat: GameStat = {
    timesPlayed: (previousStat?.timesPlayed ?? 0) + (previousStatus ? 0 : 1),
    wins: (previousStat?.wins ?? 0) + (status === 'win' ? 1 : 0),
    losses: (previousStat?.losses ?? 0) + (status === 'lose' ? 1 : 0),
    lastPlayedDate: today,
  };

  return {
    ...current,
    currentStreak,
    longestStreak,
    lastPlayedDate,
    today: {
      date: today,
      results: { ...todayResultsBeforeThisGame, [gameId]: status },
    },
    stats: { ...current.stats, [gameId]: nextStat },
  };
}

/**
 * Release stages whose completions should be recorded against the
 * player's permanent stats/streak. Every other stage (`'demo'`,
 * `'maintenance'`, `'disabled'`, `'soon'`, `'unreleased'`, `'retired'`)
 * is excluded by default, so newly added stages are opted out unless
 * explicitly added here.
 */
const STATS_ELIGIBLE_RELEASE_STAGES: ReadonlySet<GameInfo['release']> = new Set(
  ['stable', 'beta'],
);

/**
 * Records a game's outcome against the current user's
 * `DailyUser` document: advances their daily streak (at most once per
 * day) and updates that game's play stats. Uses a transaction to avoid
 * duplicate counts or overwriting concurrent outcomes, then updates the
 * cached React Query data rather than refetching. Repeated tried outcomes
 * are ignored; a later win or loss upgrades the existing play.
 *
 * Silently no-ops if there's no signed-in user or the `DailyUser` hasn't
 * been loaded into the query cache yet (it's always loaded by the Hub
 * before any game can be played). Write failures are logged but otherwise
 * swallowed, since this tracking is purely supplementary to local
 * gameplay state.
 *
 * Only terminal outcomes set the caller's per-day `cloudSynced` guard,
 * after a successful transaction, so tried outcomes remain upgradeable
 * and failed writes do not block retries.
 *
 * @param gameId - Game storage key, matching a `GameInfo.key`.
 * @param release - The game's current `GameInfo.release` stage; this call
 *   no-ops entirely unless it's in {@link STATS_ELIGIBLE_RELEASE_STAGES}
 *   (e.g. a demo or disabled game's results shouldn't affect the
 *   player's permanent stats or streak).
 * @param status - Whether the game was tried, won, or lost.
 * @param cloudSynced - The caller's current `GameState.cloudSynced` flag;
 *   when truthy, this call no-ops.
 * @param markSynced - Callback that persists `cloudSynced: true` onto the
 *   caller's `GameState` (typically `updateLocalStorage`), called after
 *   successfully recording a terminal outcome.
 */
export async function recordGameCompletion(
  gameId: string,
  release: GameInfo['release'],
  status: GameCompletionStatus,
  cloudSynced: boolean | undefined,
  markSynced: () => void,
): Promise<void> {
  if (!STATS_ELIGIBLE_RELEASE_STAGES.has(release)) return;
  if (cloudSynced) return;

  const uid = useAuthStore.getState().user?.uid;
  if (!uid) return;

  const queryKey = ['dailyUser', uid];
  const current = queryClient.getQueryData<DailyUser>(queryKey);
  if (!current) {
    // biome-ignore lint/suspicious/noConsole: supplementary tracking, non-fatal
    console.warn(
      `recordGameCompletion: no cached DailyUser for ${uid}, skipping.`,
    );
    return;
  }

  const today = getToday();
  if (buildDailyUserUpdate(current, gameId, status, today) === current) {
    return;
  }

  try {
    const userRef = doc(firestore, 'dailyUsers', uid);
    const next = await runTransaction(firestore, async (transaction) => {
      const snapshot = await transaction.get(userRef);
      if (!snapshot.exists()) {
        throw new Error(`DailyUser document not found for ${uid}`);
      }

      const persisted = snapshot.data() as DailyUser;
      const updated = buildDailyUserUpdate(persisted, gameId, status, today);
      if (updated !== persisted) {
        transaction.update(userRef, {
          currentStreak: updated.currentStreak,
          longestStreak: updated.longestStreak,
          lastPlayedDate: updated.lastPlayedDate,
          today: updated.today,
          [`stats.${gameId}`]: updated.stats[gameId],
        });
      }
      return updated;
    });
    queryClient.setQueryData(queryKey, next);
    if (status !== 'tried') {
      markSynced();
    }
  } catch (error) {
    // biome-ignore lint/suspicious/noConsole: supplementary tracking, non-fatal
    console.warn('recordGameCompletion: failed to persist', error);
  }
}
