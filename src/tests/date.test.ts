import { calculateNextBirthday9amUTC } from '../utils/date';
import { setDefaultOptions } from 'date-fns';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';

// Set default options for date-fns to avoid unexpected behavior due to locale/timezone
setDefaultOptions({ locale: undefined }); // Use undefined to ensure no locale is implicitly set

describe('calculateNextBirthday9amUTC', () => {
  // Mock current date for consistent testing
  const MOCK_DATE_UTC = new Date('2024-07-15T12:00:00.000Z'); // July 15, 2024, 12 PM UTC

  beforeAll(() => {
    jest.useFakeTimers();
    jest.setSystemTime(MOCK_DATE_UTC);
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  it('should calculate next birthday at 9 AM in user timezone when birthday is in the future this year', () => {
    // User birthday: August 20
    const userBirthday = new Date('1990-08-20T00:00:00.000Z'); // Month/day used, year ignored
    const userTimezone = 'America/New_York'; // UTC-4 in July

    // Expected: August 20, 2024, 9 AM America/New_York
    const expected9amNY = fromZonedTime(new Date('2024-08-20T09:00:00.000'), userTimezone);
    const result = calculateNextBirthday9amUTC(userBirthday, userTimezone);

    expect(result).toEqual(expected9amNY);
  });

  it('should calculate next birthday at 9 AM in user timezone when birthday has passed this year', () => {
    // User birthday: January 10
    const userBirthday = new Date('1985-01-10T00:00:00.000Z');
    const userTimezone = 'Europe/London'; // UTC+1 in July

    // Expected: January 10, 2025, 9 AM Europe/London
    const expected9amLondon = fromZonedTime(new Date('2025-01-10T09:00:00.000'), userTimezone);
    const result = calculateNextBirthday9amUTC(userBirthday, userTimezone);

    expect(result).toEqual(expected9amLondon);
  });

  it('should calculate next birthday for today if current time is before 9 AM in user timezone', () => {
    // User birthday: July 15 (same as mock date)
    const userBirthday = new Date('1995-07-15T00:00:00.000Z');
    const userTimezone = 'Asia/Tokyo'; // UTC+9. MOCK_DATE_UTC is 12:00 UTC (9 PM JST).
    // Let's adjust mock date to be before 9AM in Tokyo for testing
    jest.setSystemTime(new Date('2024-07-15T00:00:00.000Z')); // July 15, 2024, 12 AM UTC (9 AM JST)

    // Expected: July 15, 2024, 9 AM Asia/Tokyo (same day)
    const expected9amTokyo = fromZonedTime(new Date('2024-07-15T09:00:00.000'), userTimezone);
    const result = calculateNextBirthday9amUTC(userBirthday, userTimezone);

    expect(result).toEqual(expected9amTokyo);
    jest.setSystemTime(MOCK_DATE_UTC); // Reset for other tests
  });

  it('should calculate next birthday for next year if current time is after 9 AM in user timezone', () => {
    // User birthday: July 15 (same as mock date)
    const userBirthday = new Date('1995-07-15T00:00:00.000Z');
    const userTimezone = 'America/Los_Angeles'; // UTC-7. MOCK_DATE_UTC is 12:00 UTC (5 AM LA time).
    // Let's adjust mock date to be after 9AM in LA for testing
    jest.setSystemTime(new Date('2024-07-15T18:00:00.000Z')); // July 15, 2024, 6 PM UTC (11 AM LA time)

    // Expected: July 15, 2025, 9 AM America/Los_Angeles
    const expected9amLA = fromZonedTime(new Date('2025-07-15T09:00:00.000'), userTimezone);
    const result = calculateNextBirthday9amUTC(userBirthday, userTimezone);

    expect(result).toEqual(expected9amLA);
    jest.setSystemTime(MOCK_DATE_UTC); // Reset for other tests
  });

  it('should handle year rollover for birthdays on December 31st', () => {
    // User birthday: December 31
    const userBirthday = new Date('1988-12-31T00:00:00.000Z');
    const userTimezone = 'Europe/Berlin'; // UTC+2 in July. UTC+1 in winter.

    // Mock current date to be after Dec 31, 2024 in Berlin
    jest.setSystemTime(new Date('2025-01-05T12:00:00.000Z'));

    // Expected: December 31, 2025, 9 AM Europe/Berlin
    const expected9amBerlin = fromZonedTime(new Date('2025-12-31T09:00:00.000'), userTimezone);
    const result = calculateNextBirthday9amUTC(userBirthday, userTimezone);

    expect(result).toEqual(expected9amBerlin);
    jest.setSystemTime(MOCK_DATE_UTC); // Reset for other tests
  });

  it('should handle different current years correctly', () => {
    const userBirthday = new Date('1990-03-10T00:00:00.000Z');
    const userTimezone = 'America/New_York';

    // Mock current date in a different year
    jest.setSystemTime(new Date('2023-01-01T12:00:00.000Z')); // Jan 1, 2023

    // Expected: March 10, 2023, 9 AM America/New_York
    const expected9amNY2023 = fromZonedTime(new Date('2023-03-10T09:00:00.000'), userTimezone);
    const result = calculateNextBirthday9amUTC(userBirthday, userTimezone);

    expect(result).toEqual(expected9amNY2023);
    jest.setSystemTime(MOCK_DATE_UTC); // Reset for other tests
  });
});
