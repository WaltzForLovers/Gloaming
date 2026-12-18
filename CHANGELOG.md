# Changelog

Versions use `vMAJOR.MINOR.PATCH`. Small improvements and fixes increment the patch number (for example, 0.3.1 then 0.3.2); larger feature sets increment the minor number. Version 0.1.0 is a historical baseline tagged retrospectively.

## [0.3.1] — 2026-12-19

### Changed

- The queue and its next action now appear before planning controls and weekly statistics.
- A new account starts with a single clear action to find and add a title.
- The weekly calendar can open the editor for the selected day directly; the editor initially selects today's weekday.
- Theme and language choices are available in Settings after sign-in, rather than on account forms.

## [0.3.0] — 2026-12-17

### Added

- Dark and light themes, plus interface translations in English, Russian, French, German, Italian, Spanish, Polish, Korean, and Japanese. Appearance and language can be selected before sign-in or in Settings and are saved on the device.
- Type filters for anime, series, and films in Search. Recommendations now live there, with **Show more** adding results below the current row.
- Browser checks for theme and language persistence and the localized search, queue, schedule, and profile flows on desktop and mobile.

### Changed

- The queue uses a compact seven-day calendar and a shared hours-and-minutes editor for selected days.
- Search, queue, profile, and settings share one header width and navigation layout.
- Motion and transitions were refined, with reduced-motion preferences respected.
- Catalog titles and descriptions keep their source language.

### Fixed

- Profile forecast rendering no longer calls an undefined animation variable.

## [0.2.0] — 2026-12-16

### Added

- A Monday-to-Sunday viewing schedule with individual budgets, days off, and an optional exception for today.
- Quick schedule templates and a seven-day view that shows each day's budget and flags oversized episodes.
- A horizon mark and favicon, plus `go run ./cmd/queue --version`.

### Changed

- The queue opens with today's planning controls. The schedule sits beside the plan on desktop and follows it on smaller screens.
- Finish dates and the weekly plan use the same episode scheduling rules. Existing daily budgets become a uniform weekly schedule.
- Recommendations use larger posters in a responsive grid, with paging below the cards.
- The README gallery shows the 0.2.0 interface. The previous gallery is preserved at the 0.1.0 tag.

## [0.1.0] — Historical baseline

- Sign-in, catalog search, a watch queue and viewing history, a daily viewing budget, and a plan for a free viewing window.
- Profile and account settings, including watch statistics, data export, and session management.
- Desktop and mobile smoke tests covering the search-to-watch flow.

[0.3.1]: https://github.com/WaltzForLovers/Gloaming/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/WaltzForLovers/Gloaming/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/WaltzForLovers/Gloaming/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/WaltzForLovers/Gloaming/tree/v0.1.0
