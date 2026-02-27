const express = require("express");
const AuditLog = require("../models/AuditLog");
const { authMiddleware } = require("../middleware/authMiddleware");
const { requireRole } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authMiddleware);

/* ─── GET /api/audit ─── Full audit log (admin/partner only) */
router.get("/", requireRole("admin", "partner"), async (req, res) => {
    try {
        const filter = {};

        if (req.query.caseId) filter.case = req.query.caseId;
        if (req.query.userId) filter.user = req.query.userId;
        if (req.query.action) filter.action = req.query.action;

        const logs = await AuditLog.find(filter)
            .populate("user", "name email role")
            .populate({ path: "case", select: "caseNumber court caseType" })
            .sort({ timestamp: -1 })
            .limit(200);

        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

/* ─── GET /api/audit/case/:caseId ─── Audit log for a specific case */
router.get("/case/:caseId", async (req, res) => {
    try {
        const logs = await AuditLog.find({ case: req.params.caseId })
            .populate("user", "name email role")
            .populate({ path: "case", select: "caseNumber court caseType" })
            .sort({ timestamp: -1 });

        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
