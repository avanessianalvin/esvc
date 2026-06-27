# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

EGS salary vacation calculator — a plain **HTML + CSS + JS** single page (no framework, no build step, no dependencies). It shows working vs. non-working days for Armenia based on weekends and hard-coded public holidays.

## Running

No build step and no tests. Open `index.html` directly in a browser, or serve the folder statically during development, e.g. `python -m http.server` then visit the printed URL.

## Files

- `index.html` — markup and DOM hooks (loads `holidays.js` then `app.js`).
- `holidays.js` — `ARMENIA_HOLIDAYS` map (keyed `"MM-DD"`) and `holidayName(date)`. All holidays are fixed-date and year-independent.
- `app.js` — all logic and rendering: month/year selectors, summary cards, the vacation-pay calculator, the calendar grid, the per-month holiday list, and the whole-year table.
- `styles.css` — dark theme; CSS variables for colors live in `:root`.

## Key logic

- `countMonth(year, month)` in `app.js` is the single source of truth for counts. A day is **non-working if it is a weekend OR a holiday**, counted once — a holiday landing on a weekend is **not** double-counted (`holidays` count includes it, but `nonWorking` does not add it twice). `working = totalDays - nonWorking`.
- The calendar is rendered Monday-first; JS `getDay()` (Sunday=0) is converted via `(getDay() + 6) % 7`.
- Year selector spans current year ±5; holidays are the same every year, but weekends shift, so counts are computed per selected year.
- Vacation pay: `diff = (salary / workingDays - prePaidPerDay) * vacationDays`, where `workingDays` is the selected month's working-day count. `prePaidPerDay` is its own input, two-way bound with the total pre-paid amount via the vacation-day count (editing one updates the other; `vacDays` changes re-derive the per-day amount, keeping the total fixed). Binding is loop-safe because setting `.value` programmatically does not fire `input`.
- `vacDiffPerDay(salary, prePaidPerDay, workingDays)` is the shared 1-day diff helper, returning 0 when salary or per-day pre-paid is missing. The year table's **Vac** column applies it per month using each month's working days.

## Updating holidays

Edit the `ARMENIA_HOLIDAYS` map in `holidays.js` if the Armenian Labour Code changes. Keys are `"MM-DD"` (zero-padded, 1-based month).