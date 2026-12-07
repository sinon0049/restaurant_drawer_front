export interface UserData {
  email: string;
  name: string;
  password: string | null;
  facebookId: string | null;
  googleId: string | null;
}

export interface SignInData extends Pick<UserData, "email" | "password"> {}
export interface SignUpData
  extends Pick<UserData, "email" | "password" | "name"> {}
export interface OAuthSignUpData
  extends Pick<UserData, "email" | "name" | "facebookId" | "googleId"> {}

export interface OAuthUserData extends OAuthSignUpData {
  id: number;
  isPwdSet: boolean;
}

export interface UpdatedPassword {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdatedProfile {
  email?: string;
  name?: string;
  facebookId?: string | null;
  googleId?: string | null;
}
