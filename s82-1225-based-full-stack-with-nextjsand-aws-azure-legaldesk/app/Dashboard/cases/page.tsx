"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";

interface CaseItem {
    _id: string;
    caseTitle: string;
    caseNumber: string;
    courtType: string;
    courtName: string;
    caseType: string;
    clientName: string;
    status: string;
    isDraft: boolean;
    assignedLawyer: { _id: string; name: string };
    createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
    Filed: "bg-blue-100 text-blue-800",
    "Pending Hearing": "bg-yellow-100 text-yellow-800",
    "Arguments Concluded": "bg-purple-100 text-purple-800",
    "Judgment Reserved": "bg-orange-100 text-orange-800",
    Closed: "bg-gray-100 text-gray-800",
    Archived: "bg-gray-200 text-gray-500",
};

const TYPE_COLORS: Record<string, string> = {
    Civil: "bg-indigo-100 text-indigo-700",
    Criminal: "bg-red-100 text-red-700",
    GST: "bg-green-100 text-green-700",
    Tax: "bg-teal-100 text-teal-700",
    Corporate: "bg-amber-100 text-amber-700",
    Other: "bg-gray-100 text-gray-700",
};

export default function CasesPage() {
    const { user } = useAuth();
    const [cases, setCases] = useState<CaseItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState("");
    const [filterStatus, setFilterStatus] = useState("");
    const [filterCourt, setFilterCourt] = useState("");
    const [search, setSearch] = useState("");

    const canCreate = user?.role === "admin" || user?.role === "partner";

    const fetchCases = async () => {
        try {
            let url = "http://localhost:5000/api/cases?";
            if (filterType) url += `caseType=${filterType}&`;
            if (filterStatus) url += `status=${filterStatus}&`;
            if (filterCourt) url += `courtType=${filterCourt}&`;
            if (search) url += `search=${encodeURIComponent(search)}&`;

            const res = await fetch(url, { credentials: "include" });
            if (res.ok) setCases(await res.json());
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeout = setTimeout(fetchCases, search ? 300 : 0);
        return () => clearTimeout(timeout);
    }, [filterType, filterStatus, filterCourt, search]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">Case & Matter Management</h2>
                    <p className="text-gray-500 mt-1">Manage all your legal cases in one place</p>
                </div>
                {canCreate && (
                    <Link
                        href="/Dashboard/cases/new"
                        className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition flex items-center gap-2"
                    >
                        <span className="text-lg">+</span> New Case
                    </Link>
                )}
            </div>

            {/* Search + Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
                <input
                    type="text"
                    placeholder="Search by title, number, or client..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="flex-1 min-w-[250px] border rounded-lg px-4 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="border rounded-lg px-4 py-2 bg-white text-sm">
                    <option value="">All Types</option>
                    <option value="Civil">Civil</option>
                    <option value="Criminal">Criminal</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Tax">Tax</option>
                    <option value="GST">GST</option>
                    <option value="Other">Other</option>
                </select>
                <select value={filterCourt} onChange={(e) => setFilterCourt(e.target.value)} className="border rounded-lg px-4 py-2 bg-white text-sm">
                    <option value="">All Courts</option>
                    <option value="District Court">District Court</option>
                    <option value="High Court">High Court</option>
                    <option value="Supreme Court">Supreme Court</option>
                    <option value="Tribunal">Tribunal</option>
                </select>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="border rounded-lg px-4 py-2 bg-white text-sm">
                    <option value="">All Statuses</option>
                    <option value="Filed">Filed</option>
                    <option value="Pending Hearing">Pending Hearing</option>
                    <option value="Arguments Concluded">Arguments Concluded</option>
                    <option value="Judgment Reserved">Judgment Reserved</option>
                    <option value="Closed">Closed</option>
                </select>
            </div>

            {/* Cases Table */}
            {cases.length === 0 ? (
                <div className="bg-white rounded-xl shadow p-12 text-center">
                    <div className="text-4xl mb-3">📁</div>
                    <p className="text-gray-500 text-lg font-medium">No cases found</p>
                    <p className="text-gray-400 text-sm mt-1">
                        {canCreate ? "Get started by creating your first case." : "No cases match your current filters."}
                    </p>
                    {canCreate && (
                        <Link
                            href="/Dashboard/cases/new"
                            className="inline-block mt-4 bg-blue-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition"
                        >
                            + New Case
                        </Link>
                    )}
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Case</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Type</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Court</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Client</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Lawyer</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {cases.map((c) => (
                                <tr key={c._id} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4">
                                        <p className="font-semibold text-gray-900 text-sm">{c.caseTitle || c.caseNumber}</p>
                                        <p className="text-xs text-gray-400 mt-0.5">#{c.caseNumber}</p>
                                        {c.isDraft && (
                                            <span className="bg-yellow-100 text-yellow-700 text-[10px] font-bold px-1.5 py-0.5 rounded ml-1">
                                                DRAFT
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${TYPE_COLORS[c.caseType] || "bg-gray-100"}`}>
                                            {c.caseType}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{c.courtType}</td>
                                    <td className="px-6 py-4 text-sm text-gray-700">{c.clientName}</td>
                                    <td className="px-6 py-4 text-sm text-gray-600">{c.assignedLawyer?.name}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[c.status] || "bg-gray-100"}`}>
                                            {c.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Link href={`/Dashboard/cases/${c._id}`} className="text-blue-600 hover:text-blue-800 font-medium text-sm">
                                            View →
                                        </Link>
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
