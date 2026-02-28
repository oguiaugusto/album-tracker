export type UserDTO = {
  name: string;
  email: string;
  password: string;
};

export type RefreshTokenDTO = {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
};

export type PasswordResetDTO = {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
};
