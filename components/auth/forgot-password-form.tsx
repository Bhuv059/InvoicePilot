"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";

import { requestPasswordReset } from "@/app/actions/auth";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ForgotPasswordValues = {
  email: string;
};

export default function ForgotPasswordForm() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [resetUrl, setResetUrl] = useState("");
  const [isPending, startTransition] = useTransition();

  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  function onSubmit(values: ForgotPasswordValues) {
    setMessage("");
    setError("");
    setResetUrl("");

    startTransition(async () => {
      const result = await requestPasswordReset(values.email);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(result.message);
      if ("resetUrl" in result && typeof result.resetUrl === "string") {
        setResetUrl(result.resetUrl);
      }
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">Email address</Label>
        <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
        {form.formState.errors.email && (
          <p className="text-sm err-message">{form.formState.errors.email.message}</p>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm err-message">
          {error}
        </p>
      )}

      {message && (
        <p role="status" className="text-sm">
          {message}
        </p>
      )}

      {resetUrl && (
        <p className="text-sm">
          <Link href={resetUrl} className="font-medium underline">
            Open development reset link
          </Link>
        </p>
      )}

      <Button type="submit" className="h-10 w-full" disabled={isPending}>
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          "Send reset link"
        )}
      </Button>

      <p className="text-center text-xs">
        <Link href="/login" className="font-medium hover:underline">
          Back to sign in
        </Link>
      </p>
    </form>
  );
}
