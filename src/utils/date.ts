import { fromZonedTime, toZonedTime } from 'date-fns-tz';

export function calculateNextBirthday(
  birthday: Date,
  timeZone: string,
): Date {
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const birthMonth = birthday.getUTCMonth();
  const birthDate = birthday.getUTCDate();

  let nextBirthday = new Date(
    Date.UTC(currentYear, birthMonth, birthDate, 9, 0, 0),
  );

  const zonedNextBirthday = toZonedTime(nextBirthday, timeZone);

  if (zonedNextBirthday < now) {
    nextBirthday = new Date(
      Date.UTC(currentYear + 1, birthMonth, birthDate, 9, 0, 0),
    );
  }

  return fromZonedTime(nextBirthday, timeZone);
}
