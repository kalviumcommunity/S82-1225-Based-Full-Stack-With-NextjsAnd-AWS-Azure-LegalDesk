"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { useRouter } from "next/navigation";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/Dashboard", label: "Overview", icon: "📊", roles: ["admin", "partner", "associate", "clerk"] },
  { href: "/Dashboard/cases", label: "Cases", icon: "📁", roles: ["admin", "partner", "associate", "clerk"] },
  { href: "/Dashboard/deadlines", label: "Deadlines", icon: "⏰", roles: ["admin", "partner", "associate", "clerk"] },
  { href: "/Dashboard/calendar", label: "Calendar", icon: "📅", roles: ["admin", "partner", "associate", "clerk"] },
  { href: "/Dashboard/audit-trail", label: "Audit Trail", icon: "📜", roles: ["admin", "partner"] },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const canCreate = user?.role === "admin" || user?.role === "partner";

  return (
    <div className="min-h-screen bg-arctic-powder">
      {/* ─── Top Header ─── */}
      <header className="sticky top-0 z-40 bg-white border-b border-[rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between px-6 py-3">
          {/* Left — Logo */}
          <div className="flex items-center gap-2.5">
            <Link href="/Dashboard" className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-nocturnal text-white flex items-center justify-center text-sm">
                ⚖️
              </div>
              <span className="font-semibold text-base text-oceanic-noir tracking-tight">
                LegalDesk
              </span>
            </Link>
          </div>

          {/* Center — Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">🔍</span>
              <input
                type="text"
                placeholder="Search cases, clients, courts..."
                className="w-full bg-arctic-powder border border-[rgba(0,0,0,0.06)] rounded-xl pl-9 pr-4 py-2 text-sm text-oceanic-noir placeholder:text-muted focus:outline-none focus:border-nocturnal focus:ring-2 focus:ring-nocturnal/10 transition"
              />
            </div>
          </div>

          {/* Right — Actions */}
          <div className="flex items-center gap-3">
            {canCreate && (
              <Link
                href="/Dashboard/cases/new"
                className="ld-btn-primary !py-2 !px-4 text-sm"
              >
                <span className="text-base">+</span> New Case
              </Link>
            )}

            {/* Notifications */}
            <div className="relative">
              

              {showNotifications && (
                <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-lg border border-[rgba(0,0,0,0.06)] p-4 z-50">
                  <h4 className="font-semibold text-sm text-oceanic-noir mb-3">Notifications</h4>
                  <div className="space-y-2.5">
                    <NotifItem icon="⏰" text="Filing deadline approaching in 2 days" time="10 min ago" />
                    <NotifItem icon="📁" text="New case assigned to you" time="1 hour ago" />
                    <NotifItem icon="📅" text="Hearing scheduled for tomorrow" time="3 hours ago" />
                  </div>
                </div>
              )}
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowUserMenu(!showUserMenu);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-arctic-powder transition"
              >
                <div className="w-8 h-8 rounded-full bg-nocturnal/10 flex items-center justify-center text-sm font-semibold text-nocturnal">
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-oceanic-noir leading-tight">{user?.name}</p>
                  <p className="text-[11px] text-muted capitalize">{user?.role}</p>
                </div>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 top-12 w-48 bg-white rounded-xl shadow-lg border border-[rgba(0,0,0,0.06)] py-2 z-50">
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-sm text-oceanic-noir hover:bg-arctic-powder transition flex items-center gap-2"
                  >
                    <span>🚪</span> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* ─── Sidebar ─── */}
        <aside className="hidden md:block w-60 bg-white border-r border-[rgba(0,0,0,0.06)] min-h-[calc(100vh-57px)] p-4 sticky top-[57px]">
          {/* ─── Primary Action ─── */}
          {canCreate && (
            <Link
              href="/Dashboard/cases/new"
              className="flex items-center justify-center gap-2 w-full bg-nocturnal text-white rounded-lg px-4 py-3 font-semibold text-sm shadow-md hover:bg-nocturnal-dark active:scale-[0.98] transition mb-4"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              New Case
            </Link>
          )}

          {/* ─── Divider ─── */}
          <div className="border-b border-[rgba(0,0,0,0.06)] mb-3"></div>

          {/* ─── Navigation ─── */}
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
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-[10px] text-sm font-medium transition ${
                    isActive
                      ? "bg-mystic-mint text-nocturnal"
                      : "text-muted hover:bg-arctic-powder hover:text-oceanic-noir"
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Sidebar footer */}
          <div className="mt-auto pt-4 border-t border-[rgba(0,0,0,0.06)] mt-8">
            <div className="bg-mystic-mint/50 rounded-xl p-3.5">
              <p className="text-xs font-semibold text-nocturnal mb-1">Need help?</p>
              <p className="text-[11px] text-muted leading-relaxed">Access documentation and support resources.</p>
            </div>
          </div>
        </aside>

        {/* ─── Main Content ─── */}
        <main className="flex-1 p-6 md:p-8 min-h-[calc(100vh-57px)]">{children}</main>
      </div>
    </div>
  );
}

/* ─── Notification Item ─── */
function NotifItem({ icon, text, time }: { icon: string; text: string; time: string }) {
  return (
    <div className="flex gap-2.5 p-2 rounded-lg hover:bg-arctic-powder transition cursor-pointer">
      <span className="text-base mt-0.5">{icon}</span>
      <div>
        <p className="text-xs text-oceanic-noir leading-snug">{text}</p>
        <p className="text-[10px] text-muted mt-0.5">{time}</p>
      </div>
    </div>
  );
}
