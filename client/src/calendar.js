import { pad } from './config.js';

const DURATION_HOURS = 3;

// Local "floating" time (no Z): the event lands at the chosen hour in whatever
// time zone the calendar is in, which is what the invitation means.
const stamp = d =>
  `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;

function range(date, time) {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate(), time.h, time.m);
  const end = new Date(start.getTime() + DURATION_HOURS * 3600 * 1000);
  return { start: stamp(start), end: stamp(end) };
}

const escapeIcs = s => s.replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');

export function googleCalendarUrl({ title, details, date, time }) {
  const { start, end } = range(date, time);
  const q = new URLSearchParams({ action: 'TEMPLATE', text: title, details, dates: `${start}/${end}` });
  return `https://calendar.google.com/calendar/render?${q}`;
}

export function icsDataUrl({ title, details, date, time, uid }) {
  const { start, end } = range(date, time);
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//date-app//EN',
    'BEGIN:VEVENT',
    `UID:${uid}@date-app`,
    `DTSTAMP:${now}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(details)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeIcs(title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
}
