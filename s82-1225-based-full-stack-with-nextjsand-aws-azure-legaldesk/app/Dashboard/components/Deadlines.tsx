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

const PRIORITY_COLORS: Record<string, string> = {
  OVERDUE: "bg-red-600 text-white",
  CRITICAL: "bg-red-500 text-white",
  HIGH: "bg-orange-500 text-white",
  MEDIUM: "bg-yellow-400 text-yellow-900",
  LOW: "bg-blue-100 text-blue-800",
  SAFE: "bg-green-100 text-green-800",
};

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
          setDeadlines(data.slice(0, 5)); // Show top 5
        }
      } catch (err) {
        console.error(err);
      }
    };
    if (user) fetchDeadlines();
  }, [user]);

  return (
    <section className="bg-white rounded-xl shadow-sm p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-lg text-gray-900">🔥 Upcoming Deadlines</h2>
        <Link href="/Dashboard/deadlines" className="text-blue-600 text-sm hover:underline font-medium">
          View All →
        </Link>
      </div>
      {deadlines.length === 0 ? (
        <p className="text-gray-400 text-sm">No upcoming deadlines. 🎉</p>
      ) : (
        <div className="space-y-2">
          {deadlines.map((d) => (
            <div
              key={d._id}
              className={`flex items-center justify-between p-3 rounded-lg border ${d.isOverdue ? "bg-red-50 border-red-200" : "border-gray-100"
                }`}
            >
              <div>
                <p className="font-medium text-sm text-gray-800">{d.description}</p>
                <p className="text-xs text-gray-500">
                  {d.type} • Case #{d.case?.caseNumber} • Due: {new Date(d.dueDate).toLocaleDateString()}
                </p>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${PRIORITY_COLORS[d.priority]}`}>
                {d.isOverdue ? `OVERDUE` : `D-${d.daysLeft}`}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
