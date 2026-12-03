export type RegisterUserResponse = {
  isVerified: boolean;
  message: string;
};

export type LoginUserResponse =
  | RegisterUserResponse
  | {
      accessToken: string;
      refreshToken: string;
      sessionId: string;
      message: string;
    };
