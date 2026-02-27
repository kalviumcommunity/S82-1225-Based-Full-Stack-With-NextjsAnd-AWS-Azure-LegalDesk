"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/context/AuthContext";

interface Stats {
    totalCases: number;
    activeCases: number;
    closedCases: number;
    upcomingDeadlines: number;
    overdueDeadlines: number;
}

export default function StatsCards() {
    const { user } = useAuth();
    const [stats, setStats] = useState<Stats | null>(null);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/cases/stats", {
                    credentials: "include",
                });
                if (res.ok) setStats(await res.json());
            } catch (err) {
                console.error(err);
            }
        };
        if (user) fetchStats();
    }, [user]);

    if (!stats) {
        return (
            <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="bg-white rounded-xl p-5 shadow-sm animate-pulse h-24"></div>
                ))}
            </section>
        );
    }

    const cards = [
        { label: "Total Cases", value: stats.totalCases, color: "text-blue-600", bg: "bg-blue-50" },
        { label: "Active Cases", value: stats.activeCases, color: "text-green-600", bg: "bg-green-50" },
        { label: "Closed Cases", value: stats.closedCases, color: "text-gray-600", bg: "bg-gray-50" },
        { label: "Upcoming Deadlines", value: stats.upcomingDeadlines, color: "text-orange-600", bg: "bg-orange-50" },
        { label: "Overdue Deadlines", value: stats.overdueDeadlines, color: "text-red-600", bg: "bg-red-50" },
    ];

    return (
        <section className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {cards.map((c) => (
                <div key={c.label} className={`${c.bg} rounded-xl p-5 shadow-sm`}>
                    <p className="text-xs font-semibold text-gray-500 uppercase">{c.label}</p>
                    <p className={`text-3xl font-bold mt-2 ${c.color}`}>{c.value}</p>
                </div>
            ))}
        </section>
    );
}