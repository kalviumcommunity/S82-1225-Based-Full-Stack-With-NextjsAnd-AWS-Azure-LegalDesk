"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";

interface DeadlineItem {
    _id: string;
    type: string;
    dueDate: string;
    description: string;
    isCompleted: boolean;
    daysLeft: number;
    priority: string;
    isOverdue: boolean;
    case: {
        _id: string;
        caseNumber: string;
        court: string;
        caseType: string;
        clientName: string;
    };
    createdBy: { name: string };
}

const PRIORITY_STYLES: Record<string, { bg: string; border: string; badge: string; bar: string }> = {
    OVERDUE: { bg: "bg-deep-saffron/5", border: "border-deep-saffron/20", badge: "bg-deep-saffron text-white", bar: "bg-deep-saffron" },
    CRITICAL: { bg: "bg-deep-saffron/5", border: "border-deep-saffron/15", badge: "bg-deep-saffron/80 text-white", bar: "bg-deep-saffron" },
    HIGH: { bg: "bg-deep-saffron/5", border: "border-deep-saffron/10", badge: "bg-deep-saffron/60 text-white", bar: "bg-deep-saffron/80" },
    MEDIUM: { bg: "bg-forsytha/5", border: "border-forsytha/15", badge: "bg-forsytha/80 text-oceanic-noir", bar: "bg-forsytha" },
    LOW: { bg: "", border: "border-[rgba(0,0,0,0.06)]", badge: "bg-nocturnal/10 text-nocturnal", bar: "bg-nocturnal/40" },
    SAFE: { bg: "", border: "border-[rgba(0,0,0,0.06)]", badge: "bg-mystic-mint text-nocturnal", bar: "bg-nocturnal/30" },
};

const TYPE_ICONS: Record<string, string> = {
    Hearing: "📅",
    Filing: "📑",
    "Limitation Expiry": "⚠️",
    "Reply Due": "💬",
};

export default function DeadlinesPage() {
    const { user } = useAuth();
    const [deadlines, setDeadlines] = useState<DeadlineItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState("");
    const [showCompleted, setShowCompleted] = useState(false);

    const fetchDeadlines = async () => {
        try {
            let url = `http://localhost:5000/api/deadlines?completed=${showCompleted}`;
            if (filterType) url += `&type=${filterType}`;

            const res = await fetch(url, { credentials: "include" });
            if (res.ok) setDeadlines(await res.json());
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDeadlines();
    }, [filterType, showCompleted]);

    const handleToggleComplete = async (id: string) => {
        try {
            await fetch(`http://localhost:5000/api/deadlines/${id}/complete`, {
                method: "PATCH",
                credentials: "include",
            });
            fetchDeadlines();
        } catch (err) {
            console.error(err);
        }
    };

    const overdue = deadlines.filter((d) => d.isOverdue && !d.isCompleted);
    const critical = deadlines.filter((d) => !d.isOverdue && !d.isCompleted && d.daysLeft <= 1);
    const high = deadlines.filter((d) => !d.isOverdue && !d.isCompleted && d.daysLeft > 1 && d.daysLeft <= 3);
    const medium = deadlines.filter((d) => !d.isOverdue && !d.isCompleted && d.daysLeft > 3 && d.daysLeft <= 5);
    const upcoming = deadlines.filter((d) => !d.isOverdue && !d.isCompleted && d.daysLeft > 5);
    const completed = deadlines.filter((d) => d.isCompleted);

    if (loading) {
        return (
            <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="ld-skeleton h-16"></div>
                ))}
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-oceanic-noir tracking-tight">Deadline Engine</h2>
                    <p className="text-muted text-sm mt-1">
                        Track and manage all deadlines with intelligent countdown alerts
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl border border-[rgba(0,0,0,0.06)]">
                        <span className="text-xs font-medium text-muted">Summary:</span>
                        {overdue.length > 0 && (
                            <span className="bg-deep-saffron text-white px-2 py-0.5 rounded-lg text-[11px] font-bold">
                                {overdue.length} OVERDUE
                            </span>
                        )}
                        {critical.length > 0 && (
                            <span className="bg-deep-saffron/80 text-white px-2 py-0.5 rounded-lg text-[11px] font-bold">
                                {critical.length} CRITICAL
                            </span>
                        )}
                        {high.length > 0 && (
                            <span className="bg-forsytha text-oceanic-noir px-2 py-0.5 rounded-lg text-[11px] font-bold">
                                {high.length} HIGH
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4 mb-6 items-center">
                <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="ld-input !w-auto"
                >
                    <option value="">All Types</option>
                    <option value="Hearing">Hearing</option>
                    <option value="Filing">Filing</option>
                    <option value="Limitation Expiry">Limitation Expiry</option>
                    <option value="Reply Due">Reply Due</option>
                </select>
                <label className="flex items-center gap-2 text-sm text-oceanic-noir cursor-pointer">
                    <input
                        type="checkbox"
                        checked={showCompleted}
                        onChange={(e) => setShowCompleted(e.target.checked)}
                        className="accent-nocturnal"
                    />
                    Show completed
                </label>
            </div>

            {deadlines.length === 0 ? (
                <div className="ld-card text-center py-16">
                    <p className="text-3xl mb-2">🎉</p>
                    <p className="text-muted text-lg">No deadlines found.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {overdue.length > 0 && (
                        <DeadlineSection title="🚨 OVERDUE" deadlines={overdue} onToggle={handleToggleComplete} userRole={user?.role || ""} />
                    )}
                    {critical.length > 0 && (
                        <DeadlineSection title="⚠️ CRITICAL (D-1 or less)" deadlines={critical} onToggle={handleToggleComplete} userRole={user?.role || ""} />
                    )}
                    {high.length > 0 && (
                        <DeadlineSection title="⏰ HIGH RISK (D-3 or less)" deadlines={high} onToggle={handleToggleComplete} userRole={user?.role || ""} />
                    )}
                    {medium.length > 0 && (
                        <DeadlineSection title="📋 MEDIUM (D-5 or less)" deadlines={medium} onToggle={handleToggleComplete} userRole={user?.role || ""} />
                    )}
                    {upcoming.length > 0 && (
                        <DeadlineSection title="✅ UPCOMING" deadlines={upcoming} onToggle={handleToggleComplete} userRole={user?.role || ""} />
                    )}
                    {completed.length > 0 && showCompleted && (
                        <DeadlineSection title="✓ COMPLETED" deadlines={completed} onToggle={handleToggleComplete} userRole={user?.role || ""} />
                    )}
                </div>
            )}
        </div>
    );
}

function DeadlineSection({
    title,
    deadlines,
    onToggle,
    userRole,
}: {
    title: string;
    deadlines: DeadlineItem[];
    onToggle: (id: string) => void;
    userRole: string;
}) {
    return (
        <div>
            <h3 className="text-sm font-bold text-oceanic-noir mb-3 uppercase tracking-wide">{title}</h3>
            <div className="space-y-2">
                {deadlines.map((d) => {
                    const style = PRIORITY_STYLES[d.priority] || PRIORITY_STYLES.SAFE;
                    return (
                        <div
                            key={d._id}
                            className={`flex items-center gap-3 p-4 rounded-xl border ${style.bg} ${style.border} transition hover:shadow-sm`}
                        >
                            <div className={`w-1 h-10 rounded-full ${style.bar} shrink-0`}></div>
                            <input
                                type="checkbox"
                                checked={d.isCompleted}
                                onChange={() => onToggle(d._id)}
                                className="w-4 h-4 accent-nocturnal shrink-0"
                                disabled={userRole === "clerk"}
                            />
                            <span className="text-base shrink-0">{TYPE_ICONS[d.type] || "📋"}</span>
                            <div className="flex-1 min-w-0">
                                <p className={`font-medium text-sm ${d.isCompleted ? "line-through text-muted" : "text-oceanic-noir"}`}>
                                    {d.description}
                                </p>
                                <p className="text-xs text-muted mt-0.5">
                                    {d.type} ·{" "}
                                    <Link href={`/Dashboard/cases/${d.case?._id}`} className="text-nocturnal hover:text-nocturnal-dark transition">
                                        Case #{d.case?.caseNumber}
                                    </Link>{" "}
                                    · Due: {new Date(d.dueDate).toLocaleDateString()}
                                </p>
                            </div>
                            {!d.isCompleted && (
                                <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${style.badge}`}>
                                    {d.isOverdue
                                        ? `OVERDUE by ${Math.abs(d.daysLeft)} days`
                                        : `D-${d.daysLeft}`}
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
