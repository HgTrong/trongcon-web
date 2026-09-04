export type User = {
  id: number;
  email: string;
  name: string;
  first_name: string;
  last_name: string;
  gender: string;
  language: string;
  member_since: string;
  last_login?: string | null;
  account_type: string;
  profile_picture?: string;
  roles?: string[];
  created_at: string;
  updated_at: string;
};

export type AuthSession = {
  token: string;
  user: User;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type SignupPayload = {
  email: string;
  password: string;
  first_name?: string;
  last_name?: string;
  gender?: string;
  language?: string;
  otp: string;
};
