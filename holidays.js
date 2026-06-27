/**
 * Armenia public (non-working) holidays.
 *
 * All entries are fixed-date and year-independent, defined by the Armenian
 * Labour Code. Keyed by "MM-DD" (1-based month, zero-padded). Update this list
 * if the law changes.
 */
const ARMENIA_HOLIDAYS = {
  "01-01": "New Year's Day",
  "01-02": "New Year holiday",
  "01-06": "Christmas & Epiphany (Holy Nativity)",
  "01-28": "Army Day",
  "03-08": "International Women's Day",
  "04-24": "Armenian Genocide Remembrance Day",
  "05-01": "Labour Day",
  "05-09": "Victory and Peace Day",
  "05-28": "Republic Day",
  "07-05": "Constitution Day",
  "09-21": "Independence Day",
  "12-31": "New Year's Eve",
};

/** Returns the holiday name for a Date, or null if it is not a holiday. */
function holidayName(date) {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return ARMENIA_HOLIDAYS[`${mm}-${dd}`] || null;
}