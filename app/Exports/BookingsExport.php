<?php

namespace App\Exports;

use App\Models\Booking;
use App\Support\Labels;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Carbon;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\ShouldAutoSize;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class BookingsExport implements FromQuery, ShouldAutoSize, WithHeadings, WithMapping, WithStyles, WithTitle
{
    public function __construct(
        private Carbon $start,
        private Carbon $end,
        private ?string $status = null,
    ) {
    }

    public static function baseQuery(Carbon $start, Carbon $end, ?string $status): Builder
    {
        return Booking::query()
            ->with([
                'vehicle:id,rental_company_id,plate_number,brand,model,type,ownership',
                'vehicle.rentalCompany:id,name',
                'driver:id,name',
                'approvals.approver:id,name',
            ])
            ->whereBetween('start_at', [$start, $end])
            ->when($status, fn (Builder $q) => $q->where('status', $status))
            ->orderBy('start_at');
    }

    public function query(): Builder
    {
        return self::baseQuery($this->start, $this->end, $this->status);
    }

    public function headings(): array
    {
        return [
            'Kode',
            'Mulai Pakai',
            'Selesai Pakai',
            'Pemohon',
            'Bagian',
            'Tujuan',
            'Keperluan',
            'Kendaraan',
            'Jenis',
            'Kepemilikan',
            'Driver',
            'Approver L1',
            'Status L1',
            'Approver L2',
            'Status L2',
            'Status',
            'Jarak Tempuh (km)',
        ];
    }

    public function map(mixed $row): array
    {
        $vehicle = $row->vehicle;
        $l1 = $row->approvals->firstWhere('level', 1);
        $l2 = $row->approvals->firstWhere('level', 2);
        $ownership = Labels::get(Labels::OWNERSHIP, $vehicle?->ownership);
        if ($vehicle?->rentalCompany) {
            $ownership .= " ({$vehicle->rentalCompany->name})";
        }

        return [
            $row->code,
            $row->start_at->format('d/m/Y H:i'),
            $row->end_at->format('d/m/Y H:i'),
            $row->requester_name,
            $row->requester_department ?? '-',
            $row->destination,
            $row->purpose,
            $vehicle ? "{$vehicle->plate_number} - {$vehicle->brand} {$vehicle->model}" : '-',
            Labels::get(Labels::VEHICLE_TYPE, $vehicle?->type),
            $ownership,
            $row->driver?->name ?? '-',
            $l1?->approver?->name ?? '-',
            Labels::get(Labels::APPROVAL_STATUS, $l1?->status),
            $l2?->approver?->name ?? '-',
            Labels::get(Labels::APPROVAL_STATUS, $l2?->status),
            Labels::get(Labels::BOOKING_STATUS, $row->status),
            $row->start_km !== null && $row->end_km !== null ? $row->end_km - $row->start_km : '-',
        ];
    }

    public function styles(Worksheet $sheet): ?array
    {
        $sheet->freezePane('A2');
        $sheet->setAutoFilter($sheet->calculateWorksheetDimension());

        return [
            1 => ['font' => ['bold' => true]],
        ];
    }

    public function title(): string
    {
        return 'Pemesanan';
    }
}
