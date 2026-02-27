const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Case = require("../models/Case");
const AuditLog = require("../models/AuditLog");
const { authMiddleware: auth } = require("../middleware/authMiddleware");
const { requireRole, caseFilterByRole } = require("../middleware/roleMiddleware");

/* ─── Multer config ─── */
const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        cb(null, `${unique}${path.extname(file.originalname)}`);
    },
});

const fileFilter = (req, file, cb) => {
    const allowed = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    cb(null, allowed.includes(file.mimetype));
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

/* ─── Stats ─── */
router.get("/stats", auth, async (req, res) => {
    try {
        const filter = {};
        if (req.user.role === "associate") {
            filter.assignedLawyer = req.user.id;
        }

        const totalCases = await Case.countDocuments(filter);
        const activeCases = await Case.countDocuments({
            ...filter,
            status: { $nin: ["Closed", "Archived"] },
        });
        const closedCases = await Case.countDocuments({ ...filter, status: "Closed" });
        const draftCases = await Case.countDocuments({ ...filter, isDraft: true });

        const Deadline = require("../models/Deadline");
        const now = new Date();
        const upcoming = await Deadline.countDocuments({
            isCompleted: false,
            dueDate: { $gte: now },
        });
        const overdue = await Deadline.countDocuments({
            isCompleted: false,
            dueDate: { $lt: now },
        });

        res.json({
            totalCases,
            activeCases,
            closedCases,
            draftCases,
            upcomingDeadlines: upcoming,
            overdueDeadlines: overdue,
        });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/* ─── GET all cases ─── */
router.get("/", auth, async (req, res) => {
    try {
        const filter = {};
        if (req.user.role === "associate") {
            filter.$or = [
                { assignedLawyer: req.user.id },
                { secondaryLawyer: req.user.id },
                { createdBy: req.user.id },
            ];
        }
        if (req.query.caseType) filter.caseType = req.query.caseType;
        if (req.query.status) filter.status = req.query.status;
        if (req.query.courtType) filter.courtType = req.query.courtType;
        if (req.query.isDraft === "true") filter.isDraft = true;
        if (req.query.isDraft === "false") filter.isDraft = false;

        if (req.query.search) {
            const s = req.query.search;
            filter.$or = [
                { caseTitle: { $regex: s, $options: "i" } },
                { caseNumber: { $regex: s, $options: "i" } },
                { clientName: { $regex: s, $options: "i" } },
            ];
        }

        const cases = await Case.find(filter)
            .populate("assignedLawyer", "name email role")
            .populate("secondaryLawyer", "name email role")
            .populate("clerkAssistant", "name email role")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.json(cases);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/* ─── GET single case ─── */
router.get("/:id", auth, async (req, res) => {
    try {
        const c = await Case.findById(req.params.id)
            .populate("assignedLawyer", "name email role")
            .populate("secondaryLawyer", "name email role")
            .populate("clerkAssistant", "name email role")
            .populate("createdBy", "name email");

        if (!c) return res.status(404).json({ message: "Case not found" });
        res.json(c);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/* ─── CREATE case ─── */
router.post("/", auth, requireRole("admin", "partner"), async (req, res) => {
    try {
        const {
            caseTitle, caseNumber, caseType, courtType, courtName, jurisdiction,
            clientName, clientEmail, clientPhone, clientType,
            filingDate, nextHearingDate, statutoryDeadlineDate, customDeadlines,
            assignedLawyer, secondaryLawyer, clerkAssistant, caseVisibility,
            notes, description, isDraft,
        } = req.body;

        // Server-side validation
        if (!caseTitle || !caseTitle.trim())
            return res.status(400).json({ message: "Case title is required" });
        if (!caseNumber || !caseNumber.trim())
            return res.status(400).json({ message: "Case number is required" });
        if (!caseType) return res.status(400).json({ message: "Case type is required" });
        if (!courtType) return res.status(400).json({ message: "Court type is required" });
        if (!clientName || !clientName.trim())
            return res.status(400).json({ message: "Client name is required" });
        if (!assignedLawyer)
            return res.status(400).json({ message: "Assigned lawyer is required" });

        // Duplicate check
        const existing = await Case.findOne({ caseNumber: caseNumber.trim() });
        if (existing) return res.status(409).json({ message: "Case number already exists" });

        // Validate dates
        if (filingDate && customDeadlines?.length) {
            const filing = new Date(filingDate);
            for (const dl of customDeadlines) {
                if (new Date(dl.date) < filing) {
                    return res.status(400).json({
                        message: `Deadline "${dl.title}" cannot be before filing date`,
                    });
                }
            }
        }

        const newCase = await Case.create({
            caseTitle, caseNumber: caseNumber.trim(), caseType, courtType, courtName, jurisdiction,
            clientName, clientEmail, clientPhone, clientType,
            filingDate, nextHearingDate, statutoryDeadlineDate,
            customDeadlines: customDeadlines || [],
            assignedLawyer, secondaryLawyer: secondaryLawyer || undefined,
            clerkAssistant: clerkAssistant || undefined,
            caseVisibility: caseVisibility || "Only Assigned",
            notes: notes || "", description: description || "",
            isDraft: isDraft || false,
            createdBy: req.user.id,
        });

        await AuditLog.log({
            caseId: newCase._id,
            userId: req.user.id,
            action: "Case Created",
        });

        // Auto-create deadline entries for important dates
        const Deadline = require("../models/Deadline");
        if (nextHearingDate) {
            await Deadline.create({
                case: newCase._id,
                type: "Hearing",
                dueDate: nextHearingDate,
                description: `Next Hearing — ${caseTitle}`,
                createdBy: req.user.id,
            });
        }
        if (statutoryDeadlineDate) {
            await Deadline.create({
                case: newCase._id,
                type: "Limitation Expiry",
                dueDate: statutoryDeadlineDate,
                description: `Statutory Deadline — ${caseTitle}`,
                createdBy: req.user.id,
            });
        }

        const populated = await Case.findById(newCase._id)
            .populate("assignedLawyer", "name email role")
            .populate("createdBy", "name email");

        res.status(201).json(populated);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/* ─── UPDATE case ─── */
router.put("/:id", auth, requireRole("admin", "partner", "associate"), async (req, res) => {
    try {
        const existing = await Case.findById(req.params.id);
        if (!existing) return res.status(404).json({ message: "Case not found" });

        // Associates can only edit their assigned cases
        if (
            req.user.role === "associate" &&
            existing.assignedLawyer.toString() !== req.user.id &&
            (!existing.secondaryLawyer || existing.secondaryLawyer.toString() !== req.user.id)
        ) {
            return res.status(403).json({ message: "Not authorized" });
        }

        const updates = req.body;
        const changed = [];
        for (const [key, val] of Object.entries(updates)) {
            if (String(existing[key]) !== String(val)) {
                changed.push({ field: key, oldValue: String(existing[key]), newValue: String(val) });
            }
        }

        const updated = await Case.findByIdAndUpdate(req.params.id, updates, { new: true })
            .populate("assignedLawyer", "name email role")
            .populate("secondaryLawyer", "name email role")
            .populate("clerkAssistant", "name email role");

        for (const c of changed) {
            await AuditLog.log({
                caseId: req.params.id,
                userId: req.user.id,
                action: "Case Updated",
                field: c.field,
                oldValue: c.oldValue,
                newValue: c.newValue,
            });
        }

        res.json(updated);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/* ─── PATCH status ─── */
router.patch("/:id/status", auth, requireRole("admin", "partner"), async (req, res) => {
    try {
        const c = await Case.findById(req.params.id);
        if (!c) return res.status(404).json({ message: "Case not found" });

        const oldStatus = c.status;
        c.status = req.body.status;
        if (req.body.status === "Archived") c.isArchived = true;
        await c.save();

        await AuditLog.log({
            caseId: c._id,
            userId: req.user.id,
            action: "Status Changed",
            field: "status",
            oldValue: oldStatus,
            newValue: req.body.status,
        });

        res.json(c);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/* ─── ARCHIVE (soft delete) ─── */
router.patch("/:id/archive", auth, requireRole("admin"), async (req, res) => {
    try {
        const c = await Case.findById(req.params.id);
        if (!c) return res.status(404).json({ message: "Case not found" });

        c.isArchived = true;
        c.status = "Archived";
        await c.save();

        await AuditLog.log({
            caseId: c._id,
            userId: req.user.id,
            action: "Case Archived",
            field: "isArchived",
            oldValue: "false",
            newValue: "true",
        });

        res.json({ message: "Case archived" });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/* ─── UPLOAD documents ─── */
router.post("/:id/documents", auth, requireRole("admin", "partner", "associate"), upload.array("files", 10), async (req, res) => {
    try {
        const c = await Case.findById(req.params.id);
        if (!c) return res.status(404).json({ message: "Case not found" });

        const docs = req.files.map((f) => ({
            filename: f.filename,
            originalName: f.originalname,
            mimetype: f.mimetype,
            size: f.size,
            category: req.body.category || "Other",
            uploadedBy: req.user.id,
        }));

        c.documents.push(...docs);
        await c.save();

        await AuditLog.log({
            caseId: c._id,
            userId: req.user.id,
            action: "Documents Uploaded",
            field: "documents",
            newValue: `${docs.length} file(s)`,
        });

        res.json(c.documents);
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

/* ─── SERVE uploaded file ─── */
router.get("/uploads/:filename", auth, (req, res) => {
    const filePath = path.join(uploadDir, req.params.filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: "File not found" });
    res.sendFile(filePath);
});

/* ─── HARD DELETE (admin only — use archive normally) ─── */
router.delete("/:id", auth, requireRole("admin"), async (req, res) => {
    try {
        const c = await Case.findByIdAndDelete(req.params.id);
        if (!c) return res.status(404).json({ message: "Case not found" });

        const Deadline = require("../models/Deadline");
        await Deadline.deleteMany({ case: req.params.id });

        await AuditLog.log({
            caseId: c._id,
            userId: req.user.id,
            action: "Case Deleted",
        });

        res.json({ message: "Case permanently deleted" });
    } catch (err) {
        res.status(500).json({ message: "Server error", error: err.message });
    }
});

module.exports = router;
