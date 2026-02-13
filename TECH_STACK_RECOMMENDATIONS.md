# Valsoft – Mini Library Management System  
## Tech Stack & Best Practices (Assessment)

**Approach: Frontend only, no backend, no database — dummy data.**

---

## 1. No Backend

You’re building a **frontend-only** app. All logic lives in the browser:

- **Book CRUD** → React state (or Context / Zustand)
- **Check-in / Check-out** → toggle `status` (e.g. `available` | `borrowed`) on each book
- **Search** → filter the in-memory list by title, author, etc.

**Optional:** Persist to **localStorage** so data survives refresh. Not required for the assignment, but shows a bit of polish.

---

## 2. No Database — Dummy Data

Use a **seed file** (e.g. `src/data/books.ts`) with an array of books:

```ts
// Example shape
interface Book {
  id: string;
  title: string;
  author: string;
  isbn?: string;
  year?: number;
  category?: string;
  status: 'available' | 'borrowed';
  borrowedBy?: string;   // optional, for display
  dueDate?: string;      // optional
}
```

- Start the app with 5–10 books so reviewers see content immediately.
- Add/edit/delete only updates state (and optionally localStorage). No API, no DB.

---

## 3. Frontend

| Option | Use when | Pros | Cons |
|--------|----------|------|------|
| **React + Vite** ✅ **Recommended** | You want one app, fast dev, easy deploy | Very fast, simple, one `npm run dev`, easy to deploy on Vercel/Netlify | — |
| **Next.js** | You want SSR or API routes later | Good if you add a tiny API later | More than you need for “no backend” |

**Recommendation:** **React + Vite + TypeScript**. Single SPA, no server, minimal setup. Deploy the build to **Vercel** or **Netlify** for the “live URL” bonus.

---

## 4. State & “Persistence”

| What | How |
|------|-----|
| **Books list** | React state (e.g. `useState`) or **Context API** — or **Zustand** if you like a small store. |
| **Search/filters** | Derived from state (no separate store needed). |
| **Optional persistence** | On add/edit/delete, also write to `localStorage`; on load, read from `localStorage` or fall back to dummy data. |

**Recommendation:** Start with **useState** (or one Context for “library”). Add **localStorage** only if you have time.

---

## 5. Auth / Roles (Bonus, Fake)

Without a backend you can still show **different UIs by role**:

- Store “current user” in state: e.g. `{ name: 'Alice', role: 'admin' }` or `role: 'member'`.
- A **dropdown or mock login** that switches between “Admin” and “Member”.
- **Admin:** sees Add / Edit / Delete book.
- **Member:** sees only Search, list, and Check-out / Return (no delete).

No real SSO — just a note in the README: *“Role-based UI demonstrated with a mock user switcher; no backend auth.”*

---

## 6. AI Features (Bonus, Client-Side or Mock)

Keep it simple and frontend-only:

- **Smarter search:** Use **fuzzy search** (e.g. `fuse.js`) so “Hary Potter” still finds “Harry Potter”. Feels like “AI” without an API.
- **“Similar books”:** Same category or same author — pure logic on your dummy data.
- **Optional:** If you’re okay with one API key, “Summarize this book” with OpenAI (client-side call) — mention in README.

**Recommendation:** **Fuzzy search** and/or **“Similar books” by category/author** — no backend, still creative.

---

## 7. Suggested Stack Summary

| Layer | Choice | Why |
|-------|--------|-----|
| **Backend** | None | Assessment scope; dummy data only |
| **Database** | None | Seed/dummy data in code (+ optional localStorage) |
| **Frontend** | React + Vite + TypeScript | Fast, simple, one app, easy deploy |
| **State** | useState or Context (or Zustand) | Books + UI state in memory |
| **Data** | Dummy array in `src/data/books.ts` | No API, no DB |
| **Deploy** | Vercel or Netlify (static build) | Live URL bonus |

---

## 8. Checklist vs Assignment

- [ ] **Book management:** Add, edit, delete — title, author, + metadata (ISBN, year, category).
- [ ] **Check-in / Check-out:** Toggle book status (available / borrowed); optional due date in state.
- [ ] **Search:** Filter by title, author, and at least one more (e.g. category, ISBN).
- [ ] **README:** How to run (`npm install`, `npm run dev`), plus “Live demo: [URL]” if deployed.
- [ ] **Bonus – Deploy:** One URL (Vercel/Netlify).
- [ ] **Bonus – Roles:** Mock “Admin” vs “Member” UI (no real auth).
- [ ] **Bonus – AI-style:** Fuzzy search and/or “Similar books”.
- [ ] **Bonus – Extra:** Pagination, filters, simple dashboard counts.

---

## 9. Project Structure (Frontend Only)

```
aspire/
├── README.md
├── TECH_STACK_RECOMMENDATIONS.md
├── package.json
├── vite.config.ts
├── index.html
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── data/
    │   └── books.ts          # dummy books array + Book type
    ├── components/           # BookList, BookForm, SearchBar, etc.
    ├── context/ or store/    # optional: LibraryContext or Zustand
    └── app.css
```

No `backend/` folder. One repo, one `npm run dev`.

---

## 10. Quick Wins for “Creativity” and “Usability”

- **Pagination** or “Load more” for the book list.
- **Filters:** by status (available/borrowed), category, author.
- **Due date** in state when “borrowed” (e.g. +14 days); show “Due in X days”.
- **Dashboard:** total books, borrowed count, available count.
- **Mock role switcher:** Admin vs Member with different buttons/views.
- **Responsive layout:** works on mobile.

---

**TL;DR:** **No backend, no database.** Use **React + Vite + TypeScript**, a **dummy books array** in code (optional: localStorage). Implement add/edit/delete, check-in/out, and search in state. Deploy the static build for the live URL; use a **mock role switcher** and **fuzzy/similar books** for bonus points.

Good luck with the Valsoft assessment.
