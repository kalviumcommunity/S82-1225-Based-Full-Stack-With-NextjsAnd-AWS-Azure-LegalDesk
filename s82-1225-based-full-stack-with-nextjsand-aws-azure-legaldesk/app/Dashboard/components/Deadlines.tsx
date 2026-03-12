"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";

interface DeadlineItem {
  _id: string;
  type: string;
  dueDate: string;
  description: string;
  daysLeft: number;
  priority: string;
  isOverdue: boolean;
  isCompleted: boolean;
  case: { _id: string; caseNumber: string };
}

export default function Deadlines() {
  const { user } = useAuth();
  const [deadlines, setDeadlines] = useState<DeadlineItem[]>([]);

  useEffect(() => {
    const fetchDeadlines = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/deadlines?completed=false", {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          setDeadlines(data.slice(0, 5));
        }
      } catch (err) {
        console.error(err);
      }
    };
    if (user) fetchDeadlines();
  }, [user]);

  const getDeadlineColor = (daysLeft: number, isOverdue: boolean) => {
    if (isOverdue) return { bg: "bg-deep-saffron/10", text: "text-deep-saffron", badge: "bg-deep-saffron text-white", bar: "bg-deep-saffron" };
    if (daysLeft <= 3) return { bg: "bg-deep-saffron/5", text: "text-deep-saffron", badge: "bg-deep-saffron/10 text-deep-saffron", bar: "bg-deep-saffron" };
    if (daysLeft <= 7) return { bg: "bg-forsytha/5", text: "text-forsytha", badge: "bg-forsytha/10 text-forsytha", bar: "bg-forsytha" };
    return { bg: "", text: "text-nocturnal", badge: "bg-nocturnal/10 text-nocturnal", bar: "bg-nocturnal" };
  };

  return (
    <section className="ld-card">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold text-base text-oceanic-noir">Critical Deadlines</h2>
        <Link href="/Dashboard/deadlines" className="text-nocturnal text-xs font-medium hover:text-nocturnal-dark transition">
          View All →
        </Link>
      </div>

      {deadlines.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-3xl mb-2">🎉</p>
          <p className="text-muted text-sm">No upcoming deadlines</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {deadlines.map((d) => {
            const colors = getDeadlineColor(d.daysLeft, d.isOverdue);
            return (
              <div
                key={d._id}
                className={`flex items-center gap-3 p-3 rounded-xl border border-[rgba(0,0,0,0.04)] ${colors.bg} transition hover:shadow-sm`}
              >
                <div className={`w-1 h-10 rounded-full ${colors.bar} shrink-0`}></div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-oceanic-noir truncate">{d.description}</p>
                  <p className="text-xs text-muted mt-0.5">
                    {d.type} · Case #{d.case?.caseNumber} · {new Date(d.dueDate).toLocaleDateString()}
                  </p>
                </div>
                <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${colors.badge}`}>
                  {d.isOverdue ? `OVERDUE` : `D-${d.daysLeft}`}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
