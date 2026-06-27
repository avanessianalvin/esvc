"use strict";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const today = new Date();
const TODAY_KEY = dateKey(today);

const els = {
  month: document.getElementById("monthSelect"),
  year: document.getElementById("yearSelect"),
  summary: document.getElementById("summary"),
  salary: document.getElementById("salaryInput"),
  vacDays: document.getElementById("vacDaysInput"),
  prePaid: document.getElementById("prePaidInput"),
  prePaidPerDay: document.getElementById("prePaidPerDayInput"),
  vacationResults: document.getElementById("vacationResults"),
  calendar: document.getElementById("calendar"),
  calendarTitle: document.getElementById("calendarTitle"),
  holidayList: document.getElementById("holidayList"),
  yearTableBody: document.getElementById("yearTableBody"),
  yearTableFoot: document.getElementById("yearTableFoot"),
};

/* ---------- date helpers ---------- */

function dateKey(d) {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function isWeekend(d) {
  const day = d.getDay(); // 0 = Sunday, 6 = Saturday
  return day === 0 || day === 6;
}

/**
 * Counts day categories for a given month. A day is non-working if it is a
 * weekend OR a holiday — never double-counted. A holiday that lands on a
 * weekend still counts as a single non-working day.
 */
function countMonth(year, month) {
  const totalDays = new Date(year, month + 1, 0).getDate();
  let weekend = 0;        // Sat/Sun
  let holidays = 0;       // all holidays in the month (incl. those on weekends)
  let nonWorking = 0;     // unique non-working days (weekend OR holiday)

  for (let day = 1; day <= totalDays; day++) {
    const d = new Date(year, month, day);
    const weekendDay = isWeekend(d);
    const holiday = holidayName(d) !== null;

    if (weekendDay) weekend++;
    if (holiday) holidays++;
    if (weekendDay || holiday) nonWorking++;
  }

  return {
    totalDays,
    weekend,
    holidays,
    nonWorking,
    working: totalDays - nonWorking,
  };
}

/* ---------- rendering ---------- */

function renderSummary(stats) {
  const cards = [
    { label: "Working days", value: stats.working, mod: "working" },
    { label: "Weekend (Sat–Sun)", value: stats.weekend, mod: "weekend" },
    { label: "Holidays", value: stats.holidays, mod: "holiday" },
    { label: "Non-working days", value: stats.nonWorking, mod: "nonworking" },
  ];
  els.summary.innerHTML = cards
    .map(
      (c) => `
      <div class="card card--${c.mod}">
        <div class="card__value">${c.value}</div>
        <div class="card__label">${c.label}</div>
      </div>`
    )
    .join("");
}

const money = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Per-day vacation pay difference for a given month (project.txt line 23):
 *   diff(1 day) = (salary / workingDays) - prePaidPerDay
 * Returns 0 when salary or per-day pre-paid is not indicated.
 */
function vacDiffPerDay(salary, prePaidPerDay, workingDays) {
  if (!salary || !prePaidPerDay || !workingDays) return 0;
  return salary / workingDays - prePaidPerDay;
}

/**
 * Vacation pay breakdown (project.txt lines 14-21). `workingDays` is the
 * working-day count of the currently selected month. The per-day pre-paid is
 * an input that is kept in sync with the total pre-paid amount, so it is read
 * directly rather than recomputed.
 *
 *   diff = ((salary / workingDays) - prePaidPerDay) * vacationDays
 */
function renderVacation(workingDays) {
  const salary = Number(els.salary.value);
  const vacDays = Number(els.vacDays.value);
  const prePaidPerDay = Number(els.prePaidPerDay.value);

  if (!vacDays || vacDays <= 0) {
    els.vacationResults.innerHTML =
      `<p class="vacation__hint">Enter the number of planned vacation days to see the breakdown.</p>`;
    return;
  }

  const diff = vacDiffPerDay(salary, prePaidPerDay, workingDays) * vacDays;
  const diffSign = diff >= 0 ? "positive" : "negative";

  els.vacationResults.innerHTML = `
    <div class="card card--diff card--diff--${diffSign}">
      <div class="card__value">${money.format(diff)}</div>
      <div class="card__label">Difference for ${vacDays} day(s) (based on ${workingDays} working days in ${MONTH_NAMES[Number(els.month.value)]})</div>
    </div>`;
}

function renderCalendar(year, month) {
  els.calendarTitle.textContent = `${MONTH_NAMES[month]} ${year}`;

  let html = WEEKDAY_LABELS.map(
    (w) => `<div class="cell cell--head">${w}</div>`
  ).join("");

  // Leading blanks: convert JS Sunday-first (0..6) to Monday-first index.
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;
  for (let i = 0; i < firstDow; i++) {
    html += `<div class="cell cell--empty"></div>`;
  }

  const totalDays = new Date(year, month + 1, 0).getDate();
  for (let day = 1; day <= totalDays; day++) {
    const d = new Date(year, month, day);
    const holiday = holidayName(d);
    const classes = ["cell", "cell--day"];
    if (isWeekend(d)) classes.push("cell--weekend");
    if (holiday) classes.push("cell--holiday");
    if (dateKey(d) === TODAY_KEY) classes.push("cell--today");

    html += `
      <div class="${classes.join(" ")}" ${holiday ? `title="${holiday}"` : ""}>
        <span class="cell__num">${day}</span>
        ${holiday ? `<span class="cell__tag">${holiday}</span>` : ""}
      </div>`;
  }

  els.calendar.innerHTML = html;
}

function renderHolidayList(year, month) {
  const totalDays = new Date(year, month + 1, 0).getDate();
  const items = [];
  for (let day = 1; day <= totalDays; day++) {
    const d = new Date(year, month, day);
    const name = holidayName(d);
    if (name) {
      const weekendNote = isWeekend(d) ? " (falls on a weekend)" : "";
      items.push(
        `<li><strong>${day} ${MONTH_NAMES[month]}</strong> — ${name}${weekendNote}</li>`
      );
    }
  }
  els.holidayList.innerHTML = items.length
    ? items.join("")
    : `<li class="holiday-list__empty">No holidays this month.</li>`;
}

function renderYearTable(year) {
  const totals = { totalDays: 0, working: 0, weekend: 0, holidays: 0, nonWorking: 0, vac: 0 };
  let rows = "";

  const salary = Number(els.salary.value);
  const prePaidPerDay = Number(els.prePaidPerDay.value);

  for (let m = 0; m < 12; m++) {
    const s = countMonth(year, m);
    const vac = vacDiffPerDay(salary, prePaidPerDay, s.working);
    totals.totalDays += s.totalDays;
    totals.working += s.working;
    totals.weekend += s.weekend;
    totals.holidays += s.holidays;
    totals.nonWorking += s.nonWorking;
    totals.vac += vac;

    const active = m === Number(els.month.value) ? ' class="row--active"' : "";
    rows += `
      <tr${active}>
        <td>${MONTH_NAMES[m]}</td>
        <td>${s.totalDays}</td>
        <td>${s.working}</td>
        <td>${s.weekend}</td>
        <td>${s.holidays}</td>
        <td>${s.nonWorking}</td>
        <td>${money.format(vac)}</td>
      </tr>`;
  }

  els.yearTableBody.innerHTML = rows;
  els.yearTableFoot.innerHTML = `
    <tr>
      <th>Total</th>
      <th>${totals.totalDays}</th>
      <th>${totals.working}</th>
      <th>${totals.weekend}</th>
      <th>${totals.holidays}</th>
      <th>${totals.nonWorking}</th>
      <th>${money.format(totals.vac)}</th>
    </tr>`;
}

/* ---------- wiring ---------- */

function update() {
  const year = Number(els.year.value);
  const month = Number(els.month.value);
  const stats = countMonth(year, month);
  renderSummary(stats);
  renderVacation(stats.working);
  renderCalendar(year, month);
  renderHolidayList(year, month);
  renderYearTable(year);
}

function init() {
  MONTH_NAMES.forEach((name, i) => {
    const opt = document.createElement("option");
    opt.value = i;
    opt.textContent = name;
    els.month.appendChild(opt);
  });

  const current = today.getFullYear();
  for (let y = current - 5; y <= current + 5; y++) {
    const opt = document.createElement("option");
    opt.value = y;
    opt.textContent = y;
    els.year.appendChild(opt);
  }

  els.month.value = today.getMonth();
  els.year.value = current;

  els.month.addEventListener("change", update);
  els.year.addEventListener("change", update);
  els.salary.addEventListener("input", update);

  // Setting `.value` programmatically does not fire an "input" event, so these
  // sync handlers cannot cause a feedback loop. (project.txt lines 20-21)
  const fmt = (n) => (Number.isFinite(n) ? String(Number(n.toFixed(2))) : "");

  els.prePaid.addEventListener("input", () => {
    const vacDays = Number(els.vacDays.value);
    if (vacDays > 0) els.prePaidPerDay.value = fmt(Number(els.prePaid.value) / vacDays);
    update();
  });

  els.prePaidPerDay.addEventListener("input", () => {
    const vacDays = Number(els.vacDays.value);
    els.prePaid.value = fmt(Number(els.prePaidPerDay.value) * vacDays);
    update();
  });

  els.vacDays.addEventListener("input", () => {
    // Keep the total pre-paid fixed; re-derive the per-day amount.
    const vacDays = Number(els.vacDays.value);
    if (vacDays > 0) els.prePaidPerDay.value = fmt(Number(els.prePaid.value) / vacDays);
    update();
  });

  update();
}

init();