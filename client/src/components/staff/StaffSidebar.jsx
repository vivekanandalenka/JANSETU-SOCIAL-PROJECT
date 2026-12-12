import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Globe2,
  LayoutDashboard,
  Users,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  UserPlus,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const ADMIN_ROLES = [
  "district_admin",
  "state_admin",
  "super_admin",
];

function StaffSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isAdmin = ADMIN_ROLES.includes(user?.role);
  const isVolunteer = user?.role === "volunteer";

  const initials =
    user?.fullName
      ?.split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "S";

  const navigation = [
    {
      name: isVolunteer ? "Volunteer Dashboard" : "Staff Dashboard",
      icon: LayoutDashboard,
      path: "/staff/dashboard",
    },
  ];

  if (isAdmin) {
    navigation.push({
      name: "Volunteer Applications",
      icon: Users,
      path: "/admin/volunteer-applications",
    });
  }

  if (user?.role === "super_admin") {
    navigation.push({
      name: "Create Staff Account",
      icon: UserPlus,
      path: "/admin/create-account",
    });
  }

  const handleNavigate = (path) => {
    setSidebarOpen(false);
    navigate(path);
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  return (
    <>
      {/* Mobile menu button */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-xl bg-[#123D2C] p-3 text-white shadow-lg lg:hidden"
        aria-label="Open navigation"
      >
        <Menu size={21} />
      </button>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[265px] flex-col bg-[#123D2C] text-white transition-transform duration-300 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#C5E86C] text-[#123D2C]">
              <Globe2 size={25} />
            </div>

            <div>
              <h1 className="text-xl font-black tracking-[0.13em]">
                JANSETU
              </h1>
              <p className="text-[9px] tracking-[0.2em] text-white/50">
                SMART CIVIC NETWORK
              </p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        {/* User profile */}
        <div className="mx-5 mt-7 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C5E86C] font-bold text-[#123D2C]">
              {initials}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user?.fullName || "JANSETU Member"}
              </p>

              <p className="mt-1 text-xs capitalize text-white/50">
                {user?.role?.replaceAll("_", " ") || "Staff"}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 text-[11px] text-[#C5E86C]">
            <ShieldCheck size={14} />
            Authorized workspace
          </div>
        </div>

        {/* Navigation */}
        <div className="mt-9 px-5">
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[0.2em] text-white/35">
            WORKSPACE
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;

              return (
                <button
                  key={item.path}
                  onClick={() => handleNavigate(item.path)}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                    active
                      ? "bg-[#C5E86C] font-semibold text-[#123D2C]"
                      : "text-white/65 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom */}
        <div className="mt-auto px-5 pb-7">
          <div className="mb-4 border-t border-white/10" />

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-200 transition hover:bg-red-400/10 disabled:opacity-50"
          >
            <LogOut size={18} />
            {loggingOut ? "Logging out..." : "Sign Out"}
          </button>

          <p className="mt-7 text-center text-[10px] text-white/30">
            JANSETU © 2026 · Building Better Communities
          </p>
        </div>
      </aside>
    </>
  );
}

export default StaffSidebar;