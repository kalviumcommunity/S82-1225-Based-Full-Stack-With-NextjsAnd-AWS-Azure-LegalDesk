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

const STATUS_STYLES: Record<string, string> = {
    Filed: "bg-oceanic-noir/5 text-oceanic-noir/60",
    "Pending Hearing": "bg-nocturnal/10 text-nocturnal",
    "Arguments Concluded": "bg-nocturnal/10 text-nocturnal",
    "Judgment Reserved": "bg-forsytha/15 text-forsytha",
    Closed: "bg-mystic-mint text-nocturnal",
    Archived: "bg-oceanic-noir/5 text-oceanic-noir/40",
};

const TYPE_STYLES: Record<string, string> = {
    Civil: "bg-nocturnal/10 text-nocturnal",
    Criminal: "bg-deep-saffron/10 text-deep-saffron",
    GST: "bg-mystic-mint text-nocturnal",
    Tax: "bg-nocturnal/10 text-nocturnal",
    Corporate: "bg-forsytha/10 text-forsytha",
    Other: "bg-oceanic-noir/5 text-oceanic-noir/60",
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
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="ld-skeleton h-16"></div>
                ))}
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-oceanic-noir tracking-tight">Case & Matter Management</h2>
                    <p className="text-muted text-sm mt-1">Manage all your legal cases in one place</p>
                </div>
                {canCreate && (
                    <Link
                        href="/Dashboard/cases/new"
                        className="ld-btn-primary text-sm"
                    >
                        <span className="text-base">+</span> New Case
                    </Link>
                )}
            </div>

            {/* Search + Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
                <div className="relative flex-1 min-w-[250px]">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted text-sm">🔍</span>
                    <input
                        type="text"
                        placeholder="Search by title, number, or client..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="ld-input !pl-9"
                    />
                </div>
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="ld-input !w-auto">
                    <option value="">All Types</option>
                    <option value="Civil">Civil</option>
                    <option value="Criminal">Criminal</option>
                    <option value="Corporate">Corporate</option>
                    <option value="Tax">Tax</option>
                    <option value="GST">GST</option>
                    <option value="Other">Other</option>
                </select>
                <select value={filterCourt} onChange={(e) => setFilterCourt(e.target.value)} className="ld-input !w-auto">
                    <option value="">All Courts</option>
                    <option value="District Court">District Court</option>
                    <option value="High Court">High Court</option>
                    <option value="Supreme Court">Supreme Court</option>
                    <option value="Tribunal">Tribunal</option>
                </select>
                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="ld-input !w-auto">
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
                <div className="ld-card text-center py-16">
                    <p className="text-4xl mb-3">📁</p>
                    <p className="text-oceanic-noir font-medium text-lg">No cases found</p>
                    <p className="text-muted text-sm mt-1">
                        {canCreate ? "Get started by creating your first case." : "No cases match your current filters."}
                    </p>
                    {canCreate && (
                        <Link
                            href="/Dashboard/cases/new"
                            className="ld-btn-primary mt-6 inline-flex"
                        >
                            + New Case
                        </Link>
                    )}
                </div>
            ) : (
                <div className="ld-card !p-0 overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[rgba(0,0,0,0.06)]">
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Case</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Type</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Court</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Client</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Lawyer</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Status</th>
                                <th className="text-left px-6 py-3.5 text-[11px] font-semibold text-muted uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[rgba(0,0,0,0.04)]">
                            {cases.map((c) => (
                                <tr key={c._id} className="hover:bg-arctic-powder transition">
                                    <td className="px-6 py-4">
                                        <p className="font-medium text-oceanic-noir text-sm">{c.caseTitle || c.caseNumber}</p>
                                        <p className="text-xs text-muted mt-0.5">#{c.caseNumber}</p>
                                        {c.isDraft && (
                                            <span className="bg-forsytha/15 text-forsytha text-[10px] font-bold px-1.5 py-0.5 rounded ml-1">
                                                DRAFT
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${TYPE_STYLES[c.caseType] || "bg-oceanic-noir/5"}`}>
                                            {c.caseType}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-muted">{c.courtType}</td>
                                    <td className="px-6 py-4 text-sm text-oceanic-noir">{c.clientName}</td>
                                    <td className="px-6 py-4 text-sm text-muted">{c.assignedLawyer?.name}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${STATUS_STYLES[c.status] || "bg-oceanic-noir/5"}`}>
                                            {c.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Link href={`/Dashboard/cases/${c._id}`} className="text-nocturnal hover:text-nocturnal-dark font-medium text-sm transition">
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
