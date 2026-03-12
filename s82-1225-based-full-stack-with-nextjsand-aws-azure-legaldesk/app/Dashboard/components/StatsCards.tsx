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
            <section className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="ld-skeleton h-28"></div>
                ))}
            </section>
        );
    }

    const cards = [
        {
            label: "Total Cases",
            value: stats.totalCases,
            trend: "+2 this week",
            accent: "text-nocturnal",
            iconBg: "bg-nocturnal/10",
            icon: "📁",
        },
        {
            label: "Active Cases",
            value: stats.activeCases,
            trend: `${stats.closedCases} closed`,
            accent: "text-nocturnal",
            iconBg: "bg-mystic-mint",
            icon: "📋",
        },
        {
            label: "Upcoming Deadlines",
            value: stats.upcomingDeadlines,
            trend: "Next 7 days",
            accent: "text-forsytha",
            iconBg: "bg-forsytha/10",
            icon: "⏰",
        },
        {
            label: "Overdue Deadlines",
            value: stats.overdueDeadlines,
            trend: "Needs attention",
            accent: stats.overdueDeadlines > 0 ? "text-deep-saffron" : "text-nocturnal",
            iconBg: stats.overdueDeadlines > 0 ? "bg-deep-saffron/10" : "bg-mystic-mint",
            icon: "🔥",
        },
    ];

    return (
        <section className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {cards.map((c) => (
                <div key={c.label} className="ld-card flex flex-col justify-between">
                    <div className="flex items-start justify-between mb-3">
                        <p className="text-xs font-semibold text-muted uppercase tracking-wide">{c.label}</p>
                        <div className={`w-8 h-8 rounded-lg ${c.iconBg} flex items-center justify-center text-sm`}>
                            {c.icon}
                        </div>
                    </div>
                    <p className={`text-[32px] font-bold ${c.accent} leading-none`}>{c.value}</p>
                    <p className="text-xs text-muted mt-2">{c.trend}</p>
                </div>
            ))}
        </section>
    );
}