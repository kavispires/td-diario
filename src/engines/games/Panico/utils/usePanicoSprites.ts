import { getItemSpriteSource } from '@components/games/DailyItem';
import { getSpriteQueryOptions } from '@components/sprites/queries';
import { useTDBaseUrl } from '@hooks/useTDBaseUrl';
import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';
import type { ButtonEntry } from './types';

/**
 * Resolves warehouse-good sprite coordinates from an encoded good id.
 *
 * @param goodId Encoded warehouse-good id such as `good-32`.
 * @returns The sprite sheet source and symbol id.
 */
export function getWarehouseGoodSource(goodId: string): [string, string] {
  const match = goodId.match(/\d+/);
  const numId = match ? Number.parseInt(match[0] ?? '0', 10) : 0;
  const spriteId = `good-${numId}`;
  const source = `warehouse-goods-${Math.ceil(numId / 64) * 64}`;
  return [source, spriteId];
}

/**
 * Loads every sprite sheet used by the resolved sequence into Sprite's cache
 * and keeps the queries observed throughout the game so they cannot expire.
 *
 * @param buttons Today's resolved buttons, including decoys and memory pools.
 * @returns Readiness, loading and error states, and a failed-sheet retry action.
 */
export function usePanicoSprites(buttons: ButtonEntry[]) {
  const { getUrl } = useTDBaseUrl('sprites');
  const sources = useMemo(() => {
    const sheets = new Set<string>();

    for (const { pool } of buttons) {
      if (!pool) {
        continue;
      }

      if (typeof pool.itemId === 'string') {
        sheets.add(getItemSpriteSource(pool.itemId)[0]);
      }

      for (const items of [pool.itemsIds, pool.decoyItemsIds]) {
        if (Array.isArray(items)) {
          for (const itemId of items) {
            if (typeof itemId === 'string') {
              sheets.add(getItemSpriteSource(itemId)[0]);
            }
          }
        }
      }

      if (Array.isArray(pool.goodsIds)) {
        for (const goodId of pool.goodsIds) {
          if (typeof goodId === 'string') {
            sheets.add(getWarehouseGoodSource(goodId)[0]);
          }
        }
      }
    }

    return [...sheets];
  }, [buttons]);

  const queries = useQueries({
    queries: sources.map((source) => ({
      ...getSpriteQueryOptions(source, getUrl(`${source}.svg`)),
      staleTime: Infinity,
    })),
  });

  function retry() {
    for (const query of queries) {
      if (query.isError) {
        void query.refetch();
      }
    }
  }

  return {
    isReady: queries.every((query) => query.isSuccess),
    isLoading: queries.some((query) => query.isPending || query.isFetching),
    isError: queries.some((query) => query.isError),
    retry,
  };
}
