import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../api/axios";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        getErrorMessage(err, "Login failed. Check your credentials.")
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 text-text">
      <div className="w-full max-w-md rounded-3xl border border-border bg-surface p-8">

        <Link to="/" className="text-3xl font-bold">
          Civic<span className="text-accent">Eye</span>
        </Link>

        <h1 className="mt-8 text-2xl font-bold">
          Log in
        </h1>

        <p className="mt-2 text-sm text-muted">
          Connect with your community.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">

          <div>
            <label className="mb-2 block text-sm">
              Email
            </label>

            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-xl border border-border bg-input px-4 py-3 outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm">
              Password
            </label>

            <div className="relative">

              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-border bg-input px-4 py-3 pr-12 outline-none focus:border-accent"
              />

              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>

            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-accent py-3 font-semibold text-white disabled:opacity-50"
          >
            {loading && (
              <LoaderCircle size={20} className="animate-spin" />
            )}

            {loading ? "Logging in..." : "Log in"}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-muted">
          New to CivicEye?{" "}
          <Link to="/signup" className="font-semibold text-accent">
            Sign up
          </Link>
        </p>

        <Link
          to="/"
          className="mt-4 block text-center text-sm text-muted hover:text-text"
        >
          Continue as guest
        </Link>

      </div>
    </div>
  );
}