import type { Library } from '../types/library';

function normalizeTrackRatings(
  trackRatings: Record<
    number,
    number | { rating: number; isFavorite?: boolean }
  >,
) {
  const normalized: Library['trackRatings'] = {};

  for (const [trackId, rating] of Object.entries(trackRatings)) {
    if (typeof rating === 'number') {
      normalized[trackId as unknown as number] = { rating, isFavorite: false };
    } else {
      normalized[trackId as unknown as number] = {
        rating: rating.rating,
        isFavorite: rating.isFavorite ?? false,
      };
    }
  }

  return normalized;
}

export { normalizeTrackRatings };
