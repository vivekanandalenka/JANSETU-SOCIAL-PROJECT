import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Globe2, Mail, LockKeyhole, Eye, EyeOff, ShieldCheck, ArrowRight } from "lucide-react";
import { adminLoginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

function AdminLogin() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await adminLoginUser({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (!response.success || !response.user) {
        throw new Error(response.message || "Admin login failed.");
      }

      setUser(response.user);
      navigate("/staff/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f8f5] px-5 py-10">
      <div className="w-full max-w-md rounded-3xl border border-gray-100 bg-white p-8 shadow-xl shadow-green-900/5 sm:p-10">

        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#087c55] text-white">
            <Globe2 size={32} />
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-[#123b2d]">
            JANSETU
          </h1>

          <p className="mt-1 text-xs font-bold tracking-[2px] text-gray-400">
            SMART CIVIC NETWORK
          </p>

          <h2 className="mt-8 text-xl font-bold text-[#15392c]">
            Administrator Login
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Sign in to access the JANSETU administration portal.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Official Email Address
            </label>

            <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-[#087c55]">
              <Mail size={18} className="text-gray-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="w-full bg-transparent px-3 py-3.5 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Password
            </label>

            <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-[#087c55]">
              <LockKeyhole size={18} className="text-gray-400" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="w-full bg-transparent px-3 py-3.5 text-sm outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-gray-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#087c55] py-4 font-bold text-white transition hover:bg-[#066747] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In as Administrator"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div className="mt-7 flex items-start gap-3 rounded-xl bg-[#f0f8f3] p-4">
          <ShieldCheck size={21} className="shrink-0 text-[#087c55]" />
          <p className="text-xs leading-6 text-gray-600">
            This portal is restricted to authorized JANSETU administrators
            and government staff.
          </p>
        </div>

        <p className="mt-7 text-center text-sm text-gray-500">
          Citizen account?{" "}
          <Link
            to="/login"
            className="font-bold text-[#087c55] hover:underline"
          >
            Citizen Login
          </Link>
        </p>

        <p className="mt-4 text-center">
          <Link to="/" className="text-sm font-medium text-gray-400 hover:text-[#087c55]">
            Back to Home
          </Link>
        </p>
      </div>
    </div>
  );
}

export default AdminLogin;