import Image from "next/image";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

import { Card, CardTitle, CardDescription, CardContent, CardHeader } from "@/components/ui/card";

interface LayoutProps {
  children: React.ReactNode;
}

export default async function AppLayout({ children }: LayoutProps) {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <div className="auth-page auth-layout-container">
      <Card className="auth-layout-card">
        <CardHeader className="auth-layout-card-Header -mt-(--card-spacing) bg-[#a5adb7] pt-(--card-spacing)">
          <CardTitle className="auth-layout-card-Title">
            <div className="logo-link justify-center">
              <div>
                <Image
                  src="/images/invoice_logo_ic.png"
                  alt="Logo"
                  width={95}
                  height={95}
                  className="h-full w-full object-fill"
                />
              </div>
              <h1 className="text-2xl font-bold">InvoicePilot</h1>
            </div>
          </CardTitle>

          <CardDescription className="text-base font-semibold">INVOICING &nbsp;MADE &nbsp;SIMPLE</CardDescription>
        </CardHeader>

        <CardContent>
          <main>{children}</main>
        </CardContent>
      </Card>
    </div>
  );
}
