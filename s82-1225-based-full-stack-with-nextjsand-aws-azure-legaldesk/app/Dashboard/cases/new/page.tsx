"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import Link from "next/link";

interface UserOption {
    _id: string;
    name: string;
    email: string;
    role: string;
}

interface CustomDeadline {
    title: string;
    date: string;
}

export default function NewCasePage() {
    const router = useRouter();
    const { user } = useAuth();
    const [users, setUsers] = useState<UserOption[]>([]);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [successToast, setSuccessToast] = useState(false);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [files, setFiles] = useState<File[]>([]);
    const [fileCategory, setFileCategory] = useState("Other");

    const [form, setForm] = useState({
        caseTitle: "",
        caseNumber: "",
        caseType: "Civil",
        courtType: "District Court",
        courtName: "",
        jurisdiction: "",
        clientName: "",
        clientEmail: "",
        clientPhone: "",
        clientType: "Individual",
        filingDate: "",
        nextHearingDate: "",
        statutoryDeadlineDate: "",
        customDeadlines: [] as CustomDeadline[],
        assignedLawyer: "",
        secondaryLawyer: "",
        clerkAssistant: "",
        caseVisibility: "Only Assigned",
        notes: "",
        description: "",
    });

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await fetch("http://localhost:5000/api/auth/users", {
                    credentials: "include",
                });
                if (res.ok) setUsers(await res.json());
            } catch (err) {
                console.error(err);
            }
        };
        fetchUsers();
    }, []);

    const set = (field: string, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
        if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const addCustomDeadline = () => {
        setForm((prev) => ({
            ...prev,
            customDeadlines: [...prev.customDeadlines, { title: "", date: "" }],
        }));
    };

    const updateCustomDeadline = (index: number, field: "title" | "date", value: string) => {
        setForm((prev) => {
            const updated = [...prev.customDeadlines];
            updated[index] = { ...updated[index], [field]: value };
            return { ...prev, customDeadlines: updated };
        });
    };

    const removeCustomDeadline = (index: number) => {
        setForm((prev) => ({
            ...prev,
            customDeadlines: prev.customDeadlines.filter((_, i) => i !== index),
        }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);
            const oversized = newFiles.filter((f) => f.size > 10 * 1024 * 1024);
            if (oversized.length) {
                setError(`Files over 10MB: ${oversized.map((f) => f.name).join(", ")}`);
                return;
            }
            setFiles((prev) => [...prev, ...newFiles]);
        }
    };

    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const validate = (): boolean => {
        const errors: Record<string, string> = {};
        if (!form.caseTitle.trim()) errors.caseTitle = "Case title is required";
        if (!form.caseNumber.trim()) errors.caseNumber = "Case number is required";
        if (!form.clientName.trim()) errors.clientName = "Client name is required";
        if (!form.assignedLawyer) errors.assignedLawyer = "Assigned lawyer is required";

        if (form.filingDate) {
            const filing = new Date(form.filingDate);
            if (form.nextHearingDate && new Date(form.nextHearingDate) < filing) {
                errors.nextHearingDate = "Cannot be before filing date";
            }
            if (form.statutoryDeadlineDate && new Date(form.statutoryDeadlineDate) < filing) {
                errors.statutoryDeadlineDate = "Cannot be before filing date";
            }
            for (let i = 0; i < form.customDeadlines.length; i++) {
                if (form.customDeadlines[i].date && new Date(form.customDeadlines[i].date) < filing) {
                    errors[`customDeadline_${i}`] = "Cannot be before filing date";
                }
            }
        }

        if (form.clientEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.clientEmail)) {
            errors.clientEmail = "Invalid email format";
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (isDraft = false) => {
        if (!isDraft && !validate()) return;
        setSubmitting(true);
        setError("");

        try {
            const payload = { ...form, isDraft };
            if (!payload.secondaryLawyer) delete (payload as Record<string, unknown>).secondaryLawyer;
            if (!payload.clerkAssistant) delete (payload as Record<string, unknown>).clerkAssistant;

            const res = await fetch("http://localhost:5000/api/cases", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message);
            }

            const newCase = await res.json();

            if (files.length > 0) {
                const formData = new FormData();
                files.forEach((f) => formData.append("files", f));
                formData.append("category", fileCategory);

                await fetch(`http://localhost:5000/api/cases/${newCase._id}/documents`, {
                    method: "POST",
                    credentials: "include",
                    body: formData,
                });
            }

            // Show success toast then redirect
            setSuccessToast(true);
            setTimeout(() => {
                router.push(`/Dashboard/cases/${newCase._id}`);
            }, 1500);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create case");
            setSubmitting(false);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const isUrgent = (dateStr: string) => {
        if (!dateStr) return false;
        const days = Math.ceil((new Date(dateStr).getTime() - Date.now()) / 86400000);
        return days >= 0 && days < 7;
    };

    const lawyers = users.filter((u) => ["admin", "partner", "associate"].includes(u.role));
    const clerks = users.filter((u) => u.role === "clerk");

    return (
        <div className="max-w-4xl mx-auto pb-28">
            {/* ─── Success Toast ─── */}
            {successToast && (
                <div className="fixed top-6 right-6 z-[100] bg-nocturnal text-white px-6 py-4 rounded-xl shadow-xl flex items-center gap-3 animate-[fadeIn_0.3s_ease]">
                    <span className="text-lg">✅</span>
                    <div>
                        <p className="font-semibold text-sm">Case created successfully</p>
                        <p className="text-white/70 text-xs mt-0.5">Redirecting to case details...</p>
                    </div>
                </div>
            )}

            {/* ─── Page Header ─── */}
            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-4">
                    <Link
                        href="/Dashboard/cases"
                        className="w-9 h-9 rounded-xl bg-white border border-[rgba(0,0,0,0.06)] flex items-center justify-center text-muted hover:text-oceanic-noir hover:bg-arctic-powder transition"
                    >
                        ←
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold text-oceanic-noir tracking-tight">Create New Case</h1>
                        <p className="text-muted text-sm mt-0.5">Add a new legal matter to your practice.</p>
                    </div>
                </div>
                <Link
                    href="/Dashboard/cases"
                    className="px-5 py-2.5 text-muted hover:text-oceanic-noir font-medium text-sm transition rounded-[10px] hover:bg-white border border-transparent hover:border-[rgba(0,0,0,0.06)]"
                >
                    Cancel
                </Link>
            </div>

            {/* ─── Global Error ─── */}
            {error && (
                <div className="bg-deep-saffron/10 border border-deep-saffron/20 text-deep-saffron px-5 py-3.5 rounded-xl mb-6 flex items-center gap-3">
                    <span className="text-lg">⚠</span>
                    <p className="font-medium text-sm flex-1">{error}</p>
                    <button onClick={() => setError("")} className="text-deep-saffron/60 hover:text-deep-saffron transition">✕</button>
                </div>
            )}

            {/* ─── All Sections as Stacked Cards ─── */}
            <div className="space-y-6">

                {/* ═══════════ SECTION 1: Case Basics ═══════════ */}
                <SectionCard title="Case Basics" description="Primary case information and classification.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="md:col-span-2">
                            <Field label="Case Title" required error={fieldErrors.caseTitle}>
                                <input
                                    type="text"
                                    placeholder="e.g. Sharma vs. State of Maharashtra"
                                    value={form.caseTitle}
                                    onChange={(e) => set("caseTitle", e.target.value)}
                                    className={inputClass(fieldErrors.caseTitle)}
                                />
                            </Field>
                        </div>
                        <Field label="Case Number / Filing Number" required error={fieldErrors.caseNumber}>
                            <input
                                type="text"
                                placeholder="e.g. CIV/2024/0451"
                                value={form.caseNumber}
                                onChange={(e) => set("caseNumber", e.target.value)}
                                className={inputClass(fieldErrors.caseNumber)}
                            />
                        </Field>
                        <Field label="Case Type" required>
                            <select value={form.caseType} onChange={(e) => set("caseType", e.target.value)} className={inputClass()}>
                                <option value="Civil">Civil</option>
                                <option value="Criminal">Criminal</option>
                                <option value="Corporate">Corporate</option>
                                <option value="Tax">Tax</option>
                                <option value="GST">GST</option>
                                <option value="Other">Other</option>
                            </select>
                        </Field>
                        <Field label="Court Type" required>
                            <select value={form.courtType} onChange={(e) => set("courtType", e.target.value)} className={inputClass()}>
                                <option value="District Court">District Court</option>
                                <option value="High Court">High Court</option>
                                <option value="Supreme Court">Supreme Court</option>
                                <option value="Tribunal">Tribunal</option>
                            </select>
                        </Field>
                        <Field label="Court Name">
                            <input
                                type="text"
                                placeholder="e.g. Bombay High Court"
                                value={form.courtName}
                                onChange={(e) => set("courtName", e.target.value)}
                                className={inputClass()}
                            />
                        </Field>
                        <div className="md:col-span-2">
                            <Field label="Jurisdiction / Location">
                                <input
                                    type="text"
                                    placeholder="e.g. Mumbai, Maharashtra"
                                    value={form.jurisdiction}
                                    onChange={(e) => set("jurisdiction", e.target.value)}
                                    className={inputClass()}
                                />
                            </Field>
                        </div>
                    </div>
                </SectionCard>

                {/* ═══════════ SECTION 2: Client Information ═══════════ */}
                <SectionCard title="Client Information" description="Contact details and type of client.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <Field label="Client Name" required error={fieldErrors.clientName}>
                            <input
                                type="text"
                                placeholder="Full name of the client"
                                value={form.clientName}
                                onChange={(e) => set("clientName", e.target.value)}
                                className={inputClass(fieldErrors.clientName)}
                            />
                        </Field>
                        <Field label="Client Type">
                            <select value={form.clientType} onChange={(e) => set("clientType", e.target.value)} className={inputClass()}>
                                <option value="Individual">Individual</option>
                                <option value="Organization">Organization</option>
                            </select>
                        </Field>
                        <Field label="Client Email" error={fieldErrors.clientEmail}>
                            <input
                                type="email"
                                placeholder="email@example.com"
                                value={form.clientEmail}
                                onChange={(e) => set("clientEmail", e.target.value)}
                                className={inputClass(fieldErrors.clientEmail)}
                            />
                        </Field>
                        <Field label="Client Phone">
                            <input
                                type="tel"
                                placeholder="+91 XXXXX XXXXX"
                                value={form.clientPhone}
                                onChange={(e) => set("clientPhone", e.target.value)}
                                className={inputClass()}
                            />
                        </Field>
                    </div>
                </SectionCard>

                {/* ═══════════ SECTION 3: Important Dates ═══════════ */}
                <SectionCard title="Important Dates" description="Filing dates, hearing schedules, and statutory deadlines.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <Field label="Filing Date">
                            <input
                                type="date"
                                value={form.filingDate}
                                onChange={(e) => set("filingDate", e.target.value)}
                                className={inputClass()}
                            />
                        </Field>
                        <Field label="Next Hearing Date" error={fieldErrors.nextHearingDate}>
                            <div className="relative">
                                <input
                                    type="date"
                                    value={form.nextHearingDate}
                                    onChange={(e) => set("nextHearingDate", e.target.value)}
                                    className={inputClass(fieldErrors.nextHearingDate)}
                                />
                                {isUrgent(form.nextHearingDate) && (
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-deep-saffron/10 text-deep-saffron text-xs font-bold px-2 py-0.5 rounded-full">
                                        ⚠ &lt; 7 days
                                    </span>
                                )}
                            </div>
                        </Field>
                        <Field label="Statutory Deadline" error={fieldErrors.statutoryDeadlineDate}>
                            <div className="relative">
                                <input
                                    type="date"
                                    value={form.statutoryDeadlineDate}
                                    onChange={(e) => set("statutoryDeadlineDate", e.target.value)}
                                    className={inputClass(fieldErrors.statutoryDeadlineDate)}
                                />
                                {isUrgent(form.statutoryDeadlineDate) && (
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-deep-saffron/10 text-deep-saffron text-xs font-bold px-2 py-0.5 rounded-full">
                                        ⚠ &lt; 7 days
                                    </span>
                                )}
                            </div>
                        </Field>
                    </div>

                    {/* Custom Deadlines */}
                    <div className="mt-6 pt-5 border-t border-[rgba(0,0,0,0.06)]">
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <h4 className="font-semibold text-oceanic-noir text-sm">Custom Deadlines</h4>
                                <p className="text-xs text-muted mt-0.5">Add additional deadlines specific to this case.</p>
                            </div>
                            <button
                                type="button"
                                onClick={addCustomDeadline}
                                className="text-nocturnal text-sm font-medium hover:text-nocturnal-dark transition flex items-center gap-1"
                            >
                                <span>+</span> Add Deadline
                            </button>
                        </div>
                        {form.customDeadlines.length === 0 && (
                            <p className="text-muted text-sm py-3">No custom deadlines added yet.</p>
                        )}
                        <div className="space-y-3">
                            {form.customDeadlines.map((dl, i) => (
                                <div key={i} className="flex gap-3 items-start">
                                    <input
                                        type="text"
                                        placeholder="Deadline title"
                                        value={dl.title}
                                        onChange={(e) => updateCustomDeadline(i, "title", e.target.value)}
                                        className="flex-1 ld-input"
                                    />
                                    <div className="relative">
                                        <input
                                            type="date"
                                            value={dl.date}
                                            onChange={(e) => updateCustomDeadline(i, "date", e.target.value)}
                                            className={`ld-input ${fieldErrors[`customDeadline_${i}`] ? "!border-deep-saffron !ring-1 !ring-deep-saffron" : ""}`}
                                        />
                                        {isUrgent(dl.date) && (
                                            <span className="absolute -top-2 -right-2 bg-deep-saffron text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                                URGENT
                                            </span>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => removeCustomDeadline(i)}
                                        className="text-deep-saffron/60 hover:text-deep-saffron px-2 py-3 transition"
                                    >
                                        ✕
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </SectionCard>

                {/* ═══════════ SECTION 4: Assignment ═══════════ */}
                <SectionCard title="Assignment" description="Assign team members and set case visibility.">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <Field label="Assigned Lawyer" required error={fieldErrors.assignedLawyer}>
                            <select value={form.assignedLawyer} onChange={(e) => set("assignedLawyer", e.target.value)} className={inputClass(fieldErrors.assignedLawyer)}>
                                <option value="">Select Primary Lawyer</option>
                                {lawyers.map((u) => (
                                    <option key={u._id} value={u._id}>
                                        {u.name} ({u.role})
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Secondary Lawyer">
                            <select value={form.secondaryLawyer} onChange={(e) => set("secondaryLawyer", e.target.value)} className={inputClass()}>
                                <option value="">None</option>
                                {lawyers
                                    .filter((u) => u._id !== form.assignedLawyer)
                                    .map((u) => (
                                        <option key={u._id} value={u._id}>
                                            {u.name} ({u.role})
                                        </option>
                                    ))}
                            </select>
                        </Field>
                        <Field label="Clerk / Assistant">
                            <select value={form.clerkAssistant} onChange={(e) => set("clerkAssistant", e.target.value)} className={inputClass()}>
                                <option value="">None</option>
                                {clerks.map((u) => (
                                    <option key={u._id} value={u._id}>
                                        {u.name}
                                    </option>
                                ))}
                            </select>
                        </Field>
                        <Field label="Case Visibility">
                            <select value={form.caseVisibility} onChange={(e) => set("caseVisibility", e.target.value)} className={inputClass()}>
                                <option value="Only Assigned">Only Assigned</option>
                                <option value="Team">Team</option>
                                <option value="Organization-wide">Organization-wide</option>
                            </select>
                        </Field>
                    </div>
                </SectionCard>

                {/* ═══════════ SECTION 5: Notes & Documents ═══════════ */}
                <SectionCard title="Notes & Documents" description="Add case notes and upload supporting documents.">
                    <Field label="Case Notes">
                        <textarea
                            placeholder="Write your case notes, observations, or strategy here..."
                            value={form.notes}
                            onChange={(e) => set("notes", e.target.value)}
                            className={`${inputClass()} min-h-[160px] resize-y`}
                            rows={6}
                        />
                    </Field>

                    <div className="mt-6 pt-5 border-t border-[rgba(0,0,0,0.06)]">
                        <div className="mb-4">
                            <h4 className="font-semibold text-oceanic-noir text-sm">Upload Documents</h4>
                            <p className="text-xs text-muted mt-0.5">PDF, DOCX, and images accepted. Max 10MB per file.</p>
                        </div>

                        <div className="flex gap-3 mb-4">
                            <select
                                value={fileCategory}
                                onChange={(e) => setFileCategory(e.target.value)}
                                className="ld-input !w-auto"
                            >
                                <option value="Petition">Petition</option>
                                <option value="Order">Order</option>
                                <option value="Evidence">Evidence</option>
                                <option value="Other">Other</option>
                            </select>
                            <label className="flex-1 border-2 border-dashed border-mystic-mint rounded-xl p-5 flex items-center justify-center gap-2 cursor-pointer hover:border-nocturnal hover:bg-nocturnal/5 transition">
                                <span className="text-muted text-sm">📎 Click to upload or drag files here</span>
                                <input
                                    type="file"
                                    multiple
                                    accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </label>
                        </div>

                        {files.length > 0 && (
                            <div className="space-y-2">
                                {files.map((f, i) => (
                                    <div
                                        key={i}
                                        className="flex items-center justify-between bg-arctic-powder rounded-xl px-4 py-3"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-lg">
                                                {f.type.includes("pdf") ? "📄" : f.type.includes("image") ? "🖼️" : "📁"}
                                            </span>
                                            <div>
                                                <p className="text-sm font-medium text-oceanic-noir truncate max-w-xs">{f.name}</p>
                                                <p className="text-xs text-muted">{formatFileSize(f.size)}</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeFile(i)}
                                            className="text-deep-saffron/60 hover:text-deep-saffron text-sm font-medium transition"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </SectionCard>
            </div>

            {/* ─── Sticky Footer ─── */}
            <div className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-[rgba(0,0,0,0.06)] z-50">
                <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link
                        href="/Dashboard/cases"
                        className="px-5 py-2.5 text-muted hover:text-oceanic-noir font-medium text-sm transition"
                    >
                        Cancel
                    </Link>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleSubmit(true)}
                            className="px-5 py-2.5 bg-arctic-powder text-oceanic-noir rounded-[10px] font-semibold text-sm border border-[rgba(0,0,0,0.06)] hover:bg-mystic-mint transition disabled:opacity-50"
                        >
                            Save Draft
                        </button>
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleSubmit(false)}
                            className="px-6 py-2.5 bg-nocturnal text-white rounded-[10px] font-semibold text-sm shadow-md hover:bg-nocturnal-dark active:scale-[0.98] transition disabled:opacity-50 flex items-center gap-2"
                        >
                            {submitting ? (
                                <>
                                    <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                                    Creating...
                                </>
                            ) : (
                                "Create Case"
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════
   REUSABLE SUB-COMPONENTS
   ═══════════════════════════════════════════════════ */

function SectionCard({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-white border border-[rgba(0,0,0,0.06)] rounded-[14px] shadow-[0_6px_20px_rgba(0,0,0,0.04)] p-6 md:p-8">
            <div className="mb-6">
                <h3 className="text-lg font-semibold text-oceanic-noir tracking-tight">{title}</h3>
                <p className="text-sm text-muted mt-0.5">{description}</p>
            </div>
            {children}
        </div>
    );
}

function Field({
    label,
    required,
    error,
    children,
}: {
    label: string;
    required?: boolean;
    error?: string;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label className="block text-sm font-medium text-oceanic-noir mb-1.5">
                {label}
                {required && <span className="text-deep-saffron ml-0.5">*</span>}
            </label>
            {children}
            {error && <p className="text-deep-saffron text-xs mt-1.5">{error}</p>}
        </div>
    );
}

function inputClass(error?: string) {
    return `w-full border rounded-[10px] px-4 py-3 text-sm text-oceanic-noir bg-white transition border-mystic-mint focus:outline-none focus:border-nocturnal focus:ring-2 focus:ring-nocturnal/10 placeholder:text-[rgba(23,43,54,0.4)] ${
        error ? "!border-deep-saffron !ring-1 !ring-deep-saffron !bg-deep-saffron/5" : ""
    }`;
}
