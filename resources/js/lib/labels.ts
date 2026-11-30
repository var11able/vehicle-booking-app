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