import { queryOptions } from '@tanstack/react-query';

/**
 * Shares sprite fetching and cache keys between rendering and preloading.
 *
 * @param source Sprite sheet name without its extension.
 * @param url Configured URL of the sprite sheet.
 * @returns Query options for the sheet's SVG content.
 */
export function getSpriteQueryOptions(source: string, url: string) {
  return queryOptions({
    queryKey: ['sprite', source],
    queryFn: async () => {
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Failed to load sprite source: ${source}`);
      }

      return await response.text();
    },
  });
}
