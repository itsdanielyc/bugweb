import { describe, expect, test } from 'vitest';
import { dateReallyExisted, isLeapYear, weekdayName } from './phantom-birthday';

/** Oracle other than the code under test: the platform calendar itself. */
function existedAccordingToDate(day: number, month: number, year: number): boolean {
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

describe('which dates exist, 1900 to 2001', () => {
  test('agrees with the platform calendar for every day of every month', () => {
    for (let year = 1900; year <= 2001; year += 1) {
      for (let month = 1; month <= 12; month += 1) {
        for (let day = 1; day <= 31; day += 1) {
          expect(dateReallyExisted(day, month, year)).toBe(existedAccordingToDate(day, month, year));
        }
      }
    }
  });

  test('1900 was not a leap year but 2000 was', () => {
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2000)).toBe(true);
    expect(dateReallyExisted(29, 2, 1900)).toBe(false);
    expect(dateReallyExisted(29, 2, 2000)).toBe(true);
  });

  test('famous impossible dates never happened; ordinary dates did', () => {
    expect(dateReallyExisted(30, 2, 1995)).toBe(false);
    expect(dateReallyExisted(31, 6, 1990)).toBe(false);
    expect(dateReallyExisted(31, 4, 1980)).toBe(false);
    expect(dateReallyExisted(14, 6, 1985)).toBe(true);
    expect(dateReallyExisted(31, 1, 1999)).toBe(true);
    expect(dateReallyExisted(31, 12, 2001)).toBe(true);
  });

  test('weekday follows the rolled-over calendar date', () => {
    // 29 Feb 1900 rolls to 1 Mar 1900; 31 June 1990 rolls to 1 July 1990.
    expect(weekdayName(29, 2, 1900)).toBe('Thursday');
    expect(weekdayName(31, 6, 1990)).toBe('Sunday');
    expect(weekdayName(14, 6, 1985)).toBe('Friday');
  });
});
