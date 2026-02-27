# LegalDesk - Case Management System

A full-stack legal case management application built with **Next.js** (frontend) and **Node.js/Express** (backend) featuring role-based access control, JWT authentication, and audit logging.

---

## Table of Contents

1. [Authentication & Security](#authentication--security)
2. [Role-Based Access Control (RBAC)](#role-based-access-control-rbac)
3. [Middleware Flow Diagram](#middleware-flow-diagram)
4. [JWT Verification Process](#jwt-verification-process)
5. [Role-Based Logic Breakdown](#role-based-logic-breakdown)
6. [Least Privilege Principle](#least-privilege-principle)
7. [Adding New Roles](#adding-new-roles)
8. [Postman Examples](#postman-examples)
9. [Rendering Strategy & Performance](#rendering-strategy--performance)

---

## Authentication & Security

LegalDesk uses **JWT (JSON Web Tokens)** for stateless authentication with HTTP-only cookies for security:

- **Token Generation**: Upon signup/login, a JWT is created containing the user's ID and role
- **Token Storage**: Stored in HTTP-only, secure cookies to prevent XSS attacks
- **Token Validation**: Every protected endpoint verifies the token before processing requests
- **Expiration**: Tokens expire after 7 days; users must re-login for a new token

---

## Role-Based Access Control (RBAC)

The system supports four primary roles with escalating permissions:

| Role | Access Level | Permissions |
|------|------------|-------------|
| **Admin** | Full | Can view/edit/delete ALL cases, manage users, audit logs |
| **Partner** | Full | Can view/edit ALL cases, assign lawyers, manage firm data |
| **Associate** | Restricted | Can only view/edit cases assigned to them |
| **Clerk** | Read-Only | Can view ALL cases but cannot modify any data |

---

## Middleware Flow Diagram

```
Client Request
    ↓
[1] authMiddleware - JWT Validation
    ├─ ✅ Token found & valid → Decode JWT, attach user to req.user
    └─ ❌ No/invalid token → Return 401 Unauthorized
    ↓
[2] requireRole Middleware - Role Check
    ├─ ✅ User role matches required roles → Proceed to route
    └─ ❌ Role not allowed → Return 403 Forbidden
    ↓
[3] caseFilterByRole - Data Filtering
    ├─ Admin/Partner/Clerk → No filter (see all cases)
    └─ Associate → Filter to assigned cases only
    ↓
[4] Route Handler - Business Logic
    ↓
Database Query + Audit Log Creation
    ↓
Response to Client
```

---

## JWT Verification Process

### Step 1: Token Extraction
```javascript
// From authMiddleware.js
const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
```
- Checks for token in HTTP-only cookies (primary)
- Falls back to Authorization header if cookie not found

### Step 2: Token Verification
```javascript
// Verify signature and expiration
const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key");
```
- Validates token signature using secret key
- Checks if token has expired (7-day window)
- Returns decoded payload containing `{ id, role }`

### Step 3: User Attachment
```javascript
req.user = decoded;  // Payload now available to all downstream middleware/routesss
next();
```
- Attaches user data to request object
- All routes can now access `req.user.id` and `req.user.role`

### Example JWT Payload
```json
{
  "id": "507f1f77bcf86cd799439011",
  "role": "associate",
  "iat": 1740608000,
  "exp": 1741212800
}
```

---

## Role-Based Logic Breakdown

### Admin & Partner
- **Full Case Access**: Can view, create, edit, and delete ALL cases
- **User Management**: Can promote/demote users, manage roles
- **Audit Access**: Can view complete audit trails for compliance
- **Route Protection**: 
  ```javascript
  router.post("/cases/:id/assign", auth, requireRole("admin", "partner"), ...)
  ```

### Associate
- **Own Cases Only**: Can view/edit only cases where `assignedLawyer === req.user.id`
- **Data Filtering**:
  ```javascript
  // caseFilterByRole applies this filter
  const filter = { assignedLawyer: req.user.id };
  const myCases = await Case.find(filter);
  ```
- **Cannot Assign Cases**: Cannot modify case assignments or create new cases

### Clerk
- **Read-Only Access**: Can view all case data but all write endpoints return 403
- **Data Visibility**: Same filter as partners (sees all cases)
- **Route Protection**:
  ```javascript
  // GET allowed
  router.get("/cases", auth, requireRole("clerk"), ...)
  
  // POST/PUT/DELETE forbidden
  router.post("/cases", auth, requireRole("admin", "partner"), ...)
  ```

---

## Least Privilege Principle

The system implements least privilege at multiple levels:

### 1. **Role-Based Route Access**
Each endpoint explicitly declares which roles can access it:
```javascript
// Only admin/partner can create cases
router.post("/cases", auth, requireRole("admin", "partner"), createCase);

// Associates can only view their cases
router.get("/cases", auth, (req, res) => {
  const filter = caseFilterByRole(req);  // Auto-restricts to their cases
  ...
});
```

### 2. **Data-Level Filtering**
Even if a user tries to query the database, role-based filters prevent unauthorized data access:
```javascript
// Associate tries to fetch caseId=123 assigned to another lawyer
const filter = { _id: "123", assignedLawyer: req.user.id };
const result = await Case.findOne(filter);  // Returns null (safe!)
```

### 3. **Audit Logging**
Every privileged action is logged for accountability:
```javascript
// When a case is updated
await AuditLog.create({
  userId: req.user.id,
  action: "case_updated",
  caseId: req.params.id,
  timestamp: new Date(),
});
```

### 4. **Function-Level Permissions**
Sensitive operations check both authentication AND authorization:
```javascript
const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Access denied. Insufficient permissions." });
    }
    next();
  };
};
```

---

## Adding New Roles

To add a new role (e.g., "editor", "moderator"), follow these 5 steps:

### Step 1: Update User Model
Edit `backend/models/User.js`:
```javascript
const userSchema = new Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: {
    type: String,
    enum: ["admin", "partner", "associate", "clerk", "editor", "moderator"],
    default: "associate",
  },
});
```

### Step 2: Define Role Permissions
Create a new permission config in `backend/config/permissions.js`:
```javascript
const ROLE_PERMISSIONS = {
  admin: ["view_all", "edit_all", "delete_all", "manage_users"],
  partner: ["view_all", "edit_all", "assign_cases"],
  associate: ["view_own", "edit_own"],
  editor: ["view_all", "edit_all"],  // NEW
  clerk: ["view_all"],
  moderator: ["view_all", "view_audit"],  // NEW
};
```

### Step 3: Protect Routes
Add role middleware to routes in `backend/routes/caseRoutes.js`:
```javascript
// Only editor and above can edit
router.put("/cases/:id", auth, requireRole("admin", "partner", "editor"), updateCase);

// Moderator can view audit logs
router.get("/audit", auth, requireRole("admin", "partner", "moderator"), getAuditLogs);
```

### Step 4: Update Frontend Authorization
Edit `app/utils/permissions.ts`:
```typescript
export const hasPermission = (role: string, action: string): boolean => {
  const permissions: Record<string, string[]> = {
    admin: ["view", "edit", "delete", "manage_users"],
    editor: ["view", "edit"],
    moderator: ["view", "audit"],
  };
  return permissions[role]?.includes(action) ?? false;
};
```

### Step 5: Update Frontend Components
Hide/show UI elements based on role:
```tsx
{hasPermission(user.role, "edit") && (
  <button onClick={handleEdit}>Edit Case</button>
)}

{hasPermission(user.role, "audit") && (
  <AuditPanel />
)}
```

---

## Postman Examples

### ✅ Scenario 1: Associate Login & View Own Cases

**Request:**
```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@law.com",
  "password": "secure123"
}
```

**Response (✅ 200 OK):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "name": "John Associate",
  "email": "john@law.com",
  "role": "associate",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Cookies Sent:**
```
Set-Cookie: token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...; HttpOnly; Secure; SameSite=Lax
```

**Request: Get Cases**
```http
GET http://localhost:5000/api/cases
Cookie: token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (✅ 200 OK):**
```json
{
  "cases": [
    {
      "_id": "Case-001",
      "title": "Smith v. Jones",
      "assignedLawyer": "507f1f77bcf86cd799439011",
      "status": "Active"
    }
  ]
}
```
✅ Associates only see their assigned cases!

---

### ❌ Scenario 2: Associate Tries to Create Case (Forbidden)

**Request:**
```http
POST http://localhost:5000/api/cases
Cookie: token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "title": "New Case",
  "clientName": "Jane Doe"
}
```

**Response (❌ 403 Forbidden):**
```json
{
  "message": "Access denied. Insufficient permissions."
}
```
❌ Associates cannot create cases — only admin/partner can!

---

### ✅ Scenario 3: Admin Creates Case & Assigns to Associate

**Request:**
```http
POST http://localhost:5000/api/cases
Cookie: token=<admin-token>
Content-Type: application/json

{
  "title": "New Case",
  "clientName": "Jane Doe",
  "assignedLawyer": "507f1f77bcf86cd799439011"
}
```

**Response (✅ 201 Created):**
```json
{
  "_id": "Case-002",
  "title": "New Case",
  "clientName": "Jane Doe",
  "assignedLawyer": "507f1f77bcf86cd799439011",
  "status": "Draft",
  "auditLog": {
    "userId": "<admin-id>",
    "action": "case_created",
    "timestamp": "2026-02-27T10:30:00Z"
  }
}
```
✅ Audit log automatically created!

---

### ❌ Scenario 4: Invalid/Missing Token

**Request (No Cookie):**
```http
GET http://localhost:5000/api/cases
```

**Response (❌ 401 Unauthorized):**
```json
{
  "message": "No token provided"
}
```

**Request (Expired Token):**
```http
GET http://localhost:5000/api/cases
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE3MzkyMDAw...
```

**Response (❌ 401 Unauthorized):**
```json
{
  "message": "Invalid token"
}
```

---

### ❌ Scenario 5: Clerk Tries to Edit Case (Forbidden)

**Request:**
```http
PUT http://localhost:5000/api/cases/Case-001
Cookie: token=<clerk-token>
Content-Type: application/json

{
  "status": "Closed"
}
```

**Response (❌ 403 Forbidden):**
```json
{
  "message": "Access denied. Insufficient permissions."
}
```
❌ Clerks are read-only!

---

### ✅ Scenario 6: Clerk Views All Cases (Read-Only)

**Request:**
```http
GET http://localhost:5000/api/cases
Cookie: token=<clerk-token>
```

**Response (✅ 200 OK):**
```json
{
  "cases": [
    {
      "_id": "Case-001",
      "title": "Smith v. Jones",
      "assignedLawyer": "507f1f77bcf86cd799439011",
      "status": "Active"
    },
    {
      "_id": "Case-002",
      "title": "Brown v. Lee",
      "assignedLawyer": "507f1f77bcf86cd799439012",
      "status": "Pending"
    }
  ]
}
```
✅ Clerks can view all cases but not modify them!

---

## Rendering Strategy & Performance

This project uses Next.js App Router with a mix of Static, Dynamic, and Hybrid Rendering to balance performance and data accuracy.

### Static Rendering (SSG)
Used for the Landing Page (/) since it contains public, non-user-specific content. This enables:
- Fast load times
- CDN caching
- Improved SEO

### Dynamic Rendering (SSR)
Applied to Dashboard pages (/dashboard) that display authenticated, user-specific, and time-sensitive data such as legal deadlines. These pages use `cache: "no-store"` to ensure:
- Real-time accuracy
- Data security
- User-specific information freshness

### Hybrid Rendering
Implemented within the dashboard by combining:
- Static or cached components for stable metrics
- Incremental Static Regeneration (ISR) for frequently updated but non-critical data
- Fully dynamic components for real-time user information

### Trade-off Reflection
- **Static rendering** offers speed but limited flexibility
- **Dynamic rendering** ensures accuracy at the cost of server load
- **Hybrid rendering** balances both

Using all three strategically results in a scalable, production-ready application aligned with industry best practices.
