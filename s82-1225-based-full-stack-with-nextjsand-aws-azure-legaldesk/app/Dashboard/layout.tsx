"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";

const NAV_ITEMS = [
  { href: "/Dashboard", label: "Overview", icon: "📊", roles: ["admin", "partner", "associate", "clerk"] },
  { href: "/Dashboard/cases", label: "Cases", icon: "📁", roles: ["admin", "partner", "associate", "clerk"] },
  { href: "/Dashboard/deadlines", label: "Deadlines", icon: "🔥", roles: ["admin", "partner", "associate", "clerk"] },
  { href: "/Dashboard/calendar", label: "Calendar", icon: "📅", roles: ["admin", "partner", "associate", "clerk"] },
  { href: "/Dashboard/audit-trail", label: "Audit Trail", icon: "📋", roles: ["admin", "partner"] },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Navbar */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-md bg-blue-600 text-white flex items-center justify-center text-sm">
              ⚖️
            </div>
            <span className="font-bold text-lg text-gray-900">LegalDesk</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white shadow-sm min-h-[calc(100vh-65px)] p-4">
          <nav className="space-y-1">
            {NAV_ITEMS.filter((item) => user && item.roles.includes(user.role)).map((item) => {
              const isActive =
                item.href === "/Dashboard"
                  ? pathname === "/Dashboard"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${isActive
                      ? "bg-blue-50 text-blue-700 border-l-3 border-blue-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
