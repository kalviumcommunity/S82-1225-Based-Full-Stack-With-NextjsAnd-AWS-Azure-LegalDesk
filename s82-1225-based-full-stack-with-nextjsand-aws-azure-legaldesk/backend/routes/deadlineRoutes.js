const express = require("express");
const Deadline = require("../models/Deadline");
const Case = require("../models/Case");
const AuditLog = require("../models/AuditLog");
const { authMiddleware } = require("../middleware/authMiddleware");
const { requireRole, caseFilterByRole } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authMiddleware);

/* ─── GET /api/deadlines ─── */
router.get("/", async (req, res) => {
    try {
        // Get cases visible to user
        const caseFilter = caseFilterByRole(req);
        const visibleCases = await Case.find(caseFilter).select("_id");
        const caseIds = visibleCases.map((c) => c._id);

        const filter = { case: { $in: caseIds } };

        // Optional query filters
        if (req.query.type) filter.type = req.query.type;
        if (req.query.caseId) filter.case = req.query.caseId;
        if (req.query.completed === "true") filter.isCompleted = true;
        if (req.query.completed === "false") filter.isCompleted = false;

        const deadlines = await Deadline.find(filter)
            .populate({
                path: "case",
                select: "caseNumber court caseType clientName status",
            })
            .populate("createdBy", "name email")
            .sort({ dueDate: 1 });

        // Transform to include computed fields
        const result = deadlines.map((d) => ({
            _id: d._id,
            case: d.case,
            type: d.type,
            dueDate: d.dueDate,
            description: d.description,
            isCompleted: d.isCompleted,
            createdBy: d.createdBy,
            createdAt: d.createdAt,
            updatedAt: d.updatedAt,
            daysLeft: d.daysLeft,
            priority: d.priority,
            isOverdue: d.isOverdue,
        }));

        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/* ─── POST /api/deadlines ─── */
router.post("/", requireRole("admin", "partner", "associate"), async (req, res) => {
    try {
        const { caseId, type, dueDate, description } = req.body;

        if (!caseId || !type || !dueDate || !description) {
            return res.status(400).json({ message: "Please fill all required fields" });
        }

        // Verify case exists
        const caseDoc = await Case.findById(caseId);
        if (!caseDoc) return res.status(404).json({ message: "Case not found" });

        const deadline = await Deadline.create({
            case: caseId,
            type,
            dueDate,
            description,
            createdBy: req.user.id,
        });

        await AuditLog.log({
            caseId,
            userId: req.user.id,
            action: "Deadline Added",
            field: "deadline",
            newValue: `${type}: ${description} (due ${new Date(dueDate).toLocaleDateString()})`,
        });

        const populated = await Deadline.findById(deadline._id)
            .populate({ path: "case", select: "caseNumber court caseType clientName status" })
            .populate("createdBy", "name email");

        res.status(201).json({
            ...populated.toJSON(),
            daysLeft: populated.daysLeft,
            priority: populated.priority,
            isOverdue: populated.isOverdue,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/* ─── PUT /api/deadlines/:id ─── */
router.put("/:id", requireRole("admin", "partner", "associate"), async (req, res) => {
    try {
        const existing = await Deadline.findById(req.params.id);
        if (!existing) return res.status(404).json({ message: "Deadline not found" });

        const updates = req.body;
        const changedFields = [];

        for (const key of Object.keys(updates)) {
            if (existing[key] !== undefined && String(existing[key]) !== String(updates[key])) {
                changedFields.push({ field: key, oldValue: String(existing[key]), newValue: String(updates[key]) });
            }
        }

        const updated = await Deadline.findByIdAndUpdate(req.params.id, updates, { new: true })
            .populate({ path: "case", select: "caseNumber court caseType clientName status" })
            .populate("createdBy", "name email");

        for (const change of changedFields) {
            await AuditLog.log({
                caseId: existing.case,
                userId: req.user.id,
                action: "Deadline Updated",
                field: change.field,
                oldValue: change.oldValue,
                newValue: change.newValue,
            });
        }

        res.json({
            ...updated.toJSON(),
            daysLeft: updated.daysLeft,
            priority: updated.priority,
            isOverdue: updated.isOverdue,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/* ─── PATCH /api/deadlines/:id/complete ─── */
router.patch("/:id/complete", async (req, res) => {
    try {
        const deadline = await Deadline.findById(req.params.id);
        if (!deadline) return res.status(404).json({ message: "Deadline not found" });

        deadline.isCompleted = !deadline.isCompleted;
        await deadline.save();

        await AuditLog.log({
            caseId: deadline.case,
            userId: req.user.id,
            action: "Deadline Completed",
            field: "isCompleted",
            oldValue: String(!deadline.isCompleted),
            newValue: String(deadline.isCompleted),
        });

        const populated = await Deadline.findById(req.params.id)
            .populate({ path: "case", select: "caseNumber court caseType clientName status" })
            .populate("createdBy", "name email");

        res.json({
            ...populated.toJSON(),
            daysLeft: populated.daysLeft,
            priority: populated.priority,
            isOverdue: populated.isOverdue,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/* ─── DELETE /api/deadlines/:id ─── */
router.delete("/:id", requireRole("admin", "partner"), async (req, res) => {
    try {
        const deadline = await Deadline.findById(req.params.id);
        if (!deadline) return res.status(404).json({ message: "Deadline not found" });

        await AuditLog.log({
            caseId: deadline.case,
            userId: req.user.id,
            action: "Deadline Deleted",
            field: "deadline",
            oldValue: `${deadline.type}: ${deadline.description}`,
        });

        await Deadline.findByIdAndDelete(req.params.id);
        res.json({ message: "Deadline deleted" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
