const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema({
    case: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Case",
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    action: {
        type: String,
        enum: [
            "Case Created",
            "Case Updated",
            "Case Deleted",
            "Status Changed",
            "Deadline Added",
            "Deadline Updated",
            "Deadline Deleted",
            "Deadline Completed",
            "Lawyer Assigned",
        ],
        required: true,
    },
    field: {
        type: String,
        default: "",
    },
    oldValue: {
        type: String,
        default: "",
    },
    newValue: {
        type: String,
        default: "",
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

// Static helper to create an audit entry
auditLogSchema.statics.log = async function ({
    caseId,
    userId,
    action,
    field = "",
    oldValue = "",
    newValue = "",
}) {
    return this.create({
        case: caseId,
        user: userId,
        action,
        field,
        oldValue,
        newValue,
    });
};

module.exports = mongoose.model("AuditLog", auditLogSchema);
