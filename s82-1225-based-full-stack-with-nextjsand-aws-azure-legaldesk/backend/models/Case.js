const mongoose = require("mongoose");

const customDeadlineSchema = new mongoose.Schema({
    title: { type: String, required: true },
    date: { type: Date, required: true },
});

const documentSchema = new mongoose.Schema({
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    mimetype: { type: String },
    size: { type: Number },
    category: {
        type: String,
        enum: ["Petition", "Order", "Evidence", "Other"],
        default: "Other",
    },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    uploadedAt: { type: Date, default: Date.now },
});

const caseSchema = new mongoose.Schema(
    {
        /* ─── Section 1: Case Basics ─── */
        caseTitle: {
            type: String,
            required: true,
            trim: true,
        },
        caseNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        caseType: {
            type: String,
            enum: ["Civil", "Criminal", "Corporate", "Tax", "GST", "Other"],
            required: true,
        },
        courtType: {
            type: String,
            enum: ["District Court", "High Court", "Supreme Court", "Tribunal"],
            required: true,
        },
        courtName: {
            type: String,
            trim: true,
        },
        jurisdiction: {
            type: String,
            trim: true,
        },

        /* ─── Section 2: Client Information ─── */
        clientName: {
            type: String,
            required: true,
            trim: true,
        },
        clientEmail: {
            type: String,
            trim: true,
            lowercase: true,
        },
        clientPhone: {
            type: String,
            trim: true,
        },
        clientType: {
            type: String,
            enum: ["Individual", "Organization"],
            default: "Individual",
        },

        /* ─── Section 3: Important Dates ─── */
        filingDate: {
            type: Date,
        },
        nextHearingDate: {
            type: Date,
        },
        statutoryDeadlineDate: {
            type: Date,
        },
        customDeadlines: [customDeadlineSchema],

        /* ─── Section 4: Assignment & Access ─── */
        assignedLawyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        secondaryLawyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        clerkAssistant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        caseVisibility: {
            type: String,
            enum: ["Only Assigned", "Team", "Organization-wide"],
            default: "Only Assigned",
        },

        /* ─── Section 5: Notes & Attachments ─── */
        notes: {
            type: String,
            default: "",
        },
        documents: [documentSchema],

        /* ─── Meta ─── */
        status: {
            type: String,
            enum: [
                "Filed",
                "Pending Hearing",
                "Arguments Concluded",
                "Judgment Reserved",
                "Closed",
                "Archived",
            ],
            default: "Filed",
        },
        isDraft: {
            type: Boolean,
            default: false,
        },
        isArchived: {
            type: Boolean,
            default: false,
        },
        description: {
            type: String,
            trim: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

// Don't return archived cases by default
caseSchema.pre(/^find/, function () {
    if (!this.getQuery().includeArchived) {
        this.where({ isArchived: { $ne: true } });
    } else {
        delete this.getQuery().includeArchived;
    }
});

module.exports = mongoose.model("Case", caseSchema);
