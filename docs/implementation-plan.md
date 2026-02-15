# CoachOwl Implementation Plan

Private tutoring management SaaS platform.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + TypeScript |
| Styling | Tailwind CSS v4 + shadcn/ui-style components |
| Backend | Express + TypeScript |
| Database | PostgreSQL 16 + Prisma ORM |
| Auth | Clerk |
| Monorepo | npm workspaces (`/server` + `/client`) |

---

## Project Structure

```
coachowl/
├── package.json                    # workspace root
├── .gitignore
├── docs/
│   └── implementation-plan.md
├── server/
│   ├── prisma/schema.prisma        # 15 models, 8 enums
│   ├── src/
│   │   ├── index.ts                # Express app entry
│   │   ├── middleware/
│   │   │   ├── auth.ts             # Clerk middleware + loadUser + requireRole
│   │   │   ├── error-handler.ts    # AppError class + error middleware
│   │   │   └── validate.ts         # Body validation helper
│   │   ├── routes/
│   │   │   ├── webhooks.ts         # POST /api/webhooks/clerk
│   │   │   ├── users.ts            # GET/PUT /api/users/me, POST complete-onboarding
│   │   │   ├── students.ts         # CRUD + tags
│   │   │   ├── courses.ts          # CRUD
│   │   │   ├── availability.ts     # GET/PUT
│   │   │   ├── lessons.ts          # CRUD + recurring + attendance + notes
│   │   │   ├── bookings.ts         # Public + protected booking routes
│   │   │   ├── packages.ts         # Templates + student packages
│   │   │   └── payments.ts         # CRUD + revenue reports
│   │   ├── controllers/            # 9 controller files (business logic)
│   │   └── lib/
│   │       └── prisma.ts           # Prisma client singleton
│   ├── .env / .env.example
│   ├── package.json
│   └── tsconfig.json
├── client/
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx                 # Routes + ClerkProvider
│   │   ├── layouts/
│   │   │   └── DashboardLayout.tsx # Sidebar + responsive header
│   │   ├── pages/
│   │   │   ├── Onboarding.tsx      # Role selection + profile setup
│   │   │   ├── Dashboard.tsx       # Stats cards
│   │   │   ├── Students.tsx        # List + search + add dialog
│   │   │   ├── StudentDetail.tsx   # Profile + tags + packages + lesson history
│   │   │   ├── Courses.tsx         # CRUD with dialogs
│   │   │   ├── Availability.tsx    # Weekly time slot editor
│   │   │   ├── CalendarPage.tsx    # Week/Month views + create lesson dialog
│   │   │   ├── Bookings.tsx        # Approve/reject/cancel workflow
│   │   │   ├── Attendance.tsx      # Mark attendance + lesson notes
│   │   │   ├── Packages.tsx        # Package templates
│   │   │   ├── Payments.tsx        # Payment list + revenue breakdown
│   │   │   ├── Settings.tsx        # Profile + booking settings
│   │   │   └── PublicBooking.tsx   # Public booking page (no auth)
│   │   ├── components/ui/          # 8 base components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── label.tsx
│   │   │   ├── textarea.tsx
│   │   │   └── select.tsx
│   │   ├── hooks/                  # (ready for custom hooks)
│   │   ├── lib/
│   │   │   ├── api.ts              # Typed fetch wrapper (get/post/put/delete)
│   │   │   └── utils.ts            # cn() utility
│   │   └── types/                  # (ready for shared types)
│   ├── .env.example
│   ├── vite.config.ts              # Tailwind plugin + path alias + API proxy
│   ├── package.json
│   └── tsconfig.app.json           # With @/ path alias
```

---

## Database Schema (Prisma Models)

| Model | Description |
|-------|-------------|
| `User` | Core user, linked to Clerk via `clerkId`. Has role (TUTOR/STUDENT) |
| `TutorProfile` | Bio, slug (for public booking URL), specialties |
| `StudentProfile` | Student-side user profile |
| `Student` | CRM record — a tutor's student (may or may not have a User account) |
| `Tag` | Tags for categorizing students, scoped per tutor |
| `StudentTag` | Many-to-many join table |
| `Course` | Course type template (name, duration, price, location, color) |
| `Availability` | Weekly recurring time slots (dayOfWeek + startTime/endTime) |
| `Lesson` | A scheduled lesson instance with start/end time, status |
| `LessonAttendee` | Student attendance per lesson (PENDING/PRESENT/ABSENT/LATE) |
| `LessonNote` | Post-lesson notes (rich text content) |
| `Attachment` | File attachments on lesson notes |
| `Booking` | Booking request from student/guest, with approval workflow |
| `BookingSetting` | Per-tutor booking configuration |
| `PackageTemplate` | Lesson package definition (N lessons, price, validity) |
| `StudentPackage` | Assigned package instance with usage tracking |
| `Payment` | Payment records with revenue reporting |

---

## Implementation Phases

### Phase 0: Project Scaffolding

- [x] Initialize monorepo with npm workspaces (`package.json` at root)
- [x] Set up server: Express + TypeScript + `ts-node-dev`
- [x] Set up client: Vite + React + TypeScript (via `create vite`)
- [x] Configure Tailwind CSS v4 (`@tailwindcss/vite` plugin + theme tokens)
- [x] Create shadcn/ui-style base components (Button, Input, Card, Dialog, Badge, Label, Textarea, Select)
- [x] Configure Prisma + PostgreSQL connection
- [x] Write full Prisma schema (15 models, 8 enums)
- [x] Configure Clerk middleware on server (`clerkMiddleware` + `loadUser`)
- [x] Configure ClerkProvider on client (with routing)
- [x] Configure CORS, JSON body parser, error handler middleware
- [x] Set up Vite proxy (`/api` -> `localhost:3001`)
- [x] Install all dependencies (`npm install`)
- [x] Generate Prisma client
- [x] Provision PostgreSQL database (`coachowl`)
- [x] Push Prisma schema to database (17 tables created)
- [x] TypeScript type-checks pass (both server and client)

### Phase 1: Authentication & User System

**Backend API:**
- [x] `POST /api/webhooks/clerk` — Clerk webhook to sync users to database (svix signature verification)
- [x] `GET /api/users/me` — Get current user profile (auto-creates if missing)
- [x] `PUT /api/users/me` — Update profile (firstName, lastName, phone, timezone)
- [x] `POST /api/users/me/complete-onboarding` — Set role (TUTOR/STUDENT), create profile, mark onboarded

**Frontend Pages:**
- [x] Sign In / Sign Up pages (Clerk `<SignIn>` / `<SignUp>` components, path routing)
- [x] Onboarding page — role selection cards (Tutor/Student), name + phone form
- [x] Landing page — hero section with CTA
- [x] Dashboard layout — responsive sidebar with 10 nav items, mobile hamburger menu, UserButton
- [x] Protected route wrapper (`<SignedIn>` / `<RedirectToSignIn>`)

### Phase 2: Student Management (CRM)

**Backend API:**
- [x] `GET /api/students` — List with search, tag filter, pagination
- [x] `POST /api/students` — Create student with optional tags (auto-upsert tags)
- [x] `GET /api/students/:id` — Detail with lesson history, packages
- [x] `PUT /api/students/:id` — Update student info
- [x] `DELETE /api/students/:id` — Soft delete (archive)
- [x] `POST /api/students/:id/tags` — Add tag (upsert tag + student-tag)
- [x] `DELETE /api/students/:id/tags/:tagId` — Remove tag

**Frontend Pages:**
- [x] Student list page — card grid, search input, empty state
- [x] Add student dialog — form with firstName, lastName, email, phone, notes
- [x] Student detail page — editable profile, tag management (add/remove), lesson history sidebar, package balance sidebar

### Phase 3: Course Types & Scheduling

**Backend API:**
- [x] `GET /api/courses` — List active courses for tutor
- [x] `POST /api/courses` — Create course type (name, duration, price, maxStudents, locationType, color)
- [x] `PUT /api/courses/:id` — Update course
- [x] `DELETE /api/courses/:id` — Soft delete (set `active: false`)
- [x] `GET /api/availability` — Get tutor's weekly availability slots
- [x] `PUT /api/availability` — Batch replace availability slots

**Frontend Pages:**
- [x] Course type management page — card grid with color indicators, edit/delete, create dialog
- [x] Availability settings page — per-day time slot editor, add/remove slots, save button

### Phase 4: Calendar & Lesson Instances

**Backend API:**
- [x] `GET /api/lessons?start=&end=` — List lessons in date range (includes course, attendees, notes)
- [x] `POST /api/lessons` — Create single lesson (with title, course, time, students)
- [x] `PUT /api/lessons/:id` — Update lesson (time, location, status)
- [x] `DELETE /api/lessons/:id` — Cancel lesson (set status CANCELLED)
- [x] `POST /api/lessons/recurring` — Create N weekly recurring lessons (shared `recurringId`)
- [x] `GET /api/lessons/:id/conflicts` — Detect time-overlapping lessons

**Frontend Pages:**
- [x] Calendar page — Week view (7-day grid with lesson cards) + Month view (date grid with lesson pills)
- [x] Navigation: prev/next week/month, view toggle
- [x] Create lesson dialog — title, course select, datetime pickers, multi-student select

### Phase 5: Booking System

**Backend API:**
- [x] `GET /api/booking/:tutorSlug/public` — Public: tutor info, availability, courses, welcome message
- [x] `POST /api/booking/:tutorSlug/public` — Public: submit booking request
- [x] `GET /api/bookings` — Tutor: list bookings (filterable by status)
- [x] `PUT /api/bookings/:id/approve` — Approve booking
- [x] `PUT /api/bookings/:id/reject` — Reject booking
- [x] `PUT /api/bookings/:id/cancel` — Cancel booking
- [x] `PUT /api/bookings/:id/reschedule` — Reschedule (update times, reset to PENDING)
- [x] `GET /api/bookings/settings` — Get booking settings (auto-create if missing)
- [x] `PUT /api/bookings/settings` — Update booking settings

**Frontend Pages:**
- [x] Public booking page (`/book/:tutorSlug`) — tutor bio, availability display, course list, booking form (no auth required)
- [x] Booking success confirmation
- [x] Booking management page — status filter tabs (All/Pending/Approved/Cancelled), approve/reject/cancel actions
- [x] Booking settings (in Settings page) — require approval toggle, cancellation hours, booking link slug, welcome message

### Phase 6: Attendance & Lesson Notes

**Backend API:**
- [x] `PUT /api/lessons/:id/attendance` — Batch update attendance status per attendee
- [x] `POST /api/lessons/:id/notes` — Add lesson note
- [x] `PUT /api/lessons/:id/notes/:noteId` — Edit note
- [x] `DELETE /api/lessons/:id/notes/:noteId` — Delete note

**Frontend Pages:**
- [x] Attendance page — recent lessons list, per-student attendance badges (PENDING/PRESENT/ABSENT/LATE), click to toggle
- [x] Lesson notes section — add/delete notes per lesson, textarea with add button

**Not yet implemented:**
- [ ] `POST /api/notes/:id/attachments` — file upload for lesson note attachments
- [ ] Rich text editor for notes (currently plain text)

### Phase 7: Packages & Payments

**Backend API:**
- [x] `GET /api/packages` — List active package templates
- [x] `POST /api/packages` — Create package template (name, totalLessons, price, validDays)
- [x] `POST /api/packages/students/:studentId` — Assign package to student
- [x] `GET /api/packages/students/:studentId` — Get student's packages
- [x] `PUT /api/packages/:id/deduct` — Deduct 1 lesson (with balance + expiry validation)
- [x] `GET /api/payments` — List payments (filterable by date range)
- [x] `POST /api/payments` — Record manual payment
- [x] `GET /api/payments/reports/revenue` — Revenue report (grouped by day/week/month)

**Frontend Pages:**
- [x] Package template management page — card grid, create dialog (name, lessons, price, validity)
- [x] Student packages display (in student detail page sidebar)
- [x] Payment list page — revenue summary cards (total revenue, total payments), monthly breakdown, payment history
- [x] Record payment dialog — amount, description, date

---

## Remaining Work / Future Enhancements

### Must-do before launch
- [ ] Add Clerk API keys to `.env` files (server: `CLERK_SECRET_KEY`, `CLERK_WEBHOOK_SECRET`; client: `VITE_CLERK_PUBLISHABLE_KEY`)
- [ ] Set up Clerk webhook endpoint in Clerk dashboard (pointing to `/api/webhooks/clerk`)
- [ ] End-to-end testing of auth flow (sign up -> onboarding -> dashboard)

### Nice-to-have improvements
- [ ] File upload support for lesson note attachments (S3/Cloudflare R2)
- [ ] Rich text editor for lesson notes (TipTap or Lexical)
- [ ] Email notifications for bookings (approve/reject/reminder)
- [ ] Auto-deduct lesson from package after marking attendance
- [ ] Student-facing portal (view upcoming lessons, booking history)
- [ ] Recurring lesson editing (edit all future / only this one)
- [ ] Export data (CSV/PDF for payments, student list)
- [ ] Dark mode theme
- [ ] i18n / multi-language support
- [ ] Mobile app (React Native)

---

## Dev Auth Mode

A fake Clerk implementation is included so the app runs without any Clerk API keys.

**How it works:**
- **Server** (`server/src/lib/dev-auth.ts`): When `CLERK_SECRET_KEY` is missing or placeholder, a fake middleware injects `auth.userId = "dev_user_001"` on every request. A dev user ("Dev Tutor") is auto-seeded into the database on startup.
- **Client** (`client/src/lib/fake-clerk.tsx`): Drop-in replacements for `ClerkProvider`, `SignedIn`, `SignedOut`, `useUser`, `UserButton`, etc. The user is always "signed in" as Dev Tutor.
- **Shim** (`client/src/lib/clerk.tsx`): All client code imports from `@/lib/clerk` instead of `@clerk/clerk-react`. To switch to real Clerk, change the re-exports in this one file.

**Dev mode activates when:**
- Server: `CLERK_SECRET_KEY` is unset or equals `"sk_test_..."`
- Client: No `VITE_CLERK_PUBLISHABLE_KEY` env var is needed

**To switch to real Clerk later:**
1. Set `CLERK_SECRET_KEY` and `CLERK_WEBHOOK_SECRET` in `server/.env`
2. Set `VITE_CLERK_PUBLISHABLE_KEY` in `client/.env`
3. Edit `client/src/lib/clerk.tsx` — change imports from `./fake-clerk` to `@clerk/clerk-react`

---

## How to Run

```bash
# 1. Start PostgreSQL (already running via brew)
brew services start postgresql@16

# 2. Create database (already done)
/usr/local/opt/postgresql@16/bin/psql -U qiuyuanyin -d postgres -c "CREATE DATABASE coachowl;"

# 3. Push schema to database (already done)
cd server && npx prisma db push

# 4. No Clerk keys needed! Dev auth mode is active by default.
#    (To use real Clerk later, see "Dev Auth Mode" section above)

# 5. Start dev servers
npm run dev          # starts both server (3001) and client (5173)
# OR individually:
npm run dev:server   # server only
npm run dev:client   # client only

# 6. Open browser
open http://localhost:5173

# 7. Inspect database
cd server && npx prisma studio
```

---

*Generated: 2026-02-14*
