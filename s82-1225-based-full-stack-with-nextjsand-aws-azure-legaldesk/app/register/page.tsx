"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { UserRole } from "@/app/types/auth";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("associate");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signup(name, email, password, role);
      router.push("/Dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Signup failed");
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
            Create your account
          </h1>
          <p className="text-center text-muted text-sm mb-6">
            Start managing legal deadlines in minutes
          </p>

          {error && (
            <div className="bg-deep-saffron/10 border border-deep-saffron/20 text-deep-saffron px-4 py-3 rounded-xl mb-4 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-oceanic-noir mb-1.5">Full Name</label>
              <input
                type="text"
                placeholder="Dr. Priya Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="ld-input"
              />
            </div>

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
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="ld-input"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-oceanic-noir mb-1.5">
                Your Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="ld-input"
              >
                <option value="clerk">Clerk (Document uploads only)</option>
                <option value="associate">Associate Lawyer (Assigned cases)</option>
                <option value="partner">Partner (All cases, assign lawyers)</option>
                <option value="admin">Admin (Full access)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="ld-btn-primary w-full justify-center !py-3 !text-base"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-muted mt-5">
            Already have an account?{" "}
            <Link href="/login" className="text-nocturnal font-semibold hover:text-nocturnal-dark transition">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
