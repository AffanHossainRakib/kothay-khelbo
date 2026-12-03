import type { Role } from "@/types/user";

// Public on purpose: the one-click demo login on /login uses them, and the
// admin one goes in the assignment submission. Seeded by the API's `pnpm db:seed`
// (kothay-khelbo-server/src/constants/demoAccounts.ts). The API refuses any
// password change on them, so the next visitor can always log in.
export const DEMO_ACCOUNTS: {
  role: Role;
  label: string;
  email: string;
  password: string;
}[] = [
  {
    role: "PLAYER",
    label: "Player",
    email: "player@kothaykhelbo.demo",
    password: "Player@1234",
  },
  {
    role: "OWNER",
    label: "Owner",
    email: "owner@kothaykhelbo.demo",
    password: "Owner@1234",
  },
  {
    role: "ADMIN",
    label: "Admin",
    email: "admin@kothaykhelbo.demo",
    password: "Admin@1234",
  },
];
