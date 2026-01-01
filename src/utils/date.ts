import { fromZonedTime, toZonedTime } from 'date-fns-tz';
import { set, getMonth, getDate, getYear } from 'date-fns';

/**
 * Calculates the exact UTC Date for a user's next birthday at 9:00 AM in their local timezone.
 *
 * @param birthdayDate The user's birthday (day and month are used).
 * @param timezoneId The IANA timezone ID for the user (e.g., 'America/New_York').
 * @returns A Date object representing the next birthday at 9 AM local time, in UTC.
 */
export function calculateNextBirthday9amUTC(
  birthdayDate: Date,
  timezoneId: string,
): Date {
  // 1. Get today's date in the user's timezone.
  const nowInUserTz = toZonedTime(new Date(), timezoneId);
  const currentYearInUserTz = getYear(nowInUserTz);

  // 2. Determine the date of the user's birthday in the current year, set to 9 AM.
  // We use the original birthdayDate just to get the month and day.
  const birthMonth = getMonth(birthdayDate);
  const birthDay = getDate(birthdayDate);

  let nextBirthdayInUserTz = set(nowInUserTz, {
    year: currentYearInUserTz,
    month: birthMonth,
    date: birthDay,
    hours: 9,
    minutes: 0,
    seconds: 0,
    milliseconds: 0,
  });

  // 3. If this year's birthday at 9am has already passed, set it for next year.
  if (nextBirthdayInUserTz < nowInUserTz) {
    nextBirthdayInUserTz = set(nextBirthdayInUserTz, {
      year: getYear(nextBirthdayInUserTz) + 1,
    });
  }

  // 4. Convert the final date back to a pure UTC Date object for storage.
  return fromZonedTime(nextBirthdayInUserTz, timezoneId);
}