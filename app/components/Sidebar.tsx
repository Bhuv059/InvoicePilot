import { LayoutDashboard, FileText } from "lucide-react";
import Link from "next/link";

interface SidebarProps {
  sidebarOpen: boolean;
  onMenuClick: () => void;
}

export default function Sidebar({ sidebarOpen, onMenuClick }: SidebarProps) {
  return (
    <div className={`sidebar-container ${sidebarOpen ? "open" : ""}`}>
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <nav className="sidebar-nav">
          <Link href="/" className="sidebar-link active" onClick={onMenuClick}>
            <LayoutDashboard size={20} />
            <span>Dashboard</span>
          </Link>

          <Link href="/invoices" className="sidebar-link" onClick={onMenuClick}>
            <FileText size={20} />
            <span>Invoices</span>
          </Link>
        </nav>
      </aside>
    </div>
  );
}
