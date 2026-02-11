export type Library = {
  albumRating?: number;
  albumReview?: string;
  trackRatings?: Record<number, number>;
  updatedAt?: Date;
};

export type LibraryDTO = Library & {
  userId: string;
  albumId: number;
};
