import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { eq, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { users, accountMembers } from "@/lib/db/schema";

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: {
    strategy: "jwt",
  },

  pages: {
    signIn: "/login",
  },

  providers: [
    Credentials({
      credentials: {
        email: {
          label: "Email",
          type: "email",
        },
        password: {
          label: "Password",
          type: "password",
        },
      },

      async authorize(credentials) {
        const result = loginSchema.safeParse(credentials);

        if (!result.success) {
          return null;
        }

        const { email, password } = result.data;

        const [user] = await db
          .select()
          .from(users)
          .where(eq(sql`lower(${users.email})`, email.toLowerCase()))
          .limit(1);

        if (!user) {
          return null;
        }

        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

        if (!isPasswordValid) {
          return null;
        }

        const [membership] = await db
          .select({
            accountId: accountMembers.accountId,
            role: accountMembers.role,
          })
          .from(accountMembers)
          .where(eq(accountMembers.userId, user.id))
          .limit(1);

        if (!membership) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          image: user.image,
          accountId: membership.accountId,
          role: membership.role,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;

        if ("accountId" in user && typeof user.accountId === "string") {
          token.accountId = user.accountId;
        }

        if ("role" in user && (user.role === "owner" || user.role === "member")) {
          token.role = user.role;
        }
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.accountId = token.accountId as string;
        session.user.role = token.role as "owner" | "member";
      }

      return session;
    },
  },
});
