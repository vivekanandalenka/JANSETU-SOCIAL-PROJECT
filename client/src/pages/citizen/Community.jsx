
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Activity,
  MapPin,
  TrendingUp,
  Clock3,
  CheckCircle2,
  RefreshCw,
  ArrowUpRight,
  MessageCircle,
  Leaf,
} from "lucide-react";
import { getCommunityStats } from "../../services/complaintService";

const statusLabels = {
  submitted: "Submitted",
  under_review: "Under review",
  needs_information: "Needs information",
  verified: "Verified",
  rejected: "Rejected",
  assigned: "Assigned",
  in_progress: "In progress",
  resolution_submitted: "Resolution submitted",
  resolved: "Resolved",
  reopened: "Reopened",
  closed: "Closed",
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function Community() {
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCommunity = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getCommunityStats();
      setData(response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load community activity."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommunity();
  }, []);

  const stats = data?.stats || {
    totalReports: 0,
    activeReports: 0,
    resolvedReports: 0,
    participatingDistricts: 0,
  };

  const maxDistrictCount = Math.max(
    ...(data?.districtActivity || []).map((item) => item.count),
    1
  );

  const maxCategoryCount = Math.max(
    ...(data?.trendingCategories || []).map((item) => item.count),
    1
  );

  return (
    <div className="min-h-screen bg-[#F6F5EF] text-[#25352E]">
      <header className="border-b border-[#123D2C]/10 bg-[#F6F5EF]">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <button
            onClick={() => navigate("/citizen/dashboard")}
            className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-[#123D2C] transition hover:opacity-70"
          >
            <ArrowLeft size={19} />
            Back to dashboard
          </button>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#123D2C] text-[#C5E86C]">
              <Users size={19} />
            </div>
            <span className="text-lg font-black tracking-tight text-[#123D2C]">
              JANSETU
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <section className="relative overflow-hidden rounded-[32px] bg-[#123D2C] px-7 py-10 text-white sm:px-12 sm:py-14">
          <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -right-5 -top-12 h-64 w-64 rounded-full border border-white/10" />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#C5E86C]">
              <Users size={14} />
              PEOPLE POWERING CHANGE
            </div>

            <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl">
              Change begins
              <br />
              <span className="text-[#C5E86C]">when we act</span>
              <br />
              together.
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
              A community becomes stronger when citizens speak up, share
              concerns and work together toward better public spaces.
              Every report is a step toward meaningful change.
            </p>

            <button
              onClick={() => navigate("/citizen/report-issue")}
              className="mt-8 inline-flex cursor-pointer items-center gap-3 rounded-full bg-[#C5E86C] px-6 py-3.5 text-sm font-bold text-[#123D2C] transition hover:bg-white"
            >
              Contribute to your community
              <ArrowUpRight size={17} />
            </button>
          </div>
        </section>

        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Public reports",
              value: stats.totalReports,
              icon: Activity,
            },
            {
              label: "Active issues",
              value: stats.activeReports,
              icon: TrendingUp,
            },
            {
              label: "Resolved issues",
              value: stats.resolvedReports,
              icon: CheckCircle2,
            },
            {
              label: "Participating districts",
              value: stats.participatingDistricts,
              icon: MapPin,
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-[#123D2C]/10 bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#668D3D]">
                    {item.label}
                  </p>
                  <Icon size={19} className="text-[#668D3D]" />
                </div>

                <p className="mt-4 text-4xl font-black text-[#123D2C]">
                  {loading ? "—" : item.value}
                </p>
                <p className="mt-2 text-xs text-[#25352E]/50">
                  Based on public reports
                </p>
              </div>
            );
          })}
        </section>

        {error && (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
            <button
              onClick={fetchCommunity}
              className="ml-3 cursor-pointer font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        <section className="mt-14 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-[#123D2C]/10 bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#668D3D]">
                  Regional participation
                </p>
                <h2 className="mt-2 text-2xl font-black text-[#123D2C]">
                  District voices
                </h2>
              </div>
              <MapPin size={23} className="text-[#668D3D]" />
            </div>

            {loading ? (
              <div className="mt-8 space-y-5">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-12 animate-pulse rounded-xl bg-[#E7EDDA]"
                  />
                ))}
              </div>
            ) : data?.districtActivity?.length ? (
              <div className="mt-8 space-y-6">
                {data.districtActivity.slice(0, 7).map((item, index) => (
                  <div key={item.district}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="flex items-center gap-3 text-sm font-bold text-[#25352E]">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E7EDDA] text-xs font-black text-[#668D3D]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        {item.district}
                      </span>

                      <span className="text-xs font-bold text-[#668D3D]">
                        {item.count} reports
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[#E7EDDA]">
                      <div
                        className="h-full rounded-full bg-[#668D3D] transition-all"
                        style={{
                          width: `${(item.count / maxDistrictCount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-8 rounded-xl bg-[#F6F5EF] p-5 text-sm text-[#25352E]/55">
                District participation will appear as public reports are
                submitted.
              </p>
            )}
          </div>

          <div className="rounded-3xl bg-[#E7EDDA] p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#668D3D]">
                  What matters most
                </p>
                <h2 className="mt-2 text-2xl font-black text-[#123D2C]">
                  Trending concerns
                </h2>
              </div>
              <TrendingUp size={23} className="text-[#668D3D]" />
            </div>

            {loading ? (
              <div className="mt-8 space-y-5">
                {[1, 2, 3].map((item) => (
                  <div
                    key={item}
                    className="h-12 animate-pulse rounded-xl bg-white/70"
                  />
                ))}
              </div>
            ) : data?.trendingCategories?.length ? (
              <div className="mt-8 space-y-6">
                {data.trendingCategories.slice(0, 6).map((item) => (
                  <div key={item.category}>
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-[#123D2C]">
                        {item.category}
                      </span>
                      <span className="text-xs font-bold text-[#668D3D]">
                        {item.count}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white/80">
                      <div
                        className="h-full rounded-full bg-[#123D2C]"
                        style={{
                          width: `${(item.count / maxCategoryCount) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-8 rounded-xl bg-white/70 p-5 text-sm text-[#25352E]/55">
                Trending categories will appear as citizens report civic
                concerns.
              </p>
            )}
          </div>
        </section>

        <section className="mt-14">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#668D3D]">
                Live community pulse
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-[#123D2C] sm:text-4xl">
                Recent community activity.
              </h2>
              <p className="mt-3 text-sm text-[#25352E]/55">
                A look at the latest publicly shared civic reports.
              </p>
            </div>

            <button
              onClick={fetchCommunity}
              disabled={loading}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#123D2C]/15 bg-white px-5 py-3 text-sm font-semibold text-[#123D2C] transition hover:bg-[#E7EDDA] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={15} />
              Refresh activity
            </button>
          </div>

          {loading ? (
            <div className="mt-7 space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-24 animate-pulse rounded-2xl bg-[#E7EDDA]"
                />
              ))}
            </div>
          ) : data?.recentActivity?.length ? (
            <div className="mt-7 divide-y divide-[#123D2C]/10 rounded-3xl border border-[#123D2C]/10 bg-white px-6 sm:px-8">
              {data.recentActivity.map((item) => (
                <article
                  key={item._id}
                  className="flex flex-col justify-between gap-4 py-6 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E7EDDA] text-[#668D3D]">
                      <MessageCircle size={19} />
                    </div>

                    <div>
                      <h3 className="font-bold text-[#123D2C]">
                        {item.title}
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#25352E]/50">
                        <span>{item.category}</span>
                        <span className="flex items-center gap-1">
                          <MapPin size={12} />
                          {item.location?.district || "Unknown district"}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock3 size={12} />
                          {formatDate(item.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="w-fit rounded-full bg-[#E7EDDA] px-3 py-2 text-xs font-bold text-[#315B35]">
                    {statusLabels[item.status] || item.status}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-7 rounded-3xl border border-dashed border-[#123D2C]/20 bg-white px-6 py-14 text-center">
              <Activity size={28} className="mx-auto text-[#668D3D]" />
              <h3 className="mt-4 text-xl font-black text-[#123D2C]">
                Your community story starts here.
              </h3>
              <p className="mt-2 text-sm text-[#25352E]/55">
                Public reports will appear here as citizens participate.
              </p>
            </div>
          )}
        </section>

        <section className="relative mt-16 overflow-hidden rounded-3xl bg-[#123D2C] px-7 py-10 text-white sm:px-12 sm:py-12">
          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border border-white/10" />

          <div className="relative z-10 flex flex-col justify-between gap-7 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-[#C5E86C]">
                <Leaf size={17} />
                <span className="text-xs font-bold uppercase tracking-[0.2em]">
                  One community. Shared responsibility.
                </span>
              </div>

              <h2 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">
                Your voice can make
                <br />
                a difference.
              </h2>

              <p className="mt-4 text-sm leading-7 text-white/65">
                Report an issue, make a public concern visible and help build
                a culture of civic participation.
              </p>
            </div>

            <button
              onClick={() => navigate("/citizen/report-issue")}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-3 rounded-full bg-[#C5E86C] px-6 py-4 text-sm font-bold text-[#123D2C] transition hover:bg-white"
            >
              Report an issue <ArrowUpRight size={17} />
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#123D2C]/10 px-5 py-7 text-center text-xs text-[#25352E]/45">
        JANSETU — Smart Civic Network · Together, we make change visible.
      </footer>
    </div>
  );
}

export default Community;
