"use server";

import bcrypt from "bcryptjs";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { and, eq, gt, sql } from "drizzle-orm";

import { db } from "@/lib/db";
import { users, accounts, accountMembers, verificationTokens } from "@/lib/db/schema";

import {
  forgotPasswordSchema,
  registerSchema,
  resetPasswordSchema,
} from "@/lib/validations/auth";

const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

function hashPasswordResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function getPasswordResetUrl(token: string) {
  const baseUrl =
    process.env.APP_URL ??
    process.env.AUTH_URL ??
    process.env.NEXTAUTH_URL ??
    "http://localhost:3000";

  return `${baseUrl.replace(/\/$/, "")}/reset-password?token=${encodeURIComponent(token)}`;
}

async function sendPasswordResetEmail(email: string, resetUrl: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    throw new Error("Password reset email is not configured");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Reset your InvoicePilot password",
      html: `
        <p>You requested a password reset for InvoicePilot.</p>
        <p><a href="${resetUrl}">Reset your password</a></p>
        <p>This link expires in one hour. If you did not request this, you can ignore this email.</p>
      `,
    }),
  });

  if (!response.ok) {
    throw new Error(`Password reset email provider returned ${response.status}`);
  }
}

export async function registerUser(formData: FormData) {
  const result = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    businessName: formData.get("businessName"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const { name, email, password, businessName } = result.data;

  try {
    const [existingUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(sql`lower(${users.email})`, email))
      .limit(1);

    if (existingUser) {
      return {
        success: false,
        message: "Unable to register with these details",
      };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const slugBase = businessName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 100);

    const slug = `${slugBase || "workspace"}-${randomUUID()}`;

    await db.transaction(async (tx) => {
      // 1. Create user
      const [user] = await tx
        .insert(users)
        .values({
          name,
          email,
          passwordHash,
        })
        .returning({ id: users.id });

      // 2. Create workspace
      const [account] = await tx
        .insert(accounts)
        .values({
          name: businessName,
          slug,
          ownerId: user.id,
        })
        .returning({ id: accounts.id });

      // 3. Assign owner role
      await tx.insert(accountMembers).values({
        accountId: account.id,
        userId: user.id,
        role: "owner",
      });
    });

    return {
      success: true,
      message: "Account created successfully",
    };
  } catch (error) {
    console.error("========== REGISTRATION ERROR ==========");
    console.error(error);
    console.error("========================================");

    return {
      success: false,
      message: "Unable to create account. Please try again.",
    };
  }
}

export async function requestPasswordReset(email: string) {
  const result = forgotPasswordSchema.safeParse({ email });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  const normalizedEmail = result.data.email;

  try {
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(sql`lower(${users.email})`, normalizedEmail))
      .limit(1);

    if (!user) {
      return {
        success: true,
        message: "If an account exists for that email, a reset link has been sent.",
      };
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = hashPasswordResetToken(token);
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS).toISOString();

    await db.transaction(async (tx) => {
      await tx.delete(verificationTokens).where(eq(verificationTokens.identifier, normalizedEmail));
      await tx.insert(verificationTokens).values({
        identifier: normalizedEmail,
        token: tokenHash,
        expires: expiresAt,
      });
    });

    const resetUrl = getPasswordResetUrl(token);

    if (process.env.NODE_ENV === "development" && !process.env.RESEND_API_KEY) {
      return {
        success: true,
        message: "Development reset link created.",
        resetUrl,
      };
    }

    await sendPasswordResetEmail(normalizedEmail, resetUrl);

    return {
      success: true,
      message: "If an account exists for that email, a reset link has been sent.",
    };
  } catch (error) {
    console.error("PASSWORD RESET REQUEST ERROR:", error);

    return {
      success: false,
      message: "Unable to send a reset link. Please try again.",
    };
  }
}

export async function resetPassword(token: string, password: string, confirmPassword: string) {
  const result = resetPasswordSchema.safeParse({ password, confirmPassword });

  if (!result.success) {
    return {
      success: false,
      message: result.error.issues[0].message,
    };
  }

  if (!token) {
    return {
      success: false,
      message: "This password reset link is invalid or has expired.",
    };
  }

  try {
    const tokenHash = hashPasswordResetToken(token);
    const passwordHash = await bcrypt.hash(result.data.password, 12);
    const resetToken = await db.transaction(async (tx) => {
      const [consumedToken] = await tx
        .delete(verificationTokens)
        .where(
          and(
            eq(verificationTokens.token, tokenHash),
            gt(verificationTokens.expires, new Date().toISOString()),
          ),
        )
        .returning({ identifier: verificationTokens.identifier });

      if (!consumedToken) {
        return null;
      }

      await tx
        .update(users)
        .set({
          passwordHash,
          updatedAt: new Date().toISOString(),
        })
        .where(eq(sql`lower(${users.email})`, consumedToken.identifier));

      return consumedToken;
    });

    if (!resetToken) {
      return {
        success: false,
        message: "This password reset link is invalid or has expired.",
      };
    }

    return {
      success: true,
      message: "Password updated successfully.",
    };
  } catch (error) {
    console.error("PASSWORD RESET ERROR:", error);

    return {
      success: false,
      message: "Unable to reset your password. Please try again.",
    };
  }
}
