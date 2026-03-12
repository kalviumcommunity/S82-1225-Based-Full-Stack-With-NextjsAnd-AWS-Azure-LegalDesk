"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/context/AuthContext";

interface AuditEntry {
    _id: string;
    action: string;
    field: string;
    oldValue: string;
    newValue: string;
    timestamp: string;
    user: { name: string; email: string; role: string };
    case: { _id: string; caseNumber: string; court: string; caseType: string } | null;
}

const ACTION_STYLES: Record<string, string> = {
    "Case Created": "bg-mystic-mint text-nocturnal",
    "Case Updated": "bg-nocturnal/10 text-nocturnal",
    "Case Deleted": "bg-deep-saffron/10 text-deep-saffron",
    "Status Changed": "bg-nocturnal/10 text-nocturnal",
    "Deadline Added": "bg-nocturnal/10 text-nocturnal",
    "Deadline Updated": "bg-forsytha/15 text-forsytha",
    "Deadline Deleted": "bg-deep-saffron/10 text-deep-saffron",
    "Deadline Completed": "bg-mystic-mint text-nocturnal",
    "Lawyer Assigned": "bg-nocturnal/10 text-nocturnal",
};

export default function AuditTrailPage() {
    const { user } = useAuth();
    const [logs, setLogs] = useState<AuditEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterAction, setFilterAction] = useState("");

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                let url = "http://localhost:5000/api/audit?";
                if (filterAction) url += `action=${encodeURIComponent(filterAction)}`;

                const res = await fetch(url, { credentials: "include" });
                if (res.ok) setLogs(await res.json());
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchLogs();
    }, [filterAction]);

    if (user?.role !== "admin" && user?.role !== "partner") {
        return (
            <div className="ld-card text-center py-16">
                <h2 className="text-xl font-bold text-muted">Access Denied</h2>
                <p className="text-muted mt-2">Only Admin and Partner roles can view the full audit trail.</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="space-y-3">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="ld-skeleton h-14"></div>
                ))}
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-oceanic-noir tracking-tight">Audit Trail</h2>
                    <p className="text-muted text-sm mt-1">
                        Complete log of who modified what and when
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
                <select
                    value={filterAction}
                    onChange={(e) => setFilterAction(e.target.value)}
                    className="ld-input !w-auto"
                >
                    <option value="">All Actions</option>
                    <option value="Case Created">Case Created</option>
                    <option value="Case Updated">Case Updated</option>
                    <option value="Case Deleted">Case Deleted</option>
                    <option value="Status Changed">Status Changed</option>
                    <option value="Deadline Added">Deadline Added</option>
                    <option value="Deadline Updated">Deadline Updated</option>
                    <option value="Deadline Deleted">Deadline Deleted</option>
                    <option value="Deadline Completed">Deadline Completed</option>
                    <option value="Lawyer Assigned">Lawyer Assigned</option>
                </select>
            </div>

            {logs.length === 0 ? (
                <div className="ld-card text-center py-16">
                    <p className="text-3xl mb-2">📜</p>
                    <p className="text-muted text-lg">No audit logs found.</p>
                </div>
            ) : (
                <div className="ld-card !p-0 overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[rgba(0,0,0,0.06)]">
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Date & Time</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">User</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Action</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Case</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Field</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Old Value</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">New Value</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[rgba(0,0,0,0.04)]">
                            {logs.map((log) => (
                                <tr key={log._id} className="hover:bg-arctic-powder transition">
                                    <td className="px-6 py-3 text-sm text-muted">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-3">
                                        <div>
                                            <p className="text-sm font-medium text-oceanic-noir">{log.user?.name}</p>
                                            <p className="text-xs text-muted capitalize">{log.user?.role}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3">
                                        <span
                                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                                                ACTION_STYLES[log.action] || "bg-oceanic-noir/5 text-oceanic-noir/60"
                                            }`}
                                        >
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 text-sm text-muted">
                                        {log.case?.caseNumber || "—"}
                                    </td>
                                    <td className="px-6 py-3 text-sm text-muted">{log.field || "—"}</td>
                                    <td className="px-6 py-3 text-sm">
                                        {log.oldValue ? (
                                            <span className="text-deep-saffron/60 line-through">{log.oldValue}</span>
                                        ) : (
                                            "—"
                                        )}
                                    </td>
                                    <td className="px-6 py-3 text-sm">
                                        {log.newValue ? (
                                            <span className="text-nocturnal font-medium">{log.newValue}</span>
                                        ) : (
                                            "—"
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
