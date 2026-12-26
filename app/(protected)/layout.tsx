import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import ProtectedLayoutClient from "@/components/auth/ProtectedLayoutClient";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  return <ProtectedLayoutClient user={session.user}>{children}</ProtectedLayoutClient>;
}
