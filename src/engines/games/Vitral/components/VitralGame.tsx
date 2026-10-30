import { GameStat, GameStatsRow } from '@components/games/GameStats';
import { GameTitle } from '@components/games/GameTitle';
import { Hearts } from '@components/games/Hearts';
import { SeeResultsButton } from '@components/games/SeeResultsButton';
import { Clock3, Coins, Puzzle } from 'lucide-react';
import type { DailyVitralEntry } from 'types/games';
import { gameInfo } from '../info';
import {
  HEART_LOSS_INTERVAL_SECONDS,
  VITRAL_TOTAL_HEARTS,
} from '../utils/constants';
import type { GameState } from '../utils/types';
import { useVitralEngine } from '../utils/useVitralEngine';
import { PuzzleBoard } from './PuzzleBoard';
import { ResultsSplash } from './ResultsSplash';

/**
 * Props accepted by the {@link VitralGame} component.
 */
export type VitralGameProps = {
  /**
   * Today's Vitral payload used to render the puzzle and results.
   */
  data: DailyVitralEntry;
  /**
   * Persisted-or-fresh starting state resolved before the game engine mounts.
   */
  initialState: GameState;
};

/**
 * Renders the full interactive Vitral experience from a precomputed initial
 * state.
 *
 * @param props Today's Vitral payload and resolved initial state.
 * @returns The rendered Vitral game body.
 */
export function VitralGame({ data, initialState }: VitralGameProps) {
  const {
    imageUrl,
    hearts,
    showResults,
    setShowResults,
    isWin,
    isComplete,
    score,
    progress,
    time,
    totalTime,
    measures,
    boardRef,
    startDrag,
    grid,
    activeDrag,
    activeGroupSlotIndexes,
    targetGroupSlotIndexes,
    hiddenPieceIds,
    justDroppedPieceIds,
    justLockedPieceIds,
    getBorders,
    correctPieces,
  } = useVitralEngine(data, initialState);

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 pb-4">
      <GameStatsRow
        progress={isComplete ? 1 : progress}
        color={gameInfo.color}
      >
        <GameStat
          icon={Puzzle}
          value={`${correctPieces}/${data.pieces.length}`}
          label="Peças corretas"
        />

        <div className="flex items-center justify-center">
          <Hearts
            remaining={hearts}
            total={VITRAL_TOTAL_HEARTS}
            size={16}
          />
        </div>

        <GameStat
          icon={Coins}
          value={score}
          label="Pontuação"
          align="end"
        />
      </GameStatsRow>

      <GameTitle
        title={data.title}
        description={`Arraste uma peça para perto de outra que combine para grudá-las. Você perde um coração a cada ${
          HEART_LOSS_INTERVAL_SECONDS + data.pieces.length
        } segundos (${HEART_LOSS_INTERVAL_SECONDS}s mínimo + 1s por peça).`}
      />

      <PuzzleBoard
        imageUrl={imageUrl}
        grid={grid}
        measures={measures}
        isComplete={isComplete}
        isWin={isWin}
        activeGroupSlotIndexes={activeGroupSlotIndexes}
        targetGroupSlotIndexes={targetGroupSlotIndexes}
        hiddenPieceIds={hiddenPieceIds}
        justDroppedPieceIds={justDroppedPieceIds}
        justLockedPieceIds={justLockedPieceIds}
        activeDrag={activeDrag}
        boardRef={boardRef}
        getBorders={getBorders}
        startDrag={(index, event) =>
          startDrag(index, event.nativeEvent.clientX, event.nativeEvent.clientY)
        }
      />

      <GameStatsRow
        progress={
          isComplete
            ? 1
            : Math.min(
                1,
                totalTime /
                  (VITRAL_TOTAL_HEARTS *
                    (HEART_LOSS_INTERVAL_SECONDS + data.pieces.length)),
              )
        }
        color={gameInfo.color}
      >
        <div />
        <GameStat
          icon={Clock3}
          value={time}
          label="Tempo decorrido"
          align="center"
        />
        <div />
      </GameStatsRow>

      <SeeResultsButton
        isComplete={isComplete}
        setShowResults={setShowResults}
      />

      {isComplete && showResults && (
        <ResultsSplash
          data={data}
          win={isWin}
          hearts={hearts}
          challengeNumber={data.number}
          totalTime={totalTime}
          score={score}
          correctPieces={correctPieces}
          onClose={() => setShowResults(false)}
        />
      )}
    </div>
  );
}
