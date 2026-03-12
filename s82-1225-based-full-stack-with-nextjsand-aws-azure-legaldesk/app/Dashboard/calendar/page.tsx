"use client";

import { useState, useEffect } from "react";

interface DeadlineEvent {
    _id: string;
    type: string;
    dueDate: string;
    description: string;
    isCompleted: boolean;
    priority: string;
    case: {
        _id: string;
        caseNumber: string;
        caseType: string;
    };
}

const TYPE_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
    Hearing: { bg: "bg-nocturnal/10", text: "text-nocturnal", dot: "bg-nocturnal" },
    Filing: { bg: "bg-forsytha/15", text: "text-forsytha", dot: "bg-forsytha" },
    "Limitation Expiry": { bg: "bg-deep-saffron/10", text: "text-deep-saffron", dot: "bg-deep-saffron" },
    "Reply Due": { bg: "bg-deep-saffron/10", text: "text-deep-saffron/80", dot: "bg-deep-saffron/80" },
};

const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CalendarPage() {
    const [deadlines, setDeadlines] = useState<DeadlineEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [view, setView] = useState<"monthly" | "weekly">("monthly");

    useEffect(() => {
        const fetchDeadlines = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/deadlines", {
                    credentials: "include",
                });
                if (res.ok) setDeadlines(await res.json());
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDeadlines();
    }, []);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarDays: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) calendarDays.push(null);
    for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

    const deadlinesByDate: Record<string, DeadlineEvent[]> = {};
    deadlines.forEach((d) => {
        const dateStr = new Date(d.dueDate).toISOString().split("T")[0];
        if (!deadlinesByDate[dateStr]) deadlinesByDate[dateStr] = [];
        deadlinesByDate[dateStr].push(d);
    });

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
    const today = new Date().toISOString().split("T")[0];

    const getWeekDays = () => {
        const startOfWeek = new Date(currentDate);
        startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
        const days = [];
        for (let i = 0; i < 7; i++) {
            const d = new Date(startOfWeek);
            d.setDate(startOfWeek.getDate() + i);
            days.push(d);
        }
        return days;
    };

    const prevWeek = () => {
        const d = new Date(currentDate);
        d.setDate(d.getDate() - 7);
        setCurrentDate(d);
    };
    const nextWeek = () => {
        const d = new Date(currentDate);
        d.setDate(d.getDate() + 7);
        setCurrentDate(d);
    };

    const selectedDeadlines = selectedDate ? deadlinesByDate[selectedDate] || [] : [];

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="ld-skeleton h-8 w-48"></div>
                <div className="ld-skeleton h-96"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-oceanic-noir tracking-tight">Court Calendar</h2>
                    <p className="text-muted text-sm mt-1">View hearings, filings, and deadlines at a glance</p>
                </div>
                <div className="flex gap-1 bg-white p-1 rounded-xl border border-[rgba(0,0,0,0.06)]">
                    <button
                        onClick={() => setView("monthly")}
                        className={`px-4 py-2 rounded-[10px] text-sm font-semibold transition ${
                            view === "monthly" ? "bg-nocturnal text-white" : "text-muted hover:text-oceanic-noir"
                        }`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setView("weekly")}
                        className={`px-4 py-2 rounded-[10px] text-sm font-semibold transition ${
                            view === "weekly" ? "bg-nocturnal text-white" : "text-muted hover:text-oceanic-noir"
                        }`}
                    >
                        Weekly
                    </button>
                </div>
            </div>

            {/* Legend */}
            <div className="flex gap-5 mb-5">
                {Object.entries(TYPE_COLORS).map(([type, colors]) => (
                    <div key={type} className="flex items-center gap-1.5 text-xs">
                        <span className={`w-2.5 h-2.5 rounded-full ${colors.dot}`}></span>
                        <span className="text-muted">{type}</span>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Calendar */}
                <div className="lg:col-span-2 ld-card">
                    {view === "monthly" ? (
                        <>
                            <div className="flex items-center justify-between mb-4">
                                <button onClick={prevMonth} className="p-2 hover:bg-arctic-powder rounded-[10px] transition text-muted hover:text-oceanic-noir">
                                    ←
                                </button>
                                <h3 className="text-base font-bold text-oceanic-noir">
                                    {MONTH_NAMES[month]} {year}
                                </h3>
                                <button onClick={nextMonth} className="p-2 hover:bg-arctic-powder rounded-[10px] transition text-muted hover:text-oceanic-noir">
                                    →
                                </button>
                            </div>

                            <div className="grid grid-cols-7 gap-1 mb-2">
                                {DAY_NAMES.map((day) => (
                                    <div key={day} className="text-center text-[11px] font-semibold text-muted py-2 uppercase tracking-wide">
                                        {day}
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-7 gap-1">
                                {calendarDays.map((day, idx) => {
                                    if (day === null) return <div key={`empty-${idx}`} />;

                                    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                                    const events = deadlinesByDate[dateStr] || [];
                                    const isToday = dateStr === today;
                                    const isSelected = dateStr === selectedDate;

                                    return (
                                        <button
                                            key={dateStr}
                                            onClick={() => setSelectedDate(dateStr)}
                                            className={`min-h-[80px] p-1.5 rounded-xl border text-left transition ${
                                                isSelected
                                                    ? "border-nocturnal bg-nocturnal/5"
                                                    : isToday
                                                        ? "border-nocturnal/30 bg-nocturnal/5"
                                                        : "border-[rgba(0,0,0,0.04)] hover:bg-arctic-powder"
                                            }`}
                                        >
                                            <span
                                                className={`text-sm font-medium ${
                                                    isToday ? "bg-nocturnal text-white px-1.5 py-0.5 rounded-full" : "text-oceanic-noir"
                                                }`}
                                            >
                                                {day}
                                            </span>
                                            <div className="mt-1 space-y-0.5">
                                                {events.slice(0, 3).map((e) => {
                                                    const colors = TYPE_COLORS[e.type] || TYPE_COLORS.Hearing;
                                                    return (
                                                        <div
                                                            key={e._id}
                                                            className={`text-[10px] px-1 py-0.5 rounded truncate ${colors.bg} ${colors.text}`}
                                                        >
                                                            {e.description}
                                                        </div>
                                                    );
                                                })}
                                                {events.length > 3 && (
                                                    <p className="text-[10px] text-muted">+{events.length - 3} more</p>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="flex items-center justify-between mb-4">
                                <button onClick={prevWeek} className="p-2 hover:bg-arctic-powder rounded-[10px] transition text-muted hover:text-oceanic-noir">
                                    ←
                                </button>
                                <h3 className="text-base font-bold text-oceanic-noir">
                                    Week of {getWeekDays()[0].toLocaleDateString()}
                                </h3>
                                <button onClick={nextWeek} className="p-2 hover:bg-arctic-powder rounded-[10px] transition text-muted hover:text-oceanic-noir">
                                    →
                                </button>
                            </div>

                            <div className="space-y-2">
                                {getWeekDays().map((day) => {
                                    const dateStr = day.toISOString().split("T")[0];
                                    const events = deadlinesByDate[dateStr] || [];
                                    const isToday = dateStr === today;
                                    const isSelected = dateStr === selectedDate;

                                    return (
                                        <button
                                            key={dateStr}
                                            onClick={() => setSelectedDate(dateStr)}
                                            className={`w-full flex items-start gap-4 p-4 rounded-xl border text-left transition ${
                                                isSelected
                                                    ? "border-nocturnal bg-nocturnal/5"
                                                    : isToday
                                                        ? "border-nocturnal/30 bg-nocturnal/5"
                                                        : "border-[rgba(0,0,0,0.04)] hover:bg-arctic-powder"
                                            }`}
                                        >
                                            <div className="text-center min-w-[60px]">
                                                <p className="text-xs text-muted">{DAY_NAMES[day.getDay()]}</p>
                                                <p className={`text-2xl font-bold ${isToday ? "text-nocturnal" : "text-oceanic-noir"}`}>
                                                    {day.getDate()}
                                                </p>
                                            </div>
                                            <div className="flex-1 flex flex-wrap gap-2">
                                                {events.length === 0 ? (
                                                    <span className="text-sm text-muted">No events</span>
                                                ) : (
                                                    events.map((e) => {
                                                        const colors = TYPE_COLORS[e.type] || TYPE_COLORS.Hearing;
                                                        return (
                                                            <span
                                                                key={e._id}
                                                                className={`px-2.5 py-1 rounded-lg text-xs font-medium ${colors.bg} ${colors.text}`}
                                                            >
                                                                {e.description}
                                                            </span>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>

                {/* Selected Day Details */}
                <div className="ld-card">
                    <h3 className="text-base font-semibold text-oceanic-noir mb-4">
                        {selectedDate
                            ? new Date(selectedDate + "T00:00:00").toLocaleDateString("en-US", {
                                weekday: "long",
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            })
                            : "Select a date"}
                    </h3>

                    {!selectedDate ? (
                        <p className="text-muted text-sm">Click a date to see its deadlines.</p>
                    ) : selectedDeadlines.length === 0 ? (
                        <div className="text-center py-6">
                            <p className="text-2xl mb-1">📅</p>
                            <p className="text-muted text-sm">No deadlines on this date.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {selectedDeadlines.map((d) => {
                                const colors = TYPE_COLORS[d.type] || TYPE_COLORS.Hearing;
                                return (
                                    <div
                                        key={d._id}
                                        className={`p-3 rounded-xl border-l-4 ${colors.bg}`}
                                        style={{ borderLeftColor: "var(--nocturnal)" }}
                                    >
                                        <p className="font-medium text-sm text-oceanic-noir">{d.description}</p>
                                        <p className="text-xs text-muted mt-1">
                                            {d.type} · Case #{d.case?.caseNumber}
                                        </p>
                                        <span
                                            className={`inline-block mt-1.5 px-2 py-0.5 rounded-lg text-[11px] font-medium ${
                                                d.isCompleted
                                                    ? "bg-oceanic-noir/5 text-muted"
                                                    : d.priority === "OVERDUE"
                                                        ? "bg-deep-saffron/10 text-deep-saffron"
                                                        : "bg-mystic-mint text-nocturnal"
                                            }`}
                                        >
                                            {d.isCompleted ? "Completed" : d.priority}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
