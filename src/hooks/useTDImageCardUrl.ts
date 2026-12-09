// Internal
import { useTDBaseUrl } from './useTDBaseUrl';

/**
 * Returns the full image URL for a given card ID and source type.
 *
 * This hook constructs the image URL by replacing hyphens in the `cardId` with slashes,
 * appending the file extension, and prefixing it with the selected library URL.
 * TD deck IDs use the decks library unless the classic source is selected.
 *
 * @param cardId - The unique identifier of the card, with hyphens to be replaced by slashes.
 * @param source - The source type for the image, either `'images'` or `'classic'`. Defaults to `'images'`.
 * @param fileExtension - The image extension, defaulting to jpg.
 * @returns The complete URL string for the card image.
 * @throws If the selected library's URL configuration is missing.
 */
export function useTDImageCardUrl(
  cardId: string,
  source: 'images' | 'classic' = 'images',
  fileExtension: 'jpg' | 'png' | 'gif' = 'jpg',
): string {
  const imageURL = cardId.replace(/-/g, '/');
  const library =
    source === 'classic'
      ? 'classic'
      : imageURL.startsWith('td')
        ? 'images-decks'
        : 'images';
  const { getUrl } = useTDBaseUrl(library);

  return getUrl(`${imageURL}.${fileExtension}`);
}
