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

const SECTIONS = [
    { id: 1, label: "Case Basics", icon: "📋" },
    { id: 2, label: "Client Information", icon: "👤" },
    { id: 3, label: "Important Dates", icon: "📅" },
    { id: 4, label: "Assignment & Access", icon: "🔒" },
    { id: 5, label: "Notes & Attachments", icon: "📎" },
];

export default function NewCasePage() {
    const router = useRouter();
    const { user } = useAuth();
    const [users, setUsers] = useState<UserOption[]>([]);
    const [activeSection, setActiveSection] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [files, setFiles] = useState<File[]>([]);
    const [fileCategory, setFileCategory] = useState("Other");

    const [form, setForm] = useState({
        // Section 1
        caseTitle: "",
        caseNumber: "",
        caseType: "Civil",
        courtType: "District Court",
        courtName: "",
        jurisdiction: "",
        // Section 2
        clientName: "",
        clientEmail: "",
        clientPhone: "",
        clientType: "Individual",
        // Section 3
        filingDate: "",
        nextHearingDate: "",
        statutoryDeadlineDate: "",
        customDeadlines: [] as CustomDeadline[],
        // Section 4
        assignedLawyer: "",
        secondaryLawyer: "",
        clerkAssistant: "",
        caseVisibility: "Only Assigned",
        // Section 5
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

        // Validate deadlines aren't before filing date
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

        // Validate email format
        if (form.clientEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.clientEmail)) {
            errors.clientEmail = "Invalid email format";
        }

        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) {
            // Jump to first section with error
            if (errors.caseTitle || errors.caseNumber) setActiveSection(1);
            else if (errors.clientName || errors.clientEmail) setActiveSection(2);
            else if (errors.nextHearingDate || errors.statutoryDeadlineDate || Object.keys(errors).some((k) => k.startsWith("customDeadline")))
                setActiveSection(3);
            else if (errors.assignedLawyer) setActiveSection(4);
        }
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (isDraft = false) => {
        if (!isDraft && !validate()) return;
        setSubmitting(true);
        setError("");

        try {
            const payload = { ...form, isDraft };
            // Remove empty optional fields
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

            // Upload files if any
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

            router.push(`/Dashboard/cases/${newCase._id}`);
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
        <div className="max-w-5xl mx-auto pb-24">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <Link href="/Dashboard/cases" className="text-gray-400 hover:text-gray-600 transition text-lg">
                    ←
                </Link>
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Create New Case</h1>
                    <p className="text-gray-500 text-sm mt-0.5">Fill in all required details</p>
                </div>
            </div>

            {/* Section Tabs */}
            <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-xl">
                {SECTIONS.map((s) => (
                    <button
                        key={s.id}
                        onClick={() => setActiveSection(s.id)}
                        className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition ${activeSection === s.id
                                ? "bg-white text-blue-700 shadow-sm"
                                : "text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        <span>{s.icon}</span>
                        <span className="hidden md:inline">{s.label}</span>
                    </button>
                ))}
            </div>

            {/* Global Error */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-3">
                    <span className="text-red-500 text-lg">⚠</span>
                    <p className="font-medium text-sm">{error}</p>
                    <button onClick={() => setError("")} className="ml-auto text-red-400 hover:text-red-600">✕</button>
                </div>
            )}

            {/* ─────── Section 1: Case Basics ─────── */}
            {activeSection === 1 && (
                <SectionCard title="Case Basics" subtitle="Primary case information">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="md:col-span-2">
                            <Field
                                label="Case Title"
                                required
                                error={fieldErrors.caseTitle}
                            >
                                <input
                                    type="text"
                                    placeholder="e.g. Sharma vs. State of Maharashtra"
                                    value={form.caseTitle}
                                    onChange={(e) => set("caseTitle", e.target.value)}
                                    className={inputClass(fieldErrors.caseTitle)}
                                />
                            </Field>
                        </div>
                        <Field label="Case / Filing Number" required error={fieldErrors.caseNumber}>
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
                </SectionCard>
            )}

            {/* ─────── Section 2: Client Information ─────── */}
            {activeSection === 2 && (
                <SectionCard title="Client Information" subtitle="Client contact details">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <Field label="Client Name" required error={fieldErrors.clientName}>
                            <input
                                type="text"
                                placeholder="Full name"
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
            )}

            {/* ─────── Section 3: Important Dates ─────── */}
            {activeSection === 3 && (
                <SectionCard title="Important Dates" subtitle="Critical dates and deadlines for this case">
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
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
                                        ⚠ &lt; 7 days
                                    </span>
                                )}
                            </div>
                        </Field>
                        <Field label="Statutory Deadline Date" error={fieldErrors.statutoryDeadlineDate}>
                            <div className="relative">
                                <input
                                    type="date"
                                    value={form.statutoryDeadlineDate}
                                    onChange={(e) => set("statutoryDeadlineDate", e.target.value)}
                                    className={inputClass(fieldErrors.statutoryDeadlineDate)}
                                />
                                {isUrgent(form.statutoryDeadlineDate) && (
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
                                        ⚠ &lt; 7 days
                                    </span>
                                )}
                            </div>
                        </Field>
                    </div>

                    {/* Custom Deadlines */}
                    <div className="mt-6 border-t pt-5">
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="font-semibold text-gray-800 text-sm">Custom Deadlines</h4>
                            <button
                                type="button"
                                onClick={addCustomDeadline}
                                className="text-blue-600 text-sm font-medium hover:text-blue-800"
                            >
                                + Add Deadline
                            </button>
                        </div>
                        {form.customDeadlines.length === 0 && (
                            <p className="text-gray-400 text-sm">No custom deadlines added.</p>
                        )}
                        {form.customDeadlines.map((dl, i) => (
                            <div key={i} className="flex gap-3 items-start mb-3">
                                <input
                                    type="text"
                                    placeholder="Deadline title"
                                    value={dl.title}
                                    onChange={(e) => updateCustomDeadline(i, "title", e.target.value)}
                                    className="flex-1 border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                                <div className="relative">
                                    <input
                                        type="date"
                                        value={dl.date}
                                        onChange={(e) => updateCustomDeadline(i, "date", e.target.value)}
                                        className={`border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${fieldErrors[`customDeadline_${i}`] ? "border-red-400 ring-1 ring-red-400" : ""
                                            }`}
                                    />
                                    {isUrgent(dl.date) && (
                                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                            URGENT
                                        </span>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => removeCustomDeadline(i)}
                                    className="text-red-400 hover:text-red-600 px-2 py-2.5"
                                >
                                    ✕
                                </button>
                                {fieldErrors[`customDeadline_${i}`] && (
                                    <p className="text-red-500 text-xs">{fieldErrors[`customDeadline_${i}`]}</p>
                                )}
                            </div>
                        ))}
                    </div>
                </SectionCard>
            )}

            {/* ─────── Section 4: Assignment & Access ─────── */}
            {activeSection === 4 && (
                <SectionCard title="Assignment & Access" subtitle="Team members and visibility settings">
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
                        <Field label="Secondary Lawyer (optional)">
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
                        <Field label="Clerk / Assistant (optional)">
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
            )}

            {/* ─────── Section 5: Notes & Attachments ─────── */}
            {activeSection === 5 && (
                <SectionCard title="Notes & Attachments" subtitle="Case notes and supporting documents">
                    <Field label="Case Notes">
                        <textarea
                            placeholder="Write your case notes here..."
                            value={form.notes}
                            onChange={(e) => set("notes", e.target.value)}
                            className={`${inputClass()} min-h-[150px] resize-y`}
                            rows={6}
                        />
                    </Field>

                    <div className="mt-6 border-t pt-5">
                        <h4 className="font-semibold text-gray-800 text-sm mb-3">Upload Documents</h4>
                        <div className="flex gap-3 mb-4">
                            <select
                                value={fileCategory}
                                onChange={(e) => setFileCategory(e.target.value)}
                                className="border rounded-lg px-4 py-2 text-sm bg-white"
                            >
                                <option value="Petition">Petition</option>
                                <option value="Order">Order</option>
                                <option value="Evidence">Evidence</option>
                                <option value="Other">Other</option>
                            </select>
                            <label className="flex-1 border-2 border-dashed border-gray-300 rounded-xl p-4 flex items-center justify-center gap-2 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition">
                                <span className="text-gray-400 text-sm">📎 Click to upload or drag files (max 10MB each)</span>
                                <input
                                    type="file"
                                    multiple
                                    accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                            </label>
                        </div>

                        {/* File List */}
                        {files.length > 0 && (
                            <div className="space-y-2">
                                {files.map((f, i) => (
                                    <div
                                        key={i}
                                        className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3"
                                    >
                                        <div className="flex items-center gap-3">
                                            <span className="text-lg">
                                                {f.type.includes("pdf") ? "📄" : f.type.includes("image") ? "🖼️" : "📁"}
                                            </span>
                                            <div>
                                                <p className="text-sm font-medium text-gray-800 truncate max-w-xs">{f.name}</p>
                                                <p className="text-xs text-gray-400">{formatFileSize(f.size)}</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeFile(i)}
                                            className="text-red-400 hover:text-red-600 text-sm"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </SectionCard>
            )}

            {/* ─────── Sticky Footer ─────── */}
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50">
                <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
                    <Link
                        href="/Dashboard/cases"
                        className="px-5 py-2.5 text-gray-600 hover:text-gray-800 font-medium text-sm transition"
                    >
                        Cancel
                    </Link>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleSubmit(true)}
                            className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-semibold text-sm hover:bg-gray-200 transition disabled:opacity-50"
                        >
                            Save as Draft
                        </button>
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => handleSubmit(false)}
                            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg font-semibold text-sm hover:bg-blue-700 transition disabled:opacity-50 flex items-center gap-2"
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

/* ─── Reusable Sub-Components ─── */

function SectionCard({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle: string;
    children: React.ReactNode;
}) {
    return (
        <div className="bg-white rounded-xl shadow-md border p-6">
            <div className="mb-5">
                <h3 className="text-lg font-bold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>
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
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
                {label}
                {required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            {children}
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}

function inputClass(error?: string) {
    return `w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition ${error ? "border-red-400 ring-1 ring-red-400 bg-red-50" : "border-gray-300 bg-white"
        }`;
}
