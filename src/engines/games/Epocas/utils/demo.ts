import type { DailyEpocasEntry } from 'types/games';

/**
 * Builds a fixed Épocas challenge for the development mock response.
 *
 * @returns A fixed demo `DailyEpocasEntry`.
 */
export function getEpocasDemo(): DailyEpocasEntry {
  return {
    id: '0000-00-00',
    number: 0,
    type: 'epocas',
    setId: 'demo',
    events: [
      { year: 1822, event: 'Independência do Brasil é proclamada' },
      { year: -753, event: 'Fundação da cidade de Roma (tradição lendária)' },
      { year: 1500, event: 'Chegada dos portugueses ao Brasil' },
      { year: 1969, event: 'Primeira chegada do homem à Lua' },
      { year: 1888, event: 'Abolição da escravatura no Brasil' },
    ],
  };
}
