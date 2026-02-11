export type LibraryDTO = {
  userId: string;
  albumId: number;
  albumRating?: number;
  albumReview?: string;
  trackRatings?: Record<string, number>;
};
