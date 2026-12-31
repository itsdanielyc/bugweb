import type { Progress } from '../core/progress';
import { el, makeButton } from '../ui/widgets';
import './phantom-birthday.css';

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Leap years: divisible by 4, except centuries unless divisible by 400. */
export function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function daysInMonth(month: number, year: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

/** True only for dates that really existed. 1900 was not a leap year; 2000 was. */
export function dateReallyExisted(day: number, month: number, year: number): boolean {
  return (
    Number.isInteger(day) &&
    month >= 1 &&
    month <= 12 &&
    day >= 1 &&
    day <= daysInMonth(month, year)
  );
}

/**
 * Weekday for real and impossible dates alike: the calendar rolls an
 * impossible date over (31 June is 1 July) and the weekday follows it.
 */
export function weekdayName(day: number, month: number, year: number): string {
  const date = new Date(Date.UTC(year, month - 1, day));
  return WEEKDAYS[date.getUTCDay()]!;
}

export function formatDate(day: number, month: number, year: number): string {
  return `${day} ${MONTH_NAMES[month - 1]} ${year}`;
}

export interface AcceptedBirthday {
  day: number;
  month: number;
  year: number;
  formatted: string;
  weekday: string;
}

export interface PhantomBirthday {
  node: HTMLElement;
  /** Checks the chosen date. Returns true when a never-was date was accepted. */
  submit: () => boolean;
  cleanup: () => void;
}

function makeSelect(
  id: string,
  label: string,
  options: { value: string; text: string }[],
): { wrap: HTMLElement; select: HTMLSelectElement } {
  const wrap = el('div', 'bw-field bw-phantom-field');
  const labelEl = el('label', undefined, label);
  labelEl.htmlFor = id;
  const select = document.createElement('select');
  select.id = id;
  select.name = id;
  select.autocomplete = 'off';
  const blank = document.createElement('option');
  blank.value = '';
  blank.textContent = '';
  select.append(blank);
  for (const { value, text } of options) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = text;
    select.append(option);
  }
  wrap.append(labelEl, select);
  return { wrap, select };
}

/**
 * Date of birth as three selects. Real dates are refused with total
 * confidence and a one-press suggestion of 29 February 1900; dates that
 * never existed are accepted, recorded, and handed to `onAccept`.
 */
export function makePhantomBirthday({
  progress,
  onAccept,
}: {
  progress: Progress;
  onAccept: (birthday: AcceptedBirthday) => void;
}): PhantomBirthday {
  const node = document.createElement('fieldset');
  node.className = 'bw-phantom-birthday';

  const legend = el('legend', undefined, 'Date of birth');
  const row = el('div', 'bw-phantom-row');
  const dayField = makeSelect(
    'su-dob-day',
    'Day',
    Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), text: String(i + 1) })),
  );
  const monthField = makeSelect(
    'su-dob-month',
    'Month',
    MONTH_NAMES.map((name, i) => ({ value: String(i + 1), text: name })),
  );
  const yearField = makeSelect(
    'su-dob-year',
    'Year',
    Array.from({ length: 102 }, (_, i) => {
      const y = String(1900 + i);
      return { value: y, text: y };
    }),
  );
  const day = dayField.select;
  const month = monthField.select;
  const year = yearField.select;
  row.append(dayField.wrap, monthField.wrap, yearField.wrap);

  const message = el('p', 'bw-phantom-message');
  message.setAttribute('role', 'status');
  message.hidden = true;

  const suggestion = el('div', 'bw-phantom-suggestion');
  suggestion.hidden = true;
  const fillSuggestion = makeButton('Use 29 February 1900', 'small');
  fillSuggestion.addEventListener('click', () => {
    day.value = '29';
    month.value = '2';
    year.value = '1900';
    suggestion.hidden = true;
    message.textContent = '29 February 1900 has been filled in. Press Join Blimpton when you are ready.';
    message.hidden = false;
    message.className = 'bw-phantom-message bw-phantom-message-ok';
  });
  suggestion.append(fillSuggestion);

  node.append(legend, row, message, suggestion);

  const showMessage = (text: string, ok: boolean) => {
    message.textContent = text;
    message.hidden = false;
    message.className = ok ? 'bw-phantom-message bw-phantom-message-ok' : 'bw-phantom-message bw-phantom-message-error';
  };

  const submit = (): boolean => {
    const chosenDay = Number(day.value);
    const chosenMonth = Number(month.value);
    const chosenYear = Number(year.value);
    if (!day.value || !month.value || !year.value) {
      suggestion.hidden = true;
      showMessage('Please choose a day, month and year for your date of birth.', false);
      return false;
    }
    if (dateReallyExisted(chosenDay, chosenMonth, chosenYear)) {
      showMessage(
        `We are sorry, but ${formatDate(chosenDay, chosenMonth, chosenYear)} really happened, ` +
          'so Blimpton cannot accept it. A date that never happened would be far better.',
        false,
      );
      suggestion.hidden = false;
      return false;
    }
    suggestion.hidden = true;
    message.hidden = true;
    message.textContent = '';
    progress.discover('phantom-birthday');
    onAccept({
      day: chosenDay,
      month: chosenMonth,
      year: chosenYear,
      formatted: formatDate(chosenDay, chosenMonth, chosenYear),
      weekday: weekdayName(chosenDay, chosenMonth, chosenYear),
    });
    return true;
  };

  return { node, submit, cleanup: () => {} };
}
