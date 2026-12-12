
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  Globe2,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Users,
  CheckCircle2,
} from "lucide-react";

import { loginUser } from "../../services/authService";

function Login() {
  const navigate = useNavigate();
  const { checkAuth } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedRole, setSelectedRole] = useState("citizen");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const STAFF_ROLES = [
    "volunteer",
    "field_worker",
    "department_officer",
    "district_admin",
    "state_admin",
    "super_admin",
  ];

  const ROLE_OPTIONS = [
    { value: "citizen", label: "Citizen" },
    { value: "volunteer", label: "Volunteer" },
    { value: "field_worker", label: "Field Worker" },
    { value: "department_officer", label: "Department Officer" },
    { value: "district_admin", label: "District Admin" },
    { value: "state_admin", label: "State Admin" },
    { value: "super_admin", label: "Super Admin" },
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleRoleChange = (e) => {
    setSelectedRole(e.target.value);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      // Step 1: Login with email and password
      await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });

      // Step 2: Fetch authenticated user
      const currentUser = await checkAuth();

      // Step 3: Verify actual database role
      const actualRole = currentUser?.role;

      if (!actualRole || actualRole !== selectedRole) {
        setError(
          "The selected account type does not match your registered account. Please select the correct role."
        );
        return;
      }

      // Step 4: Redirect according to role
      if (actualRole === "citizen") {
        navigate("/citizen/dashboard", { replace: true });
      } else if (STAFF_ROLES.includes(actualRole)) {
        navigate("/staff/dashboard", { replace: true });
      } else {
        setError(
          "Your account role could not be verified. Please contact the administrator."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7faf8] lg:grid lg:grid-cols-2">
      {/* Left Section */}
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
            Together, we can build
            <span className="text-green-300">
              {" "}better communities.
            </span>
          </h2>

          <p className="mt-6 text-base leading-8 text-green-50/70">
            Connect with your community, report civic problems and follow
            meaningful action towards a better tomorrow.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Report and track civic issues",
              "Connect with community volunteers",
              "Follow transparent resolution updates",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 size={20} className="text-green-300" />
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-xs text-green-100/50">
          Every Problem Deserves Attention. Every Citizen Deserves an Answer.
        </p>
      </div>

      {/* Right Section */}
      <div className="flex min-h-screen items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-12 flex items-center gap-3 lg:hidden">
            <Globe2 size={30} className="text-[#087c55]" />
            <span className="text-xl font-extrabold text-[#123b2d]">
              JANSETU
            </span>
          </Link>

          <div className="mb-9">
            <p className="mb-3 text-xs font-extrabold tracking-[3px] text-[#087c55]">
              WELCOME BACK
            </p>

            <h2 className="text-3xl font-extrabold text-[#15392c] sm:text-4xl">
              Sign in to JANSETU
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Access your account and stay connected with your community.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Account Type Dropdown */}
            <div>
              <label
                htmlFor="accountRole"
                className="mb-2 block text-sm font-semibold text-[#15392c]"
              >
                Login as
              </label>

              <select
                id="accountRole"
                value={selectedRole}
                onChange={handleRoleChange}
                className="w-full cursor-pointer rounded-xl border border-gray-200 bg-white px-4 py-4 text-sm text-[#15392c] outline-none transition focus:border-[#087c55]"
              >
                {ROLE_OPTIONS.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#15392c]">
                Email address
              </label>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 focus-within:border-[#087c55]">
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

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-semibold text-[#15392c]">
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#087c55]"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 focus-within:border-[#087c55]">
                <LockKeyhole size={19} className="text-gray-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full bg-transparent px-3 py-4 text-sm outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="cursor-pointer text-gray-400 hover:text-[#087c55]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Remember Me */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="remember"
                className="h-4 w-4 accent-[#087c55]"
              />

              <label htmlFor="remember" className="text-sm text-gray-500">
                Remember me
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#087c55] py-4 font-bold text-white transition hover:bg-[#066747] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Signing In..." : "Sign In"}

              {!loading && <ArrowRight size={19} />}
            </button>
          </form>

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-xs text-gray-400">SECURE ACCESS</span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
            <ShieldCheck size={17} className="text-[#087c55]" />
            Your account information is protected.
          </div>

          <p className="mt-9 text-center text-sm text-gray-500">
            New to JANSETU?{" "}
            <Link
              to="/register"
              className="font-bold text-[#087c55]"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
