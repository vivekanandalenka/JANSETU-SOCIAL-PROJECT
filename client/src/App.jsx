
import { useState } from "react";
import {
  ArrowRight,
  Menu,
  X,
  MapPin,
  ShieldCheck,
  Users,
  ClipboardCheck,
  Activity,
  Building2,
  CheckCircle2,
  Globe2,
  MessageSquare,
  ChevronRight,
} from "lucide-react";

const features = [
  {
    icon: ClipboardCheck,
    title: "Report Civic Issues",
    description:
      "Report potholes, garbage, water problems and other public issues with photos and location details.",
    number: "01",
  },
  {
    icon: Activity,
    title: "Track Every Update",
    description:
      "Follow your complaint from submission to resolution with a transparent status timeline.",
    number: "02",
  },
  {
    icon: Users,
    title: "Community Powered",
    description:
      "Connect citizens and volunteers to identify problems and support meaningful improvements.",
    number: "03",
  },
  {
    icon: ShieldCheck,
    title: "Accountable Action",
    description:
      "Authorized departments can review complaints, assign work and publish resolution evidence.",
    number: "04",
  },
];

const steps = [
  {
    number: "01",
    title: "Report an issue",
    description: "Share the problem, add photos and mark its location.",
  },
  {
    number: "02",
    title: "Get verified",
    description: "The complaint is reviewed and routed to the relevant team.",
  },
  {
    number: "03",
    title: "Action begins",
    description: "The responsible team receives and works on the issue.",
  },
  {
    number: "04",
    title: "See the result",
    description: "Track progress and review the resolution evidence.",
  },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="min-h-screen bg-[#f8faf9] text-[#17251f]">
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#" className="flex items-center gap-3" onClick={closeMenu}>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#087c55] text-white">
              <Globe2 size={25} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#123b2d]">
                JANSETU
              </h1>
              <p className="text-[9px] font-bold tracking-[2px] text-gray-500">
                SMART CIVIC NETWORK
              </p>
            </div>
          </a>

          <div className="hidden items-center gap-9 md:flex">
            <a href="#home" className="text-sm font-medium text-gray-600 hover:text-[#087c55]">
              Home
            </a>
            <a href="#about" className="text-sm font-medium text-gray-600 hover:text-[#087c55]">
              About
            </a>
            <a href="#features" className="text-sm font-medium text-gray-600 hover:text-[#087c55]">
              Features
            </a>
            <a href="#how-it-works" className="text-sm font-medium text-gray-600 hover:text-[#087c55]">
              How It Works
            </a>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <a
              href="/login"
              className="rounded-lg px-5 py-2.5 text-sm font-semibold text-[#123b2d] transition hover:bg-gray-100"
            >
              Login
            </a>
            <a
              href="/register"
              className="flex items-center gap-2 rounded-lg bg-[#087c55] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-green-900/10 transition hover:bg-[#066747]"
            >
              Get Started <ArrowRight size={16} />
            </a>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg p-2 text-gray-700 md:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={25} /> : <Menu size={25} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="border-t border-gray-100 bg-white px-5 py-5 md:hidden">
            <div className="flex flex-col gap-5">
              <a href="#home" onClick={closeMenu}>Home</a>
              <a href="#about" onClick={closeMenu}>About</a>
              <a href="#features" onClick={closeMenu}>Features</a>
              <a href="#how-it-works" onClick={closeMenu}>How It Works</a>
              <a href="/login" onClick={closeMenu}>Login</a>
              <a
                href="/register"
                onClick={closeMenu}
                className="rounded-lg bg-[#087c55] px-5 py-3 text-center font-semibold text-white"
              >
                Get Started
              </a>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <main>
        <section id="home" className="relative overflow-hidden">
          <div className="absolute -right-40 -top-32 h-[500px] w-[500px] rounded-full bg-green-100/60 blur-3xl" />
          <div className="absolute -bottom-48 -left-40 h-[450px] w-[450px] rounded-full bg-emerald-100/50 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
            <div>
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-4 py-2 text-xs font-bold text-[#087c55]">
                <span className="h-2 w-2 rounded-full bg-[#087c55]" />
                A NEW WAY TO IMPROVE OUR COMMUNITIES
              </div>

              <h1 className="max-w-2xl text-5xl leading-[1.13] font-extrabold tracking-tight text-[#15392c] sm:text-6xl lg:text-[68px]">
                Your Voice.
                <br />
                Your Community.
                <br />
                <span className="text-[#087c55]">Your Change.</span>
              </h1>

              <p className="mt-7 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
                A smarter civic network that connects citizens, community
                volunteers and authorities to report public issues, coordinate
                action and make communities better.
              </p>

              <div className="mt-9 flex flex-wrap gap-4">
                <a
                  href="/register"
                  className="flex items-center gap-3 rounded-xl bg-[#087c55] px-7 py-4 font-bold text-white shadow-xl shadow-green-900/15 transition hover:-translate-y-1 hover:bg-[#066747]"
                >
                  Report an Issue <ArrowRight size={19} />
                </a>

                <a
                  href="#how-it-works"
                  className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-7 py-4 font-bold text-[#15392c] transition hover:border-green-300"
                >
                  Explore Platform <ChevronRight size={18} />
                </a>
              </div>

              <div className="mt-12 flex flex-wrap items-center gap-6">
                <div className="flex -space-x-3">
                  {["C", "V", "A", "W"].map((letter, index) => (
                    <div
                      key={index}
                      className="flex h-10 w-10 items-center justify-center rounded-full border-[3px] border-white bg-[#d9eee4] text-xs font-extrabold text-[#087c55]"
                    >
                      {letter}
                    </div>
                  ))}
                </div>

                <div>
                  <p className="text-sm font-bold text-[#15392c]">
                    Built around people
                  </p>
                  <p className="text-xs text-gray-500">
                    Citizens. Volunteers. Communities.
                  </p>
                </div>
              </div>
            </div>

            {/* HERO VISUAL */}
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -right-5 -top-5 h-28 w-28 rounded-full border-[18px] border-green-100/80" />

              <div className="relative rounded-[30px] border border-white bg-white p-4 shadow-2xl shadow-green-900/10 sm:p-6">
                <div className="flex items-center justify-between border-b border-gray-100 pb-5">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-gray-400">
                      JANSETU COMMUNITY
                    </p>
                    <h3 className="mt-1 text-lg font-extrabold text-[#15392c]">
                      Civic Activity
                    </h3>
                  </div>
                  <div className="rounded-xl bg-green-50 p-3 text-[#087c55]">
                    <Activity size={23} />
                  </div>
                </div>

                <div className="mt-5 rounded-2xl bg-[#f0f8f3] p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-gray-500">
                        COMMUNITY REPORT
                      </p>
                      <h4 className="mt-1 font-bold text-[#15392c]">
                        Road Infrastructure
                      </h4>
                    </div>
                    <span className="rounded-full bg-amber-100 px-3 py-1.5 text-[10px] font-bold text-amber-700">
                      UNDER REVIEW
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    <div className="rounded-xl bg-white p-3 text-[#087c55] shadow-sm">
                      <MapPin size={23} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#15392c]">
                        Public location
                      </p>
                      <p className="text-xs text-gray-500">
                        Location attached to report
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 space-y-5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-[#15392c]">
                      Resolution journey
                    </h4>
                    <span className="text-xs font-semibold text-[#087c55]">
                      Track progress
                    </span>
                  </div>

                  {[
                    ["Issue reported", "Completed", true],
                    ["Department review", "In progress", true],
                    ["Field action", "Upcoming", false],
                  ].map(([title, status, completed], index) => (
                    <div key={title} className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                          completed
                            ? "bg-[#087c55] text-white"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {completed ? (
                          <CheckCircle2 size={18} />
                        ) : (
                          <span className="text-xs font-bold">{index + 1}</span>
                        )}
                      </div>

                      <div className="flex-1">
                        <p className="text-sm font-bold text-[#15392c]">
                          {title}
                        </p>
                        <p className="text-xs text-gray-400">{status}</p>
                      </div>
                      {index === 1 && (
                        <span className="h-2 w-2 rounded-full bg-amber-400" />
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-center gap-3 rounded-xl bg-[#123b2d] p-4 text-white">
                  <div className="rounded-lg bg-white/10 p-2">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-bold">
                      Transparency at every step
                    </p>
                    <p className="text-xs text-green-100">
                      Follow the process. See the progress.
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-7 -left-5 hidden items-center gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-xl sm:flex">
                <div className="rounded-xl bg-green-100 p-3 text-[#087c55]">
                  <Users size={23} />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#15392c]">
                    People Powered
                  </p>
                  <p className="text-xs text-gray-500">
                    Stronger communities
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="about" className="bg-[#123b2d] py-20 text-white">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-sm font-bold tracking-[3px] text-green-300">
                WHY JANSETU?
              </p>
              <h2 className="mt-5 text-3xl leading-tight font-extrabold sm:text-5xl">
                Better communities begin with
                <span className="text-green-300"> listening.</span>
              </h2>
            </div>

            <div className="flex flex-col justify-center">
              <p className="text-base leading-8 text-green-50/80">
                Many everyday civic problems go unnoticed or remain unresolved
                because people lack a transparent way to report them and follow
                what happens next. JANSETU aims to bring citizens, volunteers
                and responsible authorities into one connected platform.
              </p>
              <a
                href="#features"
                className="mt-6 flex items-center gap-2 font-bold text-green-300 hover:text-white"
              >
                Discover our features <ArrowRight size={18} />
              </a>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-extrabold tracking-[3px] text-[#087c55]">
                WHAT WE OFFER
              </p>
              <h2 className="mt-4 text-3xl font-extrabold text-[#15392c] sm:text-5xl">
                One platform. Real civic impact.
              </h2>
              <p className="mt-5 leading-7 text-gray-500">
                A connected ecosystem designed to make civic participation
                simpler, smarter and more transparent.
              </p>
            </div>

            <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={feature.number}
                    className="group rounded-2xl border border-gray-100 bg-white p-7 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-green-200 hover:shadow-xl hover:shadow-green-900/5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-[#087c55] transition group-hover:bg-[#087c55] group-hover:text-white">
                        <Icon size={27} />
                      </div>
                      <span className="text-sm font-extrabold text-gray-200">
                        {feature.number}
                      </span>
                    </div>

                    <h3 className="mt-7 text-lg font-extrabold text-[#15392c]">
                      {feature.title}
                    </h3>
                    <p className="mt-3 text-sm leading-7 text-gray-500">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="bg-[#f0f7f3] py-24">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="text-center">
              <p className="text-xs font-extrabold tracking-[3px] text-[#087c55]">
                SIMPLE PROCESS
              </p>
              <h2 className="mt-4 text-3xl font-extrabold text-[#15392c] sm:text-5xl">
                From problem to progress.
              </h2>
              <p className="mx-auto mt-5 max-w-xl leading-7 text-gray-500">
                A transparent journey that keeps citizens informed at every
                stage of the complaint process.
              </p>
            </div>

            <div className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step, index) => (
                <div key={step.number} className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#087c55] text-lg font-extrabold text-white shadow-lg shadow-green-900/15">
                    {step.number}
                  </div>

                  {index !== steps.length - 1 && (
                    <div className="absolute left-16 top-7 hidden h-px w-[calc(100%-35px)] bg-green-200 lg:block" />
                  )}

                  <h3 className="mt-7 text-lg font-extrabold text-[#15392c]">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-gray-500">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 py-20 lg:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[30px] bg-[#087c55] px-7 py-16 text-center text-white sm:px-16">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
              <MessageSquare size={31} />
            </div>

            <h2 className="mx-auto mt-7 max-w-3xl text-3xl leading-tight font-extrabold sm:text-5xl">
              Your community needs your voice.
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-green-50/90">
              Be part of a connected community. Report civic issues, support
              local improvements and help make public spaces better.
            </p>

            <a
              href="/register"
              className="mt-9 inline-flex items-center gap-3 rounded-xl bg-white px-7 py-4 font-extrabold text-[#087c55] transition hover:-translate-y-1 hover:bg-green-50"
            >
              Join JANSETU <ArrowRight size={19} />
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#102e24] px-5 py-14 text-white lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#087c55] p-3">
                <Globe2 size={23} />
              </div>
              <div>
                <h3 className="text-xl font-extrabold">JANSETU</h3>
                <p className="text-[9px] tracking-[2px] text-green-300">
                  SMART CIVIC NETWORK
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-xs text-sm leading-7 text-green-50/60">
              Connecting people, communities and civic action for a better
              tomorrow.
            </p>
          </div>

          <div>
            <h4 className="font-bold">Platform</h4>
            <div className="mt-5 flex flex-col gap-3 text-sm text-green-50/60">
              <a href="#about" className="hover:text-white">About JANSETU</a>
              <a href="#features" className="hover:text-white">Features</a>
              <a href="#how-it-works" className="hover:text-white">How it works</a>
            </div>
          </div>

          <div>
            <h4 className="font-bold">Account</h4>
            <div className="mt-5 flex flex-col gap-3 text-sm text-green-50/60">
              <a href="/login" className="hover:text-white">Login</a>
              <a href="/register" className="hover:text-white">Create account</a>
            </div>
          </div>

          <div>
            <h4 className="font-bold">Our mission</h4>
            <p className="mt-5 text-sm leading-7 text-green-50/60">
              Every problem deserves attention. Every citizen deserves an
              answer.
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-green-300">
              <Building2 size={17} /> People first. Progress together.
            </div>
          </div>
        </div>

        <div className="mx-auto mt-14 max-w-7xl border-t border-white/10 pt-7 text-center text-xs text-green-50/40">
          © {new Date().getFullYear()} JANSETU Smart Civic Network. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default App;
