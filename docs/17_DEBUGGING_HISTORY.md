# DEBUGGING HISTORY

## 401 UNAUTHORIZED

Problem:
Authentication failed repeatedly.

Cause:
Wrong credentials and backend auth mismatch.

Fix:
Correct Prisma user + JWT setup.

---

## BACKEND CONNECTION FAILURE

Problem:
ECONNREFUSED localhost:4000

Cause:
Backend server not running.

Fix:
Run NestJS backend correctly.

---

## WRONG API PORT

Problem:
Frontend hit localhost:3000 instead of backend.

Cause:
Incorrect axios baseURL.

Fix:
Changed API URL to localhost:4000.

---

## projects.map is not a function

Cause:
Frontend received HTML instead of API JSON.

Reason:
Frontend calling itself instead of backend.

Fix:
Correct backend API URL.

---

## DIALOG TITLE ERROR

Problem:
DialogContent requires DialogTitle.

Fix:
Always include DialogTitle in dialogs.

---

## NEXT.JS PAGE EXPORT ERROR

Problem:
Default export is not a React Component.

Fix:
Ensure page exports valid component.

---

## NETWORK ERROR

Cause:
Backend unavailable.

Fix:
Restart backend server.

---

## LESSON LEARNED

Frontend/backend port separation is critical.

Frontend:
localhost:3000

Backend:
localhost:4000

---

## LAST UPDATED
2026-05-28 02:32:00
