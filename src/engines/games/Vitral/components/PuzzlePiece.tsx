import { motion } from 'motion/react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import {
  BORDER_STYLE,
  COLS,
  LOCKED_BORDER_STYLE,
  LOCKED_GLOW_DURATION_MS,
} from '../utils/constants';
import type { PieceBorders } from '../utils/types';
import { PieceArtwork } from './PieceArtwork';

/**
 * Props accepted by the {@link PuzzlePiece} component.
 */
type PuzzlePieceProps = {
  /**
   * Id of the rendered piece.
   */
  pieceId: number;
  /**
   * Slot index currently occupied by the piece.
   */
  currentSlotIndex: number;
  /**
   * Total row count in today's puzzle.
   */
  totalRows: number;
  /**
   * Full source image URL for the puzzle artwork.
   */
  imageUrl: string;
  /**
   * Board cell width, in pixels.
   */
  cellWidth: number;
  /**
   * Board cell height, in pixels.
   */
  cellHeight: number;
  /**
   * Whether this piece should be hidden while its group is rendered in the overlay.
   */
  isHidden: boolean;
  /**
   * Whether this piece just landed from a completed drag and should skip
   * its spring transition for this render, snapping straight to its new
   * slot instead of visibly traveling from its pre-drag position (the drag
   * overlay already carried it here).
   */
  skipEnterTransition: boolean;
  /**
   * Whether interactions should be disabled because the game is complete.
   */
  disabled: boolean;
  /**
   * Which seams should stay visible for this piece.
   */
  borders: PieceBorders;
  /**
   * Whether this piece is sitting in its final solved slot. Locked pieces
   * render a gold border on their exposed seams instead of the regular
   * dark one, so solved clusters stand out from the rest of the board.
   */
  isLocked: boolean;
  /**
   * Whether this piece just locked into its final slot this render, so it
   * should play a one-time gold glow animation.
   */
  justLocked: boolean;
  /**
   * Called when the player starts dragging this piece.
   */
  onPointerDown: (
    slotIndex: number,
    event: ReactPointerEvent<HTMLButtonElement>,
  ) => void;
};

/**
 * Renders one draggable Vitral piece at its absolute board position,
 * animating between slots and hiding seams between already-connected
 * neighbors. Pieces locked into their final slot render a gold border and
 * play a one-time glow the moment they first lock in.
 *
 * @param props Piece identity, board position, sizing, lock state, and
 *   drag handler.
 * @returns The rendered puzzle piece button.
 */
export function PuzzlePiece({
  pieceId,
  currentSlotIndex,
  totalRows,
  imageUrl,
  cellWidth,
  cellHeight,
  isHidden,
  skipEnterTransition,
  disabled,
  borders,
  isLocked,
  justLocked,
  onPointerDown,
}: PuzzlePieceProps) {
  const col = currentSlotIndex % COLS;
  const row = Math.floor(currentSlotIndex / COLS);
  const left = col * cellWidth;
  const top = row * cellHeight;
  const borderStyle = isLocked ? LOCKED_BORDER_STYLE : BORDER_STYLE;

  return (
    <motion.button
      type="button"
      initial={false}
      animate={{ top, left }}
      transition={
        skipEnterTransition
          ? { duration: 0 }
          : { type: 'spring', stiffness: 320, damping: 28 }
      }
      className="absolute overflow-hidden bg-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/85 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent"
      style={{
        width: cellWidth,
        height: cellHeight,
        opacity: isHidden ? 0 : 1,
        cursor: disabled ? 'default' : 'grab',
        zIndex: isHidden ? 0 : 10,
        touchAction: 'none',
      }}
      onPointerDown={(event) => onPointerDown(currentSlotIndex, event)}
      disabled={disabled}
      aria-label={`Peça ${pieceId + 1}`}
    >
      <PieceArtwork
        pieceId={pieceId}
        imageUrl={imageUrl}
        totalRows={totalRows}
      />

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          borderTop: borders.top ? borderStyle : 'none',
          borderRight: borders.right ? borderStyle : 'none',
          borderBottom: borders.bottom ? borderStyle : 'none',
          borderLeft: borders.left ? borderStyle : 'none',
        }}
      />

      {justLocked && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            animation: `vitral-piece-lock-glow ${LOCKED_GLOW_DURATION_MS}ms ease-out`,
          }}
        />
      )}
    </motion.button>
  );
}
