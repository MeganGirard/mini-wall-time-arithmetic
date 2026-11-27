const MINUTES_PER_DAY = 1440;

/**
 * Normalizes a wall-clock time to minutes since midnight in [0, 1440).
 *
 * We deliberately work in total minutes rather than a Date object because the
 * library has no date or timezone context: a wall-clock time is just a point on
 * a 24-hour circle. Using minutes keeps the arithmetic exact (integers only) and
 * avoids the DST and leap-second surprises that come with real instants.
 */
export function toMinutes(hours, minutes) {
  return mod(hours * 60 + minutes, MINUTES_PER_DAY);
}

/**
 * Adds a signed number of hours and minutes to a wall-clock time, carrying
 * across midnight and wrapping past 24 hours.
 *
 * The offset is applied as a single signed minute delta so that mixed signs
 * (e.g. -1 hour + 30 minutes) behave the way a reader expects: the net change
 * is -30 minutes, not two separate wraps.
 */
export function add(hours, minutes, deltaHours, deltaMinutes) {
  const start = toMinutes(hours, minutes);
  const delta = deltaHours * 60 + deltaMinutes;
  return fromMinutes(mod(start + delta, MINUTES_PER_DAY));
}

/**
 * Subtracts a signed number of hours and minutes from a wall-clock time.
 *
 * Defined as add with the negated offset so the two operations cannot drift
 * apart in their carry rules.
 */
export function subtract(hours, minutes, deltaHours, deltaMinutes) {
  return add(hours, minutes, -deltaHours, -deltaMinutes);
}

/**
 * Converts total minutes since midnight back into a {hours, minutes} pair.
 *
 * The input is assumed to already be normalized; callers inside this module
 * always normalize first. Exporting it would invite misuse, so it stays local.
 */
function fromMinutes(total) {
  const normalized = mod(total, MINUTES_PER_DAY);
  return {
    hours: Math.floor(normalized / 60),
    minutes: normalized % 60,
  };
}

/**
 * JavaScript's % is a remainder, not a modulo: -30 % 1440 is -30, not 1410.
 * Wall-clock arithmetic needs the non-negative representative, so we correct
 * the sign here rather than sprinkling that correction through the callers.
 */
function mod(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

/**
 * Formats a wall-clock time as zero-padded HH:MM.
 *
 * This is a display helper only; it does not parse or accept a format string.
 */
export function format(hours, minutes) {
  const normalized = toMinutes(hours, minutes);
  const h = Math.floor(normalized / 60);
  const m = normalized % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
