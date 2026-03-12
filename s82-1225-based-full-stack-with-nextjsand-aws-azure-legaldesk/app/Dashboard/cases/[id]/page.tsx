"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";

interface CaseDetail {
    _id: string;
    caseTitle: string;
    caseNumber: string;
    caseType: string;
    courtType: string;
    courtName: string;
    jurisdiction: string;
    clientName: string;
    clientEmail: string;
    clientPhone: string;
    clientType: string;
    status: string;
    description: string;
    notes: string;
    caseVisibility: string;
    isDraft: boolean;
    isArchived: boolean;
    filingDate: string;
    nextHearingDate: string;
    statutoryDeadlineDate: string;
    customDeadlines: { title: string; date: string }[];
    documents: {
        _id: string;
        filename: string;
        originalName: string;
        mimetype: string;
        size: number;
        category: string;
        uploadedAt: string;
    }[];
    assignedLawyer: { _id: string; name: string; email: string; role: string };
    secondaryLawyer: { _id: string; name: string; email: string; role: string } | null;
    clerkAssistant: { _id: string; name: string; email: string; role: string } | null;
    createdBy: { name: string; email: string };
    createdAt: string;
    updatedAt: string;
}

interface DeadlineItem {
    _id: string;
    type: string;
    dueDate: string;
    description: string;
    isCompleted: boolean;
    daysLeft: number;
    priority: string;
    isOverdue: boolean;
}

interface AuditItem {
    _id: string;
    action: string;
    field: string;
    oldValue: string;
    newValue: string;
    timestamp: string;
    user: { name: string; email: string; role: string };
}

const STATUSES = ["Filed", "Pending Hearing", "Arguments Concluded", "Judgment Reserved", "Closed"];
const STATUS_COLORS: Record<string, string> = {
    Filed: "bg-nocturnal/80",
    "Pending Hearing": "bg-forsytha",
    "Arguments Concluded": "bg-nocturnal",
    "Judgment Reserved": "bg-deep-saffron",
    Closed: "bg-oceanic-noir/40",
    Archived: "bg-oceanic-noir/30",
};
const PRIORITY_BADGE: Record<string, string> = {
    OVERDUE: "bg-deep-saffron text-white",
    CRITICAL: "bg-deep-saffron/80 text-white",
    HIGH: "bg-deep-saffron/60 text-white",
    MEDIUM: "bg-forsytha/80 text-oceanic-noir",
    LOW: "bg-nocturnal/10 text-nocturnal",
    SAFE: "bg-mystic-mint text-nocturnal",
};

export default function CaseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const [caseData, setCaseData] = useState<CaseDetail | null>(null);
    const [deadlines, setDeadlines] = useState<DeadlineItem[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddDeadline, setShowAddDeadline] = useState(false);
    const [activeTab, setActiveTab] = useState<"overview" | "deadlines" | "documents" | "audit">("overview");
    const [deadlineForm, setDeadlineForm] = useState({
        type: "Hearing",
        dueDate: "",
        description: "",
    });

    const canEdit = user?.role === "admin" || user?.role === "partner";

    const fetchCase = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/cases/${params.id}`, { credentials: "include" });
            if (res.ok) setCaseData(await res.json());
        } catch (err) { console.error(err); }
    };

    const fetchDeadlines = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/deadlines?caseId=${params.id}`, { credentials: "include" });
            if (res.ok) setDeadlines(await res.json());
        } catch (err) { console.error(err); }
    };

    const fetchAudit = async () => {
        try {
            const res = await fetch(`http://localhost:5000/api/audit/case/${params.id}`, { credentials: "include" });
            if (res.ok) setAuditLogs(await res.json());
        } catch (err) { console.error(err); }
    };

    useEffect(() => {
        Promise.all([fetchCase(), fetchDeadlines(), fetchAudit()]).then(() => setLoading(false));
    }, [params.id]);

    const handleStatusChange = async (newStatus: string) => {
        try {
            const res = await fetch(`http://localhost:5000/api/cases/${params.id}/status`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ status: newStatus }),
            });
            if (res.ok) { fetchCase(); fetchAudit(); }
        } catch (err) { console.error(err); }
    };

    const handleArchive = async () => {
        if (!confirm("Archive this case? It will be hidden from all listings.")) return;
        try {
            const res = await fetch(`http://localhost:5000/api/cases/${params.id}/archive`, {
                method: "PATCH",
                credentials: "include",
            });
            if (res.ok) router.push("/Dashboard/cases");
        } catch (err) { console.error(err); }
    };

    const handleAddDeadline = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch("http://localhost:5000/api/deadlines", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ ...deadlineForm, caseId: params.id }),
            });
            if (res.ok) {
                setShowAddDeadline(false);
                setDeadlineForm({ type: "Hearing", dueDate: "", description: "" });
                fetchDeadlines();
                fetchAudit();
            }
        } catch (err) { console.error(err); }
    };

    const handleToggleComplete = async (deadlineId: string) => {
        try {
            const res = await fetch(`http://localhost:5000/api/deadlines/${deadlineId}/complete`, {
                method: "PATCH",
                credentials: "include",
            });
            if (res.ok) { fetchDeadlines(); fetchAudit(); }
        } catch (err) { console.error(err); }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    if (loading) {
        return (
            <div className="space-y-4">
                <div className="ld-skeleton h-8 w-48"></div>
                <div className="ld-skeleton h-52"></div>
                <div className="ld-skeleton h-20"></div>
            </div>
        );
    }

    if (!caseData) {
        return (
            <div className="text-center py-12">
                <h2 className="text-xl font-bold text-muted">Case not found</h2>
                <Link href="/Dashboard/cases" className="text-nocturnal mt-4 inline-block hover:text-nocturnal-dark transition">← Back to Cases</Link>
            </div>
        );
    }

    const currentStatusIndex = STATUSES.indexOf(caseData.status);

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-muted">
                <Link href="/Dashboard/cases" className="hover:text-nocturnal transition">Cases</Link>
                <span>/</span>
                <span className="font-semibold text-oceanic-noir">{caseData.caseNumber}</span>
                {caseData.isDraft && (
                    <span className="bg-forsytha/15 text-forsytha text-xs font-bold px-2 py-0.5 rounded-full ml-2">DRAFT</span>
                )}
            </div>

            {/* Case Header Card */}
            <div className="ld-card">
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-oceanic-noir tracking-tight">{caseData.caseTitle || `Case #${caseData.caseNumber}`}</h1>
                        <p className="text-muted mt-1">{caseData.courtType} — {caseData.courtName || "N/A"}</p>
                        {caseData.jurisdiction && <p className="text-xs text-muted mt-0.5">📍 {caseData.jurisdiction}</p>}
                    </div>
                    <div className="flex gap-2">
                        {user?.role === "admin" && (
                            <button onClick={handleArchive} className="px-4 py-2 bg-arctic-powder text-oceanic-noir rounded-[10px] hover:bg-mystic-mint transition text-sm font-medium">
                                🗃️ Archive
                            </button>
                        )}
                    </div>
                </div>

                {/* Info Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                    <InfoCard label="Case Number" value={caseData.caseNumber} />
                    <InfoCard label="Case Type" value={caseData.caseType} />
                    <InfoCard label="Client" value={`${caseData.clientName} (${caseData.clientType})`} />
                    <InfoCard label="Assigned Lawyer" value={caseData.assignedLawyer?.name || "—"} />
                    {caseData.secondaryLawyer && <InfoCard label="Secondary Lawyer" value={caseData.secondaryLawyer.name} />}
                    {caseData.clerkAssistant && <InfoCard label="Clerk/Assistant" value={caseData.clerkAssistant.name} />}
                    <InfoCard label="Visibility" value={caseData.caseVisibility} />
                    <InfoCard label="Created" value={new Date(caseData.createdAt).toLocaleDateString()} />
                    {caseData.filingDate && <InfoCard label="Filing Date" value={new Date(caseData.filingDate).toLocaleDateString()} />}
                    {caseData.nextHearingDate && (
                        <InfoCard label="Next Hearing" value={new Date(caseData.nextHearingDate).toLocaleDateString()} highlight />
                    )}
                    {caseData.statutoryDeadlineDate && (
                        <InfoCard label="Statutory Deadline" value={new Date(caseData.statutoryDeadlineDate).toLocaleDateString()} highlight />
                    )}
                </div>

                {(caseData.clientEmail || caseData.clientPhone) && (
                    <div className="flex gap-6 mt-4 text-sm text-muted">
                        {caseData.clientEmail && <span>📧 {caseData.clientEmail}</span>}
                        {caseData.clientPhone && <span>📞 {caseData.clientPhone}</span>}
                    </div>
                )}
            </div>

            {/* Status Workflow */}
            <div className="ld-card">
                <h3 className="text-base font-semibold text-oceanic-noir mb-4">Case Status Workflow</h3>
                <div className="flex items-center gap-2 flex-wrap">
                    {STATUSES.map((status, index) => {
                        const isActive = status === caseData.status;
                        const isPast = index < currentStatusIndex;
                        return (
                            <div key={status} className="flex items-center gap-2">
                                <button
                                    onClick={() => canEdit && handleStatusChange(status)}
                                    disabled={!canEdit}
                                    className={`px-4 py-2 rounded-[10px] text-sm font-semibold transition ${
                                        isActive ? `${STATUS_COLORS[status]} text-white` : isPast ? "bg-mystic-mint text-nocturnal" : "bg-arctic-powder text-muted"
                                    } ${canEdit && !isActive ? "hover:opacity-80 cursor-pointer" : "cursor-default"}`}
                                >
                                    {isPast && "✓ "}{status}
                                </button>
                                {index < STATUSES.length - 1 && <span className={`text-lg ${isPast ? "text-nocturnal" : "text-oceanic-noir/20"}`}>→</span>}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-white p-1.5 rounded-2xl border border-[rgba(0,0,0,0.06)]">
                {(["overview", "deadlines", "documents", "audit"] as const).map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-2.5 rounded-xl text-sm font-medium capitalize transition ${
                            activeTab === tab ? "bg-mystic-mint text-nocturnal shadow-sm" : "text-muted hover:text-oceanic-noir"
                        }`}
                    >
                        {tab === "overview" && "📋 "}
                        {tab === "deadlines" && "⏰ "}
                        {tab === "documents" && "📎 "}
                        {tab === "audit" && "📜 "}
                        {tab}
                    </button>
                ))}
            </div>

            {/* ─── Overview Tab ─── */}
            {activeTab === "overview" && (
                <div className="space-y-4">
                    {caseData.description && (
                        <div className="ld-card">
                            <h4 className="font-semibold text-oceanic-noir mb-2">Description</h4>
                            <p className="text-muted text-sm whitespace-pre-wrap">{caseData.description}</p>
                        </div>
                    )}
                    {caseData.notes && (
                        <div className="ld-card">
                            <h4 className="font-semibold text-oceanic-noir mb-2">Case Notes</h4>
                            <p className="text-muted text-sm whitespace-pre-wrap">{caseData.notes}</p>
                        </div>
                    )}
                    {caseData.customDeadlines?.length > 0 && (
                        <div className="ld-card">
                            <h4 className="font-semibold text-oceanic-noir mb-3">Custom Deadlines</h4>
                            <div className="space-y-2">
                                {caseData.customDeadlines.map((dl, i) => (
                                    <div key={i} className="flex items-center justify-between p-3 bg-arctic-powder rounded-xl">
                                        <span className="text-sm font-medium text-oceanic-noir">{dl.title}</span>
                                        <span className="text-sm text-muted">{new Date(dl.date).toLocaleDateString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* ─── Deadlines Tab ─── */}
            {activeTab === "deadlines" && (
                <div className="ld-card">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-base font-semibold text-oceanic-noir">Deadlines</h3>
                        {(canEdit || user?.role === "associate") && (
                            <button onClick={() => setShowAddDeadline(!showAddDeadline)} className="text-nocturnal font-medium text-sm hover:text-nocturnal-dark transition">
                                {showAddDeadline ? "✕ Cancel" : "+ Add Deadline"}
                            </button>
                        )}
                    </div>
                    {showAddDeadline && (
                        <form onSubmit={handleAddDeadline} className="flex gap-3 mb-4 flex-wrap">
                            <select value={deadlineForm.type} onChange={(e) => setDeadlineForm({ ...deadlineForm, type: e.target.value })} className="ld-input !w-auto">
                                <option value="Hearing">Hearing</option>
                                <option value="Filing">Filing</option>
                                <option value="Limitation Expiry">Limitation Expiry</option>
                                <option value="Reply Due">Reply Due</option>
                            </select>
                            <input type="date" value={deadlineForm.dueDate} onChange={(e) => setDeadlineForm({ ...deadlineForm, dueDate: e.target.value })} required className="ld-input !w-auto" />
                            <input type="text" placeholder="Description" value={deadlineForm.description} onChange={(e) => setDeadlineForm({ ...deadlineForm, description: e.target.value })} required className="ld-input flex-1" />
                            <button type="submit" className="ld-btn-primary !py-2.5">Add</button>
                        </form>
                    )}
                    {deadlines.length === 0 ? (
                        <p className="text-muted text-sm">No deadlines yet.</p>
                    ) : (
                        <div className="space-y-2">
                            {deadlines.map((d) => (
                                <div key={d._id} className={`flex items-center justify-between p-3 rounded-xl border border-[rgba(0,0,0,0.04)] ${d.isCompleted ? "bg-arctic-powder opacity-60" : d.isOverdue ? "bg-deep-saffron/5" : ""}`}>
                                    <div className="flex items-center gap-3">
                                        <input type="checkbox" checked={d.isCompleted} onChange={() => handleToggleComplete(d._id)} className="w-4 h-4 accent-nocturnal" disabled={user?.role === "clerk"} />
                                        <div>
                                            <p className={`font-medium text-sm ${d.isCompleted ? "line-through text-muted" : "text-oceanic-noir"}`}>{d.description}</p>
                                            <p className="text-xs text-muted">{d.type} · Due: {new Date(d.dueDate).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    {!d.isCompleted && (
                                        <span className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${PRIORITY_BADGE[d.priority]}`}>
                                            {d.isOverdue ? `OVERDUE by ${Math.abs(d.daysLeft)}d` : `D-${d.daysLeft}`}
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ─── Documents Tab ─── */}
            {activeTab === "documents" && (
                <div className="ld-card">
                    <h3 className="text-base font-semibold text-oceanic-noir mb-4">Documents</h3>
                    {caseData.documents?.length === 0 ? (
                        <p className="text-muted text-sm">No documents uploaded yet.</p>
                    ) : (
                        <div className="space-y-2">
                            {caseData.documents?.map((doc) => (
                                <div key={doc._id} className="flex items-center justify-between p-3 bg-arctic-powder rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg">{doc.mimetype?.includes("pdf") ? "📄" : doc.mimetype?.includes("image") ? "🖼️" : "📁"}</span>
                                        <div>
                                            <p className="text-sm font-medium text-oceanic-noir">{doc.originalName}</p>
                                            <p className="text-xs text-muted">{doc.category} · {formatFileSize(doc.size)} · {new Date(doc.uploadedAt).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <a
                                        href={`http://localhost:5000/api/cases/uploads/${doc.filename}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-nocturnal text-sm font-medium hover:text-nocturnal-dark transition"
                                    >
                                        Download ↓
                                    </a>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* ─── Audit Tab ─── */}
            {activeTab === "audit" && (
                <div className="ld-card">
                    <h3 className="text-base font-semibold text-oceanic-noir mb-4">Activity Timeline</h3>
                    {auditLogs.length === 0 ? (
                        <p className="text-muted text-sm">No audit logs yet.</p>
                    ) : (
                        <div className="space-y-2">
                            {auditLogs.map((log) => (
                                <div key={log._id} className="flex items-start gap-3 text-sm border-l-2 border-nocturnal/20 pl-4 py-2">
                                    <div className="flex-1">
                                        <p className="text-oceanic-noir">
                                            <span className="font-semibold">{log.user?.name}</span>{" "}
                                            <span className="text-muted">{log.action}</span>
                                            {log.field && (
                                                <span className="text-muted">
                                                    {" "}— {log.field}: {log.oldValue && <span className="line-through text-deep-saffron/60">{log.oldValue}</span>}{" "}
                                                    {log.newValue && <span className="text-nocturnal">{log.newValue}</span>}
                                                </span>
                                            )}
                                        </p>
                                        <p className="text-xs text-muted mt-1">{new Date(log.timestamp).toLocaleString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function InfoCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
    return (
        <div className={`rounded-xl p-3 ${highlight ? "bg-deep-saffron/5 border border-deep-saffron/15" : "bg-arctic-powder"}`}>
            <p className="text-[11px] font-semibold text-muted uppercase tracking-wide">{label}</p>
            <p className={`font-medium mt-1 text-sm ${highlight ? "text-deep-saffron" : "text-oceanic-noir"}`}>{value}</p>
        </div>
    );
}
