import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    accountId: string;
    role: "owner" | "member";
  }

  interface Session {
    user: {
      id: string;
      accountId: string;
      role: "owner" | "member";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    accountId: string;
    role: "owner" | "member";
  }
}
