# Test report

The backend test suite, run with `pytest` from the `backend/` directory.

| | |
|---|---|
| Date of this run | 11 December 2026 |
| Command | `python -m pytest -v --cov=app --cov-report=term-missing` |
| Result | `======================== 70 passed, 2 warnings in 7.98s ========================` |
| Backend line coverage | `99%` across `backend/app` |
| Test files | `test_auth.py`, `test_events.py`, `test_event_search.py`, `test_bookings.py`, `test_cancellation.py`, `test_add_seats.py` |

Every test drives the real FastAPI app through `TestClient`, against a real
SQLite file created for the run (see `backend/tests/conftest.py`). There are no
mocks of the database, the services or the repositories, so the tests exercise
the same code path a browser hits.

## What the suite proves

| Area | Behaviour under test |
|---|---|
| Registration | A new account gets a token; the password is stored only as a PBKDF2 hash and never returned |
| Login | Right credentials get a token, wrong password and unknown email fail the same way |
| Tokens | A protected route rejects a missing or garbage token with 401 |
| Event management | Admin-only create, update, delete; 403 for a normal user; 404 for a missing id |
| Unique event code | A duplicate code is rejected on create and on update, regardless of letter case |
| Event listing | Only upcoming events, sorted by start time |
| Search | Each filter the brief lists (name, venue, category, date range, price range) plus combinations |
| Booking | Seat count decreases, total price is stored at booking time, and invalid ticket counts leave seats untouched |
| Past events | An event that has started cannot be booked or cancelled |
| Cancellation | Owner only, before the start, refunds the seats, and a second cancel is refused without refunding twice |
| Add seats | Admin only, and a sold-out event becomes bookable again |

## Full output

```text
============================= test session starts ==============================
platform linux -- Python 3.10.12, pytest-9.2.0, pluggy-1.7.0
rootdir: /home/sandbox/incubyte-ticket-booking/backend
configfile: pytest.ini
testpaths: tests
plugins: anyio-4.16.0, cov-7.1.0
collected 70 items

tests/test_add_seats.py ......                                           [  8%]
tests/test_auth.py ...........                                           [ 24%]
tests/test_bookings.py ..............                                    [ 44%]
tests/test_cancellation.py ........                                      [ 55%]
tests/test_event_search.py .........                                     [ 68%]
tests/test_events.py ......................                              [100%]

=============================== warnings summary ===============================
../.venv/lib/python3.10/site-packages/fastapi/telemetry/_api.py:10
  /home/sandbox/incubyte-ticket-booking/.venv/lib/python3.10/site-packages/fastapi/telemetry/_api.py:10: DeprecationWarning: The opentelemetry._logs module is deprecated since version 1.46.0 and will be removed in a future release. Use opentelemetry.logs instead.
    from opentelemetry._logs import Logger, LoggerProvider, SeverityNumber

../.venv/lib/python3.10/site-packages/fastapi/testclient.py:1
  /home/sandbox/incubyte-ticket-booking/.venv/lib/python3.10/site-packages/fastapi/testclient.py:1: StarletteDeprecationWarning: Using `httpx` with `starlette.testclient` is deprecated; install `httpx2` instead.
    from starlette.testclient import TestClient as TestClient  # noqa

-- Docs: https://docs.pytest.org/en/stable/how-to/capture-warnings.html
================================ tests coverage ================================
_______________ coverage: platform linux, python 3.10.12-final-0 _______________

Name                                     Stmts   Miss  Cover   Missing
----------------------------------------------------------------------
app/__init__.py                              0      0   100%
app/config.py                               19      0   100%
app/core/__init__.py                         0      0   100%
app/core/deps.py                            27      1    96%   34
app/core/errors.py                          28      0   100%
app/core/security.py                        33      3    91%   45, 49-50
app/core/timeutils.py                       11      1    91%   23
app/database.py                             20      1    95%   26
app/main.py                                 24      1    96%   44
app/models.py                               63      0   100%
app/repositories/__init__.py                 0      0   100%
app/repositories/booking_repository.py      21      0   100%
app/repositories/event_repository.py        48      0   100%
app/repositories/user_repository.py         17      0   100%
app/routers/__init__.py                      0      0   100%
app/routers/auth.py                         18      0   100%
app/routers/bookings.py                     15      0   100%
app/routers/events.py                       38      0   100%
app/schemas/__init__.py                      0      0   100%
app/schemas/auth.py                         19      0   100%
app/schemas/booking.py                      16      0   100%
app/schemas/common.py                        8      0   100%
app/schemas/event.py                        69      1    99%   73
app/services/__init__.py                     0      0   100%
app/services/auth_service.py                24      0   100%
app/services/booking_service.py             46      0   100%
app/services/event_service.py               42      0   100%
----------------------------------------------------------------------
TOTAL                                      606      8    99%
======================== 70 passed, 2 warnings in 7.98s ========================
```
