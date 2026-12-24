import { UserCircle, Menu, X, LogOut } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface HeaderProps {
  sidebarOpen?: boolean;
  onMenuClick?: () => void;
}

export default function Header({ sidebarOpen, onMenuClick }: HeaderProps) {
  return (
    <header className="app-header">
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

          <h1>Invoice Pilot</h1>
        </Link>
      </div>

      <div className="header-right">
        <button className="header-button user-button">
          <UserCircle size={18} />
        </button>

        <button className="header-button user-button">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
