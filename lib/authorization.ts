import "server-only";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { accountMembers } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export async function requireAuth() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id, accountId } = session.user;

  if (!accountId) {
    throw new Error("No active account");
  }

  const [membership] = await db
    .select()
    .from(accountMembers)
    .where(and(eq(accountMembers.userId, id), eq(accountMembers.accountId, accountId)))
    .limit(1);

  if (!membership) {
    throw new Error("Account access denied");
  }

  return {
    ...session.user,
    accountId: membership.accountId,
    role: membership.role,
  };
}

export async function requireOwner() {
  const user = await requireAuth();

  if (user.role !== "owner") {
    redirect("/dashboard");
  }

  return user;
}
