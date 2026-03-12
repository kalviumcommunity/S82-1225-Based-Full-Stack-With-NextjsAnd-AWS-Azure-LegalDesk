"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";

interface CaseItem {
    _id: string;
    caseNumber: string;
    caseType: string;
    status: string;
    clientName: string;
    court: string;
    createdAt: string;
}

const STATUS_STYLES: Record<string, { bg: string; text: string }> = {
    Filed: { bg: "bg-oceanic-noir/5", text: "text-oceanic-noir/60" },
    "Pending Hearing": { bg: "bg-nocturnal/10", text: "text-nocturnal" },
    "Arguments Concluded": { bg: "bg-nocturnal/10", text: "text-nocturnal" },
    "Judgment Reserved": { bg: "bg-forsytha/15", text: "text-forsytha" },
    Closed: { bg: "bg-mystic-mint", text: "text-nocturnal" },
};

export default function RecentCases() {
    const { user } = useAuth();
    const [cases, setCases] = useState<CaseItem[]>([]);

    useEffect(() => {
        const fetchCases = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/cases", {
                    credentials: "include",
                });
                if (res.ok) {
                    const data = await res.json();
                    setCases(data.slice(0, 5));
                }
            } catch (err) {
                console.error(err);
            }
        };
        if (user) fetchCases();
    }, [user]);

    return (
        <section className="ld-card">
            <div className="flex items-center justify-between mb-5">
                <h2 className="font-semibold text-base text-oceanic-noir">Recent Cases</h2>
                <Link href="/Dashboard/cases" className="text-nocturnal text-xs font-medium hover:text-nocturnal-dark transition">
                    View All →
                </Link>
            </div>

            {cases.length === 0 ? (
                <div className="text-center py-10">
                    <p className="text-4xl mb-3">📂</p>
                    <p className="font-medium text-oceanic-noir">No cases yet</p>
                    <p className="text-muted text-sm mt-1 mb-5">Get started by creating your first legal matter.</p>
                    <Link
                        href="/Dashboard/cases/new"
                        className="inline-flex items-center gap-2 bg-nocturnal text-white rounded-lg px-5 py-2.5 font-semibold text-sm shadow-md hover:bg-nocturnal-dark active:scale-[0.98] transition"
                    >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                            <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                        Create your first case
                    </Link>
                </div>
            ) : (
                <div className="space-y-2.5">
                    {cases.map((c) => {
                        const style = STATUS_STYLES[c.status] || { bg: "bg-oceanic-noir/5", text: "text-oceanic-noir/60" };
                        return (
                            <Link
                                key={c._id}
                                href={`/Dashboard/cases/${c._id}`}
                                className="flex items-center justify-between p-3 rounded-xl border border-[rgba(0,0,0,0.04)] hover:bg-arctic-powder transition group"
                            >
                                <div className="min-w-0">
                                    <p className="font-medium text-sm text-oceanic-noir group-hover:text-nocturnal transition truncate">
                                        #{c.caseNumber} — {c.clientName}
                                    </p>
                                    <p className="text-xs text-muted mt-0.5">
                                        {c.caseType} · {c.court}
                                    </p>
                                </div>
                                <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold shrink-0 ${style.bg} ${style.text}`}>
                                    {c.status}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            )}
        </section>
    );
}