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
    Hearing: { bg: "bg-blue-100", text: "text-blue-800", dot: "bg-blue-500" },
    Filing: { bg: "bg-yellow-100", text: "text-yellow-800", dot: "bg-yellow-500" },
    "Limitation Expiry": { bg: "bg-red-100", text: "text-red-800", dot: "bg-red-500" },
    "Reply Due": { bg: "bg-orange-100", text: "text-orange-800", dot: "bg-orange-500" },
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

    // Build calendar grid
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarDays: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) calendarDays.push(null);
    for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

    // Map deadlines to dates
    const deadlinesByDate: Record<string, DeadlineEvent[]> = {};
    deadlines.forEach((d) => {
        const dateStr = new Date(d.dueDate).toISOString().split("T")[0];
        if (!deadlinesByDate[dateStr]) deadlinesByDate[dateStr] = [];
        deadlinesByDate[dateStr].push(d);
    });

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
    const today = new Date().toISOString().split("T")[0];

    // Get current week days for weekly view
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
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">📅 Court Calendar</h2>
                    <p className="text-gray-500 mt-1">View hearings, filings, and deadlines at a glance</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setView("monthly")}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${view === "monthly" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setView("weekly")}
                        className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${view === "weekly" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                    >
                        Weekly
                    </button>
                </div>
            </div>

            {/* Legend */}
            <div className="flex gap-4 mb-4">
                {Object.entries(TYPE_COLORS).map(([type, colors]) => (
                    <div key={type} className="flex items-center gap-1.5 text-xs">
                        <span className={`w-3 h-3 rounded-full ${colors.dot}`}></span>
                        <span className="text-gray-600">{type}</span>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Calendar */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
                    {view === "monthly" ? (
                        <>
                            {/* Month Header */}
                            <div className="flex items-center justify-between mb-4">
                                <button onClick={prevMonth} className="p-2 hover:bg-gray-100 rounded-lg">
                                    ←
                                </button>
                                <h3 className="text-lg font-bold">
                                    {MONTH_NAMES[month]} {year}
                                </h3>
                                <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg">
                                    →
                                </button>
                            </div>

                            {/* Day Headers */}
                            <div className="grid grid-cols-7 gap-1 mb-2">
                                {DAY_NAMES.map((day) => (
                                    <div key={day} className="text-center text-xs font-semibold text-gray-500 py-2">
                                        {day}
                                    </div>
                                ))}
                            </div>

                            {/* Calendar Grid */}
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
                                            className={`min-h-[80px] p-1.5 rounded-lg border text-left transition ${isSelected
                                                    ? "border-blue-500 bg-blue-50"
                                                    : isToday
                                                        ? "border-blue-300 bg-blue-50/50"
                                                        : "border-gray-100 hover:bg-gray-50"
                                                }`}
                                        >
                                            <span
                                                className={`text-sm font-medium ${isToday ? "bg-blue-600 text-white px-1.5 py-0.5 rounded-full" : "text-gray-700"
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
                                                    <p className="text-[10px] text-gray-400">+{events.length - 3} more</p>
                                                )}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    ) : (
                        <>
                            {/* Weekly View */}
                            <div className="flex items-center justify-between mb-4">
                                <button onClick={prevWeek} className="p-2 hover:bg-gray-100 rounded-lg">
                                    ←
                                </button>
                                <h3 className="text-lg font-bold">
                                    Week of {getWeekDays()[0].toLocaleDateString()}
                                </h3>
                                <button onClick={nextWeek} className="p-2 hover:bg-gray-100 rounded-lg">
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
                                            className={`w-full flex items-start gap-4 p-4 rounded-xl border text-left transition ${isSelected
                                                    ? "border-blue-500 bg-blue-50"
                                                    : isToday
                                                        ? "border-blue-300 bg-blue-50/50"
                                                        : "border-gray-100 hover:bg-gray-50"
                                                }`}
                                        >
                                            <div className="text-center min-w-[60px]">
                                                <p className="text-xs text-gray-500">{DAY_NAMES[day.getDay()]}</p>
                                                <p className={`text-2xl font-bold ${isToday ? "text-blue-600" : "text-gray-800"}`}>
                                                    {day.getDate()}
                                                </p>
                                            </div>
                                            <div className="flex-1 flex flex-wrap gap-2">
                                                {events.length === 0 ? (
                                                    <span className="text-sm text-gray-300">No events</span>
                                                ) : (
                                                    events.map((e) => {
                                                        const colors = TYPE_COLORS[e.type] || TYPE_COLORS.Hearing;
                                                        return (
                                                            <span
                                                                key={e._id}
                                                                className={`px-2 py-1 rounded text-xs font-medium ${colors.bg} ${colors.text}`}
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
                <div className="bg-white rounded-xl shadow-md p-6">
                    <h3 className="text-lg font-bold mb-4">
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
                        <p className="text-gray-400 text-sm">Click a date to see its deadlines.</p>
                    ) : selectedDeadlines.length === 0 ? (
                        <p className="text-gray-400 text-sm">No deadlines on this date.</p>
                    ) : (
                        <div className="space-y-3">
                            {selectedDeadlines.map((d) => {
                                const colors = TYPE_COLORS[d.type] || TYPE_COLORS.Hearing;
                                return (
                                    <div
                                        key={d._id}
                                        className={`p-3 rounded-lg border-l-4 ${colors.bg}`}
                                        style={{ borderLeftColor: colors.dot.replace("bg-", "") }}
                                    >
                                        <p className="font-semibold text-sm text-gray-800">{d.description}</p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            {d.type} • Case #{d.case?.caseNumber}
                                        </p>
                                        <span
                                            className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium ${d.isCompleted
                                                    ? "bg-gray-100 text-gray-500"
                                                    : d.priority === "OVERDUE"
                                                        ? "bg-red-100 text-red-700"
                                                        : "bg-green-100 text-green-700"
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
