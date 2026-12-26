"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";

import { registerSchema } from "@/lib/validations/auth";
import { registerUser } from "@/app/actions/auth";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type RegisterValues = {
  name: string;
  email: string;
  businessName: string;
  password: string;
  confirmPassword: string;
};

export default function RegisterForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      businessName: "",
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit(values: RegisterValues) {
    setError("");

    const formData = new FormData();

    Object.entries(values).forEach(([key, value]) => {
      formData.append(key, value);
    });

    startTransition(async () => {
      const result = await registerUser(formData);

      if (!result.success) {
        setError(result.message);
        return;
      }

      router.push("/login?registered=true");
    });
  }

  return (
    <div className="w-full max-w-2xl">
      <Card className="auth-layout-card">
        <CardHeader className="auth-layout-card-Header">
          <CardTitle>Create Account</CardTitle>
        </CardHeader>

        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {[
              { name: "name", label: "Full name", type: "text" },
              {
                name: "businessName",
                label: "Business name",
                type: "text",
              },
              { name: "email", label: "Email address", type: "email" },
            ].map((field) => (
              <div key={field.name} className="space-y-2">
                <Label htmlFor={field.name}>{field.label}</Label>
                <Input
                  id={field.name}
                  type={field.type}
                  autoComplete={field.name === "email" ? "email" : "name"}
                  {...form.register(field.name as keyof RegisterValues)}
                />
                {form.formState.errors[field.name as keyof RegisterValues] && (
                  <p className="text-sm err-message">
                    {form.formState.errors[field.name as keyof RegisterValues]?.message}
                  </p>
                )}
              </div>
            ))}

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.formState.errors.password && (
                <p className="text-sm err-message">{form.formState.errors.password.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                {...form.register("confirmPassword")}
              />
              {form.formState.errors.confirmPassword && (
                <p className="text-sm err-message">{form.formState.errors.confirmPassword.message}</p>
              )}
            </div>

            {error && (
              <p role="alert" className="text-sm err-message">
                {error}
              </p>
            )}

            <Button type="submit" className="h-10 w-full" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Already have an account?{" "}
              <a href="/login" className="font-medium text-primary hover:underline">
                Sign in
              </a>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
