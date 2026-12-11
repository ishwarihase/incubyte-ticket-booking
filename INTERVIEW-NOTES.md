# Interview notes

Plain notes to myself, so I can explain this app out loud without notes in front
of me. Short sentences on purpose.

## What it is, in thirty seconds

A website where people find events and book tickets for them. You make an
account, look through what is coming up, pick how many tickets you want, and
book. You can cancel while the event is still ahead. An admin can put new events
up, change them, remove them, and add seats when a show sells out.

Two parts. The part you see (the pages in the browser) and the part behind it
(the API and the database). The pages ask the API for data; the API is the only
thing that touches the database.

## How a booking actually travels

1. You press "Book tickets" and pick a number.
2. The browser sends a small message to the API: "book 2 tickets for event 5,
   here is my token".
3. The API checks the token to work out who you are.
4. It loads the event from the database.
5. It checks four things: has the event started? are there enough seats? is the
   number of tickets sane? does the event exist at all?
6. If all four pass, it takes the seats off the event, writes a booking row with
   the total price, and saves both in one go.
7. It sends the booking back, and the page shows it.

If any check fails, nothing is saved. That is the important bit: the checks
happen before anything is written, so a bad request cannot leave the seat count
wrong.

## Why Python and FastAPI

The job description names Java, Ruby on Rails and React, with Python under
"interest to learn". The assessment itself says I can pick Python, Django,
FastAPI, Node, Rails or Ruby. I picked Python with FastAPI because Python is
what I actually know, and I would rather write something I can defend line by
line than something I copied in a language I am still learning.

What I would say out loud: "The framework is not the interesting part of this
task. The interesting part is the layering, the tests and the business rules,
and those carry over to Java or Rails. FastAPI gave me typed request models and
free API docs, which let me spend my time on the rules."

## How the login works

- A password is never stored. I store a scrambled version of it, made with a
  random salt, using PBKDF2 from the Python standard library. When you log in,
  the same scramble is applied to what you typed and the two are compared.
- When the login succeeds, the API gives the browser a token: a signed piece of
  text that says "this is user 7". Signed means the server can tell if anyone
  edited it.
- The browser sends that token with every later request. The API checks the
  signature, reads the user id, and loads the user.
- The token has an expiry time in it. After that it stops working and you log in
  again.
- The secret used to sign tokens lives in an environment variable, not in the
  code. In a real deployment it is a long random string.

Why a token and not a session? The brief asked for token auth. It also means the
API does not have to remember who is logged in, which makes it easier to run
more than one copy of the server later.

## What the tests prove

70 tests, all passing, about 99% of the backend code covered. They are not
decoration: each one names a rule.

Three I would point at:

1. **A bad ticket count must not move the seats.** Book 4 tickets for an event
   with 3 seats left, get an error, then check the seats are still 3.
2. **You cannot cancel twice.** Cancel a booking, then try again: refused, and
   the seats are only given back once. Getting this wrong silently inflates the
   seat count, which is a real bug in real ticketing systems.
3. **The price is frozen when you book.** Book at 1000 rupees, the admin raises
   the price to 5000, and the booking still says 2000 for two tickets. The event
   shows the new price; the booking keeps what you agreed to.

The tests run against a real SQLite file created for the run, and they go
through the real API, not straight into the functions. So they also catch
routing mistakes, wrong status codes and validation gaps.

## The four rules most likely to be questioned

**1. "What happens if two people book the last seat at the same time?"**
Right now SQLite handles one write at a time, so the two bookings queue up and
the second one is refused for lack of seats. On PostgreSQL I would make the seat
check and the seat decrement a single conditional update, so the database itself
refuses the second one.

**2. "Why can a cancelled booking never be cancelled again?"**
Because cancelling gives the seats back. If a second cancel also gave seats back,
one booking would create seats out of nothing. So a booking that is already
cancelled is refused with a 409.

**3. "Why does the API say the event has started, when the page shows a future
time?"**
Every time is stored in UTC and sent to the browser with an explicit `+00:00`.
The page converts to IST for display. If the API ever sent a bare time, the
browser would read it as local time and every event would shift by five and a
half hours. There is a test for this.

**4. "What stops a normal user from adding an event?"**
Two dependencies in the route: one proves who you are, the other checks the
role. A normal user gets 403, a request with no token gets 401. The role is read
from the database on every request, not from the token, so demoting someone
takes effect immediately.

Two more they might ask:

**"Why is the total price stored and not calculated on the fly?"**
Because the price can change. The booking has to remember what the person
actually agreed to pay.

**"Why does deleting an event delete its bookings?"**
It is a choice, and the confirmation dialog says so. The other choice - refuse
to delete while bookings exist - is also fair. I picked the one that keeps the
admin screen predictable, and I would ask the product owner which they want.

## Where things live

- `backend/app/routers/` - the HTTP side. Paths, status codes, who is allowed.
- `backend/app/services/` - the rules. This is the file to read first if you want
  to see the business logic.
- `backend/app/repositories/` - all the database queries, one class per table.
- `backend/app/schemas/` - what a request and a response look like, and the
  validation that comes with it.
- `backend/app/core/` - passwords, tokens, the logged-in-user check, and the
  errors.
- `backend/tests/` - one file per area: auth, events, search, bookings,
  cancellation, add seats.
- `frontend/src/pages/` - the four screens.
- `frontend/src/lib/api.js` - the only file that talks to the API.

## What I would ask about the requirement

These are the questions I would put to a product owner, because the brief does
not answer them:

- Can a user hold more than one booking for the same event? Right now yes.
- Is there a limit on tickets per person per event? Right now it is 10 per
  booking, which I picked; the brief does not say.
- When an event is deleted, should its bookings disappear or should the delete be
  refused?
- Do cancelled bookings need to stay visible forever, for reporting?
- Should the seat count be reserved for a few minutes while someone is paying?
  That is where real ticketing systems get complicated.
- Are refunds involved at all, or is cancelling purely about the seat count?

## Trade-offs I chose

- SQLite, because it is a real file database and needs no server to review. The
  cost: one writer at a time.
- Layered backend rather than one big file. More files to open, but each rule has
  exactly one home, and the tests can call a service directly.
- Search includes past events, because a date-range search should mean what it
  says; the plain event list is the one that means "upcoming".
- No frontend test framework yet. The backend carries the rules, so that is where
  the tests earn their keep. I would add Vitest next.

## If they ask about AI

The commits carry a `Co-authored-by:` line wherever an assistant helped, as the
brief asks. The honest answer is in the README's "My AI Usage" section, in my own
words: I directed the work, wrote the requirements down as tests, and reviewed
what came back. The parts I had to slow down on were the ones where the code
looked right but the rule was subtly wrong.
