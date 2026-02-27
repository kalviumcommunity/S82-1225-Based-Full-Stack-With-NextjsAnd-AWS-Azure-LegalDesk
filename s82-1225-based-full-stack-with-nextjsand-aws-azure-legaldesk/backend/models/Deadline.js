const mongoose = require("mongoose");

const deadlineSchema = new mongoose.Schema(
    {
        case: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Case",
            required: true,
        },
        type: {
            type: String,
            enum: ["Hearing", "Filing", "Limitation Expiry", "Reply Due"],
            required: true,
        },
        dueDate: {
            type: Date,
            required: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        isCompleted: {
            type: Boolean,
            default: false,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// Virtual: days remaining until due date
deadlineSchema.virtual("daysLeft").get(function () {
    const now = new Date();
    const due = new Date(this.dueDate);
    const diffTime = due.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual: priority based on days left
deadlineSchema.virtual("priority").get(function () {
    const days = this.daysLeft;
    if (days < 0) return "OVERDUE";
    if (days <= 1) return "CRITICAL";
    if (days <= 3) return "HIGH";
    if (days <= 5) return "MEDIUM";
    if (days <= 10) return "LOW";
    return "SAFE";
});

// Virtual: whether the deadline is overdue
deadlineSchema.virtual("isOverdue").get(function () {
    return this.daysLeft < 0 && !this.isCompleted;
});

module.exports = mongoose.model("Deadline", deadlineSchema);
