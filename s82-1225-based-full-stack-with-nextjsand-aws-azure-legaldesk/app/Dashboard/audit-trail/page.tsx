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

const ACTION_COLORS: Record<string, string> = {
    "Case Created": "bg-green-100 text-green-800",
    "Case Updated": "bg-blue-100 text-blue-800",
    "Case Deleted": "bg-red-100 text-red-800",
    "Status Changed": "bg-purple-100 text-purple-800",
    "Deadline Added": "bg-cyan-100 text-cyan-800",
    "Deadline Updated": "bg-yellow-100 text-yellow-800",
    "Deadline Deleted": "bg-red-100 text-red-800",
    "Deadline Completed": "bg-green-100 text-green-800",
    "Lawyer Assigned": "bg-indigo-100 text-indigo-800",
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
            <div className="bg-white rounded-xl shadow p-12 text-center">
                <h2 className="text-xl font-bold text-gray-500">Access Denied</h2>
                <p className="text-gray-400 mt-2">Only Admin and Partner roles can view the full audit trail.</p>
            </div>
        );
    }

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
                    <h2 className="text-2xl font-bold text-gray-900">📋 Audit Trail</h2>
                    <p className="text-gray-500 mt-1">
                        Complete log of who modified what and when
                    </p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex gap-4 mb-6">
                <select
                    value={filterAction}
                    onChange={(e) => setFilterAction(e.target.value)}
                    className="border rounded-lg px-4 py-2 bg-white text-sm"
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
                <div className="bg-white rounded-xl shadow p-12 text-center">
                    <p className="text-gray-400 text-lg">No audit logs found.</p>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                                    Date & Time
                                </th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                                    User
                                </th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                                    Action
                                </th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                                    Case
                                </th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                                    Field
                                </th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                                    Old Value
                                </th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">
                                    New Value
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {logs.map((log) => (
                                <tr key={log._id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-3 text-sm text-gray-600">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-3">
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">{log.user?.name}</p>
                                            <p className="text-xs text-gray-400">{log.user?.role}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-3">
                                        <span
                                            className={`px-2 py-1 rounded-full text-xs font-semibold ${ACTION_COLORS[log.action] || "bg-gray-100 text-gray-700"
                                                }`}
                                        >
                                            {log.action}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 text-sm text-gray-600">
                                        {log.case?.caseNumber || "—"}
                                    </td>
                                    <td className="px-6 py-3 text-sm text-gray-500">{log.field || "—"}</td>
                                    <td className="px-6 py-3 text-sm">
                                        {log.oldValue ? (
                                            <span className="text-red-500 line-through">{log.oldValue}</span>
                                        ) : (
                                            "—"
                                        )}
                                    </td>
                                    <td className="px-6 py-3 text-sm">
                                        {log.newValue ? (
                                            <span className="text-green-600 font-medium">{log.newValue}</span>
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
