/**
 * Full years since a date, counting the current year only once its anniversary has passed.
 * @param {Date | string} date
 */
export function fullYearsSince(date) {
  const then = new Date(date);
  const now = new Date();
  const years = now.getFullYear() - then.getFullYear();
  const beforeAnniversary =
    now.getMonth() < then.getMonth() ||
    (now.getMonth() === then.getMonth() && now.getDate() < then.getDate());
  return beforeAnniversary ? years - 1 : years;
}
