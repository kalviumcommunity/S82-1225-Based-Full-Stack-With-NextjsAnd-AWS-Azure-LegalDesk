/**
 * Restrict access to specific roles.
 * Usage: requireRole("admin", "partner")
 */
exports.requireRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: "Not authenticated" });
        }
        if (!roles.includes(req.user.role)) {
            return res
                .status(403)
                .json({ message: "Access denied. Insufficient permissions." });
        }
        next();
    };
};

/**
 * Build a Mongoose filter object based on user role.
 * - admin / partner  → see ALL cases
 * - associate        → see only cases assigned to them
 * - clerk            → see all cases (read-only enforced at route level)
 */
exports.caseFilterByRole = (req) => {
    const { role, id } = req.user;
    if (role === "admin" || role === "partner" || role === "clerk") {
        return {}; // no filter – see everything
    }
    // associate – only assigned cases
    return { assignedLawyer: id };
};
