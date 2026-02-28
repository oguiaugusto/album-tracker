export type User = {
  id: string;
  email: string;
  password: string;
  name: string;
};

export type UserPublic = Omit<User, 'password'> & {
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
