<div align="center">

# Gloaming

**A watch queue that knows how long it takes.**

Line up the series, seasons, anime, and films you mean to watch, see exactly when you will finish them,
and plan any free hour episode by episode.

[![Version](https://img.shields.io/badge/version-0.3.1-efb46f)](https://github.com/WaltzForLovers/Gloaming/tree/v0.3.1)
[![test](https://github.com/WaltzForLovers/Gloaming/actions/workflows/test.yml/badge.svg)](https://github.com/WaltzForLovers/Gloaming/actions/workflows/test.yml)
![Go](https://img.shields.io/badge/Go-1.25-00ADD8?logo=go&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![Kafka](https://img.shields.io/badge/Kafka-3.8-231F20?logo=apachekafka&logoColor=white)
![Vanilla JS](https://img.shields.io/badge/frontend-vanilla%20JS-F7DF1E?logo=javascript&logoColor=black)

<img src="docs/screenshots/queue.jpg" alt="The queue with a plan for today in version 0.2.0" width="760">

<sub>Archive preview from 0.2.0. Version 0.3.1 gives the queue and schedule a clearer flow.</sub>

</div>

---

## Contents

- [Why Gloaming](#why-gloaming)
- [Features](#features)
- [Versions](#versions)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [API](#api)
- [Project layout](#project-layout)
- [Roadmap](#roadmap)
- [Data sources](#data-sources)

## Why Gloaming

Most watchlists answer *what* you want to watch. Gloaming answers *when*.

Every title in the queue carries its real runtime, episode by episode. Tell Gloaming how long you
usually watch, and it shows the day the current season ends and the day the whole queue ends. Tell it
how much free time you have, morning, afternoon, or night, and it lays it out: which episodes, in what
order, and at what time each one starts.

## Features

### Queue and finish dates

- **One queue for everything.** Series are queued by season, films and anime seasons as single titles.
  Add one season or the whole series in order.
- **Real time left.** Each row shows the time and episodes left, a progress bar for the season, and the
  next episode with a one-click **Watched**.
- **Finish dates.** With your weekly schedule, the queue shows when the current season ends and when the
  whole queue ends.
- **Reorder freely.** Drag rows, or use the row menu: *Move up, Move down, Move to top, Move to bottom,
  Mark season watched, Remove*. Removing can be undone.

### Plan your free time

- **Hours and minutes, not arithmetic.** Enter your free time in hours and minutes or pick a preset:
  30 min, 1 hr, 1.5 hr, 2 hr, 3 hr. It starts from today’s scheduled time.
- **Episode by episode.** Pick when you start, now or any half hour in the next day, and the plan lists
  every episode with its start time, for example *9:00 PM → 10:41 PM*, with a bar split per episode.
- **Smart hints.** If the next episode does not fit, Gloaming says how much longer you would need and
  offers *Stay 21 min longer*. If time is left, it offers a short episode from later in the queue
  without breaking its order.
- **One tap afterwards.** *Mark as watched* marks every planned episode, and they count in your stats
  as real watching.
- **Weekly schedule.** Set a different viewing budget for each day, including days off.
  View the next seven days or apply a one-day exception to today’s forecast. Episodes stay whole;
  an episode that exceeds every available budget gets a day of its own.

### Search and catalog

- **Three catalogs at once.** Series from TVMaze, films from Wikidata, anime from AniList, merged into
  one list without duplicates.
- **Filter and sort.** Narrow results by genre and sort by relevance, rating, newest, or shortest.
- **Title pages.** Synopsis, a poster for every season, and a season picker that opens on the first
  season you have not finished. Tick the circle next to an episode, or anywhere on its row, to mark it;
  *Watched up to here* and *Season watched* mark many at once.
- **Your own cards.** If the catalog has no match, save your own title with year, episode count, and
  minutes per episode.

### Recommendations

- **For you.** Search shows picks ranked by the genres they share with your queue, each with a reason
  such as *Like "Tokyo Ghoul"*. **Show more** expands the grid without replacing earlier picks.
- **Browse by genre.** Drama, Comedy, Action, Crime, Anime and more, each pulling the most popular
  films from Wikidata, anime from AniList, and series from the catalog, interleaved.
- **Random starters.** The search page suggests four fresh titles on every visit.

### Profile and stats

| Tab | What you see |
| --- | --- |
| **Overview** | This week against your plan, streak of days in a row, total watched, finished seasons and films, a watching-time chart for 7 days, 30 days, or 12 weeks, and a forecast from your real pace next to the plan. |
| **Activity** | A year heatmap of the days you watched and recent episodes with undo. Episodes from one sitting are grouped. |
| **Taste** | How your time splits between series, anime, and films, favorite genres, and your most watched titles. |
| **Shelf** | Every season and film you have finished. |

Seasons marked all at once count as *caught up*, so a single click never inflates one day.

### Settings and account

- **Appearance and language.** Choose a dark or light theme and switch the interface between English,
  Russian, French, German, Italian, Spanish, Polish, Korean, and Japanese. The choice stays on this device
  in Settings after sign-in. Catalog titles and descriptions retain their original source language.
- **Sign up in seconds.** Just a login and a password, entered twice. An email address is optional and
  can be added later in Settings for letters and password resets.
- **Account.** A display name separate from the login you sign in with.
- **Password.** Change it with the current password; other devices are signed out.
- **Sessions.** Every signed-in device, with sign-out for one or all of them.
- **Your data.** Export the queue and the full watch history as JSON, or delete the account.
- **Password reset by email**, a welcome letter, and a **Thursday letter** on the day the current
  season ends.

### Under the hood

- Catalog responses cached in Redis for twelve hours; posters copied to the server.
- Sign-in, registration, password reset, and search rate-limited through Redis.
- Watch events published to Kafka; consumers update the pace, the picks, and the letters.
- Popular genre shelves warmed in the background on start.
- HTTPS through Caddy, `Secure` session cookies on HTTPS, Prometheus metrics on `/metrics`.
- Every page also works without Redis and Kafka: the app falls back to in-process work.

## Versions

| Version | Highlights | Gallery |
| --- | --- | --- |
| [0.3.1](https://github.com/WaltzForLovers/Gloaming/tree/v0.3.1) | Clearer first-use flow, queue before planning, and direct editing of a calendar day. | — |
| [0.3.0](https://github.com/WaltzForLovers/Gloaming/tree/v0.3.0) | Compact calendar and schedule editor, recommendations in Search with type filters and Show more, light theme, and nine interface languages. | — |
| [0.2.0](https://github.com/WaltzForLovers/Gloaming/tree/v0.2.0) | Weekly schedule with days off and a one-day exception, matching finish dates, a redesigned Today screen, and a new identity and recommendation shelf. | [0.2.0 screenshots](#screenshots) |
| [0.1.0](https://github.com/WaltzForLovers/Gloaming/tree/v0.1.0) | Historical baseline with a single daily budget, the original queue, and watch statistics. | [Original screenshots](https://github.com/WaltzForLovers/Gloaming/tree/v0.1.0#screenshots) |

See the [changelog](CHANGELOG.md) for version history. Run `go run ./cmd/queue --version` to print the version of the local build.

## Screenshots

Archived screenshots of Gloaming 0.2.0 running on a separate demo account.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/week.jpg" alt="The week plan"><br><sub><b>This week.</b> The queue laid out by day.</sub></td>
    <td width="50%"><img src="docs/screenshots/search.jpg" alt="Search with genre picks"><br><sub><b>Search.</b> Picks by genre across films, series, and anime.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/title.jpg" alt="Title page with the season picker"><br><sub><b>Title page.</b> Seasons and a tick for every episode.</sub></td>
    <td><img src="docs/screenshots/profile-overview.jpg" alt="Profile overview"><br><sub><b>Profile.</b> The week, the streak, and the forecast.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/profile-activity.jpg" alt="Activity heatmap"><br><sub><b>Activity.</b> A year of watching and recent episodes.</sub></td>
    <td><img src="docs/screenshots/profile-taste.jpg" alt="Taste tab"><br><sub><b>Taste.</b> Series, anime, and films; genres; most watched.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/settings.jpg" alt="Settings"><br><sub><b>Settings.</b> Account, password, sessions, data.</sub></td>
    <td align="center"><img src="docs/screenshots/mobile.jpg" alt="Gloaming on a phone" width="260"><br><sub><b>On a phone.</b> Every page adapts.</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/screenshots/recommendations.jpg" alt="The recommendations shelf with genre filters and larger posters"><br><sub><b>Recommendations.</b> A denser poster grid with genre filters and paging.</sub></td>
  </tr>
</table>

## How it works

```mermaid
flowchart LR
    browser["Browser<br/>vanilla JS pages"] -->|JSON API| app["Gloaming<br/>Go server"]
    caddy["Caddy<br/>HTTPS :8443"] --> app
    app --> pg[("PostgreSQL<br/>accounts, queue,<br/>episodes, history")]
    app <--> redis[("Redis<br/>cache, rate limits")]
    app -->|watch events| kafka[["Kafka"]]
    kafka -->|pace, picks, letters| app
    app -->|search, details| tvmaze["TVMaze<br/>series"]
    app --> wikidata["Wikidata<br/>films"]
    app --> anilist["AniList<br/>anime"]
    app -->|SMTP| mail["Mail<br/>Mailpit in dev"]
    prom["Prometheus"] -->|/metrics| app
```

One Go binary serves the pages and the JSON API; the `web/` folder is embedded into it. Search asks
the three catalogs in parallel and stores what it finds, so a title page opens from the database.
Episodes of a large series are assembled in the background and fill in on their own.

The plan is computed in `internal/plan`: it walks the queue in order, never splits an episode, and
never pulls a later title forward on its own. Stats are computed in `internal/stats` from dated watch
marks, in the viewer's time zone.

## Tech stack

| Layer | Choice |
| --- | --- |
| Server | Go 1.25, standard `net/http`, no framework |
| Database | PostgreSQL 16 through `pgx` |
| Cache and rate limits | Redis 7 |
| Events | Kafka 3.8 through `kafka-go` |
| Frontend | Plain HTML, CSS, and JavaScript, embedded into the binary |
| Passwords | bcrypt |
| Proxy and TLS | Caddy 2 |
| Mail in development | Mailpit |
| Metrics | Prometheus |
| CI | GitHub Actions, Go integration tests and Playwright |

## Getting started

### Quick start

You need Go 1.25 and a running PostgreSQL. Redis, Kafka, and mail are optional.

```bash
git clone https://github.com/WaltzForLovers/Gloaming.git
cd Gloaming
GLOAMING_REDIS=off GLOAMING_KAFKA=off GLOAMING_SMTP=off go run ./cmd/queue
```

Open <http://127.0.0.1:8080> and create an account. On first launch the app creates the `gloaming`
database at `postgres://127.0.0.1/gloaming?sslmode=disable` when it can.

### The full stack

`docker-compose.yml` brings up PostgreSQL, Redis, Kafka, Mailpit, Caddy, and Prometheus.

```bash
docker compose up -d
GLOAMING_DSN=postgres://gloaming:gloaming@127.0.0.1:5432/gloaming?sslmode=disable go run ./cmd/queue
```

| Service | Address |
| --- | --- |
| Gloaming | <http://127.0.0.1:8080> |
| Gloaming over HTTPS (Caddy) | <https://localhost:8443> |
| Gloaming over HTTP (Caddy) | <http://127.0.0.1:8088> |
| Mailpit inbox | <http://127.0.0.1:8025> |
| Prometheus | <http://127.0.0.1:9090> |

### Tests

```bash
go test ./...
```

The storage tests create a throwaway database next to the default one. `GLOAMING_TEST_DSN` points them
elsewhere.

The browser tests run the same Go app against PostgreSQL and a local TVMaze fixture. They check
search, planning, watch history, and undo on desktop and a mobile viewport. Use a disposable
database because the suite creates test accounts and queue data.

```bash
cd tests/browser
npm ci
npx playwright install chromium
GLOAMING_BROWSER_DSN='postgres://127.0.0.1/gloaming_browser?sslmode=disable' npx playwright test
```

For a quick walkthrough, add a three-episode title with 40 minutes per episode. At 60 minutes
a day, the week and finish date both show three viewing days. Build a 90-minute plan, mark its
two episodes watched, then open Profile → Activity and undo the sitting.

## Configuration

Everything is set through environment variables. All of them are optional.

| Variable | Default | Meaning |
| --- | --- | --- |
| `SLATE_ADDR` | `127.0.0.1:8080` | Address the server listens on |
| `GLOAMING_DSN` | `postgres://127.0.0.1/gloaming?sslmode=disable` | PostgreSQL connection |
| `SLATE_CATALOG` | `https://api.tvmaze.com` | Series catalog |
| `GLOAMING_WIKIDATA` | on | `off` runs without the Wikidata film catalog |
| `GLOAMING_ANILIST` | `https://graphql.anilist.co` | Anime catalog; `off` turns anime off |
| `GLOAMING_REDIS` | `redis://127.0.0.1:6379/0` | Cache and rate limits; `off` runs without them |
| `GLOAMING_KAFKA` | `127.0.0.1:9092` | Event bus; `off` keeps the workers in the process |
| `GLOAMING_SMTP` | `127.0.0.1:1025` | Mail server; `off` skips mail |
| `GLOAMING_MAIL_FROM` | `gloaming@localhost` | Sender address |
| `GLOAMING_PUBLIC_URL` | `http://127.0.0.1:8080` | Base URL written into password-reset links |
| `GLOAMING_POSTERS` | `posters` | Folder for copied posters |
| `GLOAMING_SEED` | on | `off` skips warming genre shelves and loading popular series on start |
| `GLOAMING_SECURE` | off | `1` marks the session cookie `Secure` even on plain HTTP |
| `GLOAMING_TEST_DSN` | | Database for the storage tests |

## API

Every endpoint speaks JSON and uses the session cookie set by `/api/login`. Errors come back as
`{"error": {"code": "...", "message": "..."}}`.

<details>
<summary><b>Accounts</b></summary>

| Method | Path | Does |
| --- | --- | --- |
| `POST` | `/api/register` | Create an account with a login and a password |
| `POST` | `/api/login` | Sign in with the login |
| `POST` | `/api/logout` | Sign out of this device |
| `POST` | `/api/password/forgot` | Mail a reset link |
| `POST` | `/api/password/reset` | Set a new password from the link |
| `POST` | `/api/password/change` | Change the password |
| `GET` | `/api/me` | The signed-in account |
| `PATCH` | `/api/me` | Save the email address |
| `DELETE` | `/api/me` | Delete the account |
| `GET` | `/api/profile` | Login, display name, email, sign-up date |
| `PATCH` | `/api/profile/name` | Change the display name |
| `GET` | `/api/sessions` | Signed-in devices |
| `DELETE` | `/api/sessions` | Sign out of every other device |
| `DELETE` | `/api/sessions/{key}` | Sign out of one device |
| `GET` | `/api/export` | Download the queue and history as JSON |

</details>

<details>
<summary><b>Catalog</b></summary>

| Method | Path | Does |
| --- | --- | --- |
| `GET` | `/api/titles?q=` | Search series, films, and anime |
| `POST` | `/api/titles` | Save your own title |
| `GET` | `/api/titles/{id}` | A title with seasons and episodes |
| `GET` | `/api/picks?genre=` | Popular titles in a genre |
| `POST` | `/api/episodes/{id}` | Mark one episode |
| `POST` | `/api/episodes/watched` | Mark several episodes; `sitting: true` counts them as one sitting |

</details>

<details>
<summary><b>Queue and plan</b></summary>

| Method | Path | Does |
| --- | --- | --- |
| `GET` | `/api/queue` | The queue, finish dates, and picks |
| `POST` | `/api/queue` | Add a season, a title, or a whole series |
| `PATCH` | `/api/queue/{id}` | Move a row up or down |
| `DELETE` | `/api/queue/{id}` | Remove a row |
| `PATCH` | `/api/rhythm` | Set weekly minutes (Monday first), set today’s exception, or clear it |
| `POST` | `/api/plan` | Plan free time: episodes, start offsets, hints |
| `GET` | `/api/week` | The next seven days with each day’s budget and scheduled episodes |
| `GET` | `/api/stats?tz=` | Profile stats in a time zone |
| `GET` | `/api/history` | Recent episodes and finished seasons |

</details>

## Project layout

```text
cmd/queue/          entry point: config, wiring, background jobs
internal/
  apperr/           error codes and the messages users see
  auth/             accounts, sessions, passwords, devices
  catalog/          TVMaze, Wikidata, and AniList clients; search, genres, assembly
  events/           Kafka topics and messages
  follow/           recommendations and the Thursday letter
  httpapi/          routes, handlers, cookies, rate limiting
  limit/            Redis rate limiter
  mail/             SMTP sender
  metrics/          Prometheus counters
  plan/             finish dates, the plan for free time, the week
  posters/          poster copies served from /posters/
  queue/            queue order and remaining time
  stats/            streaks, charts, heatmap, taste, forecast
  storage/          PostgreSQL schema and queries
web/                pages, styles, and scripts embedded into the binary
deploy/             Caddy and Prometheus configuration
docs/screenshots/   images for this README
```

## Roadmap

**Shipped**

- [x] Queue by season with finish dates and a weekly schedule, including days off
- [x] Search across TVMaze, Wikidata, and AniList with genre filters and sorting
- [x] A plan for any free time, episode by episode, with start times and smart hints
- [x] The week laid out day by day
- [x] Recommendations, genre shelves, and random starters
- [x] Profile with stats, heatmap, taste, and shelf
- [x] Settings: display name, email, password, sessions, export, deletion
- [x] Sign-up with a login and a password
- [x] Dark and light themes and nine interface languages
- [x] A logo and favicon
- [x] A clearer first-use flow, queue-first page, and direct calendar-day editing

**Next**

- [ ] Simplify search and title pages for first-time viewers
- [ ] Rework the watching plan and its empty or error states
- [ ] Hide titles already finished or queued from recommendations
- [ ] Add an app icon for installable devices

**Later**

- [ ] Installable app with offline access to the queue
- [ ] Reminders when a new episode of a queued season airs
- [ ] Import from Trakt and Letterboxd
- [ ] Shared queues for watching together
- [ ] Email sign-in, password reset, and letters when mail support is resumed

## Data sources

- Series, episodes, and season posters: [TVMaze](https://www.tvmaze.com/api), under
  [CC BY-SA](https://creativecommons.org/licenses/by-sa/4.0/).
- Films: [Wikidata](https://www.wikidata.org/), under CC0, with posters from
  [Wikipedia](https://www.wikipedia.org/).
- Anime: [AniList](https://anilist.co/).

Gloaming is not affiliated with any of these services.

---

<div align="center"><sub>© 2026 Gloaming</sub></div>
