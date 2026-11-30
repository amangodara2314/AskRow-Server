export type RegisterUserRequest = {
  name: string;
  email: string;
  password: string;
};

export type RegisterUserResponse = {
  isVerified: boolean;
  message: string;
};

export type LoginUserRequest = {
  email: string;
  password: string;
};

export type LoginUserResponse =
  | RegisterUserResponse
  | {
      accessToken: string;
      refreshToken: string;
      sessionId: string;
      message: string;
    };
