# Code0 VS Code Extension Usage Log

> **Before submitting to Frigga Cloud Labs:** Open this project in VS Code with **[Code0 (`frigga.code0`)](https://marketplace.visualstudio.com/items?itemName=frigga.code0)** installed, perform **3–5 real activities** yourself, and update this file and Section 9 of `README.md` with honest notes from your sessions.

## Suggested Real Tasks to Run with Code0 in VS Code
1. **Codebase Understanding & Architecture Review**: Ask Code0 to trace the request lifecycle from `SubmitRequestPage.jsx` → `client/src/api/client.js` → `server/src/routes/requests.js` → MongoDB `Request` model and summarize any edge cases.
2. **Feature Enhancement**: Use Code0 to add a small, practical improvement — e.g. a **"Download CSV"** button on `RequestsPage.jsx` or showing a warning when an employee leaves the description under 10 characters before submit.
3. **API Validation & Error Handling Audit**: Ask Code0 to review `server/src/routes/requests.js` and `server/src/middleware/auth.js` for edge cases (missing fields, invalid ObjectIds, unauthorized cross-user reads, concurrent approvals).
4. **Testing**: Use Code0 to add tests in `server/tests/` covering `getNextRequestNumber` or edge cases for `Request` amount/priority validation and `User` email validation.
5. **Debugging / Refactoring**: Use Code0 to inspect and refactor repeated table/status rendering or fix a UI polish issue you notice while testing the app.

---

## Completed Code0 Activities Log

### Activity 1: *[Title]*
- **File(s):** `path/to/file`
- **How Code0 helped:** *[Explain what Code0 suggested or generated]*
- **What I independently verified:** *[Explain how you tested, read, or adjusted the suggestion]*
- **Final outcome:** *[Summarize the result]*

### Activity 2: *[Title]*
- **File(s):** `path/to/file`
- **How Code0 helped:** *[Explain what Code0 suggested or generated]*
- **What I independently verified:** *[Explain how you tested, read, or adjusted the suggestion]*
- **Final outcome:** *[Summarize the result]*

### Activity 3: *[Title]*
- **File(s):** `path/to/file`
- **How Code0 helped:** *[Explain what Code0 suggested or generated]*
- **What I independently verified:** *[Explain how you tested, read, or adjusted the suggestion]*
- **Final outcome:** *[Summarize the result]*
