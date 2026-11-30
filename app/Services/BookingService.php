<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingService
{
    public function __construct(private BookingApprovalService $approvals)
    {
    }

    public function create(array $data, User $admin): Booking
    {
        return DB::transaction(function () use ($data, $admin) {
            $startAt = Carbon::parse($data['start_at']);
            $endAt = Carbon::parse($data['end_at']);

            $this->ensureNoConflict($data['vehicle_id'], $data['driver_id'], $startAt, $endAt);

            $booking = Booking::create([
                'code' => $this->nextCode(),
                'admin_id' => $admin->id,
                'vehicle_id' => $data['vehicle_id'],
                'driver_id' => $data['driver_id'],
                'origin_location_id' => $data['origin_location_id'] ?? null,
                'requester_name' => $data['requester_name'],
                'requester_department' => $data['requester_department'] ?? null,
                'purpose' => $data['purpose'],
                'destination' => $data['destination'],
                'start_at' => $startAt,
                'end_at' => $endAt,
                'status' => 'pending',
            ]);

            $this->approvals->initialize($booking, [$data['approver_l1_id'], $data['approver_l2_id']]);

            activity('booking')
                ->performedOn($booking)
                ->causedBy($admin)
                ->event('created')
                ->withProperties([
                    'code' => $booking->code,
                    'vehicle_id' => $booking->vehicle_id,
                    'driver_id' => $booking->driver_id,
                    'start_at' => $startAt->toDateTimeString(),
                    'end_at' => $endAt->toDateTimeString(),
                ])
                ->log('Pemesanan dibuat');

            return $booking;
        });
    }

    public function ensureNoConflict(int|string $vehicleId, int|string $driverId, Carbon $startAt, Carbon $endAt): void
    {
        $conflicts = Booking::query()
            ->whereIn('status', ['pending', 'approved'])
            ->where('start_at', '<', $endAt)
            ->where('end_at', '>', $startAt)
            ->where(fn ($q) => $q->where('vehicle_id', $vehicleId)->orWhere('driver_id', $driverId))
            ->lockForUpdate()
            ->get(['code', 'vehicle_id', 'driver_id']);

        $errors = [];

        if ($hit = $conflicts->firstWhere('vehicle_id', $vehicleId)) {
            $errors['vehicle_id'] = "Kendaraan sudah dipesan pada jadwal tersebut ({$hit->code}).";
        }

        if ($hit = $conflicts->firstWhere('driver_id', $driverId)) {
            $errors['driver_id'] = "Driver sudah bertugas pada jadwal tersebut ({$hit->code}).";
        }

        if ($errors) {
            throw ValidationException::withMessages($errors);
        }
    }

    private function nextCode(): string
    {
        $prefix = 'BK-' . now()->format('Ym') . '-';

        $last = Booking::where('code', 'like', $prefix . '%')
            ->lockForUpdate()
            ->orderByDesc('code')
            ->value('code');

        $number = $last ? (int) substr($last, -4) + 1 : 1;

        return $prefix . str_pad((string) $number, 4, '0', STR_PAD_LEFT);
    }
}
