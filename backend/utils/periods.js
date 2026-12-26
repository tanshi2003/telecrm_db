// Start and end of a day, week, month or year in Indian time, as Unix seconds.
// The server and the database run on UTC, where "today" would only start at 5:30 am in India.
const INDIA_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const PERIODS = ['day', 'week', 'month', 'year'];

const getRange = (period, offset = 0, now = new Date()) => {
  const india = new Date(now.getTime() + INDIA_OFFSET_MS);
  const year = india.getUTCFullYear();
  const month = india.getUTCMonth();
  const date = india.getUTCDate();
  const daysSinceMonday = (india.getUTCDay() + 6) % 7;

  const startOf = (back) => {
    if (period === 'day') return Date.UTC(year, month, date - back);
    if (period === 'week') return Date.UTC(year, month, date - daysSinceMonday - back * 7);
    if (period === 'year') return Date.UTC(year - back, 0, 1);
    return Date.UTC(year, month - back, 1);
  };

  const toUnix = (ms) => Math.floor((ms - INDIA_OFFSET_MS) / 1000);
  return { start: toUnix(startOf(offset)), end: toUnix(startOf(offset - 1)) };
};

module.exports = { PERIODS, getRange };
