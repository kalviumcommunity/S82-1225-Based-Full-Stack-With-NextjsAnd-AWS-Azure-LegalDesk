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

const STATUS_COLORS: Record<string, string> = {
    Filed: "bg-blue-100 text-blue-800",
    "Pending Hearing": "bg-yellow-100 text-yellow-800",
    "Arguments Concluded": "bg-purple-100 text-purple-800",
    "Judgment Reserved": "bg-orange-100 text-orange-800",
    Closed: "bg-gray-100 text-gray-800",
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
                    setCases(data.slice(0, 5)); // Show top 5
                }
            } catch (err) {
                console.error(err);
            }
        };
        if (user) fetchCases();
    }, [user]);

    return (
        <section className="bg-white rounded-xl shadow-sm p-5">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-lg text-gray-900">📁 Recent Cases</h2>
                <Link href="/Dashboard/cases" className="text-blue-600 text-sm hover:underline font-medium">
                    View All →
                </Link>
            </div>
            {cases.length === 0 ? (
                <p className="text-gray-400 text-sm">No cases yet. Create your first case!</p>
            ) : (
                <div className="space-y-2">
                    {cases.map((c) => (
                        <Link
                            key={c._id}
                            href={`/Dashboard/cases/${c._id}`}
                            className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition block"
                        >
                            <div>
                                <p className="font-medium text-sm text-gray-800">
                                    #{c.caseNumber} — {c.clientName}
                                </p>
                                <p className="text-xs text-gray-500">
                                    {c.caseType} • {c.court}
                                </p>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${STATUS_COLORS[c.status]}`}>
                                {c.status}
                            </span>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}