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

const PRIORITY_STYLES: Record<string, { bg: string; border: string; badge: string }> = {
    OVERDUE: { bg: "bg-red-50", border: "border-red-300", badge: "bg-red-600 text-white" },
    CRITICAL: { bg: "bg-red-50", border: "border-red-200", badge: "bg-red-500 text-white" },
    HIGH: { bg: "bg-orange-50", border: "border-orange-200", badge: "bg-orange-500 text-white" },
    MEDIUM: { bg: "bg-yellow-50", border: "border-yellow-200", badge: "bg-yellow-500 text-white" },
    LOW: { bg: "bg-blue-50", border: "border-blue-200", badge: "bg-blue-500 text-white" },
    SAFE: { bg: "bg-green-50", border: "border-green-200", badge: "bg-green-500 text-white" },
};

const TYPE_ICONS: Record<string, string> = {
    Hearing: "🔵",
    Filing: "🟡",
    "Limitation Expiry": "🔴",
    "Reply Due": "🟠",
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

    // Group by priority
    const overdue = deadlines.filter((d) => d.isOverdue && !d.isCompleted);
    const critical = deadlines.filter((d) => !d.isOverdue && !d.isCompleted && d.daysLeft <= 1);
    const high = deadlines.filter((d) => !d.isOverdue && !d.isCompleted && d.daysLeft > 1 && d.daysLeft <= 3);
    const medium = deadlines.filter((d) => !d.isOverdue && !d.isCompleted && d.daysLeft > 3 && d.daysLeft <= 5);
    const upcoming = deadlines.filter((d) => !d.isOverdue && !d.isCompleted && d.daysLeft > 5);
    const completed = deadlines.filter((d) => d.isCompleted);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">🔥 Deadline Engine</h2>
                    <p className="text-gray-500 mt-1">
                        Track and manage all deadlines with intelligent countdown alerts
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg shadow-sm">
                        <span className="text-sm font-medium text-gray-600">Summary:</span>
                        {overdue.length > 0 && (
                            <span className="bg-red-600 text-white px-2 py-0.5 rounded-full text-xs font-bold">
                                {overdue.length} OVERDUE
                            </span>
                        )}
                        {critical.length > 0 && (
                            <span className="bg-red-500 text-white px-2 py-0.5 rounded-full text-xs font-bold">
                                {critical.length} CRITICAL
                            </span>
                        )}
                        {high.length > 0 && (
                            <span className="bg-orange-500 text-white px-2 py-0.5 rounded-full text-xs font-bold">
                                {high.length} HIGH
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
                <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="border rounded-lg px-4 py-2 bg-white text-sm"
                >
                    <option value="">All Types</option>
                    <option value="Hearing">Hearing</option>
                    <option value="Filing">Filing</option>
                    <option value="Limitation Expiry">Limitation Expiry</option>
                    <option value="Reply Due">Reply Due</option>
                </select>
                <label className="flex items-center gap-2 text-sm">
                    <input
                        type="checkbox"
                        checked={showCompleted}
                        onChange={(e) => setShowCompleted(e.target.checked)}
                    />
                    Show completed
                </label>
            </div>

            {deadlines.length === 0 ? (
                <div className="bg-white rounded-xl shadow p-12 text-center">
                    <p className="text-gray-400 text-lg">No deadlines found.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Overdue Section */}
                    {overdue.length > 0 && (
                        <DeadlineSection
                            title="🚨 OVERDUE"
                            deadlines={overdue}
                            onToggle={handleToggleComplete}
                            userRole={user?.role || ""}
                        />
                    )}
                    {critical.length > 0 && (
                        <DeadlineSection
                            title="⚠️ CRITICAL (D-1 or less)"
                            deadlines={critical}
                            onToggle={handleToggleComplete}
                            userRole={user?.role || ""}
                        />
                    )}
                    {high.length > 0 && (
                        <DeadlineSection
                            title="🔥 HIGH RISK (D-3 or less)"
                            deadlines={high}
                            onToggle={handleToggleComplete}
                            userRole={user?.role || ""}
                        />
                    )}
                    {medium.length > 0 && (
                        <DeadlineSection
                            title="⏰ MEDIUM (D-5 or less)"
                            deadlines={medium}
                            onToggle={handleToggleComplete}
                            userRole={user?.role || ""}
                        />
                    )}
                    {upcoming.length > 0 && (
                        <DeadlineSection
                            title="✅ UPCOMING"
                            deadlines={upcoming}
                            onToggle={handleToggleComplete}
                            userRole={user?.role || ""}
                        />
                    )}
                    {completed.length > 0 && showCompleted && (
                        <DeadlineSection
                            title="✓ COMPLETED"
                            deadlines={completed}
                            onToggle={handleToggleComplete}
                            userRole={user?.role || ""}
                        />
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
            <h3 className="text-lg font-bold text-gray-800 mb-3">{title}</h3>
            <div className="space-y-2">
                {deadlines.map((d) => {
                    const style = PRIORITY_STYLES[d.priority] || PRIORITY_STYLES.SAFE;
                    return (
                        <div
                            key={d._id}
                            className={`flex items-center justify-between p-4 rounded-xl border ${style.bg} ${style.border} transition hover:shadow-md`}
                        >
                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    checked={d.isCompleted}
                                    onChange={() => onToggle(d._id)}
                                    className="w-4 h-4"
                                    disabled={userRole === "clerk"}
                                />
                                <span className="text-lg">{TYPE_ICONS[d.type] || "📋"}</span>
                                <div>
                                    <p className={`font-semibold ${d.isCompleted ? "line-through text-gray-400" : "text-gray-800"}`}>
                                        {d.description}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {d.type} •{" "}
                                        <Link href={`/Dashboard/cases/${d.case?._id}`} className="text-blue-600 hover:underline">
                                            Case #{d.case?.caseNumber}
                                        </Link>{" "}
                                        • Due: {new Date(d.dueDate).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>
                            <div>
                                {!d.isCompleted && (
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${style.badge}`}>
                                        {d.isOverdue
                                            ? `OVERDUE by ${Math.abs(d.daysLeft)} days`
                                            : `D-${d.daysLeft}`}
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
