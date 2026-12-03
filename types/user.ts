// Shapes returned by the auth and users endpoints (kothay-khelbo-server).

export type Role = "PLAYER" | "OWNER" | "ADMIN";

export type SessionUser = {
  id: string;
  email: string;
  role: Role;
  status: "ACTIVE" | "SUSPENDED";
  signupMethod: "EMAIL" | "GOOGLE" | "INVITED";
  mustChangePassword: boolean;
  createdAt: string;
  profile: {
    name: string;
    phone: string | null;
    photoUrl: string | null;
  } | null;
};

// GET /users/me adds two flags the profile page needs.
export type Me = SessionUser & {
  hasPassword: boolean;
  isDemo: boolean;
};

export type AuthTokens = { accessToken: string; refreshToken?: string };

// Login, verify-email, Google login and change-password all return this.
export type AuthResult = Required<AuthTokens> & { user: SessionUser };
