import { UserCircle, Menu, X, LogOut } from "lucide-react";

import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";

interface HeaderProps {
  sidebarOpen?: boolean;
  onMenuClick?: () => void;
}

interface HeaderProps {
  user: {
    name?: string | null;
    email?: string | null;
  };
}

export default function Header({ sidebarOpen, onMenuClick, user }: HeaderProps) {
  return (
    <header className="app-header relative z-10 ">
      <div className="header-left">
        <button
          type="button"
          className="  menu-button"
          onClick={onMenuClick}
          aria-label="Toggle Menu"
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? <X size={36} /> : <Menu size={36} />}
        </button>
        <Link href="/" className="logo-link">
          <div className="logo-box">
            <Image
              src="/images/invoice_logo_ic.png"
              alt="Logo"
              width={75}
              height={75}
              className="h-full w-full object-fill"
            />
          </div>

          <h1>InvoicePilot</h1>
        </Link>
      </div>

      <div className="header-right">
        <HoverCard>
          <HoverCardTrigger
            render={
              <div className="flex items-center gap-2 cursor-pointer">
                <button
                  type="button"
                  aria-label="User information"
                  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#1b4575] text-yellow-200"
                >
                  <UserCircle size={18} />
                </button>
                <p className="text-lg font-semibold text-gray-900">{user.name || "User"}</p>
              </div>
            }
          />
          <HoverCardContent align="end" side="bottom" sideOffset={8} className="z-9999 w-72">
            {/* User information */}
            <div className="flex items-center gap-3 rounded-lg p-2">
              <UserCircle className="h-10 w-10 shrink-0 text-[#1b4575]" />
              <div className="min-w-0">
                <p className="font-semibold text-gray-900">{user.name || "User"}</p>
                <p className="truncate text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>

            {/* Logout */}
            <div className="mt-2 border-t pt-2">
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex w-full cursor-pointer items-center gap-3 rounded-lg bg-gray-100 p-2 text-left transition-colors hover:bg-gray-200"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#1b4575] text-yellow-200">
                  <LogOut size={18} />
                </div>
                <span className="text-sm font-semibold text-gray-800">Logout</span>
              </button>
            </div>
          </HoverCardContent>
        </HoverCard>
      </div>
    </header>
  );
}
