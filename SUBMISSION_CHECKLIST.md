# D2L submission checklist (Assignment 2)

Use this with the course dropbox instructions.

## A — Source ZIP

- [ ] Delete **all** `node_modules` folders (`backend/node_modules`, `101474651_comp3133_assignment2/node_modules`).
- [ ] Optional: delete `101474651_comp3133_assignment2/dist` to reduce size (rebuild after grading if needed).
- [ ] Zip the project folder so the archive is named **`101474651_comp3133_assig2.zip`** (course format `studentId_comp3133_assig2`).
- [ ] Or run from repo root: `powershell -ExecutionPolicy Bypass -File scripts/package-d2l-submission.ps1`

## B — Submission comment (test credentials)

After deploying and running `npm run seed:test-user` against **production** MongoDB (see [DEPLOY.md](DEPLOY.md)), paste in the D2L **comment**:

```text
Test login:
Username: demo_instructor
Password: DemoPass123!
```

(If you changed `SEED_USERNAME` / `SEED_PASSWORD`, paste those values instead.)

## C — One documentation file (PDF or Word)

Single titled document including:

1. **MongoDB** — 1 screenshot showing `users` / `employees` collections or sample documents.
2. **Postman** — 5–8 screenshots: signup, login, `me`, employees list, addEmployee, updateEmployee, deleteEmployee, searchEmployees (include URL + body + response where helpful).
3. **Frontend** — 5–8 screenshots: login, signup, employee list, add (with validation if shown), view, update, delete confirmation/result.
4. **Search** — 2–3 screenshots: search form, results table, optional empty state.

## D — GitHub

- [ ] Repo link submitted; **if private**, collaborator **`pritamworld`** invited.
- [ ] README shows **live backend** and **live frontend** URLs (update root [README.md](README.md)).

## Links to paste (fill after deploy)

- GitHub: `https://github.com/...`
- Backend: `https://...`
- Frontend: `https://...`
