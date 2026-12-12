
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  ClipboardList,
  MapPin,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
  Plus,
  Activity,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Navigation,
  ChevronRight,
  MessageSquare,
  HeartHandshake,
  Leaf,
  Globe2,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getMyComplaints } from "../../services/complaintService";
import NotificationBell from "../../components/NotificationBell";

const navigation = [
  { name: "Overview", icon: LayoutDashboard, active: true },
  { name: "Report an Issue", icon: Plus, path: "/citizen/report-issue" },
  { name: "My Complaints", icon: ClipboardList, path: "/citizen/my-complaints" },
  { name: "Explore City", icon: MapPin, path: "/citizen/explore-city" },
  { name: "Community", icon: Users, path: "/citizen/community" },
  {
    name: "Become a Volunteer",
    icon: HeartHandshake,
    path: "/citizen/volunteer-application",
  },
];



function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [myComplaints, setMyComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMyComplaints()
      .then((response) => {
        if (active) setMyComplaints(response.complaints || []);
      })
      .catch((error) => {
        console.error("Unable to load citizen dashboard statistics:", error);
      })
      .finally(() => {
        if (active) setComplaintsLoading(false);
      });
    return () => { active = false; };
  }, []);

  const resolvedCount = myComplaints.filter((item) =>
    ["resolved", "closed"].includes(item.status)
  ).length;
  const activeCount = myComplaints.filter((item) =>
    !["resolved", "closed", "rejected"].includes(item.status)
  ).length;
  const waitingCount = myComplaints.filter((item) =>
    ["submitted", "under_review", "needs_information", "verified"].includes(item.status)
  ).length;

  const firstName = user?.fullName?.split(" ")[0] || "Citizen";
  const initials = user?.fullName
    ?.split(" ")
    .map((name) => name[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "C";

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
    <div className="min-h-screen bg-[#F6F5EF] text-[#25352E]">

      {/* Mobile Sidebar Overlay */}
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
        <div className="flex items-center justify-between border-b border-white/10 px-7 py-7">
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
          >
            <X size={20} />
          </button>
        </div>

        {/* Profile */}
        <div className="mx-5 mt-7 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C5E86C] font-bold text-[#123D2C]">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user?.fullName || "Citizen"}
              </p>
              <p className="mt-1 text-xs text-white/50">
                Citizen Account
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-[11px] text-[#C5E86C]">
            <ShieldCheck size={14} />
            Verified platform account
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

              return (
                <button
                  key={item.name}
                 disabled={item.coming}
onClick={() => {
  setSidebarOpen(false);

  if (item.path) {
    navigate(item.path);
  }
}}
                  className={`flex w-full items-center justify-between rounded-xl cursor-pointer px-4 py-3 text-left text-sm transition ${
                    item.active
                      ? "bg-[#C5E86C] font-semibold text-[#123D2C]"
                      : "text-white/65 hover:bg-white/10 hover:text-white"
                  } ${
                    item.coming ? "cursor-not-allowed opacity-60" : ""
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={18} />
                    {item.name}
                  </span>

                  {item.active && <ChevronRight size={16} />}
                  {item.coming && (
                    <span className="text-[9px] text-white/40">
                      SOON
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Navigation */}
        <div className="mt-auto px-5 pb-7">
          <p className="mb-3 mt-2 px-3 text-[10px] font-bold tracking-[0.2em] text-white/35">
            PREFERENCES
          </p>

          <button
            disabled
            className="flex w-full cursor-not-allowed items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/50"
          >
            <Settings size={18} />
            Settings
            <span className="ml-auto text-[9px]">SOON</span>
          </button>

          <div className="my-4 border-t border-white/10" />

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-200 transition hover:bg-red-400/10 disabled:opacity-50"
          >
            <LogOut size={18} />
            {loggingOut ? "Logging out..." : "Sign Out"}
          </button>

          <p className="mt-7 text-center text-[10px] text-white/30">
            JANSETU © 2026 · Building Better Communities
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-[265px]">

        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#25352E]/10 bg-[#F6F5EF]/95 px-5 backdrop-blur-xl sm:px-8 lg:px-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-[#25352E]/10 p-2 lg:hidden"
            >
              <Menu size={21} />
            </button>

            <div>
              <p className="text-xs text-[#25352E]/45">
                Citizen Workspace
              </p>
              <p className="text-sm font-bold">
                Overview <span className="mx-1 text-[#25352E]/30">/</span>
                <span className="font-normal text-[#25352E]/50">
                  Dashboard
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-[#25352E]/10 bg-white px-3 py-2 text-xs text-[#25352E]/55 sm:flex">
              <span className="h-2 w-2 rounded-full bg-[#8DBD45]" />
              Platform Preview
            </div>

            <NotificationBell />

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#123D2C] text-sm font-bold text-[#C5E86C]">
              {initials}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10 lg:py-10">

          {/* Welcome Section */}
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-9 flex flex-col justify-between gap-5 md:flex-row md:items-end"
          >
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#8DBD45]/30 bg-[#C5E86C]/20 px-3 py-1.5 text-[10px] font-bold tracking-[0.12em] text-[#416A2B]">
                <Sparkles size={13} />
                YOUR CIVIC JOURNEY STARTS HERE
              </div>

              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[42px]">
                Good evening,{" "}
                <span className="text-[#668D3D]">{firstName}.</span>
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-6 text-[#25352E]/55 sm:text-base">
                Your city becomes better when people like you speak up.
                Together, let's turn everyday problems into real progress.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#25352E]/50">
              <MapPin size={15} />
              <span>State-wide civic network</span>
            </div>
          </motion.section>

          {/* Hero Civic Command Center */}
          <motion.section
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative mb-8 overflow-hidden rounded-[28px] bg-[#123D2C] text-white"
          >
            <div className="absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/10" />
            <div className="absolute -right-5 -top-20 h-64 w-64 rounded-full border border-white/10" />
            <div className="absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-[#C5E86C]/10 blur-3xl" />

            <div className="relative grid gap-8 p-7 sm:p-9 lg:grid-cols-[1.1fr_0.9fr] lg:p-11">

              <div className="flex flex-col justify-center">
                <div className="mb-5 flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[#C5E86C]">
                  <Activity size={15} />
                  THE CIVIC COMMAND CENTER
                </div>

                <h3 className="max-w-lg text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  A better city begins with{" "}
                  <span className="text-[#C5E86C]">one voice.</span>
                </h3>

                <p className="mt-5 max-w-md text-sm leading-7 text-white/60">
                  JANSETU brings citizens, volunteers and civic authorities
                  together to make local issues visible and accountable.
                </p>

                <div className="mt-7 inline-flex w-fit items-center gap-2 rounded-full border border-[#C5E86C]/30 bg-[#C5E86C]/10 px-4 py-2 text-xs text-[#C5E86C]">
                  <ShieldCheck size={15} />
                  Every report deserves attention
                </div>
              </div>

              {/* Decorative City Map Preview */}
              <div className="relative min-h-[250px] overflow-hidden rounded-2xl border border-white/10 bg-[#1B4A36] p-4 sm:min-h-[290px]">
                <div className="absolute inset-0 opacity-20">
                  <svg
                    viewBox="0 0 500 300"
                    className="h-full w-full"
                    preserveAspectRatio="xMidYMid slice"
                  >
                    <path
                      d="M-20 50 L120 110 L220 20 L340 90 L520 30"
                      fill="none"
                      stroke="#C5E86C"
                      strokeWidth="13"
                    />
                    <path
                      d="M30 320 L130 180 L260 230 L360 120 L500 180"
                      fill="none"
                      stroke="#C5E86C"
                      strokeWidth="9"
                    />
                    <path
                      d="M100 -20 L180 80 L170 180 L260 320"
                      fill="none"
                      stroke="white"
                      strokeWidth="5"
                    />
                    <path
                      d="M340 -20 L300 90 L390 180 L370 320"
                      fill="none"
                      stroke="white"
                      strokeWidth="5"
                    />
                    <path
                      d="M-20 200 L120 150 L260 160 L520 250"
                      fill="none"
                      stroke="white"
                      strokeWidth="4"
                    />
                  </svg>
                </div>

                <div className="relative flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-[0.18em] text-white/70">
                    CIVIC MAP
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-1 text-[9px] text-[#C5E86C]">
                    MAP PREVIEW
                  </span>
                </div>

                <div className="absolute left-[23%] top-[35%] flex h-9 w-9 items-center justify-center rounded-full border border-[#C5E86C]/50 bg-[#C5E86C]/20 text-[#C5E86C]">
                  <MapPin size={17} />
                </div>

                <div className="absolute right-[25%] top-[55%] flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white">
                  <Navigation size={16} />
                </div>

                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-xl border border-white/10 bg-[#123D2C]/90 p-3 backdrop-blur-md">
                  <div>
                    <p className="text-[10px] text-white/45">
                      Your civic activity
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      Ready to make an impact?
                    </p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C5E86C] text-[#123D2C]">
                    <ArrowUpRight size={18} />
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Statistics */}

          {/* Civic Footprint */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-12 border-y border-[#25352E]/15 py-8 sm:py-10"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#668D3D]">
                  YOUR CIVIC FOOTPRINT
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Every action leaves a mark.
                </h3>
              </div>

              <p className="max-w-sm text-xs leading-6 text-[#25352E]/50">
                Your participation helps build a more responsible and
                connected community.
              </p>
            </div>

            <div className="mt-9 grid grid-cols-2 gap-y-8 md:grid-cols-4">
              {[
                { number: complaintsLoading ? "—" : String(myComplaints.length).padStart(2, "0"), label: "Issues reported" },
                { number: complaintsLoading ? "—" : String(resolvedCount).padStart(2, "0"), label: "Issues resolved" },
                { number: complaintsLoading ? "—" : String(activeCount).padStart(2, "0"), label: "Active reports" },
                { number: complaintsLoading ? "—" : String(waitingCount).padStart(2, "0"), label: "Awaiting review" },
              ].map((item, index) => (
                <div
                  key={item.label}
                  className={`${
                    index > 0
                      ? "md:border-l md:border-[#25352E]/15 md:pl-7"
                      : ""
                  }`}
                >
                  <p className="text-4xl font-semibold tracking-tighter text-[#123D2C] sm:text-5xl">
                    {item.number}
                  </p>
                  <p className="mt-2 text-xs text-[#25352E]/50">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </motion.section>

          {/* Civic Journey */}
          <section className="mb-14">
            <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#668D3D]">
                  HOW CHANGE HAPPENS
                </p>
                <h3 className="mt-2 text-2xl font-semibold sm:text-3xl">
                  From voice to action.
                </h3>
              </div>

              <span className="text-xs text-[#25352E]/45">
                The JANSETU resolution journey
              </span>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-[#123D2C] p-6 text-white sm:p-9">
              <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />

              <div className="relative grid gap-8 md:grid-cols-4">
                {[
                  {
                    number: "01",
                    title: "Report",
                    description: "A citizen brings an issue to light.",
                    icon: MessageSquare,
                  },
                  {
                    number: "02",
                    title: "Verify",
                    description: "The issue is reviewed and verified.",
                    icon: ShieldCheck,
                  },
                  {
                    number: "03",
                    title: "Take action",
                    description: "The responsible team works on it.",
                    icon: Activity,
                  },
                  {
                    number: "04",
                    title: "Resolve",
                    description: "Progress is reviewed and confirmed.",
                    icon: CheckCircle2,
                  },
                ].map((step, index) => {
                  const Icon = step.icon;

                  return (
                    <div key={step.number} className="relative">
                      <div className="mb-5 flex items-center gap-3">
                        <span className="text-xs font-bold text-[#C5E86C]">
                          {step.number}
                        </span>

                        <div className="h-px flex-1 bg-white/15" />
                      </div>

                      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#C5E86C]/15 text-[#C5E86C]">
                        <Icon size={20} />
                      </div>

                      <h4 className="text-lg font-semibold">{step.title}</h4>

                      <p className="mt-2 max-w-[210px] text-xs leading-6 text-white/50">
                        {step.description}
                      </p>

                      {index !== 3 && (
                        <div className="absolute right-0 top-1 hidden text-white/25 md:block">
                          <ArrowUpRight size={18} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="relative mt-9 border-t border-white/10 pt-5">
                <p className="text-[10px] tracking-[0.12em] text-white/40">
                  OUR PROMISE
                </p>
                <p className="mt-2 text-sm font-medium text-[#C5E86C]">
                  Every complaint deserves transparency, accountability and
                  attention.
                </p>
              </div>
            </div>
          </section>

          {/* Community Stories */}
          <section className="mb-14">
            <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#668D3D]">
                  COMMUNITY PULSE
                </p>
                <h3 className="mt-2 text-2xl font-semibold sm:text-3xl">
                  What's happening around us?
                </h3>
                <p className="mt-2 text-xs text-[#25352E]/50">
                  Stories and updates from the civic community.
                </p>
              </div>

              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#25352E]/10 px-3 py-2 text-[10px] text-[#25352E]/55">
                <span className="h-2 w-2 rounded-full bg-[#8DBD45]" />
                Community feed preview
              </span>
            </div>

            <div className="grid gap-0 border-y border-[#25352E]/15 md:grid-cols-3">
              <div className="py-7 md:pr-7">
                <span className="text-[10px] font-bold tracking-[0.15em] text-[#668D3D]">
                  COMMUNITY VOICES
                </span>

                <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#E7EDDA] text-[#123D2C]">
                  <Users size={22} />
                </div>

                <h4 className="mt-5 text-lg font-semibold">
                  Citizens together
                </h4>

                <p className="mt-2 text-xs leading-6 text-[#25352E]/50">
                  A space where people can raise concerns and work together
                  for their neighbourhoods.
                </p>
              </div>

              <div className="border-y border-[#25352E]/15 py-7 md:border-x md:border-y-0 md:px-7">
                <span className="text-[10px] font-bold tracking-[0.15em] text-[#668D3D]">
                  TRANSPARENT PROGRESS
                </span>

                <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#E7EDDA] text-[#123D2C]">
                  <Activity size={22} />
                </div>

                <h4 className="mt-5 text-lg font-semibold">
                  Visible accountability
                </h4>

                <p className="mt-2 text-xs leading-6 text-[#25352E]/50">
                  Follow complaint updates and understand how reported
                  problems move towards resolution.
                </p>
              </div>

              <div className="py-7 md:pl-7">
                <span className="text-[10px] font-bold tracking-[0.15em] text-[#668D3D]">
                  COLLECTIVE IMPACT
                </span>

                <div className="mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-[#E7EDDA] text-[#123D2C]">
                  <HeartHandshake size={22} />
                </div>

                <h4 className="mt-5 text-lg font-semibold">
                  Better neighbourhoods
                </h4>

                <p className="mt-2 text-xs leading-6 text-[#25352E]/50">
                  Citizens, volunteers and civic teams working towards
                  cleaner, safer and better communities.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-[#E7EDDA] px-5 py-4">
              <div className="flex items-start gap-3">
                <Sparkles size={18} className="mt-0.5 shrink-0 text-[#668D3D]" />
                <div>
                  <p className="text-sm font-semibold text-[#123D2C]">
                    Your community story starts with you.
                  </p>
                  <p className="mt-1 text-xs leading-5 text-[#25352E]/55">
                    Community updates will appear here when the reporting
                    and activity modules are connected.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Closing Statement */}
          <section className="relative mb-10 overflow-hidden rounded-2xl bg-[#C5E86C] px-6 py-9 sm:px-10 sm:py-12">
            <div className="absolute -right-12 -top-20 h-56 w-56 rounded-full border border-[#123D2C]/10" />
            <div className="absolute -right-2 -top-10 h-36 w-36 rounded-full border border-[#123D2C]/10" />

            <div className="relative max-w-2xl">
              <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-[#123D2C]/60">
                <Leaf size={15} />
                A BETTER TOMORROW STARTS TODAY
              </div>

              <h3 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-[#123D2C] sm:text-4xl lg:text-5xl">
                Don't just live in your city.
                <br />
                <span className="text-[#557A34]">Help shape it.</span>
              </h3>

              <p className="mt-4 max-w-lg text-sm leading-7 text-[#123D2C]/65">
                JANSETU is built on one simple belief: meaningful change
                begins when citizens are heard.
              </p>
            </div>
          </section>

          {/* Footer */}
          <footer className="flex flex-col justify-between gap-4 border-t border-[#25352E]/15 py-7 sm:flex-row sm:items-center">
            <div>
              <h4 className="text-lg font-black tracking-[0.15em] text-[#123D2C]">
                JANSETU
              </h4>
              <p className="mt-1 text-[10px] text-[#25352E]/45">
                SMART CIVIC NETWORK
              </p>
            </div>

            <p className="max-w-md text-xs leading-6 text-[#25352E]/45 sm:text-right">
              Every Problem Deserves Attention.
              Every Citizen Deserves an Answer.
              <br />
              © 2026 JANSETU. All rights reserved.
            </p>
          </footer>

        </div>
      </main>
    </div>
  );
}

export default Dashboard;
