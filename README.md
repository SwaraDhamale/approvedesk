# ApproveDesk

**Simplifying Business Approvals.**

ApproveDesk is a MERN stack web application (MongoDB, Express.js, React.js, Node.js) built to digitize internal company approval requests. In many teams, employees still ask for spending or operational permission over scattered emails and chat threads. ApproveDesk centralizes the full workflow: employees submit structured requests, managers review and approve or reject them with comments, and every decision is recorded in a permanent audit history.

---

## 1. Features & Functionality

### Authentication & Role-Based Access Control (RBAC)
- Separate **Employee** and **Manager** accounts using JWT authentication and `bcryptjs` password hashing.
- Role-protected Express middleware (`authenticate`, `requireRole`) and React route guards.
- One-click demo credential autofill on the sign-in screen for quick evaluation.

### Employee Portal
- **Submit a New Request**: Title, category, priority (`low`, `medium`, `high`), optional amount in INR (`₹`, blank allowed for non-monetary permissions), and detailed business justification.
- **Live Manager-View Preview**: Updates in real time as the employee fills out the form.
- **My Requests**: Searchable, filterable, sortable, and paginated table showing status and manager comments.
- **Withdraw Request**: Employees can withdraw their own request only while it remains in `pending` status.

### Manager Console
- **Review Queue**: Dedicated queue displaying pending requests with a live count badge in the sidebar.
- **Approve / Reject with Comments**: Atomic MongoDB update (`findOneAndUpdate` matching `status: 'pending'`) prevents conflicting double-decisions. Rejections require a brief comment (minimum 5 characters).
- **Org-Wide Visibility**: View and filter requests submitted by all employees across departments.

### Dashboard & Request History
- **KPI Summary Cards**: Total, Pending, Approved, and Rejected request counts with `₹` value rollups.
- **Analytics**: Monthly stacked request volume chart, overall approval rate, and category breakdown powered by MongoDB aggregation pipelines.
- **Request History**: Chronological audit log capturing every `submitted`, `approved`, and `rejected` action, actor role, timestamp, and comment.

---

## 2. Technologies Used

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite 6, React Router v6, Lucide React, Custom CSS Design System |
| **Backend** | Node.js, Express.js 4, Helmet, CORS, Morgan, `express-rate-limit` |
| **Database** | MongoDB, Mongoose 8 (Aggregation Pipelines, Compound & Text Indexes) |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Testing** | Node.js built-in test runner (`node --test`) |

---

## 3. Application Architecture

```text
┌───────────────────────────┐        ┌──────────────────────────────────┐        ┌──────────────────────────┐
│     React 18 + Vite       │  HTTP  │     Node.js + Express API        │  TCP   │        MongoDB           │
│   (localhost:5173)        │───────▶│      (localhost:5001)            │───────▶│  (127.0.0.1:27017)       │
│                           │  /api  │                                  │        │                          │
│  • Login / Register       │  proxy │  • /api/auth (JWT + bcrypt)      │        │  • users                 │
│  • Dashboard & Charts     │        │  • /api/requests (CRUD + RBAC)   │        │  • requests (+ history)  │
│  • Submit Request         │        │  • /api/requests/stats (agg)     │        │  • counters (APR-1001+)  │
│  • Review Queue & Drawer  │        │  • /api/requests/history         │        │                          │
│  • Request History        │        │  • Central errorHandler          │        │                          │
└───────────────────────────┘        └──────────────────────────────────┘        └──────────────────────────┘
```

### Folder Structure

```text
.
├── server/
│   ├── src/
│   │   ├── config/db.js              # MongoDB connection helper
│   │   ├── models/
│   │   │   ├── User.js               # User schema, bcrypt helpers, JSON sanitizer
│   │   │   ├── Request.js            # Request schema & embedded history subdocuments
│   │   │   └── Counter.js            # Atomic request ID generator (APR-1001+)
│   │   ├── middleware/
│   │   │   ├── auth.js               # JWT verify & role-based guards
│   │   │   └── errorHandler.js       # Mongoose/CastError/Duplicate-key handler
│   │   ├── routes/
│   │   │   ├── auth.js               # Register, login, /me
│   │   │   └── requests.js           # Stats, history, CRUD, atomic decision
│   │   ├── app.js                    # Express app factory
│   │   ├── server.js                 # Server startup & graceful shutdown
│   │   └── seed.js                   # Seed 5 users & 14 realistic requests
│   ├── tests/models.test.js          # Model, validation & JWT unit tests
│   ├── .env.example
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/client.js             # Fetch wrapper with Bearer token
│   │   ├── components/               # Layout, RequestDetailDrawer, StatusBadge, Avatar, BrandLogo
│   │   ├── context/                  # AuthContext & ToastContext
│   │   ├── pages/                    # Login, Dashboard, SubmitRequest, Requests, History
│   │   ├── styles/index.css          # Design tokens & responsive layout
│   │   ├── utils/format.js           # INR currency & date formatters
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── docs/screenshots/
│   └── dashboard.png
├── CODE0_USAGE.md                    # Detailed Code0 extension usage log
└── package.json
```

---

## 4. Setup & Installation Instructions

### Prerequisites
- **Node.js** v18 or higher
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** URI

### Install & Configure
```bash
# 1. Clone the repository
git clone <your-public-github-repo-url>
cd <repo-folder>

# 2. Install dependencies for both backend and frontend
npm run install:all

# 3. Create backend environment file
cp server/.env.example server/.env
```
Update `MONGODB_URI` and `JWT_SECRET` in `server/.env` if you are using MongoDB Atlas or a custom secret.

*(Port `5001` is used by default for the backend API to avoid conflicts with macOS AirPlay Receiver on port `5000`.)*

---

## 5. Instructions to Run the Application

```bash
# 1. Start MongoDB (if running locally via Homebrew or mongod)
mongod --dbpath ./.data/db --bind_ip 127.0.0.1 --port 27017

# 2. Seed sample users and 14 approval requests
npm run seed

# 3. Start backend API (Terminal 1 -> http://localhost:5001)
npm run dev:server

# 4. Start frontend dev server (Terminal 2 -> http://localhost:5173)
npm run dev:client
```

Open **http://localhost:5173** in your browser.

### Demo Accounts
| Role | Name | Department | Email | Password |
| --- | --- | --- | --- | --- |
| **Manager** | Swarlaxmi Dhamale | Operations | `swarlaxmi.dhamale@approvedesk.io` | `Manager@123` |
| **Manager** | Vikram Desai | Finance | `vikram.desai@approvedesk.io` | `Manager@123` |
| **Employee** | Rohan Kulkarni | Operations | `rohan.kulkarni@approvedesk.io` | `Employee@123` |
| **Employee** | Priya Nair | Marketing | `priya.nair@approvedesk.io` | `Employee@123` |
| **Employee** | Arjun Mehta | Engineering | `arjun.mehta@approvedesk.io` | `Employee@123` |

---

## 6. API Overview

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register a new employee or manager account |
| `POST` | `/api/auth/login` | Public | Sign in and receive a JWT token |
| `GET` | `/api/auth/me` | Authenticated | Fetch currently signed-in user |
| `GET` | `/api/requests/meta` | Authenticated | Fetch valid categories, priorities, statuses |
| `GET` | `/api/requests/stats` | Authenticated | Role-scoped KPIs, category & monthly trend aggregations |
| `GET` | `/api/requests/history` | Authenticated | Flattened audit trail of submissions and decisions |
| `GET` | `/api/requests` | Authenticated | List requests with filter, search, sort & pagination |
| `GET` | `/api/requests/:id` | Authenticated | Fetch single request detail with full history |
| `POST` | `/api/requests` | Employee / Manager | Submit a new approval request |
| `PATCH` | `/api/requests/:id/decision` | Manager | Atomically approve or reject a pending request |
| `DELETE` | `/api/requests/:id` | Owner / Manager | Withdraw a pending request |

---

## 7. Screenshots

### Manager Dashboard (`Swarlaxmi Dhamale`)
![ApproveDesk Manager Dashboard](docs/screenshots/dashboard.png)


---

## 8. Testing, Validation & Known Limitations

### Automated & Manual Verification
```bash
npm run test:server   # Runs 5 unit tests (bcrypt hashing, JSON sanitization, JWT claims, Request schema validation)
npm run build         # Verifies clean Vite production bundle
```
Manually verified in the browser against live MongoDB (`127.0.0.1/approvedesk`):
- Manager login (`Swarlaxmi Dhamale`), KPI totals (`14` total, `4` pending, `7` approved, `3` rejected), charts, and category rollups.
- Review Queue (`APR-1001` ₹5,000 office supplies request) slide-over drawer with decision comment validation.
- Request History audit trail (`24` entries across submissions, approvals, and rejections).
- Employee login (`Rohan Kulkarni`), scoped dashboard (`6` requests), and New Request form with live preview.
- Fixed ID wrapping (`APR-1001`) on narrower laptop viewports by adding `white-space: nowrap` to `.req-id`.
- Confirmed `0` console errors and `0` failed API requests across both portals.

### Known Limitations
1. **Demo self-registration**: Account signup lets users select either `employee` or `manager` so evaluators can test both roles easily. In production, manager role assignment should be restricted to an admin.
2. **Single-level approvals**: Each request goes through one manager review step; multi-stage escalation (e.g., Manager → Finance Director above ₹50,000) is not yet implemented.
3. **No file attachments / receipts**: Descriptions reference vendor quotes in text rather than uploading PDFs/images.
4. **No email notifications**: Status updates appear in-app immediately; email/Slack alerts are out of scope for v1.
5. **Local JWT storage**: Tokens are stored in `localStorage` for simplicity; a hardened deployment would use `HttpOnly`, `Secure` cookies with refresh tokens.
6. **Backend unit tests only**: Current automated tests validate models and JWT logic; adding `supertest` + in-memory MongoDB API route tests is a recommended next step.

---

## 9. AI Development Experience — Code0 VS Code Extension

> **Important before submitting:** Complete 3–5 real development activities in VS Code using the **[Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0)** and replace the placeholder entries below with your actual experience, prompts, and verification notes.

See [CODE0_USAGE.md](CODE0_USAGE.md) for the detailed log template.

| # | Development Task | How Code0 Helped | What I Independently Verified | Outcome |
| --- | --- | --- | --- | --- |
| 1 | *Implementing the approval request submission feature* | *Codeo suggested the API structure and helped write the backend code.* | *I tested the submission form and checked whether the request was correctly saved in MongoDB.* | *Successfully implemented the approval request submission feature.* |
| 2 | *: Creating the login and registration functionality.* | *: Suggested authentication logic and helped with API implementation.* | *Tested login with valid and invalid credentials.* | *Login and registration functionality working correctly.* |
| 3 | *Creating the approval request dashboard.* | *Suggested React components and helped structure the dashboard* | *Checked whether approval requests were displayed correctly.* | *- Dashboard successfully displayed approval requests.* |
| 4 | *Testing backend API routes.* | *Helped identify potential errors and suggested fixes* | *Tested API responses using Postman.* | *API routes tested and working as expected.* |
