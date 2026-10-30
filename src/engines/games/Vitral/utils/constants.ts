/**
 * Fixed number of columns in every Vitral puzzle board.
 */
export const COLS = 3;

/**
 * Base number of hearts granted at the start of each Vitral puzzle.
 */
export const VITRAL_TOTAL_HEARTS = 5;

/**
 * Base amount of seconds between heart losses before piece-count scaling.
 */
export const HEART_LOSS_INTERVAL_SECONDS = 20;

/**
 * Border style applied to puzzle pieces so disconnected seams stay visible.
 */
export const BORDER_STYLE = '0.5px solid rgba(0, 0, 0, 0.55)';

/**
 * Border style applied to the drag overlay preview for connected pieces.
 */
export const OVERLAY_BORDER_STYLE = '0.5px solid rgba(255, 255, 255, 0.85)';

/**
 * Border style applied to pieces already locked into their final solved
 * slot, replacing the regular seam color so locked clusters stand out.
 */
export const LOCKED_BORDER_STYLE = '1.5px solid var(--color-gold)';

/**
 * Duration, in milliseconds, of the one-time glow animation played the
 * first time a piece locks into its final slot.
 */
export const LOCKED_GLOW_DURATION_MS = 900;

/**
 * How often, in seconds of elapsed game time, a "mirage" Vitral (one with
 * multiple `cardsIds`) cycles to the next source image. Driven by the same
 * timer as the rest of the game (no separate interval).
 */
export const MIRAGE_CYCLE_INTERVAL_SECONDS = 30;
