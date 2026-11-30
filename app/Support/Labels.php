<?php

namespace App\Support;

class Labels
{
    public const BOOKING_STATUS = [
        'pending' => 'Menunggu',
        'approved' => 'Disetujui',
        'rejected' => 'Ditolak',
        'completed' => 'Selesai',
        'cancelled' => 'Dibatalkan',
    ];

    public const APPROVAL_STATUS = [
        'waiting' => 'Belum Giliran',
        'pending' => 'Menunggu',
        'approved' => 'Disetujui',
        'rejected' => 'Ditolak',
    ];

    public const VEHICLE_TYPE = [
        'passenger' => 'Angkutan Orang',
        'cargo' => 'Angkutan Barang',
    ];

    public const OWNERSHIP = [
        'owned' => 'Milik Perusahaan',
        'rented' => 'Sewa',
    ];

    public static function get(array $labels, ?string $key): string
    {
        return $key === null ? '-' : ($labels[$key] ?? $key);
    }
}
