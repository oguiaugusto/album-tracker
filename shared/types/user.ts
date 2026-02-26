export type User = {
  id: string;
  email: string;
  password: string;
  name: string;
  // emailConfirmed: boolean;
};

export type UserPublic = Omit<User, 'password'> & {
  emailConfirmed: boolean; /* Temporary. Remove it when added to actual user table */
  activity: {
    albumsSaved: number;
    ratings: {
      album: {
        average: number;
        count: number;
      };
      tracks: {
        average: number;
        count: number;
      };
    }
  };
};
