// Dates arrive from the API as ISO strings; show them in Indonesian, in the reader's own time zone.
const format = (value: string | null | undefined, options: Intl.DateTimeFormatOptions) => {
  if (!value) return '-';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('id-ID', options);
};

/** 30 Desember 2026 */
export const formatDate = (value?: string | null) => format(value, { day: 'numeric', month: 'long', year: 'numeric' });

/** 30 Des 2026, 20.53 */
export const formatDateTime = (value?: string | null) => format(value, { dateStyle: 'medium', timeStyle: 'short' });
