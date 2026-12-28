import type { Job } from '../../../lib/api';

export function payText(job: Job, formatMoney: (n: number) => string) {
  if (job.payMin == null && job.payMax == null) return 'Pay not stated';
  const per = job.payPeriod ? ` / ${job.payPeriod}` : '';
  if (job.payMin != null && job.payMax != null && job.payMin !== job.payMax) return `${formatMoney(job.payMin)}–${formatMoney(job.payMax)}${per}`;
  return `${formatMoney((job.payMax ?? job.payMin) as number)}${per}`;
}
