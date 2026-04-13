# COMP 3133 — Assignment 2

**Employee Management App** — Angular frontend + GraphQL API (Apollo Server) + MongoDB.

---

## Run it locally (quickest)

**1.** Clone the repo, then in a terminal at the **repo root**:

```powershell
docker compose up --build
```

Leave this running. API: **http://localhost:4000/graphql** · Health: **http://localhost:4000/health**

**2.** Open a **second** terminal:

```powershell
cd 101474651_comp3133_assignment2
npm install
npx ng serve
```

**3.** In the browser, open the URL Angular prints (usually **http://localhost:4200**). Sign up, then use **Employees** and **Search**.

> If port 4200 is busy, use the URL Angular shows (e.g. `http://localhost:13307`). The Docker backend allows localhost on any port.

---

## Repo layout

| Folder | Role |
|--------|------|
| [`backend/`](backend/) | GraphQL API |
| [`101474651_comp3133_assignment2/`](101474651_comp3133_assignment2/) | Angular app |

---

## Optional: run API without Docker

```powershell
cd backend
copy .env.example .env
npm install
npm start
```

Then still run `ng serve` from `101474651_comp3133_assignment2` as above.

---

## More docs

| Doc | Use |
|-----|-----|
| [DEPLOY.md](DEPLOY.md) | Cloud deploy, env vars, production URLs |
| [SUBMISSION_CHECKLIST.md](SUBMISSION_CHECKLIST.md) | D2L ZIP, screenshots, test account comment |

**Private repo:** add collaborator **`pritamworld`**.

---

**Course:** George Brown College · COMP 3133 Full Stack Development II · Student **101474651**
