# TicketBox - Event Ticket Booking System

> **Read this before you submit, Ishwari.** Everything below was written from the
> real build, but the **My AI Usage** section has to be in your own words. Rewrite
> it from your own memory of this session, then delete this box. The interview
> will probe that section, so it needs to sound like you, not like a report.

A full-stack ticket booking app: a FastAPI + SQLite API, a React + Tailwind
single-page frontend, and a test suite written before the code it tests.

You can register, log in, browse and search events, book a chosen number of
tickets, see your bookings and cancel them while the event is still ahead. An
administrator can add, edit and delete events and add seats when a show sells
out.

---

## Screenshots

| Sign in | Register |
|---|---|
| ![Sign in](screenshots/01-login.png) | ![Register](screenshots/02-register.png) |

**Browse upcoming events**

![Events dashboard](screenshots/03-events-dashboard.png)

| Search by name | Filter by category |
|---|---|
| ![Search results](screenshots/04-search-results.png) | ![Category filter](screenshots/05-category-filter.png) |

**Booking, with the total shown before you confirm**

![Booking dialog](screenshots/06-booking-dialog.png)

**My bookings, including a cancelled one**

![My bookings](screenshots/07-my-bookings.png)

**Admin console**

| Event list | Add / edit form | Add seats |
|---|---|---|
| ![Admin events](screenshots/08-admin-events.png) | ![Event form](screenshots/09-admin-event-form.png) | ![Add seats](screenshots/10-admin-add-seats.png) |

**On a phone**

<img src="screenshots/11-mobile-events.png" alt="Mobile events page" width="320" />

The screenshots are captured from the running app by
`frontend/scripts/capture-screenshots.mjs` (headless Chrome), not mocked up.

---

## Tech stack, and why

| Layer | Choice | Why |
|---|---|---|
| API | Python 3 + FastAPI | The assessment allows Python. FastAPI gives typed request/response models, so validation and the OpenAPI docs at `/docs` come for free, and the routes stay thin. |
| Database | SQLite, as a real file | The brief rules out in-memory storage. SQLite is a genuine file database with real SQL and transactions, and it needs no server to review the project. Swapping the URL for PostgreSQL changes one line. |
| ORM | SQLAlchemy 2.0 | Keeps SQL out of the business rules and makes the models readable. |
| Auth | JWT (HS256) + PBKDF2 password hashing | Token auth is what the brief asks for. Hashing uses the Python standard library, so there is no native build step to install. |
| Frontend | React 18 + Vite + Tailwind CSS | Required by the brief. Vite keeps the dev loop fast; Tailwind keeps the styling in the markup where it is easy to review. |
| Tests | pytest + FastAPI TestClient | Tests run against the real app and a real SQLite file, so they cover routing, validation and the database together. |

---

## How the code is organised

The backend is layered on purpose: each layer only knows about the one below it.

```
backend/
  app/
    main.py              application factory, CORS, routers, health check
    config.py            settings from environment variables
    database.py          engine, session factory, declarative base
    models.py            User, Event, Booking (SQLAlchemy)
    schemas/             request and response bodies (Pydantic)
    routers/             HTTP only: paths, status codes, dependencies
    services/            the business rules; raises domain errors, not HTTP
    repositories/        all database access for one model each
    core/
      security.py        password hashing, JWT encode/decode
      deps.py            get_current_user, require_admin
      errors.py          domain errors -> HTTP responses, in one place
      timeutils.py       naive-UTC storage, UTC-aware output
  tests/                 one file per behaviour area
  scripts/seed_demo.py   admin, demo user and eight events
```

```
frontend/
  src/
    pages/               AuthPage, EventsPage, MyBookingsPage, AdminPage
    components/          Navbar, EventCard, FilterBar, BookingModal, dialogs
    context/             AuthContext (token, user, session restore)
    lib/api.js           the only place that calls fetch
    lib/format.js        dates in IST, rupees, category styling
```

The rules that matter live in `services/`, not in the routers. A router reads the
request, calls one service method and returns the result. That is why the
business rules can be tested without going through HTTP, and why swapping the
web framework would not touch them.

---

## API reference

All paths are under `/api`. Protected routes need `Authorization: Bearer <token>`.

| Method | Path | Who | Body | Returns |
|---|---|---|---|---|
| POST | `/auth/register` | anyone | `{name, email, password}` | `201` `{access_token, token_type, user}` |
| POST | `/auth/login` | anyone | `{email, password}` | `200` same shape |
| GET | `/auth/me` | signed in | - | `200` the current user |
| GET | `/events` | signed in | - | `200` upcoming events, soonest first |
| GET | `/events/search` | signed in | query: `name, venue, category, date_from, date_to, min_price, max_price` | `200` matching events |
| GET | `/events/{id}` | signed in | - | `200` one event |
| POST | `/events` | admin | `{event_code, name, venue, category, starts_at, ticket_price, seats_available}` | `201` the event |
| PUT | `/events/{id}` | admin | any subset of the fields above | `200` the event |
| DELETE | `/events/{id}` | admin | - | `204` |
| POST | `/events/{id}/book` | signed in | `{tickets}` | `201` the booking |
| POST | `/events/{id}/add-seats` | admin | `{seats}` | `200` the event |
| GET | `/bookings/me` | signed in | - | `200` my bookings, newest first |
| POST | `/bookings/{id}/cancel` | the owner | - | `200` the cancelled booking |

Errors come back as `{"detail": "a sentence a person can read"}`. Status codes
mean: `400` a business rule said no, `401` no or bad token, `403` wrong role or
not your booking, `404` not found, `409` conflicts with an existing record
(duplicate event code, booking already cancelled), `422` the body did not
validate.

Interactive docs: <http://127.0.0.1:8000/docs>

---

## Business rules, and where they live

| Rule | Where |
|---|---|
| No two events share an event code (case-insensitive) | `services/event_service.py` |
| Tickets must be a whole number, at least 1, and no more than the seats left | `schemas/booking.py` (whole number, at least 1) and `services/booking_service.py` (seats left) |
| An invalid booking request never changes the seat count | `services/booking_service.py` - every check runs before the decrement |
| An event that has started cannot be booked | `services/booking_service.py` |
| A booking stores the price at the time it was made | `services/booking_service.py` |
| Only the owner can cancel, only before the start | `services/booking_service.py` |
| Cancelling returns the seats and cannot happen twice | `services/booking_service.py` |

---

## Running it locally

### 1. Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python -m scripts.seed_demo        # admin, demo user, eight events
uvicorn app.main:app --reload --port 8000
```

The API is on <http://127.0.0.1:8000>, the docs on
<http://127.0.0.1:8000/docs>. The database is the file `backend/ticketbox.db`,
created on first run.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The dev server proxies `/api` to the backend on
port 8000, so there is nothing to configure.

### 3. Demo accounts (created by the seed script)

| Role | Email | Password |
|---|---|---|
| Admin | `admin@ticketbox.dev` | `Admin@12345` |
| User | `ravi@example.com` | `User@12345` |

Registering a new account always creates a normal user. Admins come from the
seed script, not from the public registration form, which is deliberate: a
registration endpoint that can grant itself admin rights is a security hole.

### 4. Tests

```bash
cd backend
python -m pytest -v
```

70 tests, 99% line coverage of `backend/app`. The full run is in
[`TEST-REPORT.md`](TEST-REPORT.md).

### 5. Regenerating the screenshots (optional)

```bash
cd frontend
VITE_API_BASE_URL=http://127.0.0.1:8000 npm run build
npm run preview                    # serves the build on port 4173
node scripts/capture-screenshots.mjs
```

Needs the backend running and Chrome installed.

---

## Test-driven development

Each feature was written test first, in this order:

1. Write the test file for the behaviour.
2. Run it and watch it fail (`test: ...` commit).
3. Write the smallest implementation that makes it pass (`feat: ...` commit).
4. Tidy up once it is green (`refactor: ...` commit).

`git log --oneline` reads as that story, and the messages say what changed and
why, not just "update".

```
test: add failing tests for booking tickets
feat: implement ticket booking and the caller's booking list
test: add failing tests for cancelling a booking
feat: implement booking cancellation with a seat refund
test: add failing tests for the admin add-seats endpoint
feat: implement the admin add-seats endpoint
refactor: give "too late to change a booking" a single home
```

The suite covers the happy path and the edges that actually break things: a
second cancel that must not refund twice, a stranger cancelling someone else's
booking, a past event, a sold-out event, a duplicate event code in a different
letter case, and the "seats must not move" rule for every invalid ticket count.

Continuous integration is in [`.github/workflows/ci.yml`](.github/workflows/ci.yml):
it installs both sides, runs the test suite and builds the frontend on every
push and pull request.

---

## Design decisions and trade-offs

- **Money is stored as `NUMERIC(10, 2)` and handled as `Decimal` in the service**,
  so a total is never a floating-point guess. It is serialised as a JSON number
  because that is what a browser wants.
- **All times are stored as naive UTC** and returned with an explicit `+00:00`,
  because SQLite has no timezone type and a browser will happily read a bare
  timestamp as local time. The UI formats them in IST.
- **Search returns past events too**, because searching by date range should mean
  what it says. The plain `/events` list is the one that means "upcoming".
- **Deleting an event deletes its bookings**, and the confirm dialog says so. The
  alternative - refusing the delete while bookings exist - is also defensible;
  I chose the one that keeps the admin screen predictable.
- **SQLite serialises writes**, which is enough for this kata. Under real
  concurrent load the seat decrement would need `SELECT ... FOR UPDATE` on
  PostgreSQL, or a check-and-set update, to avoid two bookings racing for the
  last seat.

---

## My AI Usage

> Rewrite this section in your own words before submitting. Keep the facts, use
> your own voice, and be ready to talk through any line of it.

**Which tool.** I used Instinct, an AI assistant I run on WhatsApp, for this
build, and I marked every commit it helped with a `Co-authored-by:` trailer as
the brief requires.

**How I used it.**

- I gave it the brief first and asked it to plan the layers before writing code,
  so the structure came before the features.
- I asked for the tests before the implementation, commit by commit, so the
  history shows a real red-green-refactor loop rather than one large commit.
- It wrote the FastAPI routes, the services, the repositories and the React
  screens; I reviewed what each commit contained and pushed back where the
  behaviour was wrong or the wording was unclear.
- It also wrote the README, the interview notes and the screenshot script, which
  is exactly why the interview notes are in plain language: I need to be able to
  explain every part of this without the assistant in the room.

**How it changed my workflow.** It removed the typing, not the thinking. Writing
the test first and making the assistant satisfy it kept me in control of the
behaviour: when a rule was wrong, the failing test said so in one line. The
places I had to slow down were the ones where the code looked fine but the rule
was subtly off - cancelling twice, seats moving on an invalid request, a
timezone that quietly shifted an event by five and a half hours.

---

## What I would do next

- Frontend unit tests for the formatting and API error handling, so the CI job
  covers both sides of the app.
- Pagination on the events list, which matters as soon as there are hundreds of
  events.
- A check-and-set seat update, so two people booking the last seat at the same
  moment cannot both win.
- A deployed demo. It needs a host that can run both a Python process and a
  static build, which I did not set up for this submission.
