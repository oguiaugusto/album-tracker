export type Library = {
  albumRating?: number;
  albumIsFavorite?: boolean;
  albumReview?: string;
  trackRatings?: Record<number, { rating: number; isFavorite: boolean }>;
  updatedAt?: Date;
};

export type LibraryDTO = Library & {
  userId: string;
  albumId: number;
};
