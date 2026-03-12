"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      router.push("/Dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-arctic-powder">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="h-10 w-10 rounded-xl bg-nocturnal text-white flex items-center justify-center text-lg">
            ⚖️
          </div>
          <span className="font-semibold text-xl tracking-tight text-oceanic-noir">
            LegalDesk
          </span>
        </div>

        <div className="ld-card">
          <h1 className="text-2xl font-bold text-center text-oceanic-noir mb-1.5 tracking-tight">
            Welcome back
          </h1>
          <p className="text-center text-muted text-sm mb-6">
            Sign in to manage your cases and deadlines
          </p>

          {error && (
            <div className="bg-deep-saffron/10 border border-deep-saffron/20 text-deep-saffron px-4 py-3 rounded-xl mb-4 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-oceanic-noir mb-1.5">Email</label>
              <input
                type="email"
                placeholder="you@lawfirm.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="ld-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-oceanic-noir mb-1.5">Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="ld-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="ld-btn-primary w-full justify-center !py-3 !text-base"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="text-center text-sm text-muted mt-5">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-nocturnal font-semibold hover:text-nocturnal-dark transition">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
