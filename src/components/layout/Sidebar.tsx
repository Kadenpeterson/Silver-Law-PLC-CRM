"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  Clock,
  FileText,
  CheckSquare,
  MessageSquare,
  Settings,
  Scale,
  UserCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/matters", label: "Matters", icon: Briefcase },
  { href: "/contacts", label: "Contacts", icon: Users },
  { href: "/deadlines", label: "Deadlines", icon: Clock },
  { href: "/documents", label: "Documents", icon: FileText },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/communications", label: "Communications", icon: MessageSquare },
];

const bottomItems = [
  { href: "/admin/users", label: "Staff & Users", icon: UserCircle },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 flex-col bg-blue-950 text-white">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-5 border-b border-blue-900">
        <Scale className="h-6 w-6 text-amber-400 flex-shrink-0" />
        <div className="leading-tight">
          <div className="text-sm font-bold text-white">Silver Law PLC</div>
          <div className="text-xs text-blue-300">Case Management</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-blue-800 text-white"
                  : "text-blue-200 hover:bg-blue-900 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="border-t border-blue-900 px-2 py-3 space-y-0.5">
        {bottomItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-blue-800 text-white"
                  : "text-blue-200 hover:bg-blue-900 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
