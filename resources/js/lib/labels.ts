import { type Option } from '@/types';

export const vehicleTypeLabels: Record<string, string> = {
    passenger: 'Angkutan Orang',
    cargo: 'Angkutan Barang',
};

export const ownershipLabels: Record<string, string> = {
    owned: 'Milik Perusahaan',
    rented: 'Sewa',
};

export const vehicleStatusLabels: Record<string, string> = {
    available: 'Tersedia',
    in_use: 'Digunakan',
    maintenance: 'Perawatan',
};

export const driverStatusLabels: Record<string, string> = {
    available: 'Tersedia',
    on_duty: 'Bertugas',
    inactive: 'Nonaktif',
};

export const toOptions = (labels: Record<string, string>): Option[] =>
    Object.entries(labels).map(([value, label]) => ({ value, label }));
export const bookingStatusLabels: Record<string, string> = {
    pending: 'Menunggu',
    approved: 'Disetujui',
    rejected: 'Ditolak',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
};

export const approvalStatusLabels: Record<string, string> = {
    waiting: 'Belum Giliran',
    pending: 'Menunggu',
    approved: 'Disetujui',
    rejected: 'Ditolak',
};

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';

const variants: Record<string, BadgeVariant> = {
    approved: 'default',
    rejected: 'destructive',
    completed: 'outline',
    cancelled: 'outline',
};

export const statusVariant = (status: string): BadgeVariant => variants[status] ?? 'secondary';
