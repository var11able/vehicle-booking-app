export const formatDateTime = (value: string | null): string =>
    value ? new Date(value).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : '-';

export const formatDate = (value: string | null): string =>
    value ? new Date(`${value.slice(0, 10)}T00:00:00`).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : '-';

export const formatNumber = (value: number | null, digits = 2): string =>
    value === null ? '-' : value.toLocaleString('id-ID', { maximumFractionDigits: digits });

export const formatCurrency = (value: number | null): string =>
    value === null ? '-' : value.toLocaleString('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 });
