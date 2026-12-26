"use client";

import { useState } from "react";
import Header from "@/components/auth/Header";
import Sidebar from "@/components/auth/Sidebar";

interface UserProps {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  accountId: string;
  role: "owner" | "member";
}

interface LayoutProps {
  children: React.ReactNode;
  user: UserProps;
}

export default function ProtectedLayoutClient({ children, user }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setSidebarOpen((current) => !current);
  };

  return (
    <div className="app-layout">
      <Header sidebarOpen={sidebarOpen} onMenuClick={toggleSidebar} user={user} />

      <Sidebar sidebarOpen={sidebarOpen} onMenuClick={toggleSidebar} />

      <main className="main-content">{children}</main>
    </div>
  );
}
