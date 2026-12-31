// Everything is shown in Nigeria time, wherever the reader is.
const TZ = 'Africa/Lagos';
const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, ...o });
const time12 = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });

export const naira = (n: number) => (n < 0 ? '-' : '') + '₦' + Math.abs(n).toLocaleString('en-NG');
export const price = (n: number) => (n ? naira(n) : 'Free');
export const clock = (iso: string) => time12.format(new Date(iso)).toLowerCase().replace(/\s/g, ' ');
/** "Sat 23 Jan 2027" */
export const shortDay = (iso: string) => f({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)).replace(',', '');
/** "Saturday 23 January" */
export const longDay = (iso: string) => f({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso)).replace(',', '');
export const weekday = (iso: string) => f({ weekday: 'long' }).format(new Date(iso));
export const dayNum = (iso: string) => f({ day: 'numeric' }).format(new Date(iso));
export const monthYear = (iso: string) => f({ month: 'long', year: 'numeric' }).format(new Date(iso));
export const date = (iso: string) => f({ day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
/** "10:00 to 11:30 am" */
export const span = (a: string, b: string) => {
  const [x, y] = [clock(a), clock(b)];
  return `${x.slice(-2) === y.slice(-2) ? x.slice(0, -3) : x} to ${y}`;
};
export const plural = (n: number, one: string, many = one + 's') => `${n.toLocaleString('en-NG')} ${n === 1 ? one : many}`;
export function ago(iso: string) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (min < 1) return 'just now';
  if (min < 60) return `${plural(min, 'minute')} ago`;
  if (min < 24 * 60) return `${plural(Math.floor(min / 60), 'hour')} ago`;
  if (min < 7 * 24 * 60) return `${plural(Math.floor(min / 1440), 'day')} ago`;
  return date(iso);
}
/** For the date and time boxes in admin forms. Nigeria is always UTC+1. */
export const toInputs = (iso: string) => {
  const s = new Date(new Date(iso).getTime() + 3600_000).toISOString();
  return { day: s.slice(0, 10), time: s.slice(11, 16) };
};
export const fromInputs = (day: string, time: string) => (day && time ? new Date(`${day}T${time}:00+01:00`).toISOString() : '');
