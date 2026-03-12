import Link from "next/link";

export default function HomePage() {
  return (
    <main className="bg-arctic-powder text-oceanic-noir">
      {/* ================= NAVBAR ================= */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[rgba(0,0,0,0.06)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-8 py-4">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-nocturnal text-white flex items-center justify-center text-base">
              ⚖️
            </div>
            <span className="font-semibold text-lg tracking-tight text-oceanic-noir">
              LegalDesk
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-medium text-muted hover:text-oceanic-noir transition">
              Features
            </a>
            <a href="#case-types" className="text-sm font-medium text-muted hover:text-oceanic-noir transition">
              Case Types
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-semibold text-nocturnal hover:text-nocturnal-dark transition px-4 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="ld-btn-primary text-sm !py-2.5 !px-5"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* ================= HERO ================= */}
      <section className="max-w-7xl mx-auto px-8 py-20 md:py-28">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          {/* Left — Copy */}
          <div>
            <h1 className="text-4xl md:text-5xl font-bold leading-[1.15] tracking-tight text-oceanic-noir">
              Never Miss a Legal{" "}
              <span className="text-nocturnal">Deadline</span>
            </h1>

            <p className="mt-6 text-lg text-muted leading-relaxed max-w-lg">
              Professional case and deadline management designed for modern
              legal teams. Track hearings, manage filings, and stay ahead with
              intelligent deadline alerts.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <Link href="/register" className="ld-btn-primary">
                Get Started
              </Link>
              <a href="#features" className="ld-btn-secondary">
                Explore Platform
              </a>
            </div>
          </div>

          {/* Right — Illustration */}
          <div className="hidden md:flex items-center justify-center">
            <div className="w-full max-w-md">
              {/* Abstract legal dashboard graphic */}
              <div className="relative">
                {/* Main card */}
                <div className="ld-card p-6">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-3 h-3 rounded-full bg-nocturnal"></div>
                    <div className="h-2.5 bg-mystic-mint rounded-full w-32"></div>
                    <div className="ml-auto h-2.5 bg-forsytha/30 rounded-full w-16"></div>
                  </div>
                  <div className="grid grid-cols-3 gap-3 mb-5">
                    <div className="bg-arctic-powder rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-nocturnal">24</p>
                      <p className="text-[10px] text-muted mt-1">Active</p>
                    </div>
                    <div className="bg-arctic-powder rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-deep-saffron">3</p>
                      <p className="text-[10px] text-muted mt-1">Urgent</p>
                    </div>
                    <div className="bg-arctic-powder rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-nocturnal">12</p>
                      <p className="text-[10px] text-muted mt-1">This Week</p>
                    </div>
                  </div>
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-3 bg-arctic-powder rounded-lg p-3">
                      <div className="w-1.5 h-8 rounded-full bg-deep-saffron"></div>
                      <div>
                        <div className="h-2.5 bg-oceanic-noir/10 rounded-full w-36"></div>
                        <div className="h-2 bg-oceanic-noir/5 rounded-full w-24 mt-1.5"></div>
                      </div>
                      <div className="ml-auto text-[10px] font-bold text-deep-saffron bg-deep-saffron/10 px-2 py-1 rounded-full">D-2</div>
                    </div>
                    <div className="flex items-center gap-3 bg-arctic-powder rounded-lg p-3">
                      <div className="w-1.5 h-8 rounded-full bg-forsytha"></div>
                      <div>
                        <div className="h-2.5 bg-oceanic-noir/10 rounded-full w-28"></div>
                        <div className="h-2 bg-oceanic-noir/5 rounded-full w-20 mt-1.5"></div>
                      </div>
                      <div className="ml-auto text-[10px] font-bold text-forsytha bg-forsytha/10 px-2 py-1 rounded-full">D-5</div>
                    </div>
                    <div className="flex items-center gap-3 bg-arctic-powder rounded-lg p-3">
                      <div className="w-1.5 h-8 rounded-full bg-nocturnal"></div>
                      <div>
                        <div className="h-2.5 bg-oceanic-noir/10 rounded-full w-32"></div>
                        <div className="h-2 bg-oceanic-noir/5 rounded-full w-18 mt-1.5"></div>
                      </div>
                      <div className="ml-auto text-[10px] font-bold text-nocturnal bg-nocturnal/10 px-2 py-1 rounded-full">D-12</div>
                    </div>
                  </div>
                </div>

                {/* Floating badge */}
                <div className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg px-4 py-3 flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-nocturnal/10 flex items-center justify-center text-sm">✓</div>
                  <div>
                    <p className="text-xs font-semibold text-oceanic-noir">100% Tracked</p>
                    <p className="text-[10px] text-muted">All deadlines</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= TRUST INDICATORS ================= */}
      <section className="border-t border-b border-[rgba(0,0,0,0.06)] bg-white/60">
        <div className="max-w-7xl mx-auto px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <p className="text-sm font-semibold text-muted tracking-wide uppercase">
              Trusted by Legal Teams
            </p>
            <div className="flex flex-wrap items-center gap-8">
              <TrustItem icon="📋" label="Case Tracking" />
              <TrustItem icon="⏰" label="Deadline Automation" />
              <TrustItem icon="📅" label="Court Calendar" />
              <TrustItem icon="📜" label="Audit Trails" />
            </div>
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="max-w-7xl mx-auto px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <StatCard value="100%" label="Deadline Accuracy" />
          <StatCard value="3+" label="Role Access Levels" />
          <StatCard value="6" label="Case Types Supported" />
          <StatCard value="Real-time" label="Notifications" />
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section id="features" className="max-w-7xl mx-auto px-8 py-20">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold tracking-tight text-oceanic-noir">
            Powerful Features for Modern Legal Practice
          </h2>
          <p className="mt-4 text-muted max-w-2xl mx-auto">
            Every tool you need to manage cases, deadlines, and team access on
            one intuitive platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <FeatureCard
            icon="⚡"
            title="Deadline Engine"
            desc="Auto-calculate critical dates with countdown alerts (D-10, D-5, D-1). Automatic detection of overdue deadlines."
          />
          <FeatureCard
            icon="📁"
            title="Case Management"
            desc="Create and organize cases with case number, court type, client details, and assigned lawyers."
          />
          <FeatureCard
            icon="📅"
            title="Court Calendar View"
            desc="Daily and weekly calendar with color-coded events for hearings, filings, and submissions."
          />
          <FeatureCard
            icon="🔐"
            title="Role-Based Access"
            desc="Admin, Partner, Associate, and Clerk roles with secure, controlled access."
          />
          <FeatureCard
            icon="📊"
            title="Case Status Workflow"
            desc="Track cases through Filed, Hearing, Judgment Reserved, Closed, and Archived stages."
          />
          <FeatureCard
            icon="📜"
            title="Audit Trail"
            desc="Complete tracking of who modified deadlines, case data, and status changes."
          />
        </div>
      </section>

      {/* ================= CASE TYPES + DEADLINE PREVIEW ================= */}
      <section id="case-types" className="bg-white/60 border-t border-[rgba(0,0,0,0.06)] py-20">
        <div className="max-w-7xl mx-auto px-8 grid grid-cols-1 md:grid-cols-2 gap-16">
          <div>
            <h3 className="text-2xl font-bold tracking-tight text-oceanic-noir mb-6">
              Built for All Case Types
            </h3>
            <ul className="space-y-3">
              {["Civil Law", "Criminal Law", "GST Matters", "Income Tax Law", "Corporate Law"].map((item) => (
                <li key={item} className="flex items-center gap-3 text-oceanic-noir/80">
                  <span className="w-5 h-5 rounded-full bg-mystic-mint flex items-center justify-center text-nocturnal text-xs font-bold">✓</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="ld-card">
            <h4 className="font-semibold text-lg text-oceanic-noir mb-4">
              Deadline Intelligence
            </h4>
            <div className="space-y-3">
              <AlertBar color="saffron" text="Written submission overdue by 2 days" />
              <AlertBar color="forsytha" text="Filing deadline in 3 days" />
              <AlertBar color="safe" text="Hearing scheduled in 10 days" />
            </div>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-[rgba(0,0,0,0.06)] bg-white/40">
        <div className="max-w-7xl mx-auto px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-nocturnal text-white flex items-center justify-center text-sm">⚖️</div>
            <span className="font-semibold text-sm text-oceanic-noir">LegalDesk</span>
          </div>
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} LegalDesk. Professional case management for legal teams.
          </p>
        </div>
      </footer>
    </main>
  );
}

/* ================= SUB-COMPONENTS ================= */

function TrustItem({ icon, label }: { icon: string; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-oceanic-noir/70">
      <span className="text-base">{icon}</span>
      <span className="font-medium">{label}</span>
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="ld-card text-center">
      <p className="text-3xl font-bold text-nocturnal">{value}</p>
      <p className="mt-2 text-sm text-muted">{label}</p>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: string; title: string; desc: string }) {
  return (
    <div className="ld-card group hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-shadow duration-300">
      <div className="w-10 h-10 rounded-xl bg-mystic-mint flex items-center justify-center text-lg mb-4">
        {icon}
      </div>
      <h4 className="font-semibold text-base text-oceanic-noir mb-2">{title}</h4>
      <p className="text-sm text-muted leading-relaxed">{desc}</p>
    </div>
  );
}

function AlertBar({ color, text }: { color: "saffron" | "forsytha" | "safe"; text: string }) {
  const styles = {
    saffron: "border-l-deep-saffron bg-deep-saffron/5 text-deep-saffron",
    forsytha: "border-l-forsytha bg-forsytha/5 text-forsytha",
    safe: "border-l-nocturnal bg-nocturnal/5 text-nocturnal",
  };

  return (
    <div className={`border-l-4 p-3.5 rounded-lg text-sm font-medium ${styles[color]}`}>
      {text}
    </div>
  );
}
