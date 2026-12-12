
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Globe2,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Users,
  CheckCircle2,
} from "lucide-react";

import { registerUser } from "../../services/authService";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const userData = {
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      };

      await registerUser(userData);

      navigate("/login");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7faf8] lg:grid lg:grid-cols-2">

      {/* LEFT PANEL */}
      <div className="relative hidden overflow-hidden bg-[#103c2d] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />

        <Link to="/" className="relative flex items-center gap-3">
          <div className="rounded-xl bg-[#087c55] p-3">
            <Globe2 size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold">JANSETU</h1>
            <p className="text-[10px] tracking-[3px] text-green-200">
              SMART CIVIC NETWORK
            </p>
          </div>
        </Link>

        <div className="relative max-w-lg">
          <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
            <Users size={32} className="text-green-300" />
          </div>

          <h2 className="text-4xl font-extrabold leading-tight xl:text-5xl">
            Be the change
            <span className="text-green-300"> your community needs.</span>
          </h2>

          <p className="mt-6 text-base leading-8 text-green-50/70">
            Join a growing civic network where every voice matters and
            every community can work towards meaningful improvements.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Raise your community concerns",
              "Support local civic improvements",
              "Track progress transparently",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 size={20} className="text-green-300" />
                <span className="text-sm text-green-50/90">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-green-100/50">
          Every Problem Deserves Attention. Every Citizen Deserves an Answer.
        </p>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12">

        <div className="w-full max-w-md">

          <Link to="/" className="mb-9 flex items-center gap-3 lg:hidden">
            <div className="rounded-xl bg-[#087c55] p-3 text-white">
              <Globe2 size={25} />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#123b2d]">
                JANSETU
              </h1>
              <p className="text-[9px] font-bold tracking-[2px] text-gray-500">
                SMART CIVIC NETWORK
              </p>
            </div>
          </Link>

          <div className="mb-8">
            <p className="mb-3 text-xs font-extrabold tracking-[3px] text-[#087c55]">
              JOIN THE NETWORK
            </p>

            <h2 className="text-3xl font-extrabold tracking-tight text-[#15392c] sm:text-4xl">
              Create your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Become part of a community working towards positive change.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* FULL NAME */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#15392c]">
                Full name
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-[#087c55]">
                <UserRound size={19} className="text-gray-400" />

                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  autoComplete="name"
                  className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                />
              </div>
            </div>

            {/* EMAIL */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#15392c]">
                Email address
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-[#087c55]">
                <Mail size={19} className="text-gray-400" />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#15392c]">
                Password
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-[#087c55]">
                <LockKeyhole size={19} className="text-gray-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-[#087c55]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#15392c]">
                Confirm password
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-[#087c55]">
                <LockKeyhole size={19} className="text-gray-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  required
                  autoComplete="new-password"
                  className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                />
              </div>
            </div>

            {/* ERROR */}
            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* TERMS */}
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="terms"
                required
                className="mt-1 h-4 w-4 accent-[#087c55]"
              />

              <label htmlFor="terms" className="text-xs leading-6 text-gray-500">
                I agree to the JANSETU terms of service and privacy policy.
              </label>
            </div>

            {/* SUBMIT */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#087c55] py-4 font-bold text-white shadow-lg shadow-green-900/10 transition hover:-translate-y-0.5 hover:bg-[#066747] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="my-7 flex items-center justify-center gap-2 text-xs text-gray-500">
            <ShieldCheck size={17} className="text-[#087c55]" />
            Your personal information stays protected.
          </div>

          <p className="text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-bold text-[#087c55] hover:underline"
            >
              Sign in
            </Link>
          </p>

        </div>
      </div>
    </div>
  );
}

export default Register;
